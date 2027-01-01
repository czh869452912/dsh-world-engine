import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'
import { visibleEntries, describeSelection } from '../dist/knowledge/selection.js'
import { neighborhood } from '../dist/knowledge/neighborhood.js'
import { trajectory } from '../dist/knowledge/trajectory.js'
import { constellation } from '../dist/studio/orbits.js'
import { eventScenes, sceneConsequences } from '../dist/knowledge/eventScenes.js'
import { people, preparation, handover } from '../scripts/fixture-history.mjs'

const seed = () =>
  applyBatch(
    blank('渡口'),
    [
      ...people.map((item) => ({ op: 'entity.put', item })),
      { op: 'domain.set', key: '持有/letter', values: ['zhou', 'lan'] },
      { op: 'domain.set', key: '持有/original', values: ['zhou', 'lan'] },
      preparation,
      {
        ...handover,
        attempt: {
          ...handover.attempt,
          messages: [{ to: 'lan', via: '汽笛', delay: 2, memory: { note: '开船了' } }]
        },
        history: {
          ...handover.history,
          steps: handover.history.steps.map((s) =>
            s.id === 'thread' ? { ...s, links: [{ ref: 'object:letter', role: '推出' }] } : s
          )
        }
      },
      {
        op: 'relation.put',
        item: { id: 'r', from: 'character:lan', to: 'character:zhou', event: 'handover', label: '受托' }
      },
      { op: 'advance', to: 11 }
    ],
    'terms'
  )

test('author maps use the same scene, credit names and replayed state changes without fabricating a current location', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('s', seed().project)
  const book = db.bound('s')
  const view = db.head(book)
  const { request } = view
  const data = visibleEntries(view, 11, '')
  const map = trajectory(db, book, request)
  const e = map.events.find((e) => e.id === 'handover')
  const entry = data.find((v) => v.event.id === e.id)
  assert.deepEqual(entry.scene, e.scene)
  assert.deepEqual(e.causes, ['prep'])
  assert.deepEqual(e.informedBy, [])
  assert.equal(map.receipts[0].recipient, '林岚')
  assert.deepEqual(e.scene.tracks, ['明线', '名单'])
  assert.equal(e.scene.actor, '周叔')
  assert.match(e.detail, /林岚.*衣袋/)
  assert.match(sceneConsequences(e.scene, 8).join(' '), /替信的持有人.*周叔 → 林岚/)
  assert.match(sceneConsequences(e.scene, 8).join(' '), /林岚 → 周叔.*受托/)
  assert.doesNotMatch(sceneConsequences(e.scene, 8).join(' '), /汽笛/)
  assert.match(sceneConsequences(e.scene, 10).join(' '), /林岚 收到.*汽笛/)
  for (const ref of ['character:lan', 'object:letter', 'location:gate', 'thread:list'])
    assert.ok(e.refs.includes(ref), ref)
  const graph = neighborhood(data)
  const target = { kind: 'event', entry }
  const connected = graph.explore(target)
  assert.ok(connected.some((l) => l.target.name === 'object:letter' && l.caption === '推出'))
  assert.ok(connected.some((l) => l.target.name === 'gate' && l.caption === '场地'))
  assert.ok(connected.some((l) => l.target.name === 'lan' && l.caption === '取件人'))
  assert.equal(graph.here.size, 0)
  const sky = constellation(data, graph, target)
  assert.ok(sky.stars.some((s) => s.title === '替信' && s.target.name === 'object:letter'))
  assert.ok(sky.stars.some((s) => s.title === '渡口寄存处' && s.target.name === 'gate'))
  for (const kind of ['cause', 'relation', 'place', 'entity', 'person'])
    assert.ok(
      sky.arcs.some((a) => a.kind === kind),
      kind
    )
  const item = describeSelection(view, { base: 1, time: 8, viewer: '', kind: 'entity', key: 'object:letter' })
  assert.equal(item.selection.ref, 'object:letter')
  assert.equal(item.selection.title, '替信')
  assert.ok(item.related.some((r) => r.ref === 'event:handover'))
  const earlier = describeSelection(view, {
    base: 1,
    time: 7,
    viewer: '',
    kind: 'entity',
    key: 'object:letter'
  })
  assert.ok(earlier.related.some((r) => r.ref === 'event:prep' && r.via === '持有变化'))
  assert.ok(!earlier.related.some((r) => r.ref === 'event:handover'))
  // A registered dossier exists before its first appearance. Its future
  // holders and scenes must still be absent from the earlier snapshot.
  const setup = describeSelection(view, {
    base: 1,
    time: 6,
    viewer: '',
    kind: 'entity',
    key: 'object:letter'
  })
  assert.equal(setup.selection.title, '替信')
  assert.deepEqual(setup.related, [])
  assert.doesNotMatch(JSON.stringify(setup), /event:prep|event:handover|持有变化|开船了/)
})
test('a character atlas never serializes author scene names, changes, credits or unreached messages', () => {
  const view = seed()
  assert.deepEqual(visibleEntries(view, 9, 'lan'), [])
  const late = visibleEntries(view, 10, 'lan')
  assert.equal(late.length, 1)
  assert.equal(late[0].text, '开船了')
  assert.doesNotMatch(JSON.stringify(late), /林岚|周叔|名单|取件人|持有|受托|纸|蓝线|handover/)
  assert.equal(neighborhood(late).entities.size, 0)
  assert.throws(() =>
    describeSelection(
      { ...view, base: 0 },
      { base: 1, time: 10, viewer: 'lan', kind: 'entity', key: 'object:letter' }
    )
  )
  assert.equal(eventScenes(view, 8).get('handover').deliveries.length, 0)
})
test('a multi-source beat attaches the current steps and saves its ending for the final event', () => {
  const view = seed()
  const h = structuredClone(handover.history)
  h.steps = h.steps.map((s, i) => ({ ...s, source: i === 0 ? 'event:prep' : 'event:handover' }))
  view.project.beats = [{ ...view.project.beats[1], sources: ['event:prep', 'event:handover'], history: h }]
  const early = eventScenes(view, 7).get('prep')
  assert.match(early.moments[0].action, /铜牌/)
  assert.doesNotMatch(JSON.stringify(early.moments), /蓝线|替信|受托|交出|衣袋/)
  assert.equal(early.moments[0].end, undefined)
  const later = eventScenes(view).get('handover')
  assert.equal(later.moments[0].end, h.end)
  assert.doesNotMatch(later.moments[0].action, /铜牌/)
})
