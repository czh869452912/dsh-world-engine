import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'

function setup(t) {
  const f = fixture(t)
  const p = project(2).project
  p.works[0].units.pop()
  p.beats.pop()
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  f.db.bind('b', book)
  const head = () => f.db.head(book).project
  const open = () => {
    f.tap('剧本与作品')
    f.tap('剧本管理')
  }
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  return { ...f, open, accept, book, p, head }
}
test('Go marks an event, proposes a note from its original outcome and clears the decision after review', (t) => {
  const { db, book, p, head, open, accept, text, tap } = setup(t)
  open()
  tap('要求完整现场')
  assert.equal(db.sceneRequired('a', book, 1), true)
  assert.equal(db.sceneRequired('b', book, 1), false)
  tap('未入剧本')
  tap('e2')
  tap('存疑')
  assert.match(tap('送审标记', { reason: '先核对当时看见了什么。' }).toast, /待审/)
  assert.equal(head().scriptDecisions, undefined)
  accept()
  assert.equal(head().scriptDecisions[0].status, 'uncertain')
  assert.equal(db.sceneRequired('a', book), false)
  open()
  tap('已标记事件')
  tap('e2')
  tap('补建简记')
  tap('正文')
  tap('填写经过', { title: '第二束光', intent: '照亮河道', choice: '接通开关', stakes: '暴露位置' })
  assert.match(tap('送审简记', { text: '林岚把开关推到最上方，河道里浮起一道白光。' }).toast, /待审/)
  accept()
  assert.deepEqual(head().scriptDecisions, [])
  assert.deepEqual(head().actions, p.actions)
  assert.deepEqual(head().beats[1].sources, ['event:e2'])
  open()
  tap('待补现场')
  tap('第二束光')
  assert.match(text(), /最上方/)
  assert.match(text(), /暴露位置/)
  tap('创作台')
  tap('阅读作品')
  tap('世界剧本')
  tap('第1盏灯')
  tap('节点与改编')
  tap('主手稿 · 第 1 场')
  assert.match(text(), /写稿材料与授权/)
})

test('Go builds a scene with sensory input and verbatim dialogue and revises one versioned step', (t) => {
  const { tap, text, open, head, p, accept, session } = setup(t)
  open()
  tap('从事件建节点')
  tap('e2')
  tap('编写现场')
  tap('剧情取舍')
  tap('暂存剧情', { title: '堤岸', intent: '照亮浅滩', choice: '开灯', stakes: '暴露位置' })
  tap('幕与场头')
  tap('暂存场景', {
    act: '岸边',
    order: '2',
    heading: '堤岸 · 深夜',
    start: '远处有一艘船。',
    end: '白光落到水面。'
  })
  tap('现场步骤')
  tap('添加步骤')
  tap('动作')
  tap('林岚')
  tap('暂存步骤', { text: '林岚将开关推到最上方。' })
  tap('核对事件结果')
  tap('添加片段')
  tap('林岚')
  tap('触感')
  tap('暂存片段', { text: '开关的边缘硌进我的手指。' })
  tap('回到步骤列表')
  tap('添加步骤')
  tap('对白')
  tap('林岚')
  tap('暂存步骤', { text: '灯亮了。' })
  tap('添加片段')
  tap('林岚')
  tap('所闻')
  tap('使用整句原话')
  tap('编辑步骤')
  assert.match(tap('暂存步骤', { text: '亮了。' }).toast, /逐字/)
  tap('返回')
  tap('回到步骤列表')
  tap('回到现场')
  tap('预览并检查')
  assert.match(text(), /硌进/)
  assert.doesNotMatch(session('b').text(), /硌进/)
  assert.match(tap('送审完整现场').toast, /待审/)
  accept()
  const b = head().beats[1]
  assert.equal(b.history.silent, false)
  assert.equal(b.history.steps[0].outcome, 'success')
  assert.equal(b.history.steps[1].facets[0].verbatim, true)
  assert.deepEqual(head().actions, p.actions)
  open()
  tap('剧本节点')
  tap('堤岸')
  tap('编辑现场')
  tap('现场步骤')
  tap('1 · 动作 · 林岚')
  tap('编辑步骤')
  tap('暂存步骤', { text: '林岚用左手将开关推到最上方。' })
  tap('回到步骤列表')
  tap('回到现场')
  tap('预览并检查')
  assert.match(tap('送审完整现场').toast, /待审/)
  accept()
  const changed = head().beats[1]
  assert.notEqual(changed.version, b.version)
  assert.match(changed.history.steps[0].text, /左手/)
  assert.deepEqual(changed.history.steps[1], b.history.steps[1])
})

test('Go discards unfinished edits at home but permits an explicitly reviewed stage draft', (t) => {
  const { open, tap, head, view, invoke, text, accept } = setup(t)
  const start = () => {
    open()
    tap('未入剧本')
    tap('e2')
    tap('编写现场')
    tap('剧情取舍')
  }
  start()
  const stale = findAction(view(), '暂存剧情', {
    title: '清空的草案',
    intent: '试写',
    choice: '开灯',
    stakes: '暴露'
  })
  tap('创作台')
  start()
  assert.match(invoke(stale).toast, /更新/)
  assert.doesNotMatch(text(), /清空的草案/)
  tap('暂存剧情', { title: '夜灯', intent: '试写', choice: '开灯', stakes: '暴露' })
  tap('预览并检查')
  assert.doesNotMatch(text(), /送审完整现场/)
  assert.match(tap('送审阶段稿').toast, /待审/)
  accept()
  assert.equal(head().beats[1].history.stage, 'draft')
})
