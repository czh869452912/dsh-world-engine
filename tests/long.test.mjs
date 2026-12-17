import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, snapshot } from '@czh869452912/dsh-world-engine/engine'
test('10k events across 1000 people survive incremental replay and a late prerequisite', () => {
  const actions = Array.from({ length: 10000 }, (_, i) => ({
    id: 'ev' + i,
    actor: '人' + (i % 1000),
    at: Math.floor(i / 5),
    sets: { ['地点' + (i % 5)]: !!(i % 2) }
  }))
  const domains = Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['地点' + i, [true, false]]))
  actions.push({ id: 'late', at: 0, after: ['ev9999'] })
  const world = { world: 'long', branch: 'main', domains, actions }
  const mid = advance(world, 2001, { budget: 1000 })
  const end = advance(world, 2001, { from: mid })
  assert.equal(end.events.length, 10001)
  assert.equal(end.events.at(-1).at, 2000)
  assert.equal(snapshot(end).get('地点4').source, 'ev9999')
  assert.deepEqual(end.events, advance(world, 2001).events)
})
