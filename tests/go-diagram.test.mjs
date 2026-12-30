import assert from 'node:assert/strict'
import test from 'node:test'
import { layoutMap, networkModel, wireName, badgeLines, condensed, repeatsTap } from '../go-atlas/diagram.js'
import { frameViewport, compoundLayout } from '../src/client/compound.js'
import { arrange } from '../src/client/network.js'
import { wireLabels, wireRoutes } from '../src/client/freeRoutes.js'
import { lineage } from '../go-atlas/lineage.js'
import { geometry, traceTo } from '../src/client/lineGeometry.js'

test('Go ignores a retargeted touch click after the inspector moves a different badge under the finger', () => {
  const tap = { hit: { node: 0 }, time: 7617, x: 88, y: 438.86 }
  const click = { timeStamp: 7617, pointerType: 'touch', clientX: 88, clientY: 438 }
  assert.equal(repeatsTap(tap, { node: 1 }, click), true)
  assert.equal(repeatsTap(tap, { wire: 0 }, click), true)
  assert.equal(repeatsTap(tap, tap.hit, { timeStamp: 7650 }), true)
  assert.equal(repeatsTap(undefined, { node: 1 }, click), false)
  assert.equal(repeatsTap(tap, { node: 1 }, { ...click, pointerType: '' }), false)
  const fallback = { ...click, pointerType: '', sourceCapabilities: { firesTouchEvents: true } }
  assert.equal(repeatsTap(tap, { node: 1 }, fallback), true)
  assert.equal(repeatsTap({ ...tap, hit: null }, { node: 1 }, click), true)
  assert.equal(repeatsTap(tap, { node: 1 }, { ...click, clientY: 540 }), false)
  assert.equal(repeatsTap(tap, { node: 1 }, { ...click, timeStamp: 8000 }), false)
})

test('Short links on a replayed phone map keep their labels without moving existing badges', () => {
  const field = {
    w: 360,
    h: 352,
    nodes: new Map([
      ['a', { x: 65, y: 150 }],
      ['b', { x: 221, y: 125 }],
      ['c', { x: 290, y: 32 }],
      ['d', { x: 270, y: 202 }]
    ])
  }
  const edges = [
    { from: 'a', to: 'b', key: 'trust', current: [{ label: '信任 15' }] },
    { from: 'c', to: 'd', key: 'post', current: [{ label: '代表' }] }
  ]
  const routes = wireRoutes(field, edges)
  const labels = wireLabels(
    field,
    edges.map((edge) => ({ edge, route: routes.get(edge.key) }))
  )
  assert.equal(labels.size, 2)
  for (const label of labels.values())
    for (const box of field.nodes.values())
      assert.ok(Math.abs(label.x - box.x) >= 50 + label.half || Math.abs(label.y - box.y) >= 28)
  assert.notEqual(labels.get('post').y, routes.get('post').y)
})

test('Go cards keep event objects distinct and split long captions without breaking Unicode', () => {
  const lines = (name) => badgeLines({ kind: 'event', name }, 6)
  assert.deepEqual(lines('持有 · 海图'), ['持有·海图'])
  assert.deepEqual(lines('持有 · 快艇'), ['持有·快艇'])
  assert.deepEqual(lines('沈澄放下救生筏'), ['沈澄放下', '救生筏'])
  assert.equal(condensed('𠮷川收到一封家书', 5), '𠮷川…家书')
})

test('Go worldlines use the Web lanes, collapse settings, and trace both ancestors of a meeting', () => {
  const nodes = [
    { line: 0, revision: 1, parents: [] },
    { line: 0, revision: 2, parents: [0] },
    { line: 0, revision: 3, parents: [1], events: 2 },
    { line: 1, revision: 1, parents: [0], origin: 'fork', events: 2 },
    { line: 2, revision: 1, parents: [2, 3], origin: 'meeting', events: 3, active: true }
  ].map((n) => ({ kind: 'version', name: '世界线' + n.line, ...n }))
  const model = networkModel({ layer: 'lines', nodes })
  const expected = geometry(
    [0, 1, 2].map((i) => ({
      name: '世界线' + i,
      origin: i ? { kind: i === 1 ? 'fork' : 'meeting', parents: i === 1 ? [0] : [2, 3] } : undefined,
      versions: model.nodes.filter((n) => n.line === i).map((n) => ({ ...n, request: n.i }))
    })),
    390,
    4
  )
  const coords = (g) => g.nodes.map((n) => [n.request, n.x, n.y, n.setup])
  const go = lineage(model, 390, -1)
  assert.deepEqual(coords(go), coords(expected))
  assert.deepEqual(go.trace, traceTo(expected.tracks, 4))
  assert.deepEqual([...go.trace].sort(), [1, 2, 3, 4])
  assert.deepEqual([...lineage(model, 390, 0).trace], [0])
  const partial = lineage(
    networkModel({ layer: 'lines', nodes: [nodes[0], { ...nodes[2], parents: [], omitted: 1 }] }),
    390,
    1
  )
  assert.equal(partial.tracks.length, 0)
})

function book() {
  const nodes = [
    { kind: 'faction', name: '渡船会' },
    { kind: 'character', name: '沈澄' },
    { kind: 'character', name: '沈澄' },
    { kind: 'object', name: '海图' },
    { kind: 'thread', name: '风暴' }
  ]
  const edges = [
    { a: 1, b: 0, label: '代表', layer: '任职' },
    { a: 0, b: 1, label: '资助', layer: '关系' },
    { a: 2, b: 0, label: '供应', layer: '关系' },
    { a: 0, b: 3, label: '持有', layer: '持有' },
    { a: 1, b: 4, label: '提及', layer: '提及' }
  ]
  return { nodes, edges, layer: 'relations', keys: [3, 5, 7, 9, 11] }
}

test('Go shares the Web relationship solver and keeps both directions on one selectable path', () => {
  const m = networkModel(book())
  assert.notEqual(m.nodes[1].ref, m.nodes[2].ref)
  assert.equal(m.edges.length, 4)
  assert.deepEqual(
    m.edges.map((e) => e.kind),
    ['member', 'contact', 'state', 'hint']
  )
  assert.equal(wireName(m.edges[0]), '沈澄 → 渡船会 · 代表 ／ 渡船会 → 沈澄 · 资助')
  const { field, view, wires } = layoutMap(m, 390, 'auto')
  assert.equal(view, 'graph')
  assert.deepEqual(field, arrange(m.nodes, m.edges, '', undefined, true))
  assert.ok(wires.every((w) => w.route.path && !w.route.path.includes('NaN')))
  assert.equal(wires.length, m.edges.length)
})

test('Go uses the Web faction frames and distinguishes assignments, holdings, contacts and mentions', () => {
  const m = networkModel({ ...book(), layer: 'groups' })
  for (const width of [320, 390, 800, 1180]) {
    const { field, view, wires } = layoutMap(m, width, 'auto')
    assert.equal(view, 'factions')
    assert.deepEqual(field, compoundLayout(m.nodes, m.edges, frameViewport(width)))
    const place = (i) => field.nodes.get(m.nodes[i].ref)
    assert.equal(place(1).role.member, true)
    assert.equal(place(2).role.member, false)
    assert.equal(place(3).role.kind, 'state')
    assert.equal(place(4).role, undefined)
    const tie = wires.find((w) => w.edge === m.edges[0])
    assert.ok(tie.back && tie.forward)
    assert.equal(wires.find((w) => w.edge.hint).internal, false)
    const types = layoutMap(m, width, 'types')
    assert.equal(types.field.boxes.length, 4)
    assert.equal(types.field.areas.length, 0)
  }
})

test('Go automatically groups large cast pages and uses the compact Web star when focused', () => {
  const nodes = Array.from({ length: 22 }, (_, i) => ({ name: '旅客' + i, kind: 'character' }))
  const edges = nodes.slice(1).map((_, i) => ({ a: 0, b: i + 1, layer: '关系', label: '故交' }))
  const data = { nodes, edges, layer: 'relations' }
  const dense = networkModel(data)
  assert.equal(layoutMap(dense, 320, 'auto').view, 'types')
  const m = networkModel({ ...data, focus: true })
  const { field, view, wires } = layoutMap(m, 320, 'types')
  assert.equal(view, 'graph')
  assert.equal(field.center, m.nodes[0].ref)
  assert.equal(field.nodes.size, 22)
  assert.equal(wires.length, 21)
  assert.ok(wires.every((w) => w.route.path.includes('C')))
})
