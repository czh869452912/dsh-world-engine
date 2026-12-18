import test from 'node:test'
import assert from 'node:assert/strict'
import { reviewMap } from '../dist/knowledge/reviewMap.js'
import { network } from '../dist/knowledge/network.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { settingChanges } from '../dist/project/settingChanges.js'
import { frame, networkDiff } from '../src/client/network.js'
import { baselineItem, fieldLayout, networkPages, scenePages, findChanges } from '../src/client/movement.js'

const from = 'character:a',
  to = 'character:b'
const people = [
  {
    id: 'a',
    kind: 'character',
    name: '左岸',
    summary: '柳溪替她保管钥匙。',
    profile: { 性别: '女', 身份: '书记员', 经历: '离港' }
  },
  { id: 'b', kind: 'character', name: '柳溪', profile: { 性别: '待定', 身份: '信使' } }
]
const world = (delta = {}) => evaluate({ ...blank('江桥'), entities: people, ...delta })
const tie = { id: 'tie', from, to, label: '委托' }
const note = (delay, trust, stance) => ({
  to: 'a',
  via: '广播',
  delay,
  memory: {
    note: '记录',
    ...(trust != null && { trust: { person: 'b', delta: trust } }),
    ...(stance != null && { attitude: { person: 'b', aspects: { 忠诚: stance } } })
  }
})

test('stable references survive renames, field order and ambiguous mentions without false rewrites', () => {
  const a = world({ relations: [tie] })
  const reordered = { ...people[0], profile: { 经历: '离港', 身份: '书记员', 性别: '女' } }
  const b = world({ entities: [reordered, people[1]], relations: [tie] })
  assert.deepEqual(settingChanges(a.project, b.project), [])
  assert.deepEqual(reviewMap(a, b).nodes, [])
  assert.equal(networkDiff(frame(network(b), 0), frame(network(a), 0)).touched.size, 0)
  const c = world({ entities: [{ ...reordered, name: '柳溪' }, people[1]], relations: [tie] })
  const map = reviewMap(a, c)
  assert.deepEqual(
    settingChanges(a.project, c.project).map((v) => v.id),
    [from]
  )
  assert.equal(map.nodes.find((n) => n.change).ref, from)
  assert.equal(map.context.length, 1)
  assert.equal(map.context[0].before.id, 'tie')
  assert.equal(map.links.length, 0)
  assert.equal(reviewMap(world(), world({ entities: people.slice(0, 1) })).links.length, 0)
})

test('a relationship correction, superseding record, termination and deletion have distinct evidence', () => {
  const original = world({ relations: [tie] })
  const now = world({
    relations: [
      { ...tie, label: '师徒' },
      { id: 'reverse', from: to, to: from, label: '追踪' }
    ]
  })
  const changes = reviewMap(original, now)
  const [page] = networkPages(changes, true)
  assert.equal(page.edges.length, 1)
  assert.deepEqual(
    page.edges[0].rows.map((v) => [v.from, v.change, v.after.label]),
    [
      [from, '改写', '师徒'],
      [to, '新增', '追踪']
    ]
  )
  const originalWire = baselineItem(page.edges[0])
  assert.deepEqual(
    originalWire.rows.map((v) => v.after.label),
    ['委托']
  )
  assert.equal(baselineItem({ ...page.edges[0], rows: page.edges[0].rows.slice(1) }), null)
  assert.equal(page.edges[0].rows.length, 2)
  const end = world({
    horizon: 1,
    actions: [{ id: 'cut', at: 1 }],
    relations: [tie, { ...tie, ended: true, id: 'end', event: 'cut' }]
  })
  const closed = reviewMap(original, end).links[0]
  assert.equal(closed.end.id, 'end')
  assert.equal(closed.end.event, 'cut')
  assert.equal(closed.after, undefined)
  const gone = reviewMap(original, world({ entities: people.slice(0, 1) }))
  assert.equal(gone.links[0].change, '移除')
  assert.equal(gone.links[0].end, undefined)
  assert.equal(networkPages(gone, false)[0].nodes.get(to).change, '移除')
  const unchanged = reviewMap(original, world({ relations: [{ ...tie, id: 'copy' }] }))
  assert.equal(unchanged.links.length, 0)
})

test('baseline inspection projects the old name, fields, evidence and actual wire direction', () => {
  const prior = world({ relations: [tie] })
  const v = world({
    entities: [
      { ...people[0], name: '新名字', profile: { 性别: '女', 身份: '新身份', 特长: '新技能' } },
      people[1]
    ],
    relations: [{ ...tie, from: to, to: from, label: '新联系' }]
  })
  const [page] = networkPages(reviewMap(prior, v), false)
  const old = baselineItem(page.nodes.get(from))
  assert.equal(old.name, '左岸')
  assert.deepEqual(Object.fromEntries(old.fields.map((f) => [f.key, f.after])), {
    身份: '书记员',
    经历: '离港'
  })
  const wire = baselineItem(page.edges[0])
  assert.equal(wire.from, from)
  assert.equal(wire.to, to)
  assert.equal(wire.rows[0].after.label, '委托')
  assert.doesNotMatch(JSON.stringify({ old, wire }), /新联系|新名字|新身份|新技能/)
  assert.equal(page.nodes.get(from).name, '新名字')
  assert.equal(findChanges([page], '新技能')[0].id, from)
  assert.equal(findChanges([page], '新联系')[0].id, wire.id)
  for (const q of ['新技能', '新名字', '新联系']) assert.deepEqual(findChanges([page], q, true), [])
  assert.equal(findChanges([page], '委托', true)[0].id, wire.id)
})

test('delivery time, simultaneous clamping, contradictions, and later resolution agree on graph and map', () => {
  const actions = [
    {
      id: 'a1',
      at: 1,
      messages: [
        note(0, 95, true),
        note(1, 50, true),
        note(1, -55, false),
        note(1, null, true),
        note(2, null, false)
      ]
    }
  ]
  const at = (horizon) => world({ actions, horizon })
  const first = at(1),
    next = at(2),
    last = at(3)
  const change = reviewMap(first, next)
  assert.equal(change.moments.length, 0)
  const trust = change.links.find((n) => n.layer === '信任')
  assert.equal(trust.before.label, '信任 95')
  assert.equal(trust.after.label, '信任 90')
  assert.equal(trust.after.at, 2)
  const conflict = change.links.find((n) => n.layer === '态度')
  assert.equal(conflict.end.conflict, true)
  assert.equal(conflict.after, undefined)
  const graph = network(last)
  const active = (n) => [...frame(graph, n).edges.values()][0].current.map((r) => r.label)
  assert.deepEqual(active(2), ['信任 90'])
  assert.deepEqual(active(3), ['信任 90', '忠诚 · false'])
  assert.equal(reviewMap(next, last).links[0].after.label, '忠诚 · false')
})

test('never draw an unsuccessful or future relationship or leak unaffected book text', () => {
  const setup = {
    domains: { 门: [true, false] },
    horizon: 1,
    actions: [
      { id: 'setup', at: 0, sets: { 门: false } },
      {
        id: 'attempt',
        at: 1,
        needs: { 门: true },
        fragment: { track: '暗线', title: '会合', detail: '桥边', relation: ['a', 'b', '结盟'] }
      },
      {
        id: 'later',
        at: 9,
        fragment: { track: '暗线', title: '未来密谋', detail: '另一端', relation: ['a', 'b', '监视'] }
      }
    ],
    relations: [{ ...tie, event: 'attempt' }]
  }
  const change = reviewMap(world(), world(setup))
  assert.equal(change.links.length, 0)
  assert.doesNotMatch(JSON.stringify(change), /未来密谋|另一端|替她保管|离港/)
  assert.equal(change.moments.find((m) => m.id === 'attempt').after.status, 'failed')
})

test('a text-only revision lands on the correct scene and never copies the whole passage into movement', () => {
  const fragment = { track: '正文', title: '夜行', detail: '夜行船' }
  const prose = (text) =>
    world({
      horizon: 2,
      actions: [{ id: 's', at: 2, actor: 'a', fragment }],
      passages: [{ id: 'p', event: 's', version: '1', reveals: [], text }]
    })
  const change = reviewMap(prose('旧正文'), prose('新正文'))
  assert.equal(change.moments.length, 1)
  const [point] = change.moments
  assert.equal(point.prose, true)
  assert.equal(point.event, false)
  assert.deepEqual(point.after.passages, [1])
  assert.equal(point.after.actor, '左岸')
  assert.doesNotMatch(JSON.stringify(change), /旧正文|新正文/)
})

test('dense and sparse review pages preserve every wire and changed node, with deterministic clear slots', () => {
  const nodes = Array.from({ length: 67 }, (_, i) => ({
    ref: 'character:' + i,
    name: '同名',
    change: '新增'
  }))
  const links = nodes.slice(1, 39).flatMap((n, i) =>
    [0, i]
      .filter((v, j) => !j || v)
      .map((from, j) => ({
        from: nodes[from].ref,
        to: n.ref,
        layer: '关系',
        change: '新增',
        key: i + '/' + j
      }))
  )
  for (const compact of [true, false]) {
    const pages = networkPages({ nodes, links, context: [] }, compact)
    assert.equal(new Set(pages.flatMap((p) => [...p.nodes.keys()])).size, nodes.length)
    assert.deepEqual(
      pages.flatMap((p) => p.edges.flatMap((e) => e.rows.map((r) => r.key))),
      links.map((r) => r.key)
    )
    for (const page of pages) {
      const field = fieldLayout(page, compact)
      assert.deepEqual(field, fieldLayout(page, compact))
      assert.ok(field.nodes.size <= (compact ? 5 : 9))
      const points = [...field.nodes.values()]
      for (const n of points) {
        assert.ok(n.x >= 48 && n.x <= field.w - 48 && n.y >= 24 && n.y <= field.h - 24)
        for (const m of points)
          if (m !== n) assert.ok(Math.abs(n.x - m.x) > (compact ? 96 : 114) || Math.abs(n.y - m.y) >= 48)
      }
      for (const wire of field.wires) {
        assert.doesNotMatch(wire.path, /NaN|Infinity/)
        assert.ok(wire.x >= 0 && wire.y >= 0 && wire.x <= field.w && wire.y <= field.h)
      }
    }
  }
})

test('diagram search jumps across pages, deduplicates hubs and distinguishes homonyms by reference', () => {
  const nodes = Array.from({ length: 40 }, (_, i) => ({
    ref: 'character:h' + i,
    name: i ? '同名' : '主角',
    change: '新增',
    fields: [{ key: '编号', after: i }]
  }))
  const links = nodes.slice(1).map((n) => ({
    from: nodes[0].ref,
    to: n.ref,
    change: '新增',
    after: { label: '关系' }
  }))
  const pages = networkPages({ nodes, links, context: [] }, true)
  assert.equal(findChanges(pages, '同名').length, 39)
  assert.deepEqual(findChanges(pages, '主角'), [{ id: nodes[0].ref, page: 0 }])
  assert.deepEqual(findChanges(pages, '  H39 '), [{ id: nodes[39].ref, page: pages.length - 1 }])
  assert.deepEqual(findChanges(pages, '主角', true), [])
  assert.equal(findChanges(pages, '关系').length, 39)
})

test('simultaneous main and offstage scenes share a tick, with overflow paged rather than overlaid', () => {
  const moments = Array.from({ length: 44 }, (_, i) => ({
    id: String(i),
    change: '新增',
    after: { at: i < 2 ? 2 : i < 23 ? 3 : i, laneId: 'lane' + (i % 9), hidden: i % 9 !== 0 }
  }))
  for (const compact of [true, false]) {
    const pages = scenePages({ moments }, compact)
    assert.deepEqual(findChanges(pages, 'T43'), [{ id: '43', page: pages.length - 1 }])
    assert.equal(pages[0].points[0].x, pages[0].points[1].x)
    assert.equal(pages[0].ticks[0].together, true)
    assert.deepEqual(pages.flatMap((p) => p.points.map((m) => m.id)).sort(), moments.map((m) => m.id).sort())
    for (const p of pages) {
      assert.ok(p.lanes.length <= 4 && p.ticks.length <= (compact ? 3 : 5))
      assert.equal(new Set(p.points.map((m) => m.x + '/' + m.y)).size, p.points.length)
      assert.ok(p.points.every((m) => m.x > 84 && m.x < p.w && m.y > 30 && m.y < p.h - 38))
    }
  }
})
