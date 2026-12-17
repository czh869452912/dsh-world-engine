import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { network } from '../dist/knowledge/network.js'
import { frame, networkDiff, arrange, relationAt } from '../src/client/network.js'
import { applyBatch, command } from '../dist/application/operations.js'
import { graph } from '../dist/knowledge/graph.js'
import { connection } from '../src/client/clusters.js'

const people = [
  { id: 'a', kind: 'character', name: '周宁', summary: '许川是老师，照影会曾邀她加入。' },
  { id: 'b', kind: 'character', name: '许川' },
  { id: 'f', kind: 'faction', name: '照影会' }
]
const from = 'character:a',
  to = 'character:b'
const initial = { ...blank('初版'), entities: people }
test('setting network is independent of manuscript, separates ambiguous mentions from explicit facts', () => {
  const old = network(evaluate(initial))
  assert.equal(old.nodes.length, 3)
  assert.equal(frame(old, 0).edges.size, 2)
  assert.ok([...frame(old, 0).edges.values()].every((e) => e.hint))
  assert.equal(frame(old, 0, false).edges.size, 0)
  const duplicate = network(evaluate({ ...initial, entities: people.concat({ ...people[1], id: 'c' }) }))
  assert.equal(frame(duplicate, 0).edges.size, 1)
  const v = applyBatch(
    initial,
    [command.parse({ op: 'relation.put', item: { id: 'r', from, to: 'faction:f', label: '所属' } })],
    'x'
  )
  assert.equal(v.events.length, 0)
  assert.equal(frame(network(v), 0, false).edges.size, 1)
  assert.equal(graph(v).nodes.get('relation:r').title, '所属')
  assert.throws(
    () => evaluate({ ...initial, relations: [{ id: 'bad', from, to: 'character:no', label: '所属' }] }),
    /关系两端/
  )
})
test('one edge per pair with chronological states, no future outcomes, delayed trust, term and end', () => {
  const first = { id: 'initial', from, to, label: '师生' }
  const v = applyBatch(
    {
      ...initial,
      horizon: 6,
      relations: [first, { ...first, id: 'end', event: 'cut', ended: true }],
      actions: [
        {
          id: 'rift',
          at: 2,
          fragment: { track: '隐情', title: '改观', detail: '秘密', relation: ['a', 'b', '决裂'] },
          messages: [
            { to: 'a', via: '信', delay: 2, memory: { note: '目前可信', trust: { person: 'b', delta: 23 } } }
          ]
        },
        { id: 'cut', at: 3 }
      ]
    },
    [
      command.parse({
        op: 'faction.put',
        item: { id: 'f', purpose: '学习', members: [{ actor: 'a', role: '学员', at: 1, until: 2 }] }
      })
    ],
    'x'
  )
  const net = network(v)
  const firstFrame = frame(net, 0, false)
  assert.equal(firstFrame.edges.size, 1)
  assert.doesNotMatch(JSON.stringify([...firstFrame.edges.values()]), /决裂|目前可信/)
  assert.equal(frame(net, 1, false).edges.size, 2)
  const at2 = frame(net, 2, false)
  const e = [...at2.edges.values()].find((e) => e.to === to)
  assert.deepEqual(
    e.history.map((r) => r.label),
    ['师生', '决裂']
  )
  assert.equal(e.current.length, 1)
  assert.equal(frame(net, 3).edges.size, 0)
  assert.equal(networkDiff(frame(net, 3), at2).removed.length, 2)
  assert.equal([...frame(net, 4).edges.values()][0].current[0].label, '信任 23')
  assert.deepEqual(net.times, [0, 1, 2, 3, 4, 6])
  assert.ok(!graph(v, 2).nodes.has('relation:end'))
  assert.equal(graph(v, 3).nodes.get('relation:end').state, 'ended')
})
test('a failed action cannot change a relationship', () => {
  const p = {
    ...initial,
    horizon: 3,
    domains: { door: [true, false] },
    actions: [
      { id: 'closed', sets: { door: false }, at: 0 },
      {
        id: 'fail',
        at: 2,
        needs: { door: true },
        fragment: { track: '正文', title: '求援', detail: '未能联系', relation: ['a', 'b', '结盟'] }
      }
    ],
    relations: [{ id: 'r', from, to, event: 'fail', label: '同盟' }]
  }
  assert.equal(frame(network(evaluate(p)), 3, false).edges.size, 0)
})
test('a direct correction overrides its source scene, without overriding later scenes at the same tick', () => {
  const actions = ['a1', 'a2'].map((id, i) => ({
    id,
    at: 1,
    fragment: { track: '正文', title: id, detail: '一封信', relation: ['a', 'b', i ? '反目' : '好友'] }
  }))
  const p = {
    ...initial,
    horizon: 1,
    actions,
    relations: [{ id: 'a', from, to, label: '师徒', event: 'a1' }]
  }
  const v = evaluate(p)
  const net = network(v)
  const first = relationAt(net, v.events, from, to, 'a1')
  assert.equal(first.label, '师徒')
  const last = relationAt(net, v.events, from, to, 'a2')
  assert.equal(last.label, '反目')
  assert.equal(relationAt(net, v.events, from, to, ''), undefined)
  const ended = network(
    evaluate({
      ...p,
      relations: [...p.relations, { id: 'b', from, to, label: '反目', event: 'a2', ended: true }]
    })
  )
  assert.equal(frame(ended, 1, false).edges.size, 0)
  assert.equal(relationAt(ended, v.events, from, to, 'a2'), undefined)
  const delta = networkDiff(frame(ended, 1, false), frame(net, 1, false))
  assert.equal(delta.removed[0].current[0].label, '反目')
})
test('pinning compares states across versions and ignores equivalent evidence', () => {
  const v = evaluate({ ...initial, relations: [{ id: 'a', from, to, label: '师徒' }] })
  const at0 = frame(network(v), 0, false)
  const changed = frame(
    network(
      evaluate({
        ...v.project,
        horizon: 1,
        actions: [{ id: 'c', at: 1 }],
        relations: [{ id: 'b', event: 'c', from, to, label: '师徒' }]
      })
    ),
    1,
    false
  )
  assert.equal(networkDiff(changed, at0).changed.size, 0)
  const empty = frame(network(evaluate(blank('空白'))), 0)
  const delta = networkDiff(empty, at0)
  assert.equal(delta.missing.length, 3)
  assert.equal(delta.removed.length, 1)
})
test('dense layouts use deterministic, distinct coordinates and keep the focus centered', () => {
  const nodes = Array.from({ length: 48 }, (_, i) => ({ ref: 'character:' + i }))
  const edges = nodes.slice(1).map((n) => ({ from: nodes[0].ref, to: n.ref }))
  const a = arrange(nodes, edges, nodes[0].ref)
  assert.equal(a.nodes.get(nodes[0].ref).x, a.w / 2)
  assert.deepEqual(a, arrange(nodes, edges, nodes[0].ref))
  assert.equal(new Set([...a.nodes.values()].map((n) => n.x + ',' + n.y)).size, 48)
})
test('a free-layout link detours around an unrelated badge but stays straight in a clear lane', () => {
  const a = { ref: 'a', x: 60, y: 42 },
    b = { ref: 'b', x: 360, y: 42 },
    c = { ref: 'c', x: 210, y: 42 }
  const field = { w: 420, h: 240, nodes: new Map([a, b, c].map((n) => [n.ref, n])) }
  const route = connection(field, a, b)
  assert.match(route.path, /Q/)
  assert.ok(route.y > c.y + 22)
  field.nodes.delete('c')
  assert.equal(connection(field, a, b).y, 42)
  assert.match(connection(field, a, b).path, /L/)
})
