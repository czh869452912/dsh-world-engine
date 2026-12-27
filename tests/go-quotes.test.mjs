import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { applyBatch } from '../dist/application/operations.js'
import { usageEvidence } from '../dist/project/historyReview.js'
import { project } from '../scripts/fixture-scale.mjs'
function setup(t, p) {
  const f = fixture(t)
  f.db.createBound('a', p)
  const head = () => f.db.head(f.db.bound('a')).project
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  f.tap('剧本与作品')
  f.tap('主手稿')
  f.tap('第 1 场　第1盏灯')
  f.tap('取材引文 1')
  f.tap('核对引文与披露')
  return { ...f, head, accept }
}
test('Go checks exact quotes, rejects duplicates and can reattach expired evidence without revising prose', (t) => {
  const p = project(1).project
  p.passages[0].version = 'changed'
  const { tap, head, accept, text } = setup(t, p)
  tap('待重新定位 1 条')
  tap('片段 1 · 第 1 处')
  tap('第 1 处')
  assert.match(text(), /灯亮了/)
  assert.match(tap('加入清单', { quote: '与原文不符' }).toast, /没有这句/)
  tap('加入清单', { quote: '沙子被照得雪白' })
  tap('添加引文')
  tap('片段 1 · T1')
  tap('第 1 处')
  assert.match(tap('加入清单', { quote: '沙子被照得雪白' }).toast, /已在清单/)
  tap('返回')
  tap('返回')
  tap('返回')
  tap('核对新清单')
  assert.match(tap('送审引文与披露').toast, /待审/)
  accept()
  const w = head().works[0]
  const [e] = usageEvidence(head(), w, w.units[0])
  assert.equal(e.link.quote, '沙子被照得雪白')
  assert.ok(e.active)
  assert.deepEqual(p.passages, head().passages)
})
test('Go can withdraw usage proof and explicitly disclose a reader message in one reviewed change', (t) => {
  const p = project(1).project
  p.actions[0].messages = [{ to: 'lan', via: '信号灯', memory: { note: '岸边亮了一盏灯。' } }]
  const q = applyBatch(
    p,
    [
      {
        op: 'work.plan',
        unit: 'u1',
        beats: ['b1'],
        pov: 'lan',
        at: 1,
        picks: [{ beat: 'b1', step: 'light', facet: 'eye' }],
        reports: [{ source: 'event:e1', index: 0 }],
        goal: '灯亮了。',
        stop: '船停下。'
      },
      {
        op: 'work.write',
        unit: 'u1',
        paragraphs: ['岸边亮了一盏灯。'],
        uses: [{ pick: 0, row: 1, quote: '一盏灯' }]
      }
    ],
    'start'
  ).project
  const { tap, text, head, accept } = setup(t, q)
  tap('片段 1 · 第 1 处')
  tap('移出清单')
  tap('消息披露 0')
  tap('消息 1 · T1')
  tap('标记已披露')
  tap('回到清单')
  tap('核对新清单')
  assert.match(text(), /岸边亮了一盏灯/)
  assert.match(tap('送审引文与披露').toast, /待审/)
  accept()
  const result = head().works[0].units[0].result
  assert.deepEqual(result.disclosed, [0])
  assert.deepEqual(result.uses, [])
  assert.deepEqual(head().passages, q.passages)
})
