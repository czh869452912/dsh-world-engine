import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Library } from '../dist/project/store.js'
import { dispatch } from '../dist/dsh/remote.js'
test('native panel creates, watches and reviews only its bound project', () => {
  const db = new Library(':memory:')
  try {
    const run = (action) => dispatch(db, { session: 'A', action })
    const { head, book, stamp } = run({ op: 'create', name: '港口', sample: true })
    assert.equal(head.base, 0)
    assert.deepEqual(run({ op: 'state', stamp }), { unchanged: true })
    const { pending } = run({
      op: 'propose',
      book,
      base: 1,
      project: head.project,
      label: 'test',
      request: 'req'
    })
    assert.equal(pending.length, 1)
    assert.equal(run({ op: 'state', stamp }).unchanged, undefined)
    const island = { op: 'create', name: '岛', sample: false }
    assert.throws(() => run(island), /已绑定/)
    assert.equal(db.list().length, 2)
    const other = (action) => dispatch(db, { session: 'B', action })
    const islandBook = other(island).book
    assert.throws(() => run({ op: 'bind', book: islandBook }), /已绑定/)
    assert.throws(() => other({ op: 'decide', book, request: 'req', approve: true }))
    db.bind('C', book)
    const target = { op: 'pin', book, passage: head.project.passages[0].id, base: 1, start: 0, end: 1 }
    run(target)
    assert.equal(db.focus(book, 'A').end, 1)
    assert.equal(db.focus(book, 'C'), undefined)
    assert.equal(db.focus(book), undefined)
    dispatch(db, { session: 'C', action: { ...target, end: 2 } })
    assert.equal(db.focus(book, 'A').end, 1)
    assert.equal(db.focus(book, 'C').end, 2)
    run({ op: 'bind', book })
    assert.equal(run({ op: 'decide', book, request: 'req', approve: true }).head.base, 1)
  } finally {
    db.close()
  }
})

test('snapshot reuse is opt-in and pinned to one book and one accepted request', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const call = (action, knownHead) => dispatch(db, { session: 'author', action, knownHead })
  const first = call({ op: 'create', name: '渡口', sample: false })
  const { book, head, stamp } = first
  const known = { book, request: head.request }
  const proposal = db.propose(book, 1, '修订', db.head(book).project)
  const update = call({ op: 'state', stamp }, known)
  assert.equal(update.reuseHead, head.request)
  assert.equal(update.head, undefined)
  assert.equal(update.pulse, undefined)
  assert.equal(update.pending[0].request, proposal.request)
  assert.equal(call({ op: 'state', stamp }).head.request, head.request)
  assert.equal(call({ op: 'state', stamp }, { ...known, book: 'other' }).head.request, head.request)
  const approved = call({ op: 'decide', book, request: proposal.request, approve: true }, known)
  assert.equal(approved.reuseHead, undefined)
  assert.equal(approved.head.request, proposal.request)
  assert.ok(Object.hasOwn(approved, 'pulse'))
  assert.equal(call({ op: 'state' }, known).head.request, proposal.request)
  const other = dispatch(db, {
    session: 'other',
    action: { op: 'create', name: '另一本', sample: false },
    knownHead: known
  })
  assert.notEqual(other.book, book)
  assert.equal(other.head.project.world, '另一本')
})
test('idle polls skip history and notice author and agent writes from different connections', () => {
  const temp = mkdtempSync(join(tmpdir(), 'dsh-idle-')),
    file = join(temp, 'db')
  const db = new Library(file),
    agent = new Library(file)
  try {
    const { book, stamp } = dispatch(db, {
      session: 'author',
      action: { op: 'create', name: '测试', sample: false }
    })
    const poll = (stamp) => dispatch(db, { session: 'author', action: { op: 'state', stamp } })
    const list = db.list.bind(db)
    let scans = 0
    db.list = () => {
      scans++
      return list()
    }
    assert.ok(poll(stamp).unchanged)
    assert.equal(scans, 0)
    const proposal = agent.propose(book, 1, '预览', agent.head(book).project)
    const update = poll(stamp)
    assert.equal(update.pending[0].request, proposal.request)
    assert.ok(poll(update.stamp).unchanged)
    assert.equal(scans, 1)
    db.decide(proposal.request, true)
    assert.equal(poll(update.stamp).head.base, 1)
  } finally {
    agent.close()
    db.close()
    rmSync(temp, { recursive: true, force: true })
  }
})
