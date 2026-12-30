import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeProjects } from '../dist/project/merge.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { reviewMerge } from '../dist/project/versionReview.js'
import { Library } from '../dist/project/store.js'

const seed = () => ({
  ...blank('小镇'),
  entities: [{ kind: 'character', id: 'lan', name: '兰', profile: { 性别: '女', 身份: '店主' } }]
})
const passage = (id) => ({ id, version: 'v1', text: id, reveals: [], event: 'a' })
test('three-way merge commutes for separate fields, keeps object identity and rejects edit/delete ambiguity', () => {
  const p = seed(),
    a = seed(),
    b = seed()
  a.entities[0].profile.年龄 = 30
  b.entities[0].aliases = ['蓝']
  b.entities[0].profile.身份 = '船长'
  const m = mergeProjects(p, a, b)
  assert.equal(m.unresolved, 0)
  assert.deepEqual(m.project.entities[0].profile, { 性别: '女', 身份: '船长', 年龄: 30 })
  assert.deepEqual(m.project, mergeProjects(p, b, a).project)
  assert.equal(p.entities[0].profile.身份, '店主')
  const gone = { ...p, entities: [] }
  const clash = mergeProjects(p, a, gone)
  assert.deepEqual(clash.conflicts[0].path, ['entities', 'character:lan'])
  const resolved = mergeProjects(p, a, gone, { [clash.conflicts[0].key]: 'incoming' })
  assert.equal(resolved.unresolved, 0)
  assert.deepEqual(resolved.project.entities, [])
  assert.throws(() => mergeProjects(p, a, b, { stale: 'local' }), /冲突已变化/)
})
test('prose is version-atomic and simultaneous insertions require an explicit order without dropping either row', () => {
  const p = { ...seed(), passages: ['a', 'b'].map(passage) }
  const a = { ...p, passages: ['a', 'x', 'b'].map(passage) },
    b = { ...p, passages: ['a', 'y', 'b'].map(passage) }
  const c = mergeProjects(p, a, b)
  assert.equal(c.unresolved, 1)
  for (const choice of ['local', 'incoming']) {
    const merged = mergeProjects(p, a, b, { [c.conflicts[0].key]: choice })
    assert.deepEqual(
      merged.project.passages.map((r) => r.id),
      choice === 'local' ? ['a', 'x', 'y', 'b'] : ['a', 'y', 'x', 'b']
    )
  }
  const left = structuredClone(p),
    right = structuredClone(p)
  left.passages[0].text = '新正文'
  right.passages[0].version = 'v2'
  assert.equal(mergeProjects(p, left, right).unresolved, 1)
})
test('the final candidate counts reorderings separately from edits, insertions and deletions', () => {
  const order = (...ids) => ({ ...seed(), passages: ids.map(passage) })
  const base = order('a', 'b', 'c')
  const incoming = order('c', 'b', 'a')
  const moves = (ids) => ids.map((id) => ['passages', id, '(order)'])
  assert.deepEqual(mergeProjects(base, base, incoming).changed, moves(['c', 'a']))
  assert.deepEqual(mergeProjects(base, incoming, incoming).changed, [])
  const edit = order('x', 'a', 'c')
  edit.passages[1].text = '修改'
  assert.deepEqual(mergeProjects(base, base, edit).changed, [
    ['passages', 'a'], ['passages', 'b'], ['passages', 'x']
  ])
  const local = order('a', 'c', 'b')
  const clash = mergeProjects(base, local, incoming)
  assert.equal(clash.unresolved, 1)
  assert.deepEqual(clash.changed, [])
  const key = clash.conflicts[0].key
  assert.deepEqual(mergeProjects(base, local, incoming, { [key]: 'local' }).changed, [])
  const resolved = mergeProjects(base, local, incoming, { [key]: 'incoming' })
  assert.equal(resolved.unresolved, 0)
  assert.deepEqual(resolved.project.passages, incoming.passages)
  assert.deepEqual(resolved.changed, moves(['c', 'b', 'a']))
})

test('a clean textual merge can invalidate a response or reveal that prose used a quote before delivery', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const initial = {
    ...seed(),
    horizon: 10,
    actions: [
      { id: 'send', at: 1, messages: [{ to: 'lan', via: '信', memory: { note: '北站的钟曾在夜间响起' } }] },
      { id: 'read', at: 3, actor: 'lan' }
    ]
  }
  db.createBound('owner', initial)
  const book = db.bound('owner')
  const ancestor = db.head(book)
  const left = structuredClone(initial),
    right = structuredClone(initial)
  left.passages = [{ ...passage('last'), event: 'read', text: '她念道「北站的钟曾在夜间响起」。' }]
  const current = db.decide(db.propose(book, 1, '正文', left).request, true)
  right.actions[0].messages[0].delay = 5
  const result = reviewMerge(db, ancestor, current, evaluate(right))
  assert.equal(result.summary.unresolved, 0)
  assert.equal(result.summary.checks.earlyQuotes[0].passage, 'last')
  assert.equal(result.summary.checks.earlyQuotes[0].delivered, 6)
  const linked = structuredClone(left)
  linked.actions[1].response = { source: 'send', via: '信', delivered: 1, reason: '读到来信' }
  const approved = db.decide(db.propose(book, 2, '登记回应', linked).request, true)
  const conflict = reviewMerge(db, ancestor, approved, evaluate(right))
  assert.equal(conflict.summary.unresolved, 0)
  assert.equal(conflict.summary.checks.ok, false)
  assert.ok(conflict.summary.checks.responses.length)
})
