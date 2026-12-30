import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { beliefs, snapshot } from '../dist/engine/index.js'
import { evidenceIndex, firstAtOrAfter } from '../dist/engine/evidenceIndex.js'

test('indexed facts and actor views match independent history reads through tied and delayed delivery', () => {
  const actions = Array.from({ length: 40 }, (_, i) => ({
    id: 'signal-' + i,
    at: i * 2,
    sets: { level: i % 4, open: i % 2 === 0 },
    messages: [
      { to: 'a', via: '人声', delay: 3, believes: { level: i % 4 } },
      { to: 'a', via: '回信', delay: 1, believes: { level: i % 4, open: false } },
      { to: 'a', via: '抄本', delay: 1, believes: { level: i % 4, open: false } },
      { to: 'b', via: '风声', delay: i % 5, believes: { level: i % 4, open: i % 3 === 0 } }
    ]
  }))
  const p = { ...blank('灯塔'), domains: { level: [0, 1, 2, 3], open: [false, true] }, actions, horizon: 84 }
  const view = evaluate(p)
  const log = { ...view, world: p.world, branch: p.branch }
  const index = evidenceIndex(log, view.events)
  assert.equal(index.belief('a', 'level', 3), undefined)
  assert.equal(index.belief('a', 'level', 81).value, 3)
  assert.throws(() => index.fact('open', 85), /Outside/)
  for (let at = view.through; at >= 0; at--) {
    const i = view.events.findIndex((e) => e.at >= at)
    assert.equal(firstAtOrAfter(view.events, at), i < 0 ? view.events.length : i)
    const facts = snapshot(log, at)
    for (const key of ['level', 'open', 'absent']) assert.deepEqual(index.fact(key, at), facts.get(key))
    for (const actor of ['a', 'b', 'c']) {
      const expected = beliefs(view.events, actor, at)
      for (const key of ['level', 'open', 'absent'])
        assert.deepEqual(index.belief(actor, key, at), expected.get(key))
    }
  }
})
