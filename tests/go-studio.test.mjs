import test from 'node:test'
import assert from 'node:assert/strict'
import { previewWriting } from '../dist/application/authorization.js'
import { editTask } from '../dist/application/tasks.js'
import { applyBatch } from '../dist/application/operations.js'
import { blank } from '../dist/project/schema.js'
import { project } from '../scripts/fixture-scale.mjs'
import { productionFixture } from '../scripts/fixture-production.mjs'
import { filmPlan, filmWrites } from '../scripts/fixture-film.mjs'
import { fixture, findAction, controls } from './go-fixture.mjs'

const openScene = (tap) => {
  tap('主手稿')
  tap('第 1 场　第1盏灯')
}
test('Go studio reads sources and proof, then grants the exact paged brief without forwarding canon or a prior text', (t) => {
  const { db, tap, text, session, invoke, view } = fixture(t)
  const p = project(2).project
  p.works[0].style = {
    guide: '朴素'.repeat(520),
    examples: ['月光'.repeat(480) + '风止。'],
    version: 'style'
  }
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  const target = { request: db.head(book).request, work: 'main', unit: 'u1' }
  const approved = () => previewWriting(db, book, target).allowed
  tap('剧本与作品')
  openScene(tap)
  tap('来源节点')
  tap('第1盏灯')
  assert.match(text(), /林岚伸手按亮/)
  tap('返回')
  tap('返回')
  tap('取材引文 1')
  assert.match(text(), /灯亮了/)
  tap('返回')
  tap('写稿材料与授权')
  assert.equal(approved(), false)
  assert.match(text(), /螃蟹/)
  assert.doesNotMatch(text(), /允许独立写稿者取材|她伸手|岸边的沙子|林岚伸手/)
  tap('下一页')
  assert.match(text(), /风止。/)
  const grant = findAction(view(), '允许独立写稿者取材')
  assert.match(session('b').invoke(grant).toast, /更新/)
  assert.match(invoke(grant).toast, /已授权/)
  assert.equal(approved(), true)
  assert.match(invoke(grant).toast, /更新/)
  tap('查看原始输入')
  assert.match(text(), /visible/)
  assert.match(tap('撤销本场授权').toast, /已撤销/)
  assert.equal(approved(), false)
  assert.equal(db.head(book).base, 0)
})
test('Go studio restricts access to the current draft step and keeps the canon grant separate', (t) => {
  const { db, tap, view, text, invoke } = fixture(t)
  db.createBound('a', project(1).project)
  const book = db.bound('a')
  const edit = (step) =>
    editTask(
      db,
      book,
      { base: 1, step, task: 'lights', objective: '核对灯光', operations: [{ op: 'advance', to: step + 2 }] },
      true,
      'a'
    )
  edit(0)
  tap('创作记录')
  tap('核对灯光')
  tap('校验与送审')
  tap('草稿作品与授权')
  openScene(tap)
  tap('写稿材料与授权')
  tap('允许独立写稿者取材')
  const target = { work: 'main', unit: 'u1', request: db.head(book).request }
  assert.equal(previewWriting(db, book, target).allowed, false)
  assert.equal(previewWriting(db, book, { ...target, draft: { task: 'lights', step: 1 } }).allowed, true)
  const saved = findAction(view(), '撤销本场授权')
  edit(1)
  assert.match(invoke(saved).toast, /更新|草稿|核对/)
  assert.doesNotMatch(text(), /螃蟹/)
})
test('Go displays screenplay elements, camera directions, shot timing and poses in reading order', (t) => {
  const { db, tap, text, view } = fixture(t)
  const setup = productionFixture(() => ({}), 1, []).steps[1][1].changes
  const initial = applyBatch(blank('末班渡船'), setup, 'source')
  const plan = applyBatch(initial.project, filmPlan, 'plan')
  db.createBound('a', applyBatch(plan.project, filmWrites, 'write').project)
  tap('剧本与作品')
  tap('旗讯分镜')
  assert.match(text(), /12 秒/)
  tap(controls(view()).find((n) => n.title?.startsWith('第 1 场')).title)
  tap('阅读本场')
  for (const term of ['S01-010', '中景', 'F0–71', '调度', '衔接', 'S01-040'])
    assert.ok(text().includes(term), term)
  tap('查看场次编排')
  assert.match(text(), /写稿材料与授权/)
  tap('创作台')
  tap('阅读作品')
  tap('旗讯')
  tap('从头阅读')
  assert.match(text(), /无对白/)
  assert.match(text(), /收尾/)
})

test('Go keeps samples separate from writing grants and preserves input and revision after changes', (t) => {
  const { db, tap, text, view, invoke } = fixture(t)
  const asset = (revision) => ({
    op: 'asset.put',
    item: {
      name: '带标记底片',
      mediaId: 'negative',
      revision,
      kind: 'image',
      target: '岸边',
      uri: 'local-only/' + revision,
      credit: '内部'
    }
  })
  const p = applyBatch(project(1).project, [asset(1)], 'ref1').project
  db.createBound('a', p)
  const book = db.bound('a')
  tap('剧本与作品')
  openScene(tap)
  tap('制作试样')
  tap('第 1 处')
  tap('选择参考素材')
  tap('带标记底片')
  assert.match(text(), /带标记底片 v1/)
  assert.match(text(), /螃蟹/)
  assert.doesNotMatch(text(), /local-only|沙子被照得雪白。/)
  const save = findAction(view(), '保留本地试样', { simulation: '试样补光' })
  assert.match(invoke(save).toast, /已保存/)
  assert.match(invoke(save).toast, /更新/)
  const target = { work: 'main', unit: 'u1', request: db.head(book).request }
  assert.equal(previewWriting(db, book, target).allowed, false)
  assert.equal(db.sampleCounts(book)[0].count, 1)
  const updated = applyBatch(
    p,
    [asset(2), { op: 'work.write', unit: 'u1', paragraphs: ['海水漫上石板。'] }],
    'next'
  )
  db.decide(db.propose(book, 1, '改稿', updated.project).request, true)
  tap('剧本与作品')
  tap('本地试样')
  tap('主手稿 · u1')
  tap('v1 · 第 1 处')
  for (const word of ['成稿版本', '参考素材', '螃蟹', '试样补光']) assert.ok(text().includes(word), word)
  assert.doesNotMatch(text(), /海水漫上/)
  tap('查看取材记录')
  assert.match(text(), /修订　1/)
  tap('创作台')
  tap('剧本与作品')
  openScene(tap)
  tap('制作试样')
  tap('第 1 处')
  assert.doesNotMatch(text(), /保留本地试样/)
  assert.match(text(), /没有已核对/)
  assert.match(tap('保留缺项记录').toast, /已保存/)
  assert.equal(db.sampleCounts(book)[0].count, 2)
})
