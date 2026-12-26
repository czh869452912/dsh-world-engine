import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { applyBatch } from '../dist/application/operations.js'
import { usageEvidence } from '../dist/project/historyReview.js'
import { editTask, candidate } from '../dist/application/tasks.js'
import { project } from '../scripts/fixture-scale.mjs'

function setup(t, p = project(1).project) {
  const f = fixture(t)
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book).project
  const open = (w = '主手稿') => {
    f.tap('剧本与作品')
    f.tap(w)
    f.tap('第 1 场　第1盏灯')
  }
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  const review = () => {
    f.tap('整场预览')
    f.tap('检查交稿')
  }
  return { ...f, head, book, accept, open, review }
}
test('Go author moves paragraph evidence with a reordered original and appends past the native form limit', (t) => {
  const { tap, head, open, accept, text, review } = setup(t)
  open()
  tap('修订本场')
  tap('核对材料')
  assert.doesNotMatch(text(), /林岚伸手/)
  tap('回到本场')
  tap('章名')
  tap('暂存章名', { chapter: '夜航' })
  tap('添加段落')
  tap('暂存内容', { text: '石板'.repeat(350) })
  tap('末尾续写')
  tap('暂存内容', { text: '一线白浪。' })
  tap('上移')
  tap('第 1 段')
  tap('编辑段落')
  tap('下一部分')
  tap('暂存内容', { text: '一线白浪。' })
  tap('回到本场')
  review()
  assert.match(text(), /保留到第 2 处/)
  assert.match(tap('送审正式稿').toast, /待审/)
  assert.equal(head().passages.length, 1)
  accept()
  const p = head()
  assert.equal(p.passages[0].text, '石板'.repeat(300) + '一线白浪。')
  assert.ok(p.passages.every((r) => r.chapter === '夜航'))
  const [w] = p.works
  const [proof] = usageEvidence(p, w, w.units[0])
  assert.ok(proof.active)
  assert.equal(proof.link.row, 2)
})
test('Go creates a draft comic, edits dialogue and promotes only after a separate formal review', (t) => {
  const p = project(1).project
  const q = applyBatch(
    p,
    [
      { op: 'work.profile', work: 'ink', title: '夜色漫画', module: 'comic' },
      {
        op: 'work.plan',
        work: 'ink',
        unit: 'first',
        beats: ['b1'],
        pov: 'lan',
        picks: [{ beat: 'b1', step: 'light', facet: 'eye' }],
        goal: '看见船',
        stop: '灯光投向水面'
      }
    ],
    'new'
  ).project
  const { tap, open, head, accept, review, text } = setup(t, q)
  open('夜色漫画')
  tap('开始写稿')
  tap('添加画格')
  tap('暂存内容', { text: '岸边两只螃蟹钻进石缝。' })
  tap('编辑对白')
  tap('暂存内容', { text: '它们跑了。' })
  tap('回到本场')
  review()
  assert.match(tap('送审阶段稿').toast, /待审/)
  accept()
  assert.equal(head().works[1].units[0].result.draft, true)
  open('夜色漫画')
  tap('修订本场')
  tap('第 1 格')
  tap('编辑对白')
  assert.match(text(), /它们跑了/)
  tap('暂存内容', { text: '瞧！' })
  tap('回到本场')
  review()
  assert.match(tap('送审正式稿').toast, /待审/)
  accept()
  const result = head().works[1].units[0].result
  assert.equal(result.draft, undefined)
  assert.equal(result.blocks[0].caption, '瞧！')
  assert.deepEqual(head().passages, p.passages)
})
test('Go writes the next step of the selected task, retaining the existing objective and scope', (t) => {
  const { db, book, tap, review, head } = setup(t)
  const p = head()
  editTask(
    db,
    book,
    { task: 'write', step: 0, base: 1, operations: [{ op: 'advance', to: 2 }], objective: '灯光修订' },
    true,
    'a'
  )
  tap('创作记录')
  tap('灯光修订')
  tap('校验与送审')
  tap('草稿作品与授权')
  tap('主手稿')
  tap('第 1 场　第1盏灯')
  tap('修订本场')
  tap('第 1 段')
  tap('编辑段落')
  tap('暂存内容', { text: '石缝里爬出一只青蟹。' })
  tap('回到本场')
  review()
  assert.match(tap('保存正式稿').toast, /草稿/)
  assert.equal(db.task(book, 'write').step, 2)
  assert.equal(candidate(db, book, 'write', 2).project.passages[0].text, '石缝里爬出一只青蟹。')
  assert.equal(db.sessionTasks(book, 'b').length, 0)
  assert.deepEqual(p, head())
})
