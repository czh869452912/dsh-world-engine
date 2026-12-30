import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { GitRepository } from '../dist/project/gitRepository.js'
import { editTask } from '../dist/application/tasks.js'

const git = (dir, ...args) =>
  execFileSync('git', args, {
    cwd: dir,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim()
const claim = (id, text) => ({ id, text, status: 'reported' })
function workspace(t, init = { ...blank('小镇'), claims: [claim('common', '共识')] }) {
  const dir = mkdtempSync(join(tmpdir(), 'world-branches-'))
  const active = new Set()
  const close = (db) => {
    db.close()
    active.delete(db)
  }
  const open = (file, root = dir) => {
    const db = new Library(join(dir, file + '.db'), undefined, root)
    active.add(db)
    return db
  }
  t.after(() => {
    for (const db of active) db.close()
    rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
  })
  const a = open('A')
  a.createBound('session-A', init)
  const book = a.bound('session-A')
  const head = a.head(book)
  const save = (db, session, book) => db.versions.save(session, book, db.head(book).request)
  const saveA = () => save(a, 'session-A', book)
  const current = () => a.head(book).request
  const review = (branch, commit) => ({ request: current(), branch, commit })
  const send = (args) => {
    const report = a.versions.preview('session-A', book, args)
    assert.ok(report.canPropose, JSON.stringify(report))
    return a.versions.propose('session-A', book, { ...args, proof: report.proof })
  }
  return { dir, a, open, close, book, head, save, saveA, review, send, current }
}
function change(db, book, mutate) {
  const head = db.head(book)
  const p = structuredClone(head.project)
  mutate(p)
  return db.decide(db.propose(book, head.base + 1, '小改', p).request, true)
}

test('two independent SQLite libraries clone, push, fetch and review through native Git with no hidden drafts or unrelated assets', (t) => {
  const { dir, a, open, book, head, saveA, review, send, current } = workspace(t)
  editTask(
    a,
    book,
    {
      task: 'private',
      base: 1,
      step: 0,
      objective: '保密退稿',
      operations: [{ op: 'claim.put', item: claim('hidden', '私稿内容') }]
    },
    true,
    'session-A'
  )
  a.createBound('unrelated', blank('其他书目'))
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFgAI/ScL2WQAAAABJRU5ErkJggg==',
    'base64'
  )
  const hash = createHash('sha256').update(pixel).digest('hex')
  const media = a.proposeMedia(
    'session-A',
    {
      ...head,
      project: {
        ...head.project,
        assets: [{ name: '灯', target: '小镇', kind: 'image', uri: 'world-media:' + hash, credit: '自绘' }]
      }
    },
    { hash, mime: 'image/png', data: pixel },
    '图片'
  )
  a.decide(media.request, true)
  const first = saveA()
  const root = join(dir, 'computer B')
  mkdirSync(root)
  const secondRepo = join(root, first.repository + '.git')
  git(dir, 'clone', '--bare', '--no-local', first.directory, secondRepo)
  const b = open('B', root)
  const found = b.versions.catalog()[0]
  assert.equal(found.title, '小镇')
  const source = b.versions.open('B', found.repository, 'main', found.branches[0].commit)
  assert.deepEqual(b.head(source).project, a.head(book).project)
  assert.deepEqual(Buffer.from(b.media(source, hash).content), pixel)
  assert.equal(b.tasks(source).length, 0)
  const text = git(secondRepo, 'show', 'main:world.json')
  assert.doesNotMatch(text, /session-A|保密退稿|私稿内容|其他书目|library\.db|world_sessions|credential/)
  assert.deepEqual(
    git(secondRepo, 'ls-tree', '--name-only', 'main').split(/\r?\n/).sort(),
    [hash + '.media', 'world.json'].sort()
  )
  change(b, source, (p) => p.claims.push(claim('new', '回信')))
  const record = b.versions.save('B', source, b.head(source).request)
  git(secondRepo, 'push', 'origin', 'main:refs/heads/main')
  assert.equal(a.head(book).project.claims.length, 1)
  const args = review('main', record.tip)
  const firstPreview = a.versions.preview('session-A', book, args)
  assert.equal(firstPreview.canPropose, true)
  assert.throws(() => a.versions.propose('session-A', book, { ...args, proof: 'old' }), /候选/)
  const proposal = send(args)
  assert.equal(send(args).request, proposal.request)
  assert.equal(current(), args.request)
  a.decide(proposal.request, true)
  assert.deepEqual(a.head(book).project, b.head(source).project)
  assert.equal(saveA().tip, record.tip)
  assert.equal(saveA().tip, record.tip)
  assert.throws(() => a.versions.preview('session-A', book, review('main', record.tip)), /已合入/)
  change(a, book, (p) => p.claims.push(claim('A', '后记')))
  const latest = saveA()
  git(secondRepo, 'fetch', 'origin', 'refs/heads/main:refs/remotes/origin/main')
  const history = b.versions.history(first.repository, 'origin/main', latest.tip)
  assert.deepEqual(
    history.rows.map((r) => r.commit),
    [latest.tip, record.tip, first.tip]
  )
  assert.match(history.rows[0].message, /已采纳/)
  assert.equal(history.nextOffset, null)
  assert.equal(b.versions.history(first.repository, 'origin/main', latest.tip, 1).rows[0].commit, record.tip)
  assert.throws(() => b.versions.history(first.repository, 'origin/main', first.tip), /已变化/)
  const fromHistory = (...args) =>
    b.versions.open('earlier', first.repository, 'origin/main', first.tip, '旧稿', latest.tip, ...args)
  assert.throws(() => fromHistory(), /新.*分支/)
  assert.throws(() => fromHistory('main'), /已存在/)
  const copy = fromHistory('回看')
  assert.equal(b.head(copy).project.claims.length, 1)
  assert.equal(b.versions.status('earlier', copy, b.head(copy).request).branch, '回看')
  const newest = b.versions.open(
    'fresh',
    first.repository,
    'origin/main',
    latest.tip,
    '他机副本',
    latest.tip,
    '同步'
  )
  assert.deepEqual(b.head(newest).project, a.head(book).project)
  assert.equal(git(secondRepo, 'rev-parse', 'refs/heads/main'), record.tip)
  git(secondRepo, 'symbolic-ref', 'refs/heads/alias', 'refs/heads/main')
  assert.equal(
    b.versions.catalog()[0].branches.some((r) => r.name === 'alias'),
    false
  )
  const remote = { request: b.head(source).request, branch: 'origin/main', commit: latest.tip }
  const next = b.versions.preview('B', source, remote)
  assert.ok(next.canPropose)
  const returned = b.versions.propose('B', source, { ...remote, proof: next.proof })
  b.decide(returned.request, true)
  assert.equal(b.versions.save('B', source, returned.request).tip, latest.tip)
  assert.deepEqual(a.head(book).project, b.head(source).project)
})

test('conflicting edits are explicit, preserve both parents and resume after a crash between ref movement and bookkeeping', (t) => {
  const { dir, a, book, open, close, head, saveA, review, send } = workspace(t)
  const first = saveA()
  const fork = a.versions.fork('session-A', book, head.request, 'agent/渡口')
  const b = open('B')
  const other = b.versions.open('B', first.repository, fork.branch, fork.commit)
  change(a, book, (p) => {
    p.claims[0].text = '甲'
    p.claims.push(claim('a', '甲线'))
  })
  const local = saveA()
  change(b, other, (p) => {
    p.claims[0].text = '乙'
    p.claims.push(claim('b', '乙线'))
  })
  const incoming = b.versions.save('B', other, b.head(other).request)
  const args = review(fork.branch, incoming.tip)
  const diff = a.versions.preview('session-A', book, args)
  assert.equal(diff.unresolved, 1)
  assert.deepEqual(diff.conflicts[0].path, ['claims', 'common'])
  assert.throws(() => a.versions.propose('session-A', book, { ...args, proof: diff.proof }), /冲突/)
  args.choices = { [diff.conflicts[0].key]: 'incoming' }
  const pending = send(args)
  assert.equal(a.read(pending.request).status, 'pending')
  assert.equal(a.head(book).project.claims[0].text, '甲')
  const accepted = a.decide(pending.request, true)
  const status = a.versions.status('session-A', book, accepted.request)
  assert.equal(status.tip, local.tip)
  assert.deepEqual(
    accepted.project.claims.map((c) => c.text),
    ['乙', '甲线', '乙线']
  )
  assert.equal(a.decide(pending.request, true).request, accepted.request)
  close(a)
  git(first.directory, 'update-ref', 'refs/heads/main', status.unfinished, local.tip)
  const restored = open('A')
  const completed = restored.versions.save('session-A', book, accepted.request)
  assert.equal(completed.unfinished, undefined)
  assert.equal(completed.tip, status.unfinished)
  assert.deepEqual(git(first.directory, 'rev-list', '--parents', '-1', 'main').split(' '), [
    completed.tip,
    local.tip,
    incoming.tip
  ])
  assert.equal(restored.head(book).base, 2)
  assert.equal(restored.baseline({ book, base: 1 }).project.claims[0].text, '共识')
  assert.equal(new GitRepository(dir, first.repository).tip(fork.branch), incoming.tip)
})

test('source advance invalidates review, target advance rejects saving over another checkout, rejection preserves both sides', (t) => {
  const { a, book, head, open, saveA, review, send } = workspace(t)
  const first = saveA()
  const fork = a.versions.fork('session-A', book, head.request, 'agent-B')
  const b = open('B')
  const other = b.versions.open('B', first.repository, fork.branch, fork.commit)
  change(b, other, (p) => p.claims.push(claim('x', 'x')))
  const incoming = b.versions.save('B', other, b.head(other).request)
  const pending = send(review(fork.branch, incoming.tip))
  change(b, other, (p) => p.claims.push(claim('y', 'y')))
  const newer = b.versions.save('B', other, b.head(other).request)
  assert.throws(() => a.decide(pending.request, true), /来源或目标/)
  a.decide(pending.request, false, '请重提')
  assert.equal(a.head(book).request, head.request)
  const pending2 = send(review(fork.branch, newer.tip))
  const c = b.versions.open('C', first.repository, 'main', first.tip)
  change(b, c, (p) => p.claims.push(claim('z', 'z')))
  const ctip = b.versions.save('C', c, b.head(c).request)
  assert.throws(() => a.decide(pending2.request, true), /来源或目标/)
  a.decide(pending2.request, false)
  change(a, book, (p) => p.claims.push(claim('w', 'w')))
  assert.throws(() => saveA(), /新提交/)
  const request = send(review('main', ctip.tip)).request
  a.decide(request, true)
  assert.equal(a.head(book).project.claims.length, 3)
  assert.ok(saveA().tip !== ctip.tip)
})
test('saving the local edition or switching reviewers requires a fresh merge proposal', (t) => {
  const { a, book, open, saveA, review, send, current } = workspace(t)
  const first = saveA()
  const fork = a.versions.fork('session-A', book, current(), 'editor')
  const b = open('B')
  const other = b.versions.open('B', first.repository, fork.branch, fork.commit)
  change(b, other, (p) => p.claims.push(claim('B', '乙')))
  const incoming = b.versions.save('B', other, b.head(other).request)
  change(a, book, (p) => p.claims.push(claim('A', '甲')))
  const args = review(fork.branch, incoming.tip)
  const old = send(args)
  assert.equal(send(args).request, old.request)
  const saved = saveA()
  assert.throws(() => a.decide(old.request, true), /依据已变化/)
  const fresh = send(args)
  assert.notEqual(fresh.request, old.request)
  assert.equal(send(args).request, fresh.request)
  a.bind('reviewer', book)
  const { proof } = a.versions.preview('reviewer', book, args)
  const otherSession = a.versions.propose('reviewer', book, { ...args, proof })
  assert.notEqual(otherSession.request, fresh.request)
  assert.deepEqual(a.submissions(book, 'reviewer').map((r) => r.request), [otherSession.request])
  assert.equal(send(args).request, fresh.request)
  a.decide(fresh.request, true)
  assert.deepEqual(a.head(book).project.claims.map((c) => c.id).sort(), ['A', 'B', 'common'])
  const result = saveA()
  assert.equal(git(first.directory, 'rev-parse', result.tip + '^1'), saved.tip)
  assert.equal(git(first.directory, 'rev-parse', result.tip + '^2'), incoming.tip)
})

test('a concurrent save keeps the unseen local edition as a parent even when every choice favours the other device', (t) => {
  const { a, book, open, saveA, review, send } = workspace(t)
  const first = saveA()
  const b = open('B')
  const other = b.versions.open('B', first.repository, 'main', first.tip)
  change(a, book, (p) => {
    p.claims[0].text = '只保存在甲的书库'
  })
  change(b, other, (p) => {
    p.claims[0].text = '最终采用乙'
  })
  const incoming = b.versions.save('B', other, b.head(other).request)
  const args = review('main', incoming.tip)
  const diff = a.versions.preview('session-A', book, args)
  args.choices = { [diff.conflicts[0].key]: 'incoming' }
  const pending = send(args)
  assert.equal(git(first.directory, 'rev-list', '--all', '--count'), '2')
  a.decide(pending.request, true)
  const saved = saveA()
  assert.notEqual(saved.tip, incoming.tip)
  assert.equal(git(first.directory, 'rev-parse', 'main^2'), incoming.tip)
  assert.equal(git(first.directory, 'rev-parse', 'main^1^1'), first.tip)
  const read = (ref) => JSON.parse(git(first.directory, 'show', ref + ':world.json')).project
  assert.equal(read('main^1').claims[0].text, '只保存在甲的书库')
  assert.equal(read('main').claims[0].text, '最终采用乙')
})

test('a failed first snapshot leaves no empty repository behind', (t) => {
  const { a, dir, saveA } = workspace(t, {
    ...blank('本地书'),
    claims: [
      {
        ...claim('local', '原文'),
        supports: [{ source: 'C:/private/book.txt', version: 'v1', locator: 'L2' }]
      }
    ]
  })
  assert.throws(saveA, /原著出处/)
  assert.deepEqual(a.versions.catalog(), [])
  assert.deepEqual(GitRepository.list(dir), [])
})

test('paths and refs are never interpreted as free-form commands, malformed snapshots and missing media fail closed', (t) => {
  const { dir, a, book, head, saveA } = workspace(t)
  const first = saveA()
  for (const name of [
    '.',
    '..',
    'origin/main',
    '--upload-pack=x',
    'agent..x',
    'test:ref',
    'x.lock',
    'x^',
    'agent\\broken',
    '/absolute'
  ])
    assert.throws(() => a.versions.fork('session-A', book, head.request, name))
  assert.throws(() => a.versions.open('empty', '../x', 'main', first.tip))
  assert.throws(() => a.versions.save('not-the-owner', book, head.request), /会话/)
  const repo = new GitRepository(dir, first.repository)
  const manifest = JSON.parse(repo.blob(first.tip, 'world.json').toString())
  manifest.project.claims[0].text = '绕过审查'
  const invalid = repo.commit(
    new Map([['world.json', Buffer.from(JSON.stringify(manifest))]]),
    [first.tip],
    '无效'
  )
  repo.update('wrong', invalid)
  assert.throws(() => a.versions.open('empty', first.repository, 'wrong', invalid), /不符/)
  assert.equal(a.bound('empty'), undefined)
  assert.throws(
    () => a.versions.preview('session-A', book, { request: head.request, branch: 'wrong', commit: invalid }),
    /不符/
  )
  change(a, book, (p) =>
    p.assets.push({
      name: '图',
      kind: 'image',
      target: 'home',
      uri: 'world-media:' + '0'.repeat(64),
      credit: ''
    })
  )
  assert.throws(() => saveA(), /缺失素材/)
  assert.equal(repo.tip('main'), first.tip)
})
