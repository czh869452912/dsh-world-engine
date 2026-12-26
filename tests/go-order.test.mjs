import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'
function setup(t) {
  const f = fixture(t)
  const p = project(3).project
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book).project
  const open = () => {
    f.tap('剧本与作品')
    f.tap('主手稿')
    f.tap('第 1 场　第1盏灯')
    f.tap('场次管理')
  }
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  return { ...f, p, head, open, accept }
}
test('Go moves a scene and all corresponding passages only after review', (t) => {
  const { tap, text, open, accept, p, head } = setup(t)
  open()
  tap('调整发表顺序')
  tap('第 3 场　第3盏灯')
  assert.match(text(), /第 1 场 → 第 2 场/)
  assert.match(tap('送审调序').toast, /待审/)
  assert.deepEqual(head().passages, p.passages)
  accept()
  assert.deepEqual(head().passages, [p.passages[1], p.passages[0], p.passages[2]])
  assert.deepEqual(head().actions, p.actions)
})
test('Go unbinds, reads and reattaches legacy paragraphs without changing revisions', (t) => {
  const { tap, text, open, accept, p, head } = setup(t)
  open()
  tap('解绑并保留正文')
  assert.match(text(), /撤回 1 处/)
  assert.match(tap('送审解绑并保留正文').toast, /待审/)
  accept()
  assert.equal(head().works[0].units[0].result, undefined)
  assert.deepEqual(head().passages, p.passages)
  tap('剧本与作品')
  tap('旧稿关联')
  tap('e1')
  assert.match(text(), /第1盏灯亮了/)
  assert.match(tap('送审关联原稿').toast, /待审/)
  accept()
  assert.deepEqual(head().works[0].units[0].result.pages, [p.passages[0].id])
  assert.deepEqual(head().passages, p.passages)
})
test('Go removal of a scene result does not remove its plan or the source beat', (t) => {
  const { tap, text, open, accept, p, head } = setup(t)
  open()
  tap('移除成稿')
  assert.match(text(), /1 段主稿正文/)
  assert.match(tap('送审移除成稿').toast, /待审/)
  accept()
  assert.equal(head().works[0].units[0].result, undefined)
  assert.deepEqual(head().passages, p.passages.slice(1))
  open()
  tap('取消未写编排')
  assert.match(tap('送审取消未写编排').toast, /待审/)
  accept()
  assert.equal(head().works[0].units.length, 2)
  assert.deepEqual(head().beats, p.beats)
})
