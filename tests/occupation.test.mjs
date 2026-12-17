import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, forecast, snapshot, observe, plan } from '@czh869452912/dsh-world-engine/engine'
function port() {
  return {
    world: '港',
    branch: '主线',
    domains: { 油: [0, 1, 2, 3], 药: [0, 1], 灯: [true] },
    actions: [
      {
        id: '库',
        at: 0,
        sets: { 油: 3, 药: 1 },
        messages: [{ to: '舟', via: '清点', believes: { 油: 3, 药: 1 } }]
      },
      {
        id: '运输',
        at: 1,
        actor: '舟',
        priority: 10,
        duration: 3,
        uses: ['船'],
        consume: { 油: 2, 药: 1 },
        sets: { 灯: true },
        messages: [{ to: '岸', via: '灯号', believes: { 灯: true } }]
      },
      { id: '抢船', at: 1, actor: '客', uses: ['船'], consume: { 油: 1 } },
      { id: '借船', at: 3, actor: '乙', uses: ['船'] },
      { id: '交接', at: 2, actor: '舟', after: ['运输'] },
      { id: '回信', at: 2, actor: '舟' },
      { id: '归还', at: 5, actor: '客', uses: ['船'] }
    ]
  }
}
test('stock is debited once, actor and ship stay occupied and effects wait for completion', () => {
  const w = port(),
    prefix = advance(w, 3),
    run = advance(w, 5)
  const before = snapshot(prefix)
  assert.equal(before.get('油').value, 1)
  assert.equal(before.get('药').value, 0)
  assert.equal(before.has('灯'), false)
  assert.deepEqual(observe(prefix, '岸'), [])
  assert.equal(prefix.waiting.find((w) => w.id === '回信').issues[0].kind, 'busy')
  for (const id of ['抢船', '借船'])
    assert.equal(prefix.events.find((e) => e.id === id).issues[0].source, '@start/运输')
  assert.equal(forecast(w, 3, 9).at, 4)
  assert.equal(snapshot(run).get('灯').value, true)
  assert.equal(observe(run, '岸').length, 1)
  for (const id of ['交接', '回信', '归还']) assert.equal(run.events.find((e) => e.id === id).at, 5)
  for (let i = 0; i <= 5; i++) assert.deepEqual(advance(w, 5, { from: advance(w, i) }), run)
  let cursor = advance(w, 5, { budget: 1 })
  while (cursor.paused) cursor = advance(w, 5, { from: cursor, budget: 1 })
  assert.deepEqual(cursor, run)
})
test('insufficient stock fails atomically and malformed consumption is rejected', () => {
  const w = port()
  w.actions = w.actions.slice(0, 2)
  w.actions[1].consume.药 = 2
  const run = advance(w, 6)
  assert.equal(run.events.at(-1).status, 'failed')
  assert.equal(snapshot(run).get('油').value, 3)
  w.actions[1].consume.药 = -1
  assert.throws(() => advance(w, 4), /consumption/)
})
test('planning accounts for true completion time, stock and deadline rather than cost alone', () => {
  const w = port()
  w.actions = w.actions.slice(0, 1)
  const goal = { id: '点灯', actor: '舟', at: 1, until: 4, target: { 灯: true } }
  w.goals = [goal]
  const r = { id: '慢', actor: '舟', duration: 4, consume: { 油: 2 }, needs: {}, sets: { 灯: true } }
  w.rules = [
    r,
    { ...r, id: '快', cost: 4, duration: 3 },
    { ...r, id: '缺油', duration: 1, consume: { 油: 4 } }
  ]
  assert.deepEqual(plan(w, advance(w, 0).events, goal, 1).steps, ['快'])
  const run = advance(w, 7)
  assert.equal(run.events.at(-1).decision.rule, '快')
  assert.equal(run.events.at(-1).at, 4)
  assert.equal(run.events.length, 3)
  assert.equal(snapshot(run).get('油').value, 1)
})
