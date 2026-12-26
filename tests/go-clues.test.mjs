import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'

test('Go checks exact passage versions through seeding, evidence, payoff, revision and repair', (t) => {
  const { db, tap, text } = fixture(t)
  const p = project(4).project
  db.createBound('a', p)
  const head = () => db.head(db.bound('a'))
  const accept = () => {
    tap('采纳本稿')
    assert.match(tap('确认采纳').toast, /已采纳/)
  }
  const start = () => {
    tap('阅读作品')
    tap('手稿正文')
    tap('从头阅读')
  }
  const question = '第几盏灯是约定？'
  const open = () => {
    tap('伏笔与引文')
    tap(question)
  }
  start()
  tap('埋设伏笔')
  const input = { question, earliest: '3', due: '5', slots: '1' }
  assert.match(tap('提交伏笔待审', { ...input, quote: '不存在' }).toast, /逐字/)
  assert.match(tap('提交伏笔待审', { ...input, quote: '第1盏灯' }).toast, /待审/)
  assert.equal(head().project.promises.length, 0)
  accept()
  open()
  tap('回收')
  tap('第 2 段')
  assert.match(tap('使用这句', { quote: '第2盏灯' }).toast, /最早回收/)
  tap('返回')
  tap('跳至段落', { number: '3' })
  assert.match(tap('使用这句', { quote: '第3盏灯' }).toast, /补齐证据/)
  tap('创作台')
  open()
  tap('证据 1')
  tap('第 2 段')
  tap('使用这句', { quote: '第2盏灯' })
  tap('回收')
  tap('第 3 段')
  tap('使用这句', { quote: '第3盏灯' })
  assert.match(tap('提交引用待审').toast, /待审/)
  accept()
  assert.equal(head().review.promises[0].state, '已回收')
  start()
  tap('修改段落')
  tap('提交正文待审', { text: '第一盏灯亮了，海上起雾。' })
  accept()
  open()
  assert.match(text(), /待复核/)
  assert.match(text(), /需重选/)
  tap('铺垫')
  tap('第 1 段')
  tap('使用这句', { quote: '第一盏灯' })
  tap('提交引用待审')
  accept()
  assert.equal(head().review.promises[0].state, '已回收')
  assert.equal(head().project.promises[0].seed.version, head().project.passages[0].version)
  open()
  tap('撤销回收待审')
  accept()
  assert.equal(head().review.promises[0].state, '可回收')
  open()
  tap('移除伏笔待审')
  accept()
  assert.equal(head().project.promises.length, 0)
})
