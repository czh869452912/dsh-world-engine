import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, plan, forecast } from '@czh869452912/dsh-world-engine/engine'
function example() {
  const goal = (id, stage, priority) => ({
    id,
    actor: '罗',
    target: { [id]: true },
    priority,
    at: 1,
    until: 9,
    motive: { id: '查明', thread: '调查', stage }
  })
  return {
    world: '港',
    branch: '主',
    domains: { 查账: [true, false], 交卷: [true], 避雨: [true] },
    actions: [],
    goals: [
      goal('交卷', 2, 100),
      goal('查账', 1, 1),
      { ...goal('避雨', 1, 5), motive: { id: '自保', thread: '风暴', stage: 1 } }
    ],
    rules: ['交卷', '查账', '避雨'].map((id) => ({ id, actor: '罗', needs: {}, sets: { [id]: true } }))
  }
}
test('motives compete for one turn per actor, lock later stages, retain completed milestones and causal links', () => {
  const w = example()
  w.actions.push({
    id: '复原',
    at: 5,
    sets: { 查账: false },
    messages: [{ to: '罗', via: '目击', believes: { 查账: false } }]
  })
  const run = advance(w, 10)
  assert.deepEqual(
    run.events.map((e) => e.goal ?? e.id),
    ['避雨', '查账', '交卷', '复原']
  )
  assert.equal(plan(w, run.events, w.goals[0], 2).state, 'locked')
  assert.equal(plan(w, run.events, w.goals[1], 10).state, 'satisfied')
  assert.equal(run.events[2].decision.previous, run.events[1].id)
  assert.ok(run.events[2].informedBy.includes(run.events[1].id))
  assert.equal(forecast(w, 2, 8).events[0].goal, '交卷')
  assert.deepEqual(advance(w, 10, { from: advance(w, 2) }), run)
})
test('confirmation uses actor evidence and missing, duplicate or mixed-actor stages fail validation', () => {
  const w = example()
  w.actions.push({ id: '外报', at: 0, messages: [{ to: '罗', via: '密信', believes: { 查账: true } }] })
  const run = advance(w, 6)
  assert.equal(run.events[2].decision.rule, '确认目标')
  assert.deepEqual(run.events[2].informedBy, ['外报'])
  assert.equal(run.events[3].goal, '交卷')
  w.goals[0].motive.stage = 3
  assert.throws(() => advance(w, 10), /Missing motive/)
  w.goals[0].motive.stage = 1
  assert.throws(() => advance(w, 10), /Invalid motive/)
  w.goals[0].motive.stage = 2
  w.goals[0].actor = '乙'
  assert.throws(() => advance(w, 10), /Invalid motive/)
})
test('failed and partial plans never unlock the next stage', () => {
  const w = example()
  w.domains.借钥 = [true]
  w.rules[1].needs = { 借钥: true }
  w.rules.push({ id: '借钥', actor: '罗', needs: {}, sets: { 借钥: true } })
  const run = advance(w, 2)
  assert.equal(plan(w, run.events, w.goals[0], 3).state, 'locked')
  w.rules.pop()
  assert.ok(!advance(w, 8).events.some((e) => e.goal === '交卷'))
})
