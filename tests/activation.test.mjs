import { livingHarbor } from '../dist/sample/harbor.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { forecast, advance, plan, observe, explain } from '@czh869452912/dsh-world-engine/engine'
import { blank, evaluate } from '../dist/project/schema.js'
function scenario() {
  const actor = '守灯人'
  return {
    ...blank('雾港'),
    horizon: 8,
    domains: { 潮位: ['高', '低'], 灯: ['亮', '灭'] },
    actions: [
      { id: '暗号', at: 1, messages: [{ to: actor, via: '钟声', delay: 3, believes: { 潮位: '高' } }] }
    ],
    goals: [
      {
        id: '引航',
        actor,
        at: 1,
        until: 6,
        trigger: { via: '钟声', believes: { 潮位: '高' } },
        target: { 灯: '亮' }
      }
    ],
    rules: [{ id: '点灯', actor, needs: {}, uses: ['火种'], sets: { 灯: '亮' } }]
  }
}
test('message activates a goal only for its recipient, with replayable provenance', () => {
  const s = scenario()
  const run = advance(s, 8)
  assert.equal(plan(s, run.events, s.goals[0], 3).state, 'dormant')
  assert.deepEqual(
    run.events.map((e) => e.at),
    [1, 4]
  )
  assert.deepEqual(run.events[1].decision.activation, { source: '暗号', delivered: 4 })
  assert.deepEqual(
    explain(run, run.events[1].id).map((e) => e.id),
    run.events.map((e) => e.id)
  )
  assert.deepEqual(observe(run, '船长'), [])
  assert.deepEqual(advance(s, 8, { from: JSON.parse(JSON.stringify(advance(s, 3))) }), run)
  assert.deepEqual(evaluate(s).events, run.events)
  for (const change of [{ to: '船长' }, { via: '笛声' }, { believes: { 潮位: '低' } }, { delay: 6 }]) {
    const copy = scenario()
    Object.assign(copy.actions[0].messages[0], change)
    const r = advance(copy, 8)
    assert.equal(r.events.length, 1)
    assert.equal(plan(copy, r.events, copy.goals[0], 9).state, 'expired')
  }
})
test('immediate deliveries take effect on the next decision, busy resources can be retried', () => {
  const s = scenario()
  s.actions[0].messages[0].delay = 0
  s.actions.push({ id: '借用', at: 2, uses: ['火种'] })
  const r = advance(s, 8)
  const attempts = r.events.filter((e) => e.goal)
  assert.deepEqual(
    attempts.map((e) => [e.at, e.status]),
    [
      [2, 'failed'],
      [3, 'success']
    ]
  )
  assert.equal(attempts[0].issues[0].kind, 'busy')
  assert.deepEqual(advance({ ...s, actions: s.actions.reverse() }, 8).events, r.events)
})
test('forecast stops at the first complete round and retains deliveries without actions', () => {
  const s = scenario()
  s.actions.push({ id: '敲门', at: 4 }, { id: '迟到', at: 5 })
  const original = structuredClone(s)
  const future = forecast(s, 1, 8)
  assert.deepEqual([future.at, future.advance], [4, 3])
  assert.deepEqual(future.events, advance(s, 4).events.slice(1))
  assert.equal(future.deliveries[0].source, '暗号')
  assert.deepEqual(s, original)
  assert.equal(forecast(s, 1, 3).at, null)
  assert.equal(forecast(s, 4, 7).at, 5)
  const idle = scenario()
  idle.rules = []
  const delivery = forecast(idle, 1, 8)
  assert.equal(delivery.at, 4)
  assert.equal(delivery.events.length, 0)
  assert.deepEqual(forecast(idle, 4, 8).expired, ['引航'])
  assert.equal(forecast(idle, 7, 999999).at, null)
  assert.throws(() => forecast(idle, 7, 7))
  assert.throws(() => forecast(idle, 1, 4, 0))
})
test('stopping on an event preserves simultaneous events and resume equivalence', () => {
  const s = scenario()
  s.actions.push({ id: '同时', at: 1 })
  const stopped = advance(s, 8, { stopAtEvent: true })
  assert.equal(stopped.events.length, 2)
  assert.equal(stopped.through, 1)
  assert.deepEqual(advance(s, 8, { from: stopped }), advance(s, 8))
})
test('a hidden report drives two actors without advancing the protagonist’s knowledge', () => {
  const s = livingHarbor()
  const run = advance(s, 16)
  assert.deepEqual(
    run.events.filter((e) => e.decision).map((e) => [e.at, e.actor, e.decision.rule]),
    [
      [9, '罗岚', '查档'],
      [10, '罗岚', '锁入铁柜'],
      [12, '陆七', '发出撤离信号']
    ]
  )
  assert.deepEqual(observe(run, '沈澄', 16), observe(run, '沈澄', 8))
  assert.equal(forecast(s, 8, 16).at, 9)
  assert.equal(forecast(s, 10, 16).at, 12)
  s.actions.find((a) => a.id === 'hide').messages = []
  assert.equal(forecast(s, 8, 12).at, null)
  assert.equal(
    advance(s, 16).events.some((e) => e.decision),
    false
  )
})
