import test from 'node:test'
import assert from 'node:assert/strict'
import { project } from '../scripts/fixture-scale.mjs'
import { pact } from '../dist/sample/pact.js'
import { fixture, compactCalls, manuscript } from './go-fixture.mjs'

test('Go slash commands enter the requested native view without invoking a model or taking a decision', async (t) => {
  const { db, handlers, scope, text, allowed } = fixture(t)
  const command = (suffix = '') => handlers.get('world-command' + suffix)(scope, {})
  const draft = await manuscript(db, 'a', '夜航')
  assert.equal(command('-review').open, 'panel:world')
  assert.match(text(), /采纳本稿/)
  db.decide(draft.request, true)
  assert.equal(command('-review').open, 'panel:world')
  assert.match(text(), /暂时没有待审/)
  assert.equal(command('-write').open, 'panel:world')
  assert.match(text(), /续写范围/)
  assert.equal(command('-read').open, 'panel:world')
  assert.match(text(), /手稿正文/)
  assert.equal(command().open, 'panel:world')
  assert.match(text(), /创作记录/)
  allowed.delete('a')
  for (const dest of ['', '-read', '-write', '-review']) assert.equal(command(dest).open, undefined)
})

test('Go mentions rank safe canonical names and produce actual line- and revision-bound reads', async (t) => {
  const { db, allowed, handlers, scope } = fixture(t)
  const items = (q, s = scope) => handlers.get('world-mention')(q, s)
  const p = project(18).project
  p.entities[0].aliases = ['北星']
  p.entities[0].summary = '不在候选'
  db.createBound('a', p)
  const book = db.bound('a')
  db.createBound('b', project(1).project)
  const next = db.head(book).project
  next.entities[0].name = '林船长'
  const pending = db.propose(book, 1, '改名', next)
  db.record(book, 'a', '面板送审', undefined, pending.request)
  assert.equal(items('北星')[0].label, '林岚')
  assert.equal(items('林船长').length, 0)
  assert.deepEqual(items('北星', { sessionId: 'b' }), [])
  assert.deepEqual(items('林', { sessionId: 'c' }), [])
  assert.equal(items('盏灯').length, 8)
  assert.equal(items('b1')[0].label, '第1盏灯')
  assert.doesNotMatch(JSON.stringify(items('')), /不在候选|伸手按亮|岸边/)
  const { call } = compactCalls(db, 'a')
  for (const key of ['character:lan', 'beat:b18', 'event:e2']) {
    const [{ insertText }] = items(key)
    assert.ok(insertText.startsWith('world_read('))
    const args = JSON.parse(insertText.slice(11, -1))
    assert.deepEqual(args, { line: book, base: 1, refs: [key] })
    const r = await call('world_read', args)
    assert.equal(r.results[0].ref, key)
    assert.ok(!r.results[0].missing)
  }
  const old = JSON.parse(items('北星')[0].insertText.slice(11, -1))
  await assert.rejects(compactCalls(db, 'b').call('world_read', old), /其他世界线/)
  db.decide(pending.request, true)
  assert.equal(items('北星')[0].label, '林船长')
  await assert.rejects(call('world_read', old), /正史已更新/)
  allowed.delete('a')
  assert.deepEqual(items('北星'), [])
})

test('Go mentions include readable active members and factions without a separate profile', async (t) => {
  const { db, handlers, scope } = fixture(t)
  db.createBound('a', pact('雾港同盟', db.registry))
  const { call } = compactCalls(db, 'a')
  const items = handlers.get('world-mention')('', scope)
  assert.ok(items.some((i) => i.label === '沈澄'))
  assert.ok(items.some((i) => i.label === '渡船会'))
  assert.doesNotMatch(JSON.stringify(items), /diplomacy:stock/)
  for (const item of items) {
    const { results } = await call('world_read', JSON.parse(item.insertText.slice(11, -1)))
    assert.ok(!results[0].missing, item.label)
  }
})
