import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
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
  process.env.DSH_WORLD_GIT_REMOTES = JSON.stringify({ private: remote, backup })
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
  return { a, b, edit, target, read: (...args) => git('-C', remote, ...args) }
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
