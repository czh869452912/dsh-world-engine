import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { assessAnchors } from '../dist/project/anchors.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { query } from '../dist/knowledge/query.js'
import { Library } from '../dist/project/store.js'
const anchor = {
  id: 'receipt',
  title: '封港前原件交付',
  strength: 'locked',
  condition: { kind: 'event', sets: { 持有: '听证官' }, before: 20 }
}
function book(at = 19) {
  const p = blank('听证')
  p.domains = { 持有: ['听证官', '阿澜'] }
  p.actions = [
    {
      id: 'hand',
      actor: '青禾',
      at,
      sets: { 持有: '听证官' },
      messages: [{ to: '阿澜', via: '传信', delay: 1, believes: { 持有: '听证官' } }]
    }
  ]
  p.horizon = 20
  return p
}
test('anchors do not schedule actions and only successful receipts within the window count', () => {
  const p = book()
  const base = evaluate(p)
  const v = applyBatch(p, [{ op: 'anchor.put', item: anchor }], 'test')
  assert.deepEqual(base.events, v.events)
  assert.equal(p.storyAnchors, undefined)
  assert.equal(assessAnchors(v, 18)[0].state, 'pending')
  assert.equal(assessAnchors(v)[0].evidence, 'hand')
  assert.equal(query(v, { type: 'anchor', state: 'met' }).results.length, 1)
  const late = evaluate({ ...book(20), storyAnchors: [anchor] })
  assert.equal(validate(late, []).ok, false)
  const failed = book()
  failed.actions[0].needs = { 持有: '阿澜' }
  assert.equal(validate(evaluate({ ...failed, storyAnchors: [anchor] }), []).ok, false)
})
test('a receipt, current holder, character belief and prohibition can have different verdicts', () => {
  const p = book()
  p.actions.push({ at: 20, id: 'return', sets: { 持有: '阿澜' } })
  const a = { kind: 'belief', actor: '阿澜', key: '持有', equals: '听证官', at: 19 }
  const v = evaluate({
    ...p,
    storyAnchors: [
      anchor,
      ...[
        a,
        { ...a, at: 20 },
        { kind: 'fact', key: '持有', equals: '听证官', at: 20 },
        { kind: 'event', forbid: true, event: 'return', before: 21 }
      ].map((condition, i) => ({ id: 'q' + i, title: '核查', condition })),
      { ...anchor, id: 'conditional', after: 'missing' }
    ]
  })
  assert.deepEqual(
    assessAnchors(v).map((a) => a.state),
    ['met', 'unknown', 'met', 'violated', 'violated', 'dormant']
  )
  assert.equal(validate(v, []).ok, true)
})
test('direct approval replays hard constraints and requires explicit author confirmation for weakening', () => {
  const db = new Library(':memory:')
  try {
    db.createBound('s', { ...book(), storyAnchors: [anchor] })
    const id = db.bound('s')
    const bad = db.propose(id, 1, '迟到', { ...book(20), storyAnchors: [anchor] })
    assert.throws(() => db.decide(bad.request, true), /锚点/)
    const removed = db.propose(id, 1, '改动', book(20))
    assert.throws(() => db.decide(removed.request, true), /单独确认/)
    assert.equal(db.head(id).base, 0)
    db.decide(removed.request, true, undefined, true)
    assert.equal(db.head(id).base, 1)
  } finally {
    db.close()
  }
})
