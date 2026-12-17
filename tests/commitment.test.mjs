import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, assess, history } from '@czh869452912/dsh-world-engine/engine'

const actor = '舟娘'
function crossing() {
  const signal = {
    id: '救援',
    at: 1,
    until: 8,
    actor,
    expects: { 旗: true },
    policy: {
      target: { 送达: true },
      gains: { 守诺: 70 },
      fears: {},
      commitment: { thread: '渡河', milestones: [{ 离岸: true }], withdrawVia: '撤回' }
    }
  }
  const rule = (id, needs, sets, options = {}) => ({ id, actor, needs, sets, ...options })
  return {
    world: '渡口',
    branch: '主线',
    domains: { 旗: [true, false], 离岸: [true], 海图: [true], 送达: [true] },
    actions: [
      signal,
      { id: '求救', at: 0, messages: [{ to: actor, via: '瞭望', believes: { 旗: true } }] },
      { id: '落旗', at: 1, messages: [{ to: actor, via: '瞭望', believes: { 旗: false } }] },
      {
        id: '假账',
        at: 1,
        messages: [
          {
            to: actor,
            via: '商会',
            delay: 2,
            memory: { note: '向导收了两笔钱', trust: { person: '向导', delta: -50 } }
          }
        ]
      }
    ],
    rules: [
      rule('解缆', {}, { 离岸: true }),
      rule('取图', { 离岸: true }, { 海图: true }),
      rule('跟随向导', { 海图: true }, { 送达: true }, { trust: { person: '向导', min: 0 } }),
      rule('绕行', { 海图: true }, { 送达: true }, { cost: 3 })
    ]
  }
}
const attempts = (run) => run.events.filter((e) => e.goal === '救援')
test('an active pursuit survives loss of its trigger, reroutes on delayed distrust and replays identically', () => {
  const w = crossing(),
    run = advance(w, 9),
    [leave, map, arrive] = attempts(run)
  assert.deepEqual(
    attempts(run).map((e) => e.decision.rule),
    ['解缆', '取图', '绕行']
  )
  assert.equal(map.decision.pursuit.stage, 2)
  assert.equal(map.decision.steps[1], '跟随向导')
  assert.equal(arrive.decision.pursuit.changedFrom, '跟随向导')
  assert.ok(arrive.informedBy.includes('假账'))
  assert.ok(map.informedBy.includes(leave.id))
  assert.equal(assess(w.actions[0], run.events, 9).state, 'satisfied')
  history(run)
  assert.deepEqual(advance(w, 9, { from: advance(w, 2) }), run)
  w.actions.pop()
  assert.equal(attempts(advance(w, 9)).at(-1).decision.rule, '跟随向导')
  delete w.actions[0].policy.commitment
  assert.equal(attempts(advance(w, 9)).length, 1)
})
test('withdrawal stops a commitment on receipt, a trust gate only pauses until recovery', () => {
  const w = crossing()
  w.actions.push({ id: '召回', at: 1, messages: [{ to: actor, via: '撤回', delay: 2 }] })
  const cancelled = advance(w, 7)
  assert.equal(attempts(cancelled).length, 2)
  assert.equal(assess(w.actions[0], cancelled.events, 7).state, 'withdrawn')
  w.actions.pop()
  w.actions[0].policy.trust = { person: '向导', min: 0 }
  w.actions.push({
    id: '澄清',
    at: 2,
    messages: [
      { to: actor, via: '商会', delay: 3, memory: { note: '退还重款', trust: { person: '向导', delta: 50 } } }
    ]
  })
  assert.deepEqual(
    attempts(advance(w, 7)).map((e) => e.at),
    [1, 2, 5]
  )
})
test('invalid milestones cannot bypass fact domain validation', () => {
  const w = crossing()
  w.actions[0].policy.commitment.milestones = [{ 离岸: false }]
  assert.throws(() => advance(w, 4), /Invalid value/)
})
test('a failed last step is not a completed milestone', () => {
  const w = crossing()
  w.domains.船 = [true, false]
  w.actions[1].sets = { 船: false }
  w.actions[1].messages[0].believes.船 = true
  w.rules[0].needs = { 船: true }
  const run = advance(w, 5),
    [attempt] = attempts(run)
  assert.equal(attempt.status, 'failed')
  assert.equal(attempt.decision.pursuit.completed, false)
  assert.equal(assess(w.actions[0], run.events, 5).pursuit.stage, 1)
})
