import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { network } from '../dist/knowledge/network.js'
import { frame, pairKey } from '../dist/knowledge/frame.js'
import { frame as screen } from '../src/client/network.js'
import { applyBatch } from '../dist/application/operations.js'
import { reviewMap } from '../dist/knowledge/reviewMap.js'
import { removalPreview } from '../dist/project/removal.js'
import { defaults } from '../dist/plugins/index.js'

const hero = 'character:lin',
  guild = 'faction:port',
  lamp = 'object:lamp',
  north = 'location:n',
  south = 'location:s'
const track = 'thread:search'
const entity = (ref, name) => ({ kind: ref.split(':')[0], id: ref.split(':')[1], name })
const base = () => ({
  ...blank('航海'),
  entities: [
    entity(hero, '林岚'),
    entity(guild, '灯塔局'),
    entity(lamp, '雾灯'),
    entity(north, '北岸'),
    entity(south, '南岸'),
    entity(track, '找人')
  ]
})
const rows = (map, at) => [...frame(map, at, false).edges.values()].flatMap((p) => p.current)
const link = (map, at, a, b) => frame(map, at, false).edges.get(pairKey(a, b))?.current
test('the diagram and author tools share effective geography and holdings without turning descriptions into facts', () => {
  const v = applyBatch(
    base(),
    [
      { op: 'position.put', actor: 'lin', location: 'n' },
      { op: 'journey.put', item: { id: 'trip', actor: 'lin', from: 'n', to: 's', depart: 1, duration: 2 } },
      { op: 'stock.put', item: { id: 'lamp', owner: 'faction:port' } },
      { op: 'advance', to: 3 }
    ],
    '1'
  )
  const map = network(v)
  for (let at = 0; at <= 3; at++) {
    const facts = rows(map, at).filter((r) => r.fact)
    assert.deepEqual(
      facts.filter((r) => r.layer === '位置').map((r) => r.to),
      at === 0 ? [north] : at === 3 ? [south] : []
    )
    assert.equal(facts.find((r) => r.layer === '持有').from, guild)
    assert.deepEqual(frame(map, at), screen(map, at))
  }
  assert.equal(link(map, 0, guild, lamp)[0].fact, '持有/lamp')
  assert.equal(link(map, 3, hero, south)[0].event, 'geography:trip:arrive')
  assert.equal(v.project.relations?.length ?? 0, 0)
})
test('only effective event outcomes move a holding, ending one layer preserves other links and deletion checks', () => {
  const p = base()
  const key = '持有/lamp'
  p.domains = { [key]: ['lin', guild, 'lost'], 许可: [true, false] }
  p.relations = [{ id: 'made', from: hero, to: lamp, label: '制作' }]
  p.actions = [
    { at: 0, id: 'start', sets: { [key]: 'lin', 许可: false } },
    { at: 1, id: 'denied', needs: { 许可: true }, sets: { [key]: guild } },
    { at: 1, id: 'rumor', messages: [{ to: 'lin', via: '传闻', believes: { [key]: guild } }] },
    { at: 2, id: 'move', sets: { [key]: guild } },
    { at: 3, id: 'lost', sets: { [key]: 'lost' } }
  ]
  p.horizon = 3
  const v = evaluate(p),
    map = network(v)
  assert.equal(v.events.find((e) => e.id === 'denied').status, 'failed')
  assert.deepEqual(
    link(map, 1, hero, lamp).map((r) => r.label),
    ['制作', '持有']
  )
  assert.equal(link(map, 1, guild, lamp), undefined)
  assert.deepEqual(
    link(map, 2, hero, lamp).map((r) => r.label),
    ['制作']
  )
  assert.equal(link(map, 2, guild, lamp)[0].event, 'move')
  assert.equal(link(map, 3, guild, lamp), undefined)
  assert.ok(!map.nodes.some((n) => n.ref === 'character:lost'))
  assert.ok(removalPreview(p, lamp, defaults).blockers >= 4)
  assert.throws(() => applyBatch(p, [{ op: 'remove', type: 'entity', id: lamp }], '2'), /仍有引用/)
  const review = reviewMap(evaluate({ ...p, horizon: 1 }), evaluate({ ...p, horizon: 2 }))
  assert.match(JSON.stringify(review), /持有/)
})
test('registered thread actions are historical participation, ambiguous or unsuccessful references do not create ties', () => {
  const p = base()
  p.entities.push({ ...entity('thread:other', '另寻'), aliases: ['重名'] })
  p.entities.find((e) => e.id === 'search').aliases = ['重名', '夜寻']
  p.domains = { 许可: [true, false] }
  p.actions = [
    {
      id: 'decline',
      actor: 'lin',
      at: 0,
      needs: { 许可: true },
      fragment: { track: 'search', title: '失败', detail: '失败' }
    },
    { id: 'ambiguous', actor: 'lin', at: 1, fragment: { track: '重名', title: '含混', detail: '含混' } },
    { id: 'look', actor: 'lin', at: 2, fragment: { track: '夜寻', title: '实查', detail: '成功' } }
  ]
  p.horizon = 2
  const net = network(evaluate(p))
  assert.equal(rows(net, 1).length, 0)
  assert.equal(link(net, 2, hero, track)[0].label, '参与过')
  assert.equal(link(net, 2, hero, track)[0].event, 'look')
})
