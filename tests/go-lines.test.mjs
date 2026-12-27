import test from 'node:test'
import assert from 'node:assert/strict'
import { campus } from '../dist/sample/campus.js'
import { mind } from '../dist/engine/index.js'
import { fixture, findAction, compactCalls } from './go-fixture.mjs'

function setup(t, late = false) {
  const f = fixture(t)
  const p = campus('文化祭')
  if (late) {
    p.horizon = 5
    p.passages.push({
      id: 'later',
      chapter: '第八章',
      version: '1',
      event: 'clarify',
      reveals: ['clarify'],
      text: '后文独有证据'
    })
  }
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const source = f.db.head(book)
  const pick = () => {
    f.tap('世界线与版本')
    f.tap(p.branch)
    f.tap('v1　创建世界')
  }
  pick()
  return { ...f, book, source, pick }
}

test('Go sketches stay session scoped, replay only elapsed frames and save a checked path', async (t) => {
  const { tap, db, book, text, source } = setup(t)
  tap('创作台')
  tap('世界线与版本')
  tap('规划推演')
  tap('添加目标')
  tap('行动人')
  tap('小满')
  tap('加入草图', { title: '走到操场', at: '5' })
  tap('添加目标')
  tap('接续')
  tap('走到操场')
  assert.match(tap('加入草图', { title: '说清误会', at: '5' }).toast, /整数/)
  tap('加入草图', { title: '说清误会', at: '7' })
  tap('保存推演草图', { intent: '克制一些' })
  const link = tap('引用到对话试演')
  assert.ok(link.insert)
  assert.equal(link.command, undefined)
  const args = JSON.parse(link.insert.split('\n')[1])
  const { call } = compactCalls(db, 'a')
  assert.match(await call('world_read', args), /克制一些/)
  db.bind('b', book)
  await assert.rejects(compactCalls(db, 'b').call('world_read', args), /原会话|过期/)
  const saved = db.sketch('a', book, source.request, args.sketch)
  const ops = saved.plan.nodes.map((n) => ({
    op: 'event.put',
    item: {
      id: 'beat-' + n.key,
      at: n.at,
      ...(n.actor && { actor: n.actor }),
      ...(n.parent && { after: ['beat-' + n.parent] }),
      fragment: { title: n.title, track: '正文', detail: n.title }
    }
  }))
  await call('world_simulate', {
    draft: args.sketch + '@1',
    base: 1,
    until: 7,
    paths: [
      { id: '正面', changes: ops },
      { id: '沉默', changes: ops.slice(0, 1) }
    ]
  })
  tap('回放分歧')
  assert.doesNotMatch(text(), /说清误会/)
  tap('下一步')
  assert.match(text(), /说清误会/)
  tap('返回')
  tap('正面')
  tap('预览新分支', { name: '约定' })
  assert.equal(db.lines(book).length, 1)
  tap('确认创建世界线')
  assert.equal(db.head(db.lines(book)[1].book).through, 7)
  assert.equal(db.head(book).request, source.request)
})

test('Go observation respects both disclosure and delayed delivery', (t) => {
  const { tap, text, db, book, source } = setup(t, true)
  tap('回看时刻')
  tap('读者回看')
  tap('开始回看', { cut: '1' })
  assert.doesNotMatch(text(), /第八章|后文独有|夏禾的语音/)
  tap('返回')
  tap('开始回看', { cut: '2' })
  assert.match(text(), /后文独有证据/)
  tap('返回')
  tap('返回')
  tap('人物所知')
  tap('小满')
  tap('开始回看', { at: '3', cut: '2' })
  assert.match(text(), /邀约对象　夏禾/)
  assert.doesNotMatch(text(), /夏禾的语音|第八章|后文独有/)
  tap('下一刻')
  assert.match(text(), /邀约对象　小满/)
  assert.match(text(), /夏禾的语音/)
  assert.equal(db.head(book).request, source.request)
})

test('Go previews before publishing, ignores forged input and preserves both parent timelines', (t) => {
  const { tap, text, db, book, source, pick, view, invoke } = setup(t)
  tap('从此分岔')
  tap('预览分岔', { name: '彼岸' })
  assert.equal(db.lines(book).length, 1)
  const confirm = findAction(view(), '确认创建世界线')
  confirm.value.recipe = { name: '替身' }
  assert.match(invoke(confirm).toast, /已创建/)
  assert.match(invoke(confirm).toast, /更新/)
  const child = db.lines(book)[1]
  assert.equal(child.name, '彼岸')
  assert.equal(db.bound('a'), book)
  tap('创作台')
  pick()
  tap('跨线相遇')
  tap('彼岸 v1')
  tap('小满')
  tap('林澈')
  tap('选择带来的记忆')
  tap('T1　纸条背面')
  tap('完成选择')
  tap('预览相遇', { alias: '访客', note: '相遇在钟楼', name: '相逢' })
  assert.match(text(), /那行字明明/)
  tap('确认创建世界线')
  const v = db.head(db.lines(book)[2].book)
  assert.equal(mind({ ...v, world: v.project.world, branch: v.project.branch }, '访客').memories.length, 1)
  assert.doesNotMatch(
    JSON.stringify(mind({ ...v, world: v.project.world, branch: v.project.branch }, '访客')),
    /自作多情/
  )
  tap('创作台')
  pick()
  tap('共同章节')
  tap('彼岸 v1')
  tap('预览分岔', { name: '钟楼甲', otherName: '钟楼乙', chapter: '相会', note: '钟声响起。' })
  assert.match(text(), /新增 2 条/)
  tap('确认创建世界线')
  assert.deepEqual(
    db
      .lines(book)
      .slice(3)
      .map((l) => db.head(l.book).project.passages.at(-1).text),
    ['钟声响起。', '钟声响起。']
  )
  assert.equal(db.head(book).request, source.request)
  assert.equal(db.head(child.book).request, child.versions[0].request)
})

test('Go local trials publish only the chosen path and compare to the original version', (t) => {
  const { tap, text, db, book, pick } = setup(t)
  tap('试演两种走向')
  assert.match(tap('对照试演结果', { a: '返航', b: '靠岸', until: '2' }).toast, /整数/)
  tap('对照试演结果', { a: '返航', b: '靠岸', until: '5' })
  assert.match(text(), /首次分歧 T5/)
  assert.equal(db.lines(book).length, 1)
  tap('预览走向乙', { second: '靠岸之后' })
  assert.match(text(), /分岔预览/)
  tap('确认创建世界线')
  const newBook = db.lines(book)[1].book
  assert.equal(db.head(newBook).events.at(-1).fragment.title, '靠岸')
  assert.equal(db.head(book).through, 3)
  tap('创作台')
  pick()
  tap('对照版本')
  tap('靠岸之后 v1')
  assert.match(text(), /靠岸/)
  assert.equal(db.bound('a'), book)
})
