import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate } from '../dist/project/schema.js'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { campus } from '../dist/sample/campus.js'
import { tide } from '../dist/sample/tide.js'
import { pact } from '../dist/sample/pact.js'
import { changesAt } from '../dist/knowledge/motion.js'
import { visibleEntries } from '../dist/knowledge/selection.js'

const changes = (v, at, viewer = '') => changesAt(v, visibleEntries(v, at, viewer), at, viewer)
test('delivery is shown at receipt time and without author details in character mode', () => {
  const v = evaluate({ ...campus('校园'), horizon: 5 })
  assert.deepEqual(changes(v, 3), [])
  assert.deepEqual(
    changes(v, 4).map((c) => c.actor),
    ['小满']
  )
  assert.equal(changes(v, 4, '小满')[0].entry.event, undefined)
  assert.deepEqual(changes(v, 4, '林澈'), [])
  assert.deepEqual(changes(v, 5), [])
})
test('the journey shows actual departures and arrivals and the clue requires the manuscript evidence', async () => {
  const app = await openWorld(':memory:')
  try {
    const r = app.db.registry
    const v = evaluate({ ...tide('渡口', r), horizon: 6 }, r)
    assert.equal(changes(v, 2).find((c) => c.kind === 'departure').site, '南渡口')
    assert.equal(changes(v, 5).find((c) => c.kind === 'arrival').site, '雾灯塔')
    const p = pact('盟', r),
      w = evaluate(p, r)
    const ready = (at, viewer = '') => changes(w, at, viewer).some((c) => c.kind === 'promise')
    assert.equal(ready(5), false)
    p.passages.push({ ...p.passages[1], id: 'third', text: '岸哨看向沙洲。' })
    const third = evaluate(p, r)
    assert.ok(changes(third, 5).some((c) => c.kind === 'promise'))
    assert.equal(ready(0), false)
    assert.equal(ready(5, '沈澄'), false)
  } finally {
    await app.close()
  }
})
