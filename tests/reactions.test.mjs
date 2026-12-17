import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, forecast, observe, mind, explain } from '@czh869452912/dsh-world-engine/engine'
function world(value = true) {
  return {
    world: '港',
    branch: '主',
    domains: { 开港: [true, false], 密码: ['暗'] },
    actions: [
      {
        id: '甲',
        at: 0,
        sets: { 开港: false },
        messages: [
          { to: '罗', via: '耳闻', delay: 2, believes: { 开港: true, 密码: '暗' }, memory: { note: '秘密' } }
        ]
      },
      {
        id: '转',
        actor: '罗',
        at: 1,
        until: 5,
        reaction: { kind: 'forward', key: '开港', via: '耳闻', channel: '信', delay: 2, to: ['沈'] }
      },
      { id: '乙', at: 5, messages: [{ to: '沈', via: '亲眼', believes: { 开港: value } }] },
      {
        id: '验',
        actor: '沈',
        at: 1,
        until: 8,
        reaction: { kind: 'verify', key: '开港', source: '转', via: '亲眼', reward: 20, penalty: 35 }
      }
    ]
  }
}
test('reports travel with evidence, independent of objective facts, verification adjusts trust once', () => {
  const w = world(),
    run = advance(w, 9)
  assert.deepEqual(
    run.events.map((e) => e.at),
    [0, 2, 5, 6]
  )
  assert.deepEqual(observe(run, '沈', 3), [])
  assert.deepEqual(observe(run, '沈', 4), [{ via: '信', at: 4, beliefs: { 开港: true } }])
  assert.deepEqual(mind(run, '沈').trust, [{ person: '罗', score: 20 }])
  assert.deepEqual(mind(advance(world(false), 9), '沈').trust, [{ person: '罗', score: -35 }])
  assert.deepEqual(
    explain(run, '验').map((e) => e.id),
    ['甲', '转', '乙', '验']
  )
  assert.equal(forecast(w, 2, 9).at, 4)
  for (let n = 0; n <= 9; n++) assert.deepEqual(advance(w, 9, { from: advance(w, n) }), run)
})
test('simultaneous contradictions, stale reports and distrust each suppress transmission', () => {
  for (const mode of ['contradiction', 'stale', 'trust']) {
    const w = world()
    if (mode === 'trust') w.actions[1].reaction.trust = { person: '乙', min: 10 }
    else {
      w.actions[1].at = 4
      w.actions[0].messages.push({
        to: '罗',
        via: '新报',
        delay: mode === 'stale' ? 3 : 2,
        believes: { 开港: false }
      })
    }
    const run = advance(w, 10)
    assert.equal(run.events.find((e) => e.id === '转').status, 'expired')
    assert.deepEqual(mind(run, '沈').trust, [])
  }
})
