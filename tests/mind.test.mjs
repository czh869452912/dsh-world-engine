import { livingHarbor } from '../dist/sample/harbor.js'
import { compare } from '../dist/project/changes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, mind, observe, plan, forecast } from '@czh869452912/dsh-world-engine/engine'
import { blank, evaluate } from '../dist/project/schema.js'

function memory(delta, delay = 0, note = '如约送到') {
  return { to: '阿青', via: '亲历', delay, memory: { note, trust: { person: '周叔', delta } } }
}
function project() {
  const s = blank('渡口')
  s.horizon = 8
  s.actions = [
    {
      id: '内部证据',
      at: 0,
      messages: [
        memory(90, 1),
        memory(40, 2),
        memory(-30, 2),
        memory(-90, 4, '发现假印'),
        { ...memory(-70), to: '旁人', memory: { note: '绝密' } }
      ]
    }
  ]
  return s
}
test('delivered memories persist privately and group concurrent changes by delivery time', () => {
  const s = project(),
    r = advance(s, 8)
  assert.deepEqual(mind(r, '阿青', 0).memories, [])
  assert.equal(mind(r, '阿青', 1).trust[0].score, 90)
  assert.equal(mind(r, '阿青', 2).trust[0].score, 100)
  assert.equal(mind(r, '阿青').trust[0].score, 10)
  assert.equal(mind(r, '阿青').memories.length, 4)
  assert.doesNotMatch(JSON.stringify([observe(r, '阿青', 2), mind(r, '阿青', 2)]), /假印|内部证据|绝密/)
  assert.deepEqual(mind(r, '周叔').trust, [])
  assert.deepEqual(mind(JSON.parse(JSON.stringify(r)), '阿青'), mind(r, '阿青'))
  const copy = mind(r, '阿青')
  copy.memories[0].trust.delta = 0
  assert.equal(mind(r, '阿青', 1).trust[0].score, 90)
  assert.deepEqual(evaluate(s).events, r.events)
  s.actions[0].messages.reverse()
  assert.deepEqual(mind(advance(s, 8), '阿青').trust, mind(r, '阿青').trust)
})
test('trust deltas and recollections are validated before replay', () => {
  for (const m of [memory(101), memory(-1.5), memory(5, 0, ' ')]) {
    const s = project()
    s.actions[0].messages = [m]
    assert.throws(() => advance(s, 8), /Invalid memory/)
    assert.throws(() => evaluate(s))
  }
})
function journey() {
  const p = project()
  const actor = '阿青'
  p.domains = { 位置: ['码头', '彼岸'] }
  p.actions = [{ id: '回忆', at: 0, messages: [memory(60), memory(-80, 2, '假印')] }]
  p.goals = [{ id: '赴约', actor, at: 1, until: 6, target: { 位置: '彼岸' } }]
  p.rules = [
    { id: '下山', actor, needs: {}, sets: { 位置: '码头' } },
    {
      id: '搭周叔的船',
      actor,
      needs: { 位置: '码头' },
      sets: { 位置: '彼岸' },
      trust: { person: '周叔', min: 40 }
    },
    { id: '搭渡轮', actor, needs: { 位置: '码头' }, sets: { 位置: '彼岸' }, cost: 3 }
  ]
  return p
}
test('a late recollection changes the second step with traceable evidence', () => {
  const p = journey()
  const r = advance(p, 8)
  assert.deepEqual(r.events[1].decision.steps, ['下山', '搭周叔的船'])
  assert.equal(r.events[2].decision.rule, '搭渡轮')
  assert.equal(r.events[2].decision.trust[0].score, -20)
  assert.ok(r.events[2].informedBy.includes('回忆'))
  assert.deepEqual(advance(p, 8, { from: advance(p, 1) }), r)
  assert.deepEqual(evaluate(p).events, r.events)
  p.actions[0].messages[1].to = '旁人'
  assert.equal(advance(p, 8).events[2].decision.rule, '搭周叔的船')
})
test('trust can suspend and resume a goal, withdrawal survives restored trust and rules out expiry', () => {
  const p = journey(),
    g = p.goals[0]
  g.trust = { person: '周叔', min: 30 }
  g.withdraw = { via: '退信' }
  p.actions[0].messages.push(memory(60, 4))
  const r = advance(p, 8)
  assert.equal(plan(p, r.events, g, 2).state, 'suspended')
  assert.equal(r.events[2].at, 4)
  assert.equal(r.events[2].decision.rule, '搭周叔的船')
  p.actions[0].messages.push({ to: '阿青', via: '退信', delay: 3 })
  const cancelled = advance(p, 8)
  assert.equal(cancelled.events.length, 2)
  assert.equal(plan(p, cancelled.events, g, 7).state, 'withdrawn')
  assert.equal(forecast(p, 4, 9).at, null)
  assert.deepEqual(evaluate(p).events, cancelled.events)
  g.trust.min = 101
  assert.throws(() => advance(p, 8), /Invalid trust/)
})
test('same signal in the harbor, differing trust and no disclosure to the protagonist', () => {
  const s = livingHarbor()
  const original = advance(s, 16)
  const patch = s.actions.find((a) => a.id === 'hide').messages[0]
  patch.memory = { note: '封条上的字迹明显是伪造的。', trust: { person: '值夜人', delta: -60 } }
  const alternate = advance(s, 16)
  assert.equal(original.events.find((e) => e.decision).decision.rule, '查档')
  assert.equal(alternate.events.find((e) => e.decision).decision.rule, '独自核查')
  assert.deepEqual(mind(original, '沈澄'), mind(alternate, '沈澄'))
  assert.equal(mind(alternate, '罗岚', 8).trust[0].score, 40)
  assert.equal(mind(alternate, '罗岚', 9).trust[0].score, -20)
})
test('review catches trust changes even if no new event occurs', () => {
  const s = project()
  const before = evaluate({ ...s, horizon: 3 }),
    after = evaluate({ ...s, horizon: 4 })
  const diff = compare(before, after)
  assert.equal(diff.events.length, 0)
  assert.equal(diff.trust[0].before.score, 100)
  assert.equal(diff.trust[0].after.score, 10)
  assert.equal(diff.trust[0].after.actor, '阿青')
})
