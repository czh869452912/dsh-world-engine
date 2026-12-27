import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction, compactCalls } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'

function setup(t) {
  const f = fixture(t)
  const { db } = f
  db.createBound('a', project(3).project)
  const book = db.bound('a')
  db.bind('b', book)
  const p = db.head(book).project
  p.passages[0].text = '第1盏灯亮了，潮水涌上岸。'
  p.passages[0].version = 'new'
  p.actions.push({
    id: 'side',
    actor: '舟子',
    at: 2,
    fragment: { track: '暗线', title: '码头交接', detail: '二层柜台' }
  })
  const { request } = db.propose(book, 1, '核对线索', p)
  db.record(book, 'a', '面板送审', undefined, request)
  f.tap('审阅稿件')
  f.tap('核对线索')
  f.tap('剧情演进')
  return { ...f, book, request }
}

test('Go traces onstage text changes and offstage actions to their own timeline and graph', (t) => {
  const { tap, view, text, db, book, request, session } = setup(t)
  assert.match(text(), /仅正文/)
  assert.match(text(), /码头交接/)
  tap('创作台')
  tap('功能索引')
  tap('查找功能', { query: '剧情演进' })
  assert.match(text(), /待审稿 · 核对线索/)
  tap('剧情演进')
  tap('筛选演进', { query: 'T1' })
  assert.match(text(), /第1盏灯/)
  assert.doesNotMatch(text(), /码头交接/)
  tap('清除搜索')
  tap('场外')
  assert.doesNotMatch(text(), /第1盏灯/)
  const event = findAction(view(), '码头交接')
  assert.match(session('b').invoke(event).toast, /更新/)
  tap('码头交接')
  assert.match(text(), /二层柜台/)
  assert.doesNotMatch(text(), /对照稿图谱|引用到对话/)
  tap('本稿图谱')
  assert.match(text(), /T2 \/ 3/)
  assert.match(text(), /只读/)
  assert.doesNotMatch(text(), /定位此事件|引用到对话/)
  tap('返回')
  tap('返回')
  tap('正文变动')
  tap('筛选演进', { query: '林岚' })
  assert.doesNotMatch(text(), /码头交接/)
  tap('第1盏灯')
  assert.match(text(), /改写 1 段/)
  tap('对照稿图谱')
  assert.match(text(), /v1/)
  assert.doesNotMatch(text(), /潮水|打开档案|引用到对话/)
  tap('返回')
  tap('本稿第 1 段')
  assert.match(text(), /沙子被照得雪白/)
  assert.match(text(), /潮水涌上岸/)
  assert.doesNotMatch(db.head(book).project.passages[0].text, /潮水/)
  db.decide(request, false)
  assert.match(text(), /状态已变化/)
  assert.doesNotMatch(text(), /潮水/)
  tap('创作台')
  tap('创作记录')
  tap('送审记录')
  tap('核对线索')
  tap('剧情演进')
  assert.match(text(), /历史送审稿/)
  assert.match(text(), /码头交接/)
  assert.doesNotMatch(text(), /采纳本稿/)
})

test('Go can compare saved scene writing against the previous step or the original canon', async (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', project(3).project)
  const { call } = compactCalls(db, 'a')
  let draft
  for (let i = 1; i <= 2; i++) {
    const result = await call('world_edit', {
      ...(draft ? { draft } : { objective: '商议' }),
      changes: [{ op: 'passage.write', id: 'u' + i + '-1', text: '第' + i + '盏灯亮了，海水打湿了一切。' }]
    })
    assert.equal(result.status, 'validated')
    draft = result.draft
  }
  tap('创作记录')
  tap('商议')
  tap('对照上一步')
  tap('剧情演进')
  assert.match(text(), /对照上一步/)
  assert.doesNotMatch(text(), /第1盏灯/)
  assert.match(text(), /第2盏灯/)
  tap('第2盏灯')
  tap('对照稿图谱')
  assert.match(text(), /历史草稿 · 第 1 步/)
  tap('返回')
  tap('返回')
  tap('对照原正史')
  assert.match(text(), /第1盏灯/)
  tap('第1盏灯')
  tap('下一处')
  assert.match(text(), /本稿第 2 段/)
})
test('Go keeps all linked paragraphs beyond the chat preview and reopens accepted timelines', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', project(1).project)
  const book = db.bound('a')
  const p = db.head(book).project
  for (let i = 2; i <= 13; i++)
    p.passages.push({ ...p.passages[0], id: 'extra' + i, text: '第' + i + '处变化' })
  const { request } = db.propose(book, 1, '补写', p)
  db.record(book, 'a', '面板送审', undefined, request)
  db.decide(request, true)
  tap('世界图谱')
  tap('剧情演进')
  tap('第1盏灯')
  assert.match(text(), /关联原文 · 13 段/)
  tap('下一页')
  tap('下一页')
  tap('本稿第 13 段')
  assert.match(text(), /第13处变化/)
  assert.match(text(), /无此段/)
  tap('回到变化')
  assert.match(text(), /11 – 13/)
})
