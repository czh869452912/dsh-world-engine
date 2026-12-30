import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { destination } from '../dist/project/gitTransport.js'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask } from '../dist/application/tasks.js'

const url = 'dsh://private'
const call = (db, session, sync) => dispatch(db, { session, action: { op: 'sync', sync } })
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'world sync-'))
  const remote = join(dir, '私有.git')
  const git = (...args) => execFileSync('git', args, { cwd: dir, windowsHide: true, encoding: 'utf8' }).trim()
  git('init', '--bare', '--initial-branch=main', remote)
  const previous = process.env.DSH_WORLD_GIT_REMOTES
  const backup = join(dir, 'backup.git')
  git('init', '--bare', '--initial-branch=main', backup)
  process.env.DSH_WORLD_GIT_REMOTES = JSON.stringify({ private: remote, alias: remote, backup })
  const dbs = []
  function open(name) {
    const db = new Library(join(dir, name, 'library.db'))
    dbs.push(db)
    return db
  }
  t.after(() => {
    if (previous === undefined) delete process.env.DSH_WORLD_GIT_REMOTES
    else process.env.DSH_WORLD_GIT_REMOTES = previous
    for (const db of dbs) db.close()
    rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
  })
  const a = open('A'),
    b = open('B')
  a.createBound('a', blank('夜航'))
  const target = (db, session) => {
    const book = db.bound(session)
    return { book, request: db.head(book).request }
  }
  function edit(db, session, id) {
    const { book } = target(db, session)
    const { project, base } = db.head(book)
    project.claims = [...(project.claims ?? []), { id, text: id, status: 'reported' }]
    db.decide(db.propose(book, base + 1, '修订', project).request, true)
  }
  return { a, b, open, edit, target, read: (...args) => git('-C', remote, ...args) }
}

test('project link transfers drafts, pins preview bytes, rejects stale uploads and preserves both copies', async (t) => {
  const { a, b, edit, target, read } = fixture(t)
  const old = target(a, 'a')
  editTask(
    a,
    old.book,
    {
      task: 'private',
      base: 1,
      step: 0,
      objective: '私稿',
      operations: [{ op: 'claim.put', item: { id: 'hidden', text: '保密', status: 'reported' } }]
    },
    true,
    'a'
  )
  const first = await call(a, 'a', { kind: 'publish', url, ...old })
  assert.equal(read('rev-parse', 'dsh-world'), first.tip)
  const retry = await call(a, 'a', { kind: 'publish', ...first, ...old })
  assert.equal(retry.unchanged, true)
  assert.equal(retry.tip, first.tip)
  assert.equal(read('ls-tree', '--name-only', 'dsh-world'), 'project-0.dshworld')
  const preview = await call(b, 'b', { kind: 'subscribe', url })
  assert.equal(preview.preview.steps, 1)
  assert.equal(b.bound('b'), undefined)
  const confirm = (session, token) =>
    dispatch(b, { session, action: { op: 'projectImport', token, title: '新机' } })
  assert.throws(() => confirm('outsider', preview.token), /会话/)
  edit(a, 'a', '更新')
  const second = await call(a, 'a', { kind: 'publish', ...target(a, 'a'), ...first })
  assert.equal(read('rev-parse', 'dsh-world^'), first.tip)
  confirm('b', preview.token)
  const local = target(b, 'b')
  assert.equal(b.tasks(local.book)[0].objective, '私稿')
  assert.equal(b.currentRevision(local.book), 1)
  assert.deepEqual({ ...(await call(b, 'b', { kind: 'status', book: local.book })).link }, first)
  assert.deepEqual(await call(b, 'b', { kind: 'check', book: local.book }), {
    changed: true,
    tip: second.tip
  })
  assert.deepEqual((await call(b, 'fresh', { kind: 'recent' })).recent, [url])
  await assert.rejects(call(b, 'b', { kind: 'publish', ...local, ...first }), /远端工程已变化/)
  await assert.rejects(call(b, 'b', { kind: 'publish', ...local, ...second }), /本机订阅/)
  assert.equal(read('rev-parse', 'dsh-world'), second.tip)
  const next = await call(b, 'fresh', { kind: 'subscribe', url })
  confirm('fresh', next.token)
  assert.equal(b.currentRevision(b.bound('fresh')), 2)
  assert.equal(b.currentRevision(b.bound('b')), 1)
  edit(b, 'fresh', '回信')
  const third = await call(b, 'fresh', { kind: 'publish', ...target(b, 'fresh'), ...second })
  assert.equal(read('rev-parse', 'dsh-world^'), second.tip)
  await call(b, 'fresh', { kind: 'disconnect', book: b.bound('fresh'), tip: third.tip })
  assert.equal(read('rev-parse', 'dsh-world'), third.tip)
  assert.equal(b.subscriptions.status('fresh', b.bound('fresh')), undefined)
})

test('the imported baseline survives reopening under a new title and detects draft edits', async (t) => {
  const { a, b, open, target, read } = fixture(t)
  const first = await call(a, 'a', { kind: 'publish', url, ...target(a, 'a') })
  const { token } = await call(b, 'b', { kind: 'subscribe', url })
  dispatch(b, { session: 'b', action: { op: 'projectImport', token, title: '新机' } })
  const reopened = open('B')
  const publish = () => call(reopened, 'b', { kind: 'publish', ...first, ...target(reopened, 'b') })
  assert.deepEqual(await publish(), { ...first, unchanged: true })
  assert.equal(read('rev-parse', 'dsh-world'), first.tip)
  assert.equal((await a.subscriptions.check('a', a.bound('a'))).changed, false)
  editTask(
    reopened,
    reopened.bound('b'),
    {
      task: 'reply',
      base: 1,
      step: 0,
      objective: '异地回信',
      operations: [{ op: 'claim.put', item: { id: 'letter', text: '回信', status: 'reported' } }]
    },
    true,
    'b'
  )
  const second = await publish()
  assert.notEqual(second.tip, first.tip)
  assert.equal(read('rev-parse', 'dsh-world^'), first.tip)
  await assert.rejects(call(a, 'a', { kind: 'publish', ...first, ...target(a, 'a') }), /远端工程已变化/)
})

async function published(t) {
  const f = fixture(t)
  const { a, target } = f
  const send = async () => {
    const { book, request } = target(a, 'a')
    const { cursor } = a.versions.save('a', book, request)
    return call(a, 'a', { kind: 'branch', book, request, cursor, url, push: true })
  }
  const first = await send()
  return { ...f, first, send }
}

test('a branch preview is scoped to session, commit and token, and disappears on cancel or expiry', async (t) => {
  const { b, first } = await published(t)
  const receive = (url) => call(b, 'b', { kind: 'subscribeBranch', url })
  const { token, repository, branch, commit } = await receive(first.link)
  const ref = { repository, branch, tip: commit, token }
  const versions = (session, version) => dispatch(b, { session, action: { op: 'versions', version } })
  const inspect = (session, extra) => versions(session, { kind: 'inspect', ...ref, commit, ...extra })
  const open = (session) =>
    dispatch(b, { session, action: { op: 'versionOpen', ...ref, commit, localBranch: 'main' } })
  assert.deepEqual(b.versions.catalog(), [])
  assert.equal(versions('b', { kind: 'history', ...ref }).rows[0].commit, commit)
  assert.throws(() => inspect('guest'), /会话/)
  assert.throws(() => inspect('b', { tip: '0'.repeat(40) }), /过期/)
  assert.throws(() => open('guest'), /会话/)
  await call(b, 'guest', { kind: 'cancelBranch', token })
  assert.equal(inspect('b').title, '夜航')
  await call(b, 'b', { kind: 'cancelBranch', token })
  assert.throws(() => open('b'), /过期/)
  assert.deepEqual(readdirSync(b.versions.root), [])
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const next = await receive(first.link.replace(url, 'dsh://alias'))
  assert.notEqual(next.token, token)
  assert.throws(() => open('b'), /过期/)
  t.mock.timers.tick(10 * 60 * 1000 + 1)
  assert.throws(() => inspect('b', { token: next.token }), /过期/)
  assert.deepEqual(readdirSync(b.versions.root), [])
  assert.equal(b.bound('b'), undefined)
})

test('preview and renamed copies leave existing working copies and tracking refs unchanged', async (t) => {
  const { a, b, edit, first, send } = await published(t)
  const receive = (session) => b.versions.subscribe(session, first.link)
  const open = (session, ref, name) =>
    b.versions.open(session, ref.repository, ref.branch, ref.commit, '夜航', ref.commit, name, ref.token)
  const copy = open('copy', await receive('copy'), '独立')
  const status = (session, book) => b.versions.status(session, book, b.head(book).request)
  assert.equal(status('copy', copy).remote, undefined)
  assert.deepEqual(status('copy', copy).branches.map((r) => r.name), ['独立'])
  const original = open('b', await receive('b'), 'main')
  assert.equal(status('b', original).subscription, first.link)
  b.versions.disconnect('b', original, b.head(original).request)
  const before = status('b', original)
  edit(a, 'a', '第三封信')
  const newer = await send()
  const preview = await receive('guest')
  assert.equal(preview.commit, newer.commit)
  assert.deepEqual(status('b', original), before)
  assert.throws(() => open('guest', preview, 'main'), /已存在/)
  assert.equal(b.bound('guest'), undefined)
  assert.deepEqual(status('b', original), before)
  const renamed = open('guest', preview, '试读')
  assert.equal(status('guest', renamed).remote, undefined)
  assert.equal(status('b', original).remote, undefined)
  assert.equal(status('b', original).branches.find((r) => r.name === 'origin/main').commit, first.commit)
  assert.equal(b.head(renamed).project.claims[0].text, '第三封信')
  assert.equal(b.head(original).project.claims?.length ?? 0, 0)
})

test('branch subscriptions fetch into tracking refs and reconcile concurrent changes through approval', async (t) => {
  const { a, b, target, edit, read } = fixture(t)
  function save(db, session) {
    const { book, request } = target(db, session)
    return db.versions.save(session, book, request).cursor
  }
  const send = (db, session, cursor) =>
    call(db, session, { kind: 'branch', push: true, url, cursor, ...target(db, session) })
  const initial = save(a, 'a')
  const first = await send(a, 'a', initial)
  assert.equal(first.pushed, true)
  const source = await call(b, 'b', { kind: 'subscribeBranch', url: first.link })
  assert.equal(source.branch, 'origin/main')
  const book = b.versions.open(
    'b',
    source.repository,
    source.branch,
    source.commit,
    '夜航',
    source.commit,
    'main'
  )
  assert.equal(b.versions.status('b', book, b.head(book).request).subscription, first.link)
  edit(b, 'b', '乙')
  const other = save(b, 'b')
  edit(a, 'a', '甲')
  const local = save(a, 'a')
  assert.equal((await send(a, 'a', local)).pushed, true)
  const update = await send(b, 'b', other)
  assert.equal(update.pushed, false)
  assert.equal(update.commit, local)
  assert.equal(read('rev-parse', 'main'), local)
  const args = { request: b.head(book).request, branch: update.branch, commit: update.commit }
  const preview = b.versions.preview('b', book, args)
  const proposal = b.versions.propose('b', book, { ...args, proof: preview.proof })
  assert.equal(b.head(book).project.claims.length, 1)
  b.decide(proposal.request, true)
  assert.equal(b.head(book).project.claims.length, 2)
  const merged = save(b, 'b')
  assert.equal((await send(b, 'b', merged)).pushed, true)
  assert.equal(read('rev-parse', 'main^1'), other)
  assert.equal(read('rev-parse', 'main^2'), local)
  assert.equal(read('ls-tree', '--name-only', 'main'), 'world.json')
  const backup = { kind: 'branch', url: 'dsh://backup', push: true, cursor: merged, ...target(b, 'b') }
  await assert.rejects(call(b, 'b', backup), /请先断开/)
  await call(b, 'b', { kind: 'disconnectBranch', ...target(b, 'b') })
  assert.equal((await call(b, 'b', backup)).pushed, true)
  assert.equal(read('rev-parse', 'main'), merged)
})

test('failed subscriptions leave catalog and session untouched, viewers cannot request transfers', async (t) => {
  const { a, b, target } = fixture(t)
  const { book, request } = target(a, 'a')
  const cursor = a.versions.save('a', book, request).cursor
  const published = await call(a, 'a', { kind: 'branch', book, request, cursor, url, push: true })
  const invalid = published.link.replace(/#[^/]+/, '#00000000-0000-4000-8000-000000000001')
  await assert.rejects(call(b, 'b', { kind: 'subscribeBranch', url: invalid }), /不是本工程/)
  assert.deepEqual(b.versions.catalog(), [])
  assert.equal(b.bound('b'), undefined)
  await assert.rejects(call(a, 'a', { kind: 'subscribe', url }), /新会话/)
  await assert.rejects(call(b, 'b', { kind: 'subscribe', url }), /没有完整工程/)
  process.env.DSH_WORLD_VIEWER = '1'
  try {
    await assert.rejects(call(b, 'b', { kind: 'subscribeBranch', url: published.link }), /仅限本机作者/)
  } finally {
    delete process.env.DSH_WORLD_VIEWER
  }
})

test('subscription links reject credentials, arbitrary protocols, paths and unconfigured aliases', () => {
  assert.equal(destination('https://git.example.org/owner/private.git').protocol, 'https')
  for (const url of [
    'file:///a',
    'ext::run',
    '-u',
    'ssh://x/y',
    'https://user:secret@git.example.com/x',
    'https://example.com/x?key=secret',
    'https://example.com/x#secret',
    'https://example.com/x\nsecret',
    'https://example.com/../x',
    'dsh://missing/path',
    'dsh://no_such_alias',
    '/tmp/test'
  ]) {
    assert.throws(
      () => destination(url),
      (e) => !e.message.includes('secret')
    )
  }
})
