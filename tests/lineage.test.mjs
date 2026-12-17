import { randomUUID } from 'node:crypto'
import { candidate } from '../dist/application/tasks.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Library } from '../dist/project/store.js'
import { dispatch } from '../dist/dsh/remote.js'
import { explorePaths } from '../dist/application/worldlines.js'
import { mind } from '../dist/engine/index.js'
import { campus } from '../dist/sample/campus.js'
function ctx(db) {
  const execute = (action) => dispatch(db, { session: 'a', action })
  const run = (op, params = {}) => execute({ op, book: db.bound('a'), ...params })
  const create = (recipe) => {
    const { token } = run('linePlan', { recipe })
    return run('linePlan', { recipe, token })
  }
  return { run, create }
}
test('saved simulation replays across restart, independent edits and parent advancement', () => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-lines-')),
    file = join(dir, 'book.db')
  let db = new Library(file)
  try {
    db.createBound('a', campus('祭'))
    const { run, create } = ctx(db)
    const { book, head } = run('state')
    db.bind('b', book)
    const r = explorePaths(head, db.registry, 5, [
      { id: '留白' },
      { id: '邀约', changes: [{ op: 'event.put', item: { id: 'date2', at: 5, actor: '林澈' } }] }
    ])
    const plan = { ...r.paths[1].recipe, name: '邀约', source: head.request }
    assert.throws(() => create({ ...plan, until: 6 }), /变化/)
    const saved = create(plan)
    assert.equal(saved.lines.length, 2)
    const child = saved.lines[1].book
    assert.equal(db.head(child).events.at(-1).id, 'date2')
    assert.equal(db.head(book).through, 3)
    db.setFocus(book, { base: 1, passage: head.project.passages[0].id, start: 0, end: 1 }, 'a')
    assert.ok(db.focus(book, 'a'))
    run('lineSwitch', { target: child })
    assert.equal(db.focus(book, 'a'), undefined)
    assert.throws(() => run('lineSwitch', { book, target: child }), /会话绑定/)
    assert.equal(db.bound('b'), book)
    const next = db.propose(child, 1, '推进', { ...db.head(child).project, horizon: 6 })
    db.decide(next.request, true)
    db.close()
    db = new Library(file)
    assert.equal(db.bound('a'), child)
    assert.equal(db.head(child).through, 6)
    assert.equal(db.head(book).through, 3)
    assert.equal(db.lines(child)[1].origin.parents[0], head.request)
    db.createBound('other', campus('另一本'))
    assert.throws(() => ctx(db).run('lineSwitch', { target: db.bound('other') }))
    assert.throws(() => ctx(db).run('lineInfo', { request: db.head(db.bound('other')).request }))
  } finally {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
test('character, reader and author scopes separate disclosure cut, time and revision', () => {
  const db = new Library(':memory:')
  try {
    const p = campus('祭')
    p.horizon = 5
    p.passages.push({
      id: 'later',
      chapter: '第八章',
      version: '1',
      event: 'clarify',
      reveals: ['clarify'],
      text: '后文独有证据'
    })
    db.createBound('a', p)
    const { run } = ctx(db),
      request = run('state').head.request
    const read = (mode, cut, at = 5) => run('lineRead', { scope: { request, mode, at, cut, actor: '小满' } })
    assert.doesNotMatch(JSON.stringify(read('reader', 1)), /第八章|后文独有|夏禾的语音/)
    assert.match(JSON.stringify(read('reader', 2)), /后文独有/)
    assert.equal(read('character', 1).mind.beliefs.邀约对象, '夏禾')
    assert.equal(read('character', 2, 3).mind.beliefs.邀约对象, '夏禾')
    assert.equal(read('character', 2).mind.beliefs.邀约对象, '小满')
    assert.equal(read('author', 1).facts.邀约对象, '小满')
  } finally {
    db.close()
  }
})
test('explicit crossing creates a third world, preserving parent histories and only chosen memories', () => {
  const db = new Library(':memory:')
  try {
    db.createBound('a', campus('会场'))
    const { run, create } = ctx(db)
    const { book, head } = run('state')
    const source = head.request
    const child = create({ kind: 'fork', source, name: '另一端' }).lines[1].book
    const other = db.head(child).request
    const recipe = {
      kind: 'meeting',
      name: '双星',
      source,
      other,
      actor: '小满',
      alias: '彼方小满',
      recipient: '林澈',
      note: '林澈看见了第二个小满。',
      memories: [0],
      facts: []
    }
    assert.throws(() => create({ ...recipe, alias: '小满' }), /重名/)
    const v = db.head(create(recipe).lines[2].book)
    const log = { ...v, world: v.project.world, branch: v.project.branch }
    assert.equal(mind(log, '彼方小满').memories.length, 1)
    assert.doesNotMatch(JSON.stringify(mind(log, '林澈')), /自作多情/)
    assert.deepEqual(db.lines(book)[2].origin.parents, [source, other])
    assert.equal(db.head(book).request, source)
    assert.equal(db.head(child).request, other)
    const together = {
      kind: 'parallel',
      source,
      other,
      chapter: '再会',
      note: '钟声响起。',
      name: '甲',
      otherName: '乙',
      requires: []
    }
    assert.throws(() => create({ ...together, requires: ['missing'] }), /共同锚点/)
    assert.throws(() => create({ ...together, otherName: '双星' }))
    assert.equal(db.lines(book).length, 3)
    const result = create(together)
    for (const line of result.lines.slice(-2))
      assert.equal(db.head(line.book).project.passages.at(-1).text, '钟声响起。')
  } finally {
    db.close()
  }
})
test('a joint chapter replays delayed deliveries separately and preserves fork priorities', () => {
  const db = new Library(':memory:')
  try {
    const p = campus('文化祭')
    p.storyAnchors = [
      {
        id: 'opening',
        title: '纸条已写好',
        strength: 'exploratory',
        condition: { kind: 'event', event: 'invite', from: 0, before: 2 }
      }
    ]
    db.createBound('a', p)
    const { run, create } = ctx(db)
    const { book, head } = run('state')
    const source = head.request
    const fork = { kind: 'fork', source, name: '沉默', anchors: ['opening'] }
    const { token } = run('linePlan', { recipe: fork })
    assert.throws(() => run('linePlan', { recipe: { ...fork, name: '不同' }, token }), /预览/)
    const child = create(fork).lines[1].book
    assert.deepEqual(db.origin(child).anchors, ['opening'])
    const copy = structuredClone(db.head(child).project)
    copy.actions.find((a) => a.id === 'clarify').messages = []
    const updated = db.propose(child, 1, '不发语音', copy)
    db.decide(updated.request, true)
    const result = create({
      kind: 'parallel',
      source,
      other: updated.request,
      name: '甲',
      otherName: '乙',
      chapter: '放学',
      note: '铃响了。',
      requires: ['opening']
    })
    const [first, second] = result.lines.slice(-2).map((l) => db.head(l.book))
    assert.equal(first.through, 4)
    assert.equal(mind({ ...first, world: p.world, branch: '甲' }, '小满').beliefs.邀约对象, '小满')
    assert.equal(mind({ ...second, world: p.world, branch: '乙' }, '小满').beliefs.邀约对象, '夏禾')
    assert.equal(db.head(book).through, 3)
  } finally {
    db.close()
  }
})
test('author map traces pinned versions and receipt times without exposing undelivered messages', () => {
  const db = new Library(':memory:')
  try {
    const p = campus('投影')
    p.storyAnchors = [
      {
        id: 'voice',
        title: '理解邀请',
        strength: 'guided',
        condition: { kind: 'belief', actor: '小满', key: '邀约对象', equals: '小满', at: 4 }
      }
    ]
    db.createBound('a', p)
    const { run } = ctx(db)
    const { book, head } = run('state')
    const next = db.propose(book, 1, '送达', { ...head.project, horizon: 5 })
    db.decide(next.request, true)
    const before = run('lineMap', { request: head.request }),
      after = run('lineMap', { request: next.request })
    assert.equal(before.anchors[0].state, 'pending')
    assert.equal(
      before.receipts.some((m) => m.source === 'clarify'),
      false
    )
    assert.equal(after.anchors[0].state, 'met')
    assert.equal(after.anchors[0].evidence, 'clarify')
    assert.equal(after.receipts.find((m) => m.source === 'clarify').at, 4)
    assert.ok(after.events.find((e) => e.id === 'invite').refs.includes('character:林澈'))
    assert.ok(after.entities.some((n) => n.ref === 'character:小满'))
    db.createBound('private', campus('不同作品'))
    assert.throws(() => run('lineMap', { request: db.head(db.bound('private')).request }))
  } finally {
    db.close()
  }
})
test('sketch compiles a forward graph into an isolated, replayable task and rejects invalid or stale plans', () => {
  const db = new Library(':memory:')
  try {
    db.createBound('a', campus('放学后'))
    const { run, create } = ctx(db)
    const { book, head } = run('state')
    db.bind('b', book)
    const a = {
      key: randomUUID(),
      title: '小满等人',
      actor: '小满',
      at: 5,
      after: 'invite',
      strength: 'guided'
    }
    const b = { key: randomUUID(), title: '说清误会', parent: a.key, at: 7, strength: 'locked' }
    const source = head.request
    const draw = (...nodes) => run('sketchCreate', { plan: { source, intent: '克制', nodes } })
    assert.throws(() => draw(a, { ...b, at: 4 }), /较早/)
    assert.throws(() => draw(a, { ...b, parent: randomUUID() }), /较早/)
    assert.throws(() => draw({ ...a, after: 'missing' }), /不存在/)
    assert.equal(db.tasks(book).length, 0)
    const saved = draw(a, b)
    assert.ok(saved.plan.prompt.includes(saved.task + '@1'))
    assert.equal(run('sketchRead', { source }).sketch.task, saved.task)
    assert.equal(db.sketch('b', book, source), null)
    assert.equal(db.head(book).request, source)
    const draft = candidate(db, book, saved.task, 1)
    assert.equal(draft.project.storyAnchors[1].after, 'beat-' + a.key)
    const ops = [a, b].map((n) => ({
      op: 'event.put',
      item: { id: 'beat-' + n.key, actor: n.actor, at: n.at, after: [n.after ?? 'beat-' + n.parent] }
    }))
    const report = explorePaths(
      draft,
      db.registry,
      7,
      [
        { id: '甲', changes: ops },
        { id: '乙', changes: ops.slice(0, 1) }
      ],
      saved.plan.anchors
    )
    assert.equal(report.paths[0].anchors[1].state, 'met')
    assert.equal(report.paths[1].valid, false)
    const child = create({ ...report.paths[0].recipe, name: '赴约', source, draft: saved.task + '@1' })
      .lines[1]
    assert.equal(db.head(child.book).through, 7)
    assert.equal(db.head(book).through, 3)
    db.decide(db.propose(book, 1, '推进', { ...head.project, horizon: 4 }).request, true)
    assert.throws(() => draw(a), /最新版/)
  } finally {
    db.close()
  }
})
