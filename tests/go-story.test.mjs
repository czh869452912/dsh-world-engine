import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction } from './go-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { dispatch } from '../dist/dsh/remote.js'

test('Go creates typed result anchors without scheduling actions and preserves locked edits until confirmation', (t) => {
  const { db, book, tap, text } = scenario(t)
  const head = () => db.head(book).project
  const original = head().actions
  tap('故事锚点')
  tap('添加锚点')
  tap('时刻事实')
  tap('潮水')
  tap('低')
  tap('强度 · 引导')
  tap('锁定')
  tap('关联故事线')
  tap('账本')
  tap('完成选择')
  tap('填写锚点')
  assert.match(tap('提交锚点待审', { title: '潮水回落', at: '1' }).toast, /待审/)
  assert.equal(head().storyAnchors, undefined)
  tap('采纳本稿')
  tap('确认采纳')
  const [a] = head().storyAnchors
  assert.deepEqual(a.condition, { kind: 'fact', key: '潮水', equals: '低', at: 1 })
  assert.deepEqual(a.tracks, ['secret'])
  assert.equal(a.strength, 'locked')
  tap('故事线与事件')
  tap('故事锚点')
  assert.match(text(), /已达成/)
  tap('潮水回落')
  tap('调整锚点')
  tap('重选条件')
  tap('事件发生')
  tap('靠岸')
  tap('填写锚点')
  assert.match(tap('提交锚点待审', { from: '3', end: '1' }).toast, /整数/)
  assert.match(tap('提交锚点待审', { from: '0', end: '1' }).toast, /待审/)
  tap('采纳本稿')
  assert.match(tap('确认采纳').toast, /锚点/)
  assert.equal(head().storyAnchors[0].condition.kind, 'fact')
  tap('确认采纳', { locks: '确认变更锚点' })
  assert.equal(head().storyAnchors[0].condition.event, 'c')
  assert.equal(head().storyAnchors[0].condition.before, 2)
  assert.deepEqual(head().actions, original)
})

function scenario(t) {
  const f = fixture(t)
  const p = blank('码头')
  p.entities = [
    { kind: 'thread', id: 'secret', name: '账本' },
    { kind: 'character', id: 'lan', name: '林岚' }
  ]
  p.horizon = 3
  p.domains = { 潮水: ['高', '低'] }
  p.actions = [
    { id: 'c', at: 1, fragment: { track: '正文', title: '靠岸', detail: '船到了。' }, sets: { 潮水: '低' } },
    ...[2, 3, 4].map((at) => ({
      id: 'a' + at,
      at,
      actor: 'lan',
      fragment: { track: '暗线', title: '停靠' + at, detail: '码头' }
    }))
  ]
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  f.db.bind('b', book)
  f.tap('故事线与事件')
  return { ...f, book }
}

test('Go attaches several offstage actions to a scene, retimes only the requested one and keeps its review private', (t) => {
  const { db, book, tap, text, view, invoke, session } = scenario(t)
  tap('故事线进展')
  tap('整理场外事件')
  assert.doesNotMatch(text(), /停靠4/)
  for (const i of [2, 3]) {
    tap('停靠' + i)
    tap('靠岸')
    if (i === 2) tap('同步时刻')
    tap('账本')
    tap('加入关联清单')
  }
  tap('核对关联清单')
  assert.match(text(), /其中 1 件同步时刻/)
  const confirm = findAction(view(), '生成修订稿并审阅')
  assert.match(session('b').invoke(confirm).toast, /更新/)
  assert.match(invoke(confirm).toast, /修订稿/)
  assert.match(invoke(confirm).toast, /更新/)
  assert.equal(db.head(book).project.actions[1].at, 2)
  const [entry] = db.submissions(book, 'a')
  const draft = db.read(entry.request)
  assert.equal(draft.project.actions[1].at, 1)
  assert.equal(draft.project.actions[2].at, 3)
  assert.equal(draft.project.actions[2].fragment.origin, 'c')
  assert.equal(draft.project.actions[2].fragment.track, 'secret')
  assert.equal(db.submissions(book, 'b').length, 0)
  assert.equal(db.sessionTasks(book, 'a').length, 1)
  assert.equal(db.liveDraft(book, 'a', 1).proposal, entry.request)
  assert.equal(db.liveDraft(book, 'a', 1, 'agent'), undefined)
  assert.equal(dispatch(db, { session: 'a', action: { op: 'threads', book, base: 1 } }).draft, null)
  assert.equal(db.sessionTasks(book, 'b').length, 0)
  tap('采纳本稿')
  tap('确认采纳')
  assert.equal(db.head(book).project.actions[1].at, 1)
})

test('Go date and event lookup distinguish future plans and link evidence to conversation', (t) => {
  const { tap, text } = scenario(t)
  tap('查找事件')
  tap('按条件查找', { time: '1' })
  assert.doesNotMatch(text(), /停靠2|停靠3|停靠4/)
  tap('靠岸')
  tap('前因与后果')
  assert.match(text(), /潮水/)
  assert.match(tap('引用补叙要求').insert, /event:c/)
  tap('创作台')
  tap('故事线与事件')
  tap('故事线进展')
  assert.match(text(), /1 项将来安排/)
})
