import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { assessClaims } from '../dist/project/claims.js'

// Generate timed statements, event references, delayed messages and rival
// hypotheses. Only statement assessment is timed, after deterministic replay.
const n = Number(process.argv[2] ?? 5000)
assert.ok(Number.isInteger(n) && n > 0 && n <= 5000)
const actions = []
const claims = []
for (let at = 0; at < n; at++) {
  const delay = at === n - 1 ? 0 : 1
  const value = at % 2 === 1
  const actor = 'w' + (at % 64)
  const event = 'event-' + at
  actions.push({
    id: event,
    at,
    sets: { lit: value },
    messages: [{ to: actor, via: '目击', delay, believes: { lit: value } }]
  })
  const fact = { kind: 'fact', key: 'lit', at, equals: value }
  for (const [suffix, test] of [
    ['fact', fact],
    ['rival', { ...fact, equals: !value }],
    ['heard', { ...fact, kind: 'belief', actor, at: at + delay }],
    ['action', { kind: 'event', from: at, before: at + 1, event }]
  ])
    claims.push({ id: suffix + at, text: '灯火', at, status: 'hypothesis', test })
}
const view = evaluate({ ...blank('灯塔'), domains: { lit: [true, false] }, actions, claims, horizon: n - 1 })
const start = performance.now()
const results = assessClaims(view)
const elapsedMs = Math.round(performance.now() - start)
assert.equal(results.length, n * 4)
for (let i = 0; i < results.length; i++) {
  const r = results[i]
  const tick = Math.floor(i / 4)
  assert.equal(r.result.state, i % 4 === 1 ? 'violated' : 'met')
  assert.equal(r.result.evidence, 'event-' + tick)
  assert.equal(r.alternatives.length, i % 4 < 2 ? 1 : 0)
}
console.log(JSON.stringify({ events: n, statements: results.length, elapsedMs }))
