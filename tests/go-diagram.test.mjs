import assert from 'node:assert/strict'
import test from 'node:test'
import { layoutMap, networkModel, wireName } from '../go-atlas/diagram.js'
import { frameViewport, compoundLayout } from '../src/client/compound.js'
import { arrange } from '../src/client/network.js'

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
