import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { livingHarbor, edition } from '../dist/sample/harbor.js'
import { query, readNodes } from '../dist/knowledge/query.js'
import { graph } from '../dist/knowledge/graph.js'
function book() {
  const s = livingHarbor(),
    w = edition(s, true)
  return {
    ...blank('港口'),
    ...s,
    passages: w.passages,
    promises: w.promises,
    horizon: 12,
    entities: [
      { kind: 'character', id: '陆七', name: '陆七', aliases: ['七哥'] },
      { kind: 'character', id: 'other', name: '陆七' }
    ]
  }
}
test('typed references retain evidence, distinguish names and cut delayed deliveries', () => {
  const p = book(),
    v = evaluate(p),
    g = graph(v)
  assert.equal(g.nodes.get('character:other').title, '陆七')
  assert.equal(g.nodes.get('character:陆七').data.aliases[0], '七哥')
  assert.ok(g.links.get('character:沈舟').some((e) => e.source === 'event:parcel'))
  assert.ok(g.nodes.has('memory:hide:0'))
  const early = graph(v, 8)
  assert.ok(!early.nodes.has('memory:hide:0'))
  assert.ok(!early.nodes.has('action:hide'))
  assert.equal(g.nodes.get('action:hide').data.id, 'hide')
  assert.equal(early.nodes.get('goal:封存港簿').state, 'dormant')
  assert.equal(early.nodes.get('event:hide').data.messages.length, 0)
  assert.ok(!early.links.get('event:hide').some((e) => e.to === 'character:罗岚'))
  p.entities.push(p.entities[0])
  assert.throws(() => evaluate(p), /重复/)
})
test('find aliases and evidence paths, paginate and distinguish mistaken beliefs', () => {
  const v = evaluate(book())
  assert.equal(query(v, { query: '七哥' }).results[0].ref, 'character:陆七')
  const path = query(v, { from: 'character:陆七', to: 'character:沈舟', edges: ['托信'] })
  assert.equal(path.results[0].path[0].source, 'event:parcel')
  assert.equal(
    query(v, { from: 'character:陆七', to: 'character:沈舟', direction: 'out', edges: ['托信'] }).results
      .length,
    0
  )
  assert.ok(
    query(v, { belief: { key: '航道', state: 'mistaken' }, at: 3 }).results.some(
      (n) => n.ref === 'character:陆七'
    )
  )
  assert.equal(query(v, { type: 'event', limit: 2 }).nextOffset, 2)
  assert.deepEqual(readNodes(v, ['character:陆七'], 8, 0, ['aliases'])[0].data, { aliases: ['七哥'] })
  assert.ok(query(v, { from: 'character:沈澄', type: 'promise', depth: 3 }).results.length)
  assert.throws(() => query(v, { depth: 100 }))
})
test('media revisions are independently addressable', () => {
  const p = book()
  p.assets = [1, 2].map((revision) => ({
    mediaId: 'seal',
    revision,
    kind: 'image',
    name: '印',
    uri: 'img' + revision,
    credit: '作者',
    target: '铜印'
  }))
  const out = readNodes(evaluate(p), ['asset:seal@1', 'asset:seal@2'])
  assert.deepEqual(
    out.map((n) => n.data.uri),
    ['img1', 'img2']
  )
})
