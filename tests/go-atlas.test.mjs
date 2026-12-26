import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { pact } from '../dist/sample/pact.js'
import { project } from '../scripts/fixture-scale.mjs'
import { desk } from '../dist/dsh/go/desk.js'
import { atlasData, AtlasFeed } from '../dist/dsh/go/atlas.js'
import { fixture } from './go-fixture.mjs'

test('Go relation views use effective ties, delayed trust and ended links at the selected tick', (t) => {
  const { db } = fixture(t)
  const p = blank('故交')
  const a = 'character:a',
    b = 'character:b'
  const tie = { id: 'tie', from: a, to: b, label: '师生' }
  p.entities = [
    { id: 'a', name: '甲', kind: 'character' },
    { id: 'b', name: '乙', kind: 'character' }
  ]
  p.horizon = 5
  p.actions = [
    {
      id: 'cut',
      at: 3,
      messages: [
        { to: 'a', via: '信', delay: 2, memory: { note: '原来如此', trust: { person: 'b', delta: 30 } } }
      ]
    }
  ]
  p.relations = [tie, { ...tie, id: 'end', ended: true, event: 'cut' }]
  db.createBound('a', p)
  const s = desk(db, 'a')
  assert.equal(atlasData(s, { at: 2 }).data.edges[0].label, '师生')
  assert.deepEqual(atlasData(s, { at: 4 }).data.edges, [])
  assert.equal(atlasData(s, { at: 5 }).data.edges[0].label, '信任 30')
})

test('Go offline canvas routes only current opaque node indices to the same author panel', (t) => {
  const { db, tap, text, scope, handlers, session } = fixture(t, ['canvas'])
  db.createBound('a', pact('雾港同盟'))
  db.bind('b', db.bound('a'))
  tap('世界图谱')
  assert.equal(tap('打开交互图谱').open, 'canvas:world-atlas')
  const canvas = handlers.get('world-atlas')
  let message
  const stop = canvas.data(scope, (data) => (message = data))
  const value = { ticket: message.ticket, op: 'open', index: 0, ref: 'character:伪造' }
  assert.equal(canvas.actions.explore(session('b').scope, { value }).open, undefined)
  assert.equal(canvas.actions.explore(scope, { value }).open, 'panel:world')
  assert.match(text(), /沈澄/)
  assert.doesNotMatch(text(), /伪造/)
  canvas.actions.explore(scope, { value: { ...value, op: 'layer', layer: 'events' } })
  assert.equal(message.layer, 'events')
  assert.equal(canvas.actions.explore(scope, { value }).open, undefined)
  assert.doesNotMatch(JSON.stringify(message), /diplomacy:stock/)
  stop()
  const stopOther = canvas.data({ sessionId: 'ordinary' }, (data) => (message = data))
  assert.doesNotMatch(JSON.stringify(message), /沈澄|同盟/)
  stopOther()
})
test('Go list fallback is usable without canvas, with stable time and safe search', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', pact('雾港同盟'))
  tap('世界图谱')
  assert.doesNotMatch(text(), /打开交互图谱/)
  tap('势力与任职')
  tap('按时刻查找', { at: '0', query: '渡船会' })
  tap('渡船会')
  assert.match(text(), /T0/)
  const args = JSON.parse(tap('引用到对话').insert.split('\n')[1])
  assert.equal(args.at, 0)
  assert.ok(args.refs[0].startsWith('faction:'))
})
test('Go canvas bounds long projects and never projects another session proposal or arbitrary graph data', (t) => {
  const { db } = fixture(t)
  const p = project(550).project
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  const q = db.head(book).project
  q.entities[0].summary = '属于第二个会话'
  const pending = db.propose(book, 1, '新稿', q)
  db.record(book, 'b', '面板送审', undefined, pending.request)
  let data
  const feed = new AtlasFeed((d) => (data = d))
  feed.update('a', db)
  const act = (op, rest) => feed.handle(desk(db, 'a'), { ticket: data.ticket, op, ...rest })
  for (const layer of ['relations', 'events', 'all']) {
    act('layer', { layer })
    assert.ok(data.nodes.length <= 28)
    assert.ok(data.edges.length <= 70)
    assert.ok(Buffer.byteLength(JSON.stringify(data)) < 32768)
    assert.doesNotMatch(JSON.stringify(data), /属于第二个会话|"payload"|"project"|"request"|"ref"/)
  }
  act('source', { source: 'pending' })
  assert.equal(data.nodes, undefined)
  feed.update('b', db)
  feed.handle(desk(db, 'b'), { ticket: data.ticket, op: 'source', source: 'pending' })
  assert.match(JSON.stringify(data), /属于第二个会话/)
  feed.update(undefined, db)
  assert.equal(data.nodes, undefined)
})
