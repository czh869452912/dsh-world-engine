import test from 'node:test'
import assert from 'node:assert/strict'
import { arrange } from '../src/client/network.js'
import { wireRoutes, wireLabels } from '../src/client/freeRoutes.js'
import { measure, sampleGraph } from '../scripts/diagram-metrics.mjs'

test('diagram metrics count nonincident wire pairs and crossed boxes once, including routed paths', () => {
  const nodes = new Map([
    ['a', { x: 55, y: 20 }],
    ['b', { x: 345, y: 180 }],
    ['c', { x: 345, y: 20 }],
    ['d', { x: 55, y: 180 }],
    ['u', { x: 200, y: 100 }]
  ])
  const edges = [
    { key: 'a', from: 'a', to: 'b' },
    { key: 'b', from: 'c', to: 'd' }
  ]
  const paths = new Map([
    ['a', { path: 'M55 20L345 180' }],
    ['b', { path: 'M345 20L55 180' }]
  ])
  const straight = measure({ nodes }, edges, paths)
  assert.equal(straight.pierced, 2)
  assert.equal(straight.crossings, 1)
  paths.set('b', { path: 'M345 20L130 25Q110 25 105 40L55 180' })
  const bent = measure({ nodes }, edges, paths)
  assert.equal(bent.pierced, 1)
  assert.equal(bent.crossings, 1)
})

test('bounded free layout preserves every wire, clears badges, and limits crossings in compact and wide views', () => {
  for (const [type, n, max] of [
    ['loop', 35, 12],
    ['hubs', 35, 80],
    ['islands', 35, 4],
    ['star', 35, 0],
    ['mixed', 99, 1800]
  ]) {
    const { nodes, edges } = sampleGraph(n, type)
    for (const compact of [true, false]) {
      const field = arrange(nodes, edges, '', null, compact)
      const routes = wireRoutes(field, edges)
      assert.equal(routes.size, edges.length)
      for (const edge of edges) {
        const { points, path } = routes.get(edge.key)
        assert.doesNotMatch(path, /NaN|Infinity/)
        assert.ok(points?.length >= 2)
        for (const p of points) assert.ok(p.x >= 0 && p.y >= 0 && p.x <= field.w && p.y <= field.h)
        for (const [ref, p] of [
          [edge.from, points[0]],
          [edge.to, points.at(-1)]
        ]) {
          const node = field.nodes.get(ref)
          const bound = Math.max(Math.abs(p.x - node.x) / 48, Math.abs(p.y - node.y) / 16)
          assert.ok(Math.abs(bound - 1) < 1e-6)
        }
      }
      const stats = measure(field, edges, routes)
      const wires = edges.map((edge) => ({ edge, route: routes.get(edge.key) }))
      for (const emphasis of [false, true]) {
        const labels = [...wireLabels(field, wires, emphasis).values()]
        assert.ok(labels.length > 0)
        assert.ok(labels.length <= (emphasis ? 20 : 8))
        for (const [i, a] of labels.entries()) {
          for (const b of field.nodes.values())
            assert.ok(Math.abs(a.x - b.x) >= a.half + 48 || Math.abs(a.y - b.y) >= 26)
          for (const b of labels.slice(i + 1))
            assert.ok(Math.abs(a.x - b.x) >= a.half + b.half || Math.abs(a.y - b.y) >= 20)
        }
      }
      assert.equal(stats.overlap, 0)
      assert.equal(stats.pierced, 0, type + ' ' + compact)
      assert.ok(stats.crossings <= max, type + ' ' + compact + ' crossings ' + stats.crossings)
    }
  }
})
test('time scrubbing and selection preserve positions, and the same input yields the same paths', () => {
  const { nodes, edges } = sampleGraph(26, 'hubs')
  const a = arrange(nodes, edges, '')
  const b = arrange(nodes, edges, '')
  const points = (field) => [...field.nodes.values()].map((n) => [n.ref, n.x, n.y])
  assert.deepEqual(points(a), points(b))
  const routes = (f) => [...wireRoutes(f, edges).values()].map((w) => w.path)
  assert.deepEqual(routes(a), routes(b))
  const anchors = new Map([...a.nodes].map(([k, p]) => [k, { x: p.x / a.w, y: p.y / a.h }]))
  const c = arrange(nodes, edges.slice(4), '', anchors)
  for (const [ref, p] of c.nodes)
    assert.ok(Math.hypot(a.nodes.get(ref).x - p.x, a.nodes.get(ref).y - p.y) < 1e-6)
})
