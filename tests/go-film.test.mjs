import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'
import { applyBatch } from '../dist/application/operations.js'
import { assessDelivery } from '../dist/project/delivery.js'
import { exportWork } from '../dist/project/works.js'

function setup(t, module, spec) {
  const f = fixture(t)
  const p = applyBatch(
    project(1).project,
    [
      { op: 'work.profile', module, work: 'film', title: '夜航' },
      {
        op: 'work.plan',
        work: 'film',
        unit: 'first',
        beats: ['b1'],
        pov: 'lan',
        picks: [{ beat: 'b1', step: 'light', facet: 'eye' }],
        goal: '看见船',
        stop: '灯光投向水面',
        spec
      }
    ],
    'new'
  ).project
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book).project
  const open = () => {
    f.tap('剧本与作品')
    f.tap('夜航')
    f.tap('第 1 场　第1盏灯')
  }
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  open()
  f.tap('开始写稿')
  return { ...f, head, accept, open }
}
test('Go writes a screenplay, checks cast and cue coverage and keeps the fixed heading and ending', (t) => {
  const { tap, text, head, accept, db } = setup(t, 'screenplay', { speech: 'dialogue', cues: ['开灯'] })
  tap('填写场头与收尾')
  tap('外景')
  tap('暂存场头', { scene: 'S01', time: '深夜', place: '堤岸', cast: '方明', end: '白光落到水面。' })
  tap('添加表演内容')
  tap('动作')
  tap('暂存表演内容', { text: '林岚的右手将开关推到最上方。' })
  tap('添加表演内容')
  tap('对白')
  tap('暂存表演内容', { speaker: '林岚', cue: '压低声音', text: '不要出声。' })
  tap('整场预览')
  tap('检查交稿')
  assert.match(text(), /未覆盖/)
  assert.match(text(), /说话人未列入/)
  assert.doesNotMatch(text(), /送审正式稿/)
  tap('回到本场')
  tap('场头')
  assert.doesNotMatch(text(), /上移|下移|移除/)
  tap('出场人物')
  tap('添加人物')
  tap('暂存人物', { name: '林岚' })
  tap('返回场头')
  tap('回到本场')
  tap('1 · 动作')
  tap('指定动作 0')
  tap('动作 1')
  tap('完成选择')
  tap('回到本场')
  tap('整场预览')
  tap('检查交稿')
  assert.match(tap('送审正式稿').toast, /待审/)
  assert.equal(head().works[1].units[0].result, undefined)
  accept()
  const work = head().works[1]
  assert.equal(assessDelivery(work).complete, true)
  const markdown = exportWork(head(), db.registry, 'film')
  for (const word of ['S01', '外景', '林岚（压低声音）', '白光落到水面'])
    assert.ok(markdown.includes(word), word)
})

test('Go boards verify frame windows, distinct shots, key poses, dialogue and duration before delivery', (t) => {
  const { tap, text, head, accept, db } = setup(t, 'storyboard', {
    speech: 'dialogue',
    seconds: 2,
    fps: 24,
    keyPoses: true
  })
  const shot = {
    id: 'A-01',
    framing: '全景',
    camera: '固定',
    blocking: '人物在左侧',
    cut: '切近景',
    seconds: '1',
    shot: '林岚一手攥住钥匙。',
    sound: '水声'
  }
  tap('添加镜头')
  assert.match(tap('暂存镜头', { ...shot, seconds: '0.45' }).toast, /整帧/)
  tap('暂存镜头', shot)
  const poses = () => {
    tap('关键姿势')
    tap('添加姿势')
    assert.match(tap('暂存姿势', { frame: '24', text: '抬手' }).toast, /23/)
    tap('暂存姿势', { frame: '23', text: '放下钥匙' })
    tap('添加姿势')
    tap('暂存姿势', { frame: '0', text: '手握钥匙' })
    tap('回到镜头')
  }
  poses()
  tap('镜内对白')
  tap('添加对白')
  tap('暂存对白', { speaker: '林岚', text: '灯终于亮了。' })
  tap('回到镜头')
  tap('回到本场')
  tap('整场预览')
  tap('检查交稿')
  assert.match(text(), /要求 2 秒/)
  assert.doesNotMatch(text(), /送审正式稿/)
  tap('回到本场')
  tap('添加镜头')
  assert.match(tap('暂存镜头', shot).toast, /相同镜号/)
  tap('暂存镜头', { ...shot, id: 'A-02', framing: '近景', shot: '林岚提起灯，另一只手搭住窗框。' })
  poses()
  tap('回到本场')
  tap('整场预览')
  assert.match(text(), /F24–47/)
  assert.match(text(), /F47 放下钥匙/)
  tap('检查交稿')
  assert.match(tap('送审正式稿').toast, /待审/)
  accept()
  const work = head().works[1]
  assert.equal(assessDelivery(work).complete, true)
  const markdown = exportWork(head(), db.registry, 'film')
  for (const word of ['A-02', 'F24–47', '手握钥匙', '灯终于亮了']) assert.ok(markdown.includes(word), word)
})
test('Go preserves the first part of long shot dialogue and camera settings in a local revision', (t) => {
  const { tap, text, head, accept, open } = setup(t, 'storyboard', { seconds: 1, fps: 24 })
  const shot = {
    id: 'A-01',
    framing: '近景',
    camera: '固定',
    blocking: '左侧',
    cut: '切黑',
    seconds: '1',
    shot: '林岚把钥匙插入锁眼。',
    sound: '咔嗒'
  }
  tap('添加镜头')
  tap('暂存镜头', shot)
  tap('镜内对白')
  tap('添加对白')
  tap('暂存对白', { speaker: '林岚', text: '钟声'.repeat(179) + '灯亮' })
  tap('林岚')
  tap('下一部分')
  assert.match(text(), /灯亮/)
  tap('暂存对白', { speaker: '林岚', text: '水声。' })
  tap('回到镜头')
  tap('镜头参数')
  tap('机位与运动')
  tap('暂存参数', { value: '向左横移' })
  tap('回到镜头')
  tap('回到本场')
  tap('整场预览')
  tap('检查交稿')
  assert.match(tap('送审正式稿').toast, /待审/)
  accept()
  const b = head().works[1].units[0].result.blocks[0]
  assert.equal(b.shot.camera, '向左横移')
  assert.equal(b.shot.dialogue[0].line, '钟声'.repeat(175) + '水声。')
  open()
  tap('修订本场')
  tap('A-01 · 1 秒')
  assert.match(text(), /向左横移/)
})
