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
