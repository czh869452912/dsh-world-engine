import { blank } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { query } from '../dist/knowledge/query.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, forecast, observe } from '@czh869452912/dsh-world-engine/engine'
function world() {
  const policy = { gains: { 守信: 40 }, fears: { 失船: 10 }, target: { 救人: true } }
  return {
    world: '渡',
    branch: '正',
    domains: { 涨潮: [true, false], 救人: [true], 上岸: [true] },
    actions: [
      {
        id: '潮',
        at: 0,
        sets: { 涨潮: true },
        messages: [{ to: '叶', via: '号声', delay: 3, believes: { 涨潮: true } }]
      },
      { id: '救援', actor: '叶', at: 1, until: 9, expects: { 涨潮: true }, policy },
      {
        id: '避险',
        actor: '叶',
        at: 1,
        until: 9,
        expects: { 涨潮: true },
        policy: { gains: { 安全: 20 }, fears: {}, target: { 上岸: true } }
      }
    ],
    rules: [
      { id: '出船', actor: '叶', needs: {}, sets: { 救人: true } },
      { id: '返港', actor: '叶', needs: {}, sets: { 上岸: true } }
    ]
  }
}
test('delivered evidence creates goals, fear changes priority and red lines block decisions', () => {
  const w = world(),
    run = advance(w, 9)
  assert.deepEqual(
    run.events.map((e) => e.at),
    [0, 3, 4]
  )
  assert.deepEqual(
    run.events.map((e) => e.goal),
    [undefined, '救援', '避险']
  )
  assert.deepEqual(run.events[1].informedBy, ['潮'])
  assert.equal(run.events[1].decision.assessment.score, 30)
  assert.equal(forecast(w, 2, 8).events[0].goal, '救援')
  assert.deepEqual(advance(w, 9, { from: advance(w, 3) }), run)
  assert.deepEqual(observe(run, '旁人'), [])
  w.actions[1].policy.fears.失船 = 30
  assert.equal(advance(w, 3).events[1].goal, '避险')
  w.actions[1].policy.veto = '不得出船'
  assert.equal(advance(w, 10).events.length, 2)
  w.actions[0].messages = []
  assert.equal(advance(w, 10).events.length, 1)
})
test('a policy response competes with personal goals for the same turn', () => {
  const w = world()
  w.actions.push({
    id: '答复',
    at: 1,
    until: 6,
    actor: '叶',
    policy: { notice: '潮', gains: { 答复: 60 }, fears: {} },
    messages: [{ to: '黎', via: '回信' }]
  })
  const run = advance(w, 9)
  assert.deepEqual(
    run.events.map((e) => e.at),
    [0, 3, 4, 5]
  )
  assert.equal(run.events[1].id, '答复')
  assert.deepEqual(run.events[1].informedBy, ['潮'])
  assert.deepEqual(advance(w, 9, { from: advance(w, 2) }), run)
})
test('a mandate adds faction priorities, respects individual limits and validates tenure', () => {
  const base = blank('港')
  const w = world()
  Object.assign(base, { actions: w.actions.slice(0, 1), rules: w.rules, domains: w.domains, horizon: 3 })
  const ops = [
    {
      op: 'faction.put',
      item: { id: '船会', purpose: '救人', members: [{ actor: '叶', role: '船主', until: 9 }] }
    },
    { op: 'profile.put', item: { id: '叶', values: { 救人: 10 }, fears: { 风暴: 15 }, limits: [] } },
    { op: 'profile.put', item: { id: 'faction:船会', values: { 救人: 25 }, fears: {}, limits: [] } },
    {
      op: 'drive.put',
      item: {
        id: '下水',
        actor: '叶',
        faction: '船会',
        at: 1,
        until: 9,
        when: { 涨潮: true },
        target: { 救人: true },
        benefits: ['救人'],
        risks: ['风暴']
      }
    }
  ]
  const result = applyBatch(base, ops, 'v')
  assert.equal(result.events.at(-1).decision.assessment.score, 20)
  assert.equal(query(result, { type: 'drive', at: 2 }).results[0].state, 'unaware')
  assert.ok(validate(result, [{ kind: 'drive', id: '下水', state: 'satisfied' }]).ok)
  ops[1].item.limits = ['风暴']
  assert.ok(validate(applyBatch(base, ops, 'v'), [{ kind: 'drive', id: '下水', state: 'veto' }]).ok)
  ops[3].item.until = 10
  assert.throws(() => applyBatch(base, ops, 'v'), /任期/)
})
