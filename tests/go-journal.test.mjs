import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, manuscript, findAction, compactCalls } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'

test('Go preserves original feedback and step differences, hiding historical resume and foreign drafts', async (t) => {
  const { db, view, tap, invoke, text } = fixture(t)
  const result = await manuscript(db, 'a', '渡船')
  const book = db.bound('a')
  tap('记录领航员的身份')
  tap('退回')
  tap('确认退回', { note: '请核对领航证。' })
  tap('创作记录')
  tap('记录领航员的身份')
  assert.match(text(), /请核对领航证/)
  const old = findAction(view(), '引用草稿修订')
  const changed = await result.call('world_edit', {
    draft: result.draft,
    changes: [{ op: 'entity.patch', ref: 'character:lin', profile: { 身份: '实习领航员' } }]
  })
  assert.equal(changed.status, 'validated')
  assert.match(invoke(old).toast, /更新/)
  assert.doesNotMatch(text(), /引用草稿修订/)
  tap('全部步骤')
  tap('第 2 步')
  assert.ok(tap('引用草稿修订').insert.includes(changed.draft))
  tap('对照上一步')
  tap('林岚')
  assert.match(text(), /实习领航员/)
  tap('创作台')
  tap('创作记录')
  tap('送审记录')
  tap('记录领航员的身份')
  assert.match(text(), /已退回/)
  assert.match(text(), /请核对领航证/)
  assert.doesNotMatch(text(), /实习领航员|引用草稿修订/)
  assert.equal(db.sessionEntries(book, 'b').length, 0)
  assert.equal(db.sessionTasks(book, 'b').length, 0)
})

test('Go archives are session-scoped even on a shared world with many subsequent tasks', async (t) => {
  const { db, tap, text, view, session } = fixture(t)
  db.createBound('a', project(2).project)
  const book = db.bound('a')
  db.bind('b', book)
  const { call } = compactCalls(db, 'a')
  const one = await call('world_edit', {
    objective: '甲的草稿',
    changes: [{ op: 'entity.patch', ref: 'character:lan', summary: '本次草稿' }]
  })
  assert.equal(one.status, 'validated')
  for (let i = 0; i < 27; i++)
    db.saveStep(book, 'outside-' + i, 1, 1, {
      objective: '乙的私稿',
      session: 'b',
      passed: true,
      project: {},
      operations: []
    })
  assert.ok(!db.tasks(book).some((v) => v.objective === '甲的草稿'))
  tap('创作记录')
  assert.doesNotMatch(text(), /乙的私稿/)
  const outside = session('b')
  assert.match(outside.invoke(findAction(view(), '甲的草稿')).toast, /更新/)
  tap('甲的草稿')
  tap('通读这份稿件')
  tap('手稿正文')
  tap('读最新一节')
  assert.match(text(), /历史草稿/)
  assert.doesNotMatch(text(), /修改段落|指定选段|引用到对话/)
  tap('创作台')
  tap('档案与关系')
  tap('林岚')
  tap('修改档案')
  tap('提交待审稿', { summary: '已采纳的简介' })
  tap('采纳本稿')
  tap('确认采纳')
  tap('创作记录')
  tap('甲的草稿')
  assert.match(text(), /已过期/)
  assert.doesNotMatch(text(), /引用草稿修订/)
  tap('创作台')
  tap('创作记录')
  tap('送审记录')
  tap('修改档案 · 林岚')
  assert.match(text(), /已采纳为 v2/)
  tap('通读这份稿件')
  tap('世界剧本')
  tap('从头阅读')
  assert.match(text(), /历史送审稿/)
  outside.tap('创作记录')
  assert.doesNotMatch(outside.text(), /甲的草稿/)
  outside.tap('送审记录')
  assert.doesNotMatch(outside.text(), /修改档案|已采纳的简介/)
})
