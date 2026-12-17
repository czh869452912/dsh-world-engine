import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { authorPulse } from '../dist/project/pulse.js'
import { edition, livingHarbor } from '../dist/sample/harbor.js'

test('trust moves on delivery even without a new event, respects saturation, corrections and removals', () => {
  const p = blank('渡口')
  const message = (delta, delay) => ({
    to: '林',
    via: '亲历',
    delay,
    memory: { note: '凭证', trust: { person: '江', delta } }
  })
  p.actions = [{ id: '信', at: 1, messages: [message(95, 0), message(20, 2), message(-40, 5)] }]
  const start = evaluate({ ...p, horizon: 1 }),
    end = evaluate({ ...p, horizon: 3 })
  assert.deepEqual(authorPulse(start).trust[0].sources, [{ event: '信', at: 1 }])
  const diff = authorPulse(end, start)
  assert.deepEqual(diff.changed, [])
  assert.deepEqual(diff.trust, [
    { actor: '林', person: '江', from: 95, to: 100, sources: [{ event: '信', at: 3 }] }
  ])
  assert.deepEqual(authorPulse(end, end).trust, [])
  p.actions[0].messages = [message(-10, 1)]
  const corrected = evaluate({ ...p, horizon: 3 })
  assert.equal(authorPulse(corrected, end).trust[0].to, -10)
  assert.deepEqual(authorPulse(evaluate(blank('渡口')), corrected).trust, [
    { actor: '林', person: '江', from: -10, to: 0, sources: [] }
  ])
})

test('next passage requires all evidence, a valid seed and an open window', () => {
  const s = livingHarbor(),
    w = edition(s, true)
  const p = { ...blank('港'), ...s, horizon: 8, passages: w.passages.slice(0, 3), promises: w.promises }
  const q = p.promises[0]
  delete q.payoff
  q.earliest = 4
  const clue = () => authorPulse(evaluate(p)).clues[0]
  assert.equal(clue().next, true)
  assert.deepEqual(clue().evidence, [3])
  q.evidence.push(null)
  assert.equal(clue().missing, 1)
  assert.equal(clue().next, false)
  q.evidence.pop()
  q.seed.version = 'invalid'
  assert.equal(clue().next, false)
  assert.equal(clue().priority, 0)
  q.seed.version = '1'
  p.passages.push(w.passages[3])
  assert.equal(clue().priority, 1)
  assert.equal(clue().remaining, 0)
})
