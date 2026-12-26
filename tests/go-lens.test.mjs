import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, compactCalls } from './go-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { project } from '../scripts/fixture-scale.mjs'

test('Go character history and pinned messages cannot disclose the author event or another recipient', async (t) => {
  const { db, tap, text } = fixture(t)
  const p = blank('信使')
  p.entities = [
    { kind: 'character', id: 'lan', name: '林岚' },
    { kind: 'character', id: 'ming', name: '方明' }
  ]
  p.horizon = 5
  p.actions = [
    {
      id: 'night',
      at: 1,
      fragment: { title: '密令原件', track: '正文', detail: '暗号是铃声。' },
      messages: [
        { to: 'ming', via: '密电', memory: { note: '给方明的指令' } },
        { to: 'lan', via: '信鸽', memory: { note: '先遣队换了旗子。' }, delay: 3 }
      ]
    }
  ]
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  tap('档案与关系')
  tap('林岚')
  tap('当时所知')
  tap('回看人物经历', { time: '3' })
  assert.doesNotMatch(text(), /密电|密令|铃声|旗子|信鸽/)
  tap('回看人物经历', { time: '4' })
  assert.match(text(), /旗子/)
  assert.doesNotMatch(text(), /密电|密令|铃声|方明/)
  tap('消息 · 信鸽')
  tap('定位这条消息')
  assert.doesNotMatch(text(), /密电|密令|铃声|方明/)
  assert.match(tap('指定并引用').insert, /selected:true/)
  assert.equal(db.nodeFocus(book, 'b'), undefined)
  const { call } = compactCalls(db, 'a')
  const selected = await call('world_read', { selected: true })
  assert.equal(selected.viewer, 'lan')
  assert.equal(selected.horizon, 4)
  assert.match(selected.selection.detail, /旗子/)
  assert.doesNotMatch(JSON.stringify(selected), /密电|密令|铃声|方明|night/)
  tap('创作台')
  tap('继续创作')
  tap('信鸽')
  tap('取消指定')
  assert.equal(db.nodeFocus(book, 'a'), undefined)
})

test('Go limits scene perceptions by clock and switching an author event clears only this session’s text focus', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', project(3).project)
  const book = db.bound('a')
  tap('档案与关系')
  tap('林岚')
  tap('当时所知')
  tap('回看人物经历', { time: '1' })
  assert.match(text(), /第1盏灯/)
  assert.doesNotMatch(text(), /第2盏灯|第3盏灯|林岚伸手/)
  db.setFocus(book, { base: 1, passage: db.head(book).project.passages[0].id, start: 0, end: 2 }, 'a')
  tap('创作台')
  tap('故事线与事件')
  tap('全部事件')
  tap('第2盏灯')
  tap('定位此事件')
  tap('指定并引用')
  assert.equal(db.nodeFocus(book, 'a').key, 'e2')
  assert.equal(db.focus(book, 'a'), undefined)
})
