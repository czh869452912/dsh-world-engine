import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, mind, snapshot, forecast } from '@czh869452912/dsh-world-engine/engine'
import { blank, scenario } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { query } from '../dist/knowledge/query.js'
const stock = (id, owner) => ({ op: 'stock.put', item: { id, owner } })
const person = (id, values) => ({ op: 'profile.put', item: { id, values, fears: {}, limits: [] } })
function ops() {
  return [
    person('黎', { 图: 40, 背约: 10 }),
    person('叶', { 船: 30, 灯: 15 }),
    stock('船', '黎'),
    stock('图', '叶'),
    stock('灯', '黎'),
    {
      op: 'deal.put',
      item: {
        id: '同渡',
        from: { actor: '黎', give: '船' },
        to: { actor: '叶', give: '图' },
        extra: '灯',
        at: 1,
        until: 10,
        delay: 2,
        minimum: 0
      }
    }
  ]
}
const run = (operations, at = 11) => applyBatch(blank('港'), [...operations, { op: 'advance', to: at }], 'v')
const verify = (v, state) => assert.ok(validate(v, [{ kind: 'deal', id: '同渡', state }]).ok)
test('removing a deal and stock also retires their generated fact definitions', () => {
  const v = run(ops())
  const remove = (type, id) => ({ op: 'remove', type, id })
  const after = applyBatch(v.project, [remove('deal', '同渡'), remove('stock', '船')], 'revision')
  assert.ok(!Object.hasOwn(after.project.domains, '同盟/同渡'))
  assert.ok(!Object.hasOwn(after.project.domains, '持有/船'))
  assert.deepEqual(after.project.domains['持有/图'], ['叶'])
  assert.ok(Object.hasOwn(v.project.domains, '同盟/同渡'))
})
test('the counteroffer requires two deliveries, changes ownership atomically and survives replay', () => {
  const v = run(ops())
  verify(v, 'allied')
  assert.deepEqual(
    v.events.filter((e) => e.decision).map((e) => e.at),
    [1, 3, 5]
  )
  assert.equal(snapshot(v, 4).get('持有/灯').value, '黎')
  assert.equal(snapshot(v, 5).get('持有/灯').value, '叶')
  assert.equal(snapshot(v).get('持有/图').value, '黎')
  assert.equal(mind(v, '叶', 2).beliefs['持有/船'], undefined)
  assert.equal(mind(v, '叶', 3).beliefs['持有/船'], '黎')
  assert.equal(mind(v, '外人').trust.length, 0)
  assert.equal(query(v, { type: 'deal', at: 3 }).results[0].state, 'counter')
  const w = scenario(v.project)
  assert.equal(forecast(w, 1, 8).at, 3)
  for (let i = 0; i <= 10; i++) assert.deepEqual(advance(w, 11, { from: advance(w, i) }).events, v.events)
})
test('low trust refuses, a bluff can fail at settlement and a red line vetoes it', () => {
  const a = ops()
  a.at(-1).item.minimum = 20
  verify(run(a), 'rejected')
  const b = ops()
  b.at(-1).item.bluff = true
  b[2].item.owner = '第三人'
  const v = run(b)
  verify(v, 'failed')
  assert.equal(mind(v, '叶').trust[0].score, -30)
  assert.equal(snapshot(v).get('持有/图').value, '叶')
  b[0].item.limits = ['欺骗']
  assert.equal(run(b).events.filter((e) => e.id.endsWith('offer') && e.status === 'success').length, 0)
})
test('two claims on a single boat yield one exchange; a later signal may break the alliance', () => {
  const a = ops()
  delete a.at(-1).item.extra
  const other = structuredClone(a.at(-1))
  Object.assign(other.item, { id: '北渡', to: { actor: '张', give: '茶' }, delay: 1 })
  a.push(person('张', { 船: 10 }), stock('茶', '张'), other)
  a[0].item.values.茶 = 30
  const v = run(a)
  assert.deepEqual(
    query(v, { type: 'deal' })
      .results.map((r) => r.state)
      .sort(),
    ['allied', 'failed']
  )
  assert.equal(snapshot(v).get('持有/船').value, '叶')
  assert.equal(snapshot(v).get('持有/茶').value, '张')
  const b = ops()
  b.at(-1).item.breakWhen = { 风暴: true }
  b.push(
    { op: 'domain.set', key: '风暴', values: [true] },
    {
      op: 'event.put',
      item: { id: '风声', at: 6, messages: [{ to: '黎', via: '瞭望', believes: { 风暴: true } }] }
    }
  )
  const result = run(b)
  verify(result, 'broken')
  assert.equal(mind(result, '叶', 8).trust[0].score, 15)
  assert.equal(mind(result, '叶', 9).trust[0].score, -35)
  assert.equal(snapshot(result).get('同盟/同渡').value, false)
})
test('an incoming representative cannot see initial faction holdings before joining', () => {
  const opsForTerm = ops()
  opsForTerm[2].item.owner = 'faction:港务'
  opsForTerm[4].item.owner = 'faction:港务'
  const deal = opsForTerm[5].item
  deal.from.faction = '港务'
  deal.at = 3
  opsForTerm.unshift({
    op: 'faction.put',
    item: { id: '港务', purpose: '交通', members: [{ actor: '黎', role: '代表', at: 3 }] }
  })
  const v = run(opsForTerm)
  assert.deepEqual(mind(v, '黎', 2).beliefs, {})
  assert.equal(mind(v, '黎', 3).beliefs['持有/船'], 'faction:港务')
  verify(v, 'allied')
})
