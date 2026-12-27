import test from 'node:test'
import assert from 'node:assert/strict'
import { pact } from '../dist/sample/pact.js'
import { blank } from '../dist/project/schema.js'
import { fixture, controls, compactCalls } from './go-fixture.mjs'

test('Go pulls active domain panels and context diagnostics for the selected book', (t) => {
  const { db, text, tap, view } = fixture(t)
  db.createBound('a', pact('海边', db.registry))
  tap('世界概览')
  tap('世界专题')
  for (const name of ['暗线', '动机', '势力', '协商', '上下文']) assert.ok(text().includes(name))
  tap('协商')
  const first = controls(view()).find((x) => x.title && x.action)
  tap(first.title)
  assert.match(text(), /协商/)
  tap('返回')
  tap('返回')
  tap('上下文')
  tap(controls(view()).find((x) => x.title?.startsWith('本轮世界摘要')).title)
  assert.match(text(), /正史 v1/)
})
test('Go operation history pages within the current conversation even after another conversation fills the trace window', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', blank('轨迹'))
  const book = db.bound('a')
  db.bind('b', book)
  const q = blank('轨迹')
  q.horizon = 2
  const pending = db.propose(book, 1, '核对时间', q)
  db.record(book, 'a', '面板送审', undefined, pending.request)
  for (let i = 1; i <= 13; i++) db.record(book, 'a', '稿内动作 ' + i)
  for (let i = 1; i <= 100; i++) db.record(book, 'b', '其他会话 ' + i, '不可见调用')
  tap('创作记录')
  tap('操作记录')
  assert.match(text(), /稿内动作 13/)
  assert.doesNotMatch(text(), /其他会话|不可见调用|面板送审/)
  tap('下一页')
  assert.match(text(), /面板送审/)
  tap('只看关联稿件')
  assert.doesNotMatch(text(), /稿内动作/)
  tap('面板送审')
  assert.match(text(), /核对时间/)
})
test('Go separates future plans from real outcomes and inserts a readable action reference', async (t) => {
  const { db, tap, text } = fixture(t)
  const p = blank('轮渡')
  p.horizon = 1
  p.actions = [{ id: 'boat', at: 4, fragment: { title: '夜航', track: '正文', detail: '最后一艘船亮灯。' } }]
  db.createBound('a', p)
  tap('世界概览')
  tap('本版进展')
  assert.doesNotMatch(text(), /夜航/)
  tap('返回')
  tap('将来安排')
  tap('夜航')
  const { insert } = tap('引用到对话')
  const args = JSON.parse(insert.split('\n')[1])
  assert.deepEqual(args.refs, ['action:boat'])
  const { call } = compactCalls(db, 'a')
  assert.match(JSON.stringify(await call('world_read', args)), /最后一艘船亮灯/)
})
