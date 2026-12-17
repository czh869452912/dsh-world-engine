import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, snapshot, plan } from '@czh869452912/dsh-world-engine/engine'
const actor = '渡鸦'
export function fixture() {
  const facts = { 位置: '岸', 桥: '通' }
  return {
    world: '航行',
    branch: '一',
    domains: { 位置: ['岸', '岛', '山', '对岸'], 桥: ['通', '断'] },
    actions: [
      {
        id: 'origin',
        at: 0,
        sets: { ...facts, 桥: '断' },
        messages: [{ to: actor, via: '旧地图', believes: facts }]
      }
    ],
    goals: [{ id: '过河', actor, at: 1, until: 6, target: { 位置: '对岸' } }],
    rules: [
      {
        id: '过桥',
        actor,
        needs: facts,
        sets: { 位置: '对岸' },
        onFailure: { messages: [{ to: actor, via: '目击', believes: { 桥: '断' } }] }
      },
      { id: '上山', actor, needs: { 位置: '岸' }, sets: { 位置: '山' } },
      { id: '滑翔', actor, needs: { 位置: '山' }, sets: { 位置: '对岸' } }
    ]
  }
}
test('plans from beliefs, discovers failure and replans from observed evidence', () => {
  const s = fixture(),
    r = advance(s, 9)
  assert.deepEqual(
    r.events.slice(1).map((e) => e.decision.steps),
    [['过桥'], ['上山', '滑翔'], ['滑翔']]
  )
  assert.equal(r.events[1].status, 'failed')
  assert.equal(snapshot(r).get('位置').value, '对岸')
  assert.equal(plan(s, r.events, s.goals[0], 10).state, 'satisfied')
  assert.deepEqual(advance(s, 9, { from: advance(s, 9, { budget: 2 }) }), r)
})
test('rules change choices, expiry and pauses prevent progress', () => {
  const s = fixture()
  s.rules[0].cost = 9
  assert.equal(advance(s, 6).events[1].decision.rule, '上山')
  s.goals[0].paused = true
  assert.equal(advance(s, 6).events.length, 1)
  s.goals[0].paused = false
  s.goals[0].until = 1
  assert.equal(advance(s, 6).events.length, 2)
})
