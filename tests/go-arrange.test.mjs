import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { applyBatch } from '../dist/application/operations.js'
import { previewWriting } from '../dist/application/authorization.js'
import { project } from '../scripts/fixture-scale.mjs'
function setup(t, p = project(2).project, work = '主手稿') {
  const f = fixture(t)
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book)
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  f.tap('剧本与作品')
  f.tap(work)
  f.tap('新编场次')
  f.tap('开始编排', { unit: 'retell', goal: '听见远处的回声', stop: '海浪扑上来时' })
  return { ...f, book, head, accept }
}
test('Go builds a multi-beat POV plan with confirmed prerequisites and keeps the new brief unapproved', (t) => {
  const { db, book, tap, text, head, accept } = setup(t)
  tap('选择剧本节点')
  tap('第1盏灯')
  tap('查找节点', { query: '第2' })
  assert.doesNotMatch(text(), /第1盏灯/)
  tap('第2盏灯')
  tap('回到编排')
  tap('视角与范围')
  tap('林岚')
  tap('选取片段')
  tap('T1 · 所见 · 第1盏灯')
  tap('选用此项')
  tap('T2 · 所见 · 第2盏灯')
  tap('选用此项')
  tap('回到编排')
  tap('前置披露')
  tap('u1 · 第 1 处')
  tap('选用此项')
  tap('回到编排')
  tap('表达与提示')
  tap('作者提示')
  tap('添加作者提示')
  tap('暂存修改', { text: '注意水面。' })
  tap('回到编排')
  tap('核对编排')
  assert.match(text(), /注意水面/)
  assert.doesNotMatch(text(), /林岚伸手/)
  assert.match(tap('送审编排').toast, /待审/)
  assert.equal(head().project.works[0].units.length, 2)
  accept()
  const u = head().project.works[0].units.at(-1)
  assert.deepEqual(u.beats, ['b1', 'b2'])
  assert.equal(u.requires[0].unit, 'u1')
  assert.ok(u.selection)
  const { allowed, brief } = previewWriting(db, book, {
    request: head().request,
    work: 'main',
    unit: 'retell'
  })
  assert.equal(allowed, false)
  assert.equal(brief.scene.visible.length, 3)
  assert.deepEqual(brief.scene.prompts, [2])
})
test('Go enforces delivery time and addressee on reports and clears retained choices when POV changes', (t) => {
  const p = project(1).project
  p.entities.push({ kind: 'character', id: 'ming', name: '方明' })
  p.horizon = 5
  p.actions[0].messages = [
    { to: 'ming', via: '密电', memory: { note: '私密指令' } },
    { to: 'lan', via: '信鸽', memory: { note: '先遣队换了旗子。' }, delay: 3 }
  ]
  const { tap, text, head, accept } = setup(t, p)
  tap('选择剧本节点')
  tap('第1盏灯')
  tap('回到编排')
  tap('视角与范围')
  tap('林岚')
  const time = (telling) => {
    tap('场次时刻')
    tap('暂存时刻', { at: '1', telling })
  }
  time('3')
  tap('选取消息')
  assert.doesNotMatch(text(), /信鸽|先遣队|私密指令/)
  tap('回到编排')
  time('4')
  tap('选取消息')
  assert.match(text(), /先遣队/)
  assert.doesNotMatch(text(), /私密指令/)
  tap('T4 · e1 · 消息 2')
  tap('选用此项')
  tap('回到编排')
  tap('视角与范围')
  tap('方明')
  tap('选取消息')
  assert.match(text(), /已选 0/)
  assert.doesNotMatch(text(), /先遣队/)
  tap('T1 · e1 · 消息 1')
  tap('选用此项')
  tap('回到编排')
  tap('核对编排')
  assert.doesNotMatch(text(), /先遣队|螃蟹/)
  assert.match(tap('送审编排').toast, /待审/)
  accept()
  const plan = head().project.works[0].units.at(-1)
  assert.deepEqual(plan.reports, [{ source: 'event:e1', index: 0 }])
  assert.equal(plan.tellingAt, undefined)
})
test('Go checks board timing and only exposes point-of-view compatible inputs before submitting', (t) => {
  const p = applyBatch(
    project(1).project,
    [{ op: 'work.profile', module: 'storyboard', work: 'board', title: '灯塔分镜' }],
    'profile'
  ).project
  const { tap, text, accept, head } = setup(t, p, '灯塔分镜')
  tap('选择剧本节点')
  tap('第1盏灯')
  tap('回到编排')
  tap('视角与范围')
  tap('外部观察')
  tap('选取片段')
  assert.doesNotMatch(text(), /螃蟹/)
  tap('回到编排')
  tap('视角与范围')
  tap('全局视角')
  tap('选取片段')
  tap('T1 · 所见 · 第1盏灯')
  tap('选用此项')
  tap('回到编排')
  tap('影视规格')
  tap('无对白')
  assert.match(tap('暂存计时', { seconds: '1.2', fps: '24' }).toast, /帧/)
  tap('暂存计时', { seconds: '1.25', fps: '24' })
  tap('要求关键姿势')
  tap('指定动作')
  tap('添加指定动作')
  tap('暂存修改', { text: '手指按下开关。' })
  tap('回到编排')
  tap('核对编排')
  assert.match(tap('送审编排').toast, /待审/)
  accept()
  assert.deepEqual(head().project.works[1].units[0].spec, {
    seconds: 1.25,
    fps: 24,
    keyPoses: true,
    speech: 'silent',
    cues: ['手指按下开关。']
  })
})
