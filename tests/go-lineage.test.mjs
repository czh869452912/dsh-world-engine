import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { pact } from '../dist/sample/pact.js'
import { desk } from '../dist/dsh/go/desk.js'
import { AtlasFeed } from '../dist/dsh/go/atlas.js'
import { fixture, findAction } from './go-fixture.mjs'

test('Go direct shortcuts are scoped to their page and can return to a snapshot on the same live canvas', (t) => {
  const { db, handlers, tap, scope, invoke, view } = fixture(t, ['canvas'])
  db.createBound('a', pact('渡口'))
  const book = db.bound('a')
  const head = db.head(book)
  db.publishLines('a', book, [
    { name: '雨后', project: head.project, origin: { kind: 'fork', parents: [head.request] } }
  ])
  const launch = findAction(view(), '关系图谱')
  assert.deepEqual(Object.keys(launch.value), ['ticket'])
  assert.equal(
    invoke({ ...launch, value: { ...launch.value, target: { lineage: true } } }).open,
    'canvas:world-atlas'
  )
  let data
  const canvas = handlers.get('world-atlas')
  const close = canvas.data(scope, (d) => (data = d))
  assert.equal(data.layer, 'relations')
  close()
  tap('世界线与版本')
  assert.match(invoke(launch).toast, /更新/)
  assert.equal(tap('版本谱系').open, 'canvas:world-atlas')
  const stop = canvas.data(scope, (d) => (data = d))
  assert.equal(data.layer, 'lines')
  assert.equal(
    canvas.actions.explore(scope, { value: { ticket: data.ticket, op: 'open', index: 1 } }).open,
    'panel:world'
  )
  assert.match(tap('关系快照').toast, /已定位/)
  assert.equal(data.layer, 'relations')
  assert.equal(data.branch, '雨后')
  assert.equal(data.readOnly, true)
  stop()
  assert.equal(tap('关系快照').open, 'canvas:world-atlas')
  assert.equal(db.bound('a'), book)
})

test('Go keeps the atlas directory when the device offers no interactive canvas', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', pact('潮声'))
  assert.doesNotMatch(text(), /show-atlas/)
  tap('世界图谱')
  assert.doesNotMatch(text(), /打开交互图谱|show-atlas/)
  assert.match(text(), /事件与因果/)
})

function history(t, project) {
  const { db } = fixture(t)
  db.createBound('a', project)
  const book = db.bound('a')
  const head = db.head(book)
  let data
  const feed = new AtlasFeed((d) => (data = d))
  const start = () => feed.update('a', db, () => ({ kind: 'atlas', lineage: true }))
  const act = (op, rest) => feed.handle(desk(db, 'a'), { op, ticket: data.ticket, ...rest })
  return { db, book, head, frame: () => data, start, act }
}

test('Go traces forks, meetings and joint chapters by page indices and never switches the writing line', (t) => {
  const { db, book, head, start, frame, act } = history(t, pact('渡口之夜'))
  db.createBound('b', blank('别的作品'))
  start()
  assert.equal(frame().nodes.length, 1)
  const old = frame().ticket
  const side = (name, kind, parents, event) => ({
    name,
    project: head.project,
    origin: { kind, parents, event, note: '私密说明', draft: 'draft-id' }
  })
  const [a, b] = db.publishLines('a', book, [
    side('直说', 'fork', [head.request]),
    side('试探', 'fork', [head.request])
  ])
  db.publishLines('a', book, [
    side('重逢', 'meeting', [head.request, db.head(a).request, db.head(b).request]),
    side('直说之后', 'parallel', [db.head(a).request], 'private-event'),
    side('试探之后', 'parallel', [db.head(b).request], 'private-event')
  ])
  start()
  assert.notEqual(frame().ticket, old)
  assert.equal(frame().layer, 'lines')
  assert.deepEqual(frame().nodes[3].parents, [0, 1, 2])
  assert.equal(frame().nodes[4].joint, frame().nodes[5].joint)
  const raw = JSON.stringify(frame())
  for (const text of [
    '私密说明',
    'draft-id',
    'private-event',
    '别的作品',
    book,
    a,
    head.request,
    db.head(a).request
  ])
    assert.equal(raw.includes(text), false)
  assert.equal(act('open', { index: 0, ticket: old }), undefined)
  for (const op of ['focus', 'time', 'wire', 'compare', 'directory', 'mentions', 'source', 'changes'])
    assert.equal(act(op, { index: 1, at: 0, mode: 'matrix', source: 'canon' }), undefined)
  assert.equal(act('snapshot', { index: 9 }), undefined)
  assert.deepEqual(act('open', { index: 1, version: db.head(b).request }), {
    kind: 'version',
    source: db.head(a).request
  })
  assert.deepEqual(act('snapshot', { index: 2 }), [])
  assert.equal(frame().branch, '试探')
  assert.equal(frame().source, 'picked')
  assert.equal(frame().readOnly, true)
  assert.deepEqual(act('layer', { layer: 'lines' }), [])
  assert.equal(frame().nodes[2].active, true)
  assert.equal(db.bound('a'), book)
})

test('The story ruler counts simultaneous events, arrivals and anchors within one visible edition', (t) => {
  const p = blank('传信')
  p.domains = { 回信: ['未寄', '已寄'] }
  p.actions = [
    {
      id: 'letter',
      actor: '林远',
      at: 3,
      sets: { 回信: '已寄' },
      messages: [
        { to: '时宁', via: '未公开的书信', delay: 2, believes: { 回信: '已寄' } },
        { to: '叶舟', via: '另一封信', delay: 2, believes: { 回信: '已寄' } },
        { to: '林岚', via: '尚未送达', delay: 4, believes: { 回信: '已寄' } }
      ]
    }
  ]
  p.horizon = 5
  p.storyAnchors = [
    {
      id: 'posted',
      title: '寄出',
      strength: 'locked',
      condition: { kind: 'event', event: 'letter', before: 5 }
    }
  ]
  const { db, book, head, start, act, frame } = history(t, p)
  db.publishLines('a', book, [
    {
      name: '三天后',
      project: { ...head.project, horizon: 8 },
      origin: { kind: 'fork', parents: [head.request] }
    }
  ])
  start()
  assert.deepEqual(frame().ruler.ticks, [
    { at: 3, events: 1, receipts: 0, anchors: 1 },
    { at: 5, events: 0, receipts: 2, anchors: 0 }
  ])
  assert.doesNotMatch(JSON.stringify(frame()), /传信者|未公开的书信|另一封信|尚未送达|寄出|letter/)
  const original = frame().ticket
  assert.equal(act('snapshot', { index: 1, moment: 0 }), undefined)
  assert.equal(act('trace', { index: -1 }), undefined)
  assert.equal(act('trace', { index: 500 }), undefined)
  assert.deepEqual(act('trace', { index: 1 }), [])
  assert.equal(frame().ruler.index, 1)
  assert.deepEqual(frame().ruler.ticks.at(-1), { at: 7, events: 0, receipts: 1, anchors: 0 })
  assert.equal(act('snapshot', { ticket: original, index: 1, moment: 1 }), undefined)
  assert.equal(act('snapshot', { index: 1, moment: 77 }), undefined)
  assert.deepEqual(act('snapshot', { index: 1, moment: 1, at: 0 }), [])
  assert.equal(frame().branch, '三天后')
  assert.equal(frame().at, 5)
  assert.equal(frame().pinned, true)
  assert.equal(frame().readOnly, true)
  assert.equal(db.bound('a'), book)
})

test('A long version pages story ticks separately from the version list', (t) => {
  const p = blank('航行')
  p.horizon = 101
  p.actions = Array.from({ length: 101 }, (_, i) => ({ id: 'p' + i, at: i + 1, actor: '林远', sets: {} }))
  const { start, act, frame } = history(t, p)
  start()
  assert.equal(frame().ruler.total, 101)
  assert.equal(frame().ruler.ticks.length, 24)
  assert.equal(act('earlierTicks', { index: 0 }), undefined)
  assert.equal(act('laterTicks', { index: 1 }), undefined)
  for (let i = 0; i < 4; i++) assert.deepEqual(act('laterTicks', { index: 0 }), [])
  assert.equal(frame().ruler.ticks[0].at, 97)
  assert.equal(frame().ruler.ticks.at(-1).at, 101)
  assert.equal(frame().offset, 0)
  assert.equal(act('laterTicks', { index: 0 }), undefined)
  assert.deepEqual(act('earlierTicks', { index: 0 }), [])
  assert.equal(frame().ruler.ticks.at(-1).at, 96)
  assert.deepEqual(act('overview'), [])
  assert.equal(frame().ruler.ticks[0].at, 1)
})

test('Go opens at the current edition and keeps the previous page parent addressable', (t) => {
  const { db, book, head, start, frame, act } = history(t, blank('初稿'))
  for (let i = 1; i <= 24; i++) {
    const row = db.propose(book, i, '设定' + i, head.project)
    db.decide(row.request, true)
  }
  start()
  assert.equal(frame().total, 25)
  assert.equal(frame().offset, 22)
  assert.equal(frame().nodes[0].context, true)
  assert.equal(frame().nodes[0].revision, 22)
  assert.deepEqual(frame().nodes[1].parents, [0])
  assert.equal(frame().nodes.at(-1).active, true)
  assert.deepEqual(act('prev'), [])
  assert.equal(frame().offset, 0)
  assert.equal(frame().nodes.length, 22)
  assert.ok(Buffer.byteLength(JSON.stringify(frame())) < 30000)
  assert.deepEqual(act('search', { query: '设定21' }), [])
  assert.deepEqual(
    frame().nodes.map((n) => n.revision),
    [21, 22]
  )
  assert.deepEqual(act('overview'), [])
  assert.equal(frame().offset, 22)
  assert.equal(act('open', { index: 0 }).source, db.lines(book)[0].versions[21].request)
})
