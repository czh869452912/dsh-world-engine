import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { fixture, controls } from './go-fixture.mjs'

function setup(t) {
  const f = fixture(t)
  const p = blank('雾港')
  p.entities = [
    { id: 'a', name: '周宁', aliases: ['小宁'], kind: 'character', summary: '我曾在照影会教过许川。' },
    { id: 'b', name: '许川', kind: 'character' },
    { id: 'f', name: '照影会', kind: 'faction' },
    { id: 'g', name: '航务局', kind: 'faction' },
    { id: 'h', name: '邮政局', kind: 'faction' }
  ]
  p.horizon = 4
  p.actions = [
    {
      id: 'exit',
      at: 2,
      messages: [
        { to: 'a', via: '信', delay: 2, memory: { note: '已收到证明', trust: { person: 'b', delta: 30 } } }
      ]
    }
  ]
  const from = 'character:a'
  p.relations = [
    { id: 'f', from, to: 'faction:f', label: '轮值', membership: true },
    { id: 'g', from, to: 'faction:g', label: '成员' },
    { id: 'h', from, to: 'faction:h', label: '供应' },
    { id: 'end', from, to: 'faction:f', label: '轮值', ended: true, event: 'exit' }
  ]
  f.db.createBound('a', p)
  return { ...f, rows: () => controls(f.view()).filter((n) => n.action && n.title) }
}

test('Go mobile matrix separates contacts from simultaneous membership and follows actual delivery', (t) => {
  const { tap, text, rows } = setup(t)
  tap('档案与关系')
  tap('关系核对')
  tap('势力交叉表')
  tap('跨势力人物')
  assert.match(text(), /◆ 航务局/)
  assert.match(text(), /● 邮政局/)
  tap('多重归属')
  assert.equal(rows().length, 0)
  tap('筛选关系', { query: '小宁', at: '1' })
  assert.equal(rows().length, 1)
  assert.match(text(), /◆ 照影会/)
  tap('周宁')
  tap('照影会')
  assert.match(text(), /轮值/)
  assert.doesNotMatch(text(), /结束|exit/)
  tap('创作台')
  tap('世界图谱')
  tap('关系变化')
  tap('筛选关系', { since: '1', at: '3' })
  assert.equal(rows().length, 1)
  assert.equal(rows()[0].trailing, '已解除')
  tap(rows()[0].title)
  assert.match(text(), /无生效关系/)
  tap(rows()[0].title)
  assert.match(text(), /事件　exit/)
  tap('来源事件')
  assert.match(text(), /T3/)
  tap('创作台')
  tap('世界图谱')
  tap('关系变化')
  tap('筛选关系', { since: '3', at: '4' })
  assert.equal(rows().length, 1)
  assert.match(text(), /信任 30/)
  assert.match(tap('筛选关系', { since: '4', at: '2' }).toast, /整数/)
})

test('Go treats mentions as evidence only, including independent dossiers and ended ties', (t) => {
  const { tap, text, rows } = setup(t)
  tap('档案与关系')
  tap('关系核对')
  tap('筛选关系', { at: '2' })
  tap('独立档案')
  assert.match(text(), /许川/)
  tap('许川')
  assert.match(text(), /待核实/)
  tap('返回')
  tap('返回')
  tap('核实提及')
  assert.doesNotMatch(JSON.stringify(rows()), /照影会/)
  tap(rows()[0].title)
  tap('提及')
  assert.match(text(), /我曾在照影会教过许川/)
  tap('返回')
  tap('返回')
  tap('返回')
  tap('已结束关系')
  assert.match(text(), /照影会/)
})

test('Go compares a pending atlas to its original baseline without making it canonical', (t) => {
  const { db, tap, text, rows } = setup(t)
  const book = db.bound('a')
  const q = db.head(book).project
  q.entities[0].summary = '周宁的下一站'
  q.relations[2].label = '长期往来'
  const next = db.propose(book, 1, '新关系', q)
  db.record(book, 'a', '面板送审', undefined, next.request)
  tap('新关系')
  tap('待审稿图谱')
  tap('关系变化')
  assert.equal(rows().length, 2)
  tap('周宁')
  assert.match(text(), /下一站/)
  assert.match(text(), /曾在照影会/)
  assert.doesNotMatch(text(), /打开档案/)
  tap('返回')
  tap(rows().find((n) => n.title.includes('邮政局')).title)
  assert.match(text(), /长期往来/)
  assert.match(text(), /供应/)
  tap('对照稿依据')
  tap('供应')
  assert.doesNotMatch(text(), /来源事件|查看原文/)
  assert.equal(db.currentRevision(book), 1)
})

test('Go promotes a verified mention only at the current canon and preserves direction, source and approval', (t) => {
  const { db, tap, text, view } = fixture(t)
  const p = blank('港口')
  p.entities = [
    { kind: 'character', id: 'name', name: '林岚' },
    { kind: 'character', id: 'other', name: '沈澄' }
  ]
  p.horizon = 2
  p.actions = [
    { id: 'arrival', at: 1, fragment: { track: '正文', title: '码头', detail: '清早，船进港了。' } }
  ]
  p.passages = [
    { id: 'text', version: 'v1', event: 'arrival', reveals: [], text: '林岚见到了沈澄。码头下了一整夜的雨。' }
  ]
  db.createBound('a', p)
  const book = db.bound('a')
  const goHint = () => {
    tap('关系核对')
    tap('核实提及')
    const row = controls(view()).find((n) => n.action && n.title)
    assert.ok(row)
    tap(row.title)
    tap('同句出现')
  }
  tap('世界图谱')
  tap('按时刻查找', { at: '1' })
  goHint()
  assert.doesNotMatch(text(), /整理为关系/)
  tap('查看原文')
  assert.match(text(), /一整夜/)
  assert.doesNotMatch(text(), /修改段落|引用到对话/)
  tap('创作台')
  tap('世界图谱')
  goHint()
  tap('整理为关系')
  assert.match(text(), /林岚 → 沈澄/)
  tap('调换方向')
  assert.match(text(), /沈澄 → 林岚/)
  tap('依据来源事件 · T1')
  assert.match(text(), /林岚见到了沈澄/)
  assert.match(text(), /T1 · 码头/)
  tap('提交关系待审', { label: '同舟' })
  assert.equal(db.head(book).project.relations?.length ?? 0, 0)
  const [record] = db.submissions(book, 'a')
  const [relation] = db.read(record.request).project.relations
  assert.deepEqual(
    [relation.from, relation.to, relation.event, relation.label],
    ['character:other', 'character:name', 'arrival', '同舟']
  )
  tap('采纳本稿')
  tap('确认采纳')
  assert.equal(db.head(book).project.relations[0].event, 'arrival')
  tap('世界图谱')
  tap('关系核对')
  tap('核实提及')
  assert.match(text(), /暂无匹配记录/)
})
