import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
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
