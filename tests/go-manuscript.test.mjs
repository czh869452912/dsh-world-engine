import test from 'node:test'
import assert from 'node:assert/strict'
import { project } from '../scripts/fixture-scale.mjs'
import { writingRequest } from '../dist/project/continuation.js'
import { fixture, findAction, controls } from './go-fixture.mjs'

test('Go stages the shared continuation request without auto-sending, honours the primary volume and refuses stale settings', (t) => {
  const { tap, db, book, view, invoke, text } = open(t)
  const start = () => {
    tap('创作台')
    tap('继续创作')
    tap('续写范围')
  }
  start()
  tap('写 5 场')
  tap('另起新章')
  const direction = '到港时停笔。'
  const effect = tap('填入续写要求', { direction })
  assert.equal(
    effect.insert,
    writingRequest({ book, base: 1, through: 12, count: 5, split: 'new', direction })
  )
  const stale = findAction(view(), '填入续写要求')
  db.setAuthorSettings('a', book, 1, {
    follow: true,
    perspective: 'external',
    primary: 'side',
    views: [{ work: 'side', title: '领航员卷', perspective: 'character', actor: 'lan', isolated: true }]
  })
  assert.match(invoke(stale).toast, /设置已变化/)
  start()
  tap('按目标推进')
  assert.match(text(), /领航员卷/)
  const updated = tap('填入续写要求').insert
  assert.match(updated, /writeView:true/)
  assert.match(updated, /work="side"/)
  assert.doesNotMatch(updated, /checks:/)
  assert.equal(db.submissions(book, 'a').length, 0)
})

function open(t, p = project(12).project) {
  const f = fixture(t)
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book).project
  const read = () => {
    f.tap('阅读作品')
    f.tap('手稿正文')
  }
  const approve = () => {
    f.tap('采纳本稿')
    assert.match(f.tap('确认采纳').toast, /已采纳/)
  }
  read()
  return { ...f, head, book, read, approve }
}

test('Go finds manuscript text, pins exact duplicate occurrences with UTF-16 offsets and clears per session', (t) => {
  const p = project(2).project
  p.passages[1].text += ' 🌙灯亮了。'
  const { db, book, tap, text } = open(t, p)
  tap('查找正文')
  tap('查找段落', { query: '🌙' })
  assert.doesNotMatch(text(), /第1盏灯/)
  tap('第 2 段 · 第1章')
  tap('指定选段')
  assert.match(tap('指定并引用', { quote: '灯亮了' }).toast, /多处/)
  assert.match(tap('指定并引用', { quote: '灯亮了', occurrence: '3' }).toast, /没有找到/)
  const effect = tap('指定并引用', { quote: '灯亮了', occurrence: '2' })
  assert.match(effect.insert, /selected:true/)
  assert.doesNotMatch(effect.insert, /🌙|灯亮了/)
  const { start, end } = db.focus(book, 'a')
  assert.equal(start, p.passages[1].text.lastIndexOf('灯亮了'))
  assert.equal(end - start, 3)
  assert.equal(db.focus(book, 'b'), undefined)
  tap('取消指定')
  assert.equal(db.focus(book, 'a'), undefined)
})

test('Go preloads editable manuscript chunks and preserves adjacent content, original chapter and canon', (t) => {
  const p = project(1).project
  const text = p.passages[0].text
  const before = text + '甲'.repeat(599 - text.length) + '🌙'
  p.passages[0].text = before + '雪'.repeat(600) + '尾声'
  const { tap, view, invoke, head, db, book, approve } = open(t, p)
  tap('读最新一节')
  tap('修改段落')
  const field = () => controls(view()).find((x) => x.bind?.endsWith('_text')).value
  assert.equal(field(), before)
  tap('下一部分')
  assert.equal(field(), '雪'.repeat(600))
  assert.match(tap('提交正文待审', {}).toast, /没有变化/)
  const form = findAction(view(), '提交正文待审', { text: ' 天色晚了。\n' })
  assert.match(invoke(form).toast, /待审/)
  assert.equal(head().passages[0].text, p.passages[0].text)
  const after = db.read(db.submissions(book, 'a')[0].request).project.passages[0]
  assert.equal(after.text, before + ' 天色晚了。\n尾声')
  assert.equal(after.chapter, '第1章')
  assert.notEqual(after.version, p.passages[0].version)
  approve()
  assert.equal(head().passages[0].text, after.text)
  assert.match(invoke(form).toast, /更新/)
})

test('Go appends to the chosen scene and merges chapters without replacing passage versions', (t) => {
  const { read, head, tap, approve, text } = open(t)
  const last = head().passages.at(-1)
  tap('追加正文')
  tap('第 12 场 · 第12盏灯')
  assert.match(tap('提交正文待审', { text: '沉默里，船靠岸了。' }).toast, /待审/)
  assert.equal(head().passages.length, 12)
  approve()
  assert.equal(head().passages.length, 13)
  assert.equal(head().passages.at(-1).chapter, '第2章')
  assert.deepEqual(head().passages[11], last)
  read()
  tap('按章阅读')
  tap('第2章')
  tap('整理章节')
  tap('提交改名待审', { title: '余波' })
  approve()
  assert.equal(head().passages[11].version, last.version)
  read()
  tap('按章阅读')
  tap('余波')
  tap('整理章节')
  tap('并入上一章待审')
  tap('第1章')
  assert.match(text(), /章名　余波/)
  tap('返回')
  approve()
  assert.ok(head().passages.every((p) => p.chapter === '第1章'))
  assert.equal(head().passages[11].version, last.version)
})
