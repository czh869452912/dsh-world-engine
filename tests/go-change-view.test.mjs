import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction } from './go-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { project } from '../scripts/fixture-scale.mjs'

test('Go compares nested changes, waiting or future actions and replayed records in the submitting session only', (t) => {
  const { db, view, tap, text, session } = fixture(t)
  const p = blank('灯塔')
  p.horizon = 1
  p.domains = { 信号: ['灭', '亮', '闪烁'] }
  p.actions = [{ id: 'signal', at: 5, sets: { 信号: '亮' } }]
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  const q = structuredClone(p)
  q.actions[0].sets['信号'] = '闪烁'
  q.actions.push({
    id: 'ship',
    at: 6,
    needs: { 信号: '闪烁' },
    fragment: { title: '轮船靠岸', track: '正文', detail: '红船抛锚。' }
  })
  const pending = db.propose(book, 1, '调整未来信号', q)
  db.record(book, 'a', '面板送审', undefined, pending.request)
  tap('调整未来信号')
  assert.doesNotMatch(text(), /网页版/)
  tap('逐项对照')
  tap('行动')
  tap('signal')
  tap('写入状态')
  const field = findAction(view(), '信号')
  assert.match(session('b').invoke(field).toast, /更新/)
  tap('信号')
  assert.match(text(), /原稿.*亮.*当前稿.*闪烁/)
  tap('返回')
  tap('返回')
  tap('返回')
  tap('轮船靠岸')
  tap('查看完整内容')
  assert.match(text(), /红船抛锚/)
  tap('创作台')
  tap('调整未来信号')
  tap('采纳本稿')
  tap('确认采纳')
  tap('创作记录')
  tap('送审记录')
  tap('调整未来信号')
  tap('逐项对照')
  tap('行动')
  tap('signal')
  tap('写入状态')
  tap('信号')
  assert.match(text(), /闪烁/)
  assert.doesNotMatch(text(), /确认采纳/)
})
test('Go shows both positions on reorder and compares long lists without embedding the book in the panel', (t) => {
  const { db, tap, text } = fixture(t)
  const p = project(10).project
  db.createBound('a', p)
  tap('剧本与作品')
  tap('主手稿')
  tap('第 1 场　第1盏灯')
  tap('场次管理')
  tap('调整发表顺序')
  tap('移到末尾')
  tap('送审调序')
  assert.doesNotMatch(text(), /网页版/)
  tap('逐项对照')
  tap('正文')
  assert.match(text(), /第 2 项 → 第 1 项/)
  tap('下一页')
  tap('第 10 段 · 第1章')
  assert.match(text(), /第 1 项 → 第 10 项/)
  assert.match(text(), /第1盏灯亮了/)
})

test('Go passage review uses chapter and position, keeping exact version ids in details', (t) => {
  const { db, tap, text } = fixture(t)
  const p = blank('雾港')
  p.horizon = 1
  p.actions = [{ id: 'alarm', at: 1, fragment: { title: '求救旗', track: '救援', detail: '大雾' } }]
  p.passages = [
    {
      id: 'flag',
      event: 'alarm',
      reveals: [],
      chapter: '逆潮',
      version: 'before-revision',
      text: '雾里看见一只船。'
    }
  ]
  db.createBound('a', p)
  const book = db.bound('a')
  const q = db.head(book).project
  q.passages[0].text = '雾里看见两只船。'
  q.passages[0].version = 'after-revision'
  const pending = db.propose(book, 1, '修改正文', q)
  db.record(book, 'a', '面板送审', undefined, pending.request)
  tap('修改正文')
  tap('逐项对照')
  tap('正文')
  tap('第 1 段 · 逆潮')
  assert.doesNotMatch(text(), /before-revision|after-revision|passages|flag/)
  assert.ok(text().indexOf('正文内容') < text().indexOf('点按核对版本号'))
  tap('正文内容')
  assert.match(text(), /正文 › 第 1 段 · 逆潮 › 正文内容/)
  assert.match(text(), /一只船.*两只船/)
  tap('返回')
  tap('版本')
  assert.match(text(), /before-revision.*after-revision/)
})
