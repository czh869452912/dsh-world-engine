import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate, blank } from '../dist/project/schema.js'
import { defaults } from '../dist/plugins/index.js'
import { explorePaths, exploreRounds } from '../dist/application/worldlines.js'
const p = blank('账簿')
p.horizon = 14
p.actions = [{ id: 'start', at: 1, sets: { 持有: '林舟' } }]
p.domains = { 持有: ['林舟', '听证官'] }
p.storyAnchors = [
  { id: 'handover', title: '原件送达', condition: { kind: 'event', sets: { 持有: '听证官' }, before: 20 } },
  ...['林舟', '青禾'].map((actor) => ({
    id: actor,
    title: actor + '亲交',
    strength: 'exploratory',
    condition: { kind: 'event', actor, sets: { 持有: '听证官' }, before: 20 }
  }))
]
const paths = ['林舟', '青禾'].map((actor, i) => ({
  id: '线' + i,
  anchors: [actor],
  changes: [
    {
      op: 'event.put',
      item: {
        id: 'send',
        at: 18 + i,
        actor,
        sets: { 持有: '听证官' },
        messages: [{ to: '阿澜', via: '传闻', memory: { note: actor + '亲交' } }]
      }
    }
  ]
}))
test('the same ending can preserve different causes and memories without mutating the common source', () => {
  const v = evaluate(p)
  const prior = JSON.stringify(v)
  const r = explorePaths(v, defaults, 20, paths, ['handover'])
  assert.deepEqual(r.shared, [{ id: 'handover', allMet: true }])
  assert.equal(r.firstDifference, 18)
  assert.deepEqual(r.differentFacts, [])
  assert.deepEqual(r.differentMinds, ['阿澜'])
  assert.deepEqual(
    r.paths.map((a) => a.anchors.map((k) => k.id)),
    [
      ['handover', '林舟'],
      ['handover', '青禾']
    ]
  )
  assert.deepEqual(
    r.paths.map((a) => a.anchors[0].when),
    [18, 19]
  )
  assert.equal(JSON.stringify(v), prior)
})
test('choosing an anchor generates no event and cannot suppress a lock or alter the shared past', () => {
  const v = evaluate({
    ...p,
    storyAnchors: [{ ...p.storyAnchors[0], strength: 'locked' }, ...p.storyAnchors.slice(1)]
  })
  const r = explorePaths(v, defaults, 20, [paths[0], { id: '不送', anchors: ['青禾'] }], ['handover'])
  assert.equal(r.shared[0].allMet, false)
  assert.equal(r.paths[1].valid, false)
  assert.deepEqual(r.paths[1].events, [])
  assert.deepEqual(r.differentFacts, ['持有'])
  const run = (patch) => explorePaths(v, defaults, 20, [paths[0], { id: '另一条', ...patch }])
  assert.throws(() => run({ anchors: ['missing'] }), /未知/)
  assert.throws(() => run({ changes: [{ op: 'event.put', item: { id: 'new', at: 13 } }] }), /分岔/)
  assert.throws(() => run({ changes: [{ op: 'anchor.put', item: p.storyAnchors[0] }] }), /共同基线/)
  assert.throws(() => run({ id: paths[0].id }), /重复/)
})
test('stream merges candidate clocks, never splits simultaneous decisions or publishes future changes', () => {
  const source = evaluate(p)
  const list = structuredClone(paths)
  list[0].changes.push({ op: 'event.put', item: { id: 'bell', at: 18 } })
  const it = exploreRounds(source, defaults, 20, list, ['handover'])
  const a = it.next()
  assert.equal(a.done, false)
  assert.equal(a.value.at, 18)
  assert.deepEqual(
    a.value.paths.map((x) => x.events.length),
    [2, 0]
  )
  assert.equal(a.value.firstDifference, 18)
  assert.doesNotMatch(JSON.stringify(a.value), /青禾|recipe|messages|传闻/)
  const b = it.next()
  assert.equal(b.value.at, 19)
  assert.deepEqual(
    b.value.paths.map((x) => x.anchors[0].state),
    ['met', 'met']
  )
  assert.equal(it.next().value.at, 20)
  const final = it.next()
  assert.equal(final.done, true)
  assert.deepEqual(final.value, explorePaths(source, defaults, 20, list, ['handover']))
  assert.equal(a.value.paths[1].events.length, 0)
})
