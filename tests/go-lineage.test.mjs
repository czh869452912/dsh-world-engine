import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { pact } from '../dist/sample/pact.js'
import { desk } from '../dist/dsh/go/desk.js'
import { AtlasFeed } from '../dist/dsh/go/atlas.js'
import { fixture } from './go-fixture.mjs'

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
