import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { authorSession, registerGo } from '../dist/dsh/go/index.js'
import { toolCard } from '../dist/dsh/go/cards.js'
import { project } from '../scripts/fixture-scale.mjs'
import { compactCalls, controls, findAction, manuscript } from './go-fixture.mjs'

function fixture(t) {
  const db = new Library(':memory:')
  const allowed = new Set(['a', 'b', 'c'])
  const handlers = new Map()
  const save = (id, fn) => handlers.set(id, fn)
  const dispose = registerGo(
    {
      panel: save,
      dock: save,
      on: save,
      strip: (id, f) => save(id + '-feed', f),
      fence: (id, f) => save(id + '-view', f),
      refresh() {}
    },
    db,
    (scope) => (allowed.has(scope.sessionId) ? scope.sessionId : undefined)
  )
  t.after(() => {
    dispose()
    db.close()
  })
  const session = (sessionId = 'a') => {
    const scope = { sessionId }
    const view = (id = 'world') => {
      const tree = handlers.get(id).view(scope)
      const raw = JSON.stringify(tree)
      assert.ok(Buffer.byteLength(raw) < (id === 'world' ? 32768 : 12288))
      assert.doesNotMatch(raw, /当前内容已变化/)
      return tree
    }
    const invoke = (event) => handlers.get('world').actions[event.action](scope, event)
    const tap = (label, values) => invoke(findAction(view(), label, values))
    const fence = (content) => handlers.get('world-receipt-view')({ content }, scope)
    const text = () => JSON.stringify(view())
    return { scope, view, tap, invoke, fence, text }
  }
  return { db, allowed, session, handlers, dispose, ...session() }
}

test('Go checks the live top-level world preset on reads, feeds and every tap', (t) => {
  const ctx = {
    sessions: {
      get: (id) =>
        id === 'missing' ? undefined : { id, header: { delegationDepth: id === 'child' ? 1 : 0 } }
    },
    agentPresets: { presetForSession: (s) => (s.id === 'child' ? 'world' : s.id) }
  }
  assert.equal(authorSession(ctx, { sessionId: 'world', backend: 'dsh' }), 'world')
  for (const id of ['child', 'missing', 'world-viewpoint', 'default', ''])
    assert.equal(authorSession(ctx, { sessionId: id }), undefined)
  assert.equal(authorSession(ctx, { sessionId: 'world', backend: 'acp:pi' }), undefined)
  const { allowed, handlers, db, scope, tap, view, invoke } = fixture(t)
  tap('新建世界')
  const create = findAction(view(), '创建并打开', { title: '不能写入' })
  allowed.delete('a')
  assert.match(invoke(create).toast, /主会话/)
  assert.equal(db.bound('a'), undefined)
  assert.doesNotMatch(JSON.stringify(view()), /创建并打开/)
  const strip = []
  handlers.get('world-status-feed')(scope, (x) => strip.push(x))()
  assert.deepEqual(strip, [null])
  allowed.add('a')
  assert.match(invoke(create).toast, /更新/)
})

test('Go creates and binds the selected sample only once and keeps preferences local', (t) => {
  const { db, tap, invoke, view, session, text } = fixture(t)
  tap('文化祭')
  assert.match(tap('创建并打开', { title: '   ' }).toast, /书名/)
  const create = findAction(view(), '创建并打开', { title: '校内剧场' })
  assert.match(invoke(create).toast, /已创建/)
  assert.match(invoke(create).toast, /更新/)
  assert.equal(db.list().length, 1)
  const b = session('b')
  b.tap('选择已有作品')
  b.tap('校内剧场')
  assert.equal(db.bound('b'), undefined)
  b.tap('确认绑定')
  assert.equal(db.bound('b'), db.bound('a'))
  tap('创作倾向')
  tap('故事推进')
  assert.equal(db.writingMode('a'), 'story')
  assert.equal(db.writingMode('b'), 'general')
  assert.match(text(), /故事推进/)
  tap('继续创作')
  const effect = tap('续写剧情')
  assert.ok(effect.insert.includes(db.bound('a')))
  assert.equal(effect.command, undefined)
  assert.equal(db.list().length, 1)
})

test('Go message fences are optional, session-scoped, inert and revalidated on open', async (t) => {
  const { db, handlers, scope, session, fence, view, tap, invoke } = fixture(t)
  const stop = handlers.get('world-status-feed')(scope, () => {})
  const one = await manuscript(db, 'a', '长夜')
  stop()
  const two = await manuscript(db, 'b', '黎明')
  assert.ok(one.next.includes('world-review\n' + one.request))
  assert.doesNotMatch(two.next, /world-review/)
  const a = fence(one.request)
  for (const invalid of [two.request, 'approve', '{"approve":true}', one.request + '\naccept'])
    assert.doesNotMatch(JSON.stringify(fence(invalid)), /查看审阅|长夜|黎明/)
  assert.doesNotMatch(JSON.stringify(session('b').fence(one.request)), /查看审阅/)
  const jump = () => handlers.get('world-receipt')(scope, findAction(a, '查看审阅'))
  assert.equal(jump().open, 'panel:world')
  tap('林岚')
  assert.match(JSON.stringify(view()), /领航员/)
  tap('返回')
  tap('采纳本稿')
  assert.equal(db.head(db.bound('a')), null)
  const action = findAction(view(), '确认采纳')
  assert.match(session('b').invoke(action).toast, /更新/)
  assert.match(invoke(action).toast, /采纳/)
  assert.match(invoke(action).toast, /更新/)
  assert.equal(jump().open, undefined)
  assert.equal(db.head(db.bound('a')).base, 0)
  assert.equal(db.head(db.bound('b')), null)
  assert.equal(db.trace(db.bound('a')).filter((e) => e.source === '采纳').length, 1)
})

test('Go rejects with feedback and an unsent reference to the exact task and step', async (t) => {
  const { db, tap, view, invoke } = fixture(t)
  const result = await manuscript(db, 'a', '退稿试验')
  tap('记录领航员的身份')
  tap('退回并修订')
  const forged = findAction(view(), '退回并修订', { note: '请核对领航证' })
  Object.assign(forged.value, { approve: true, book: 'other', request: 'unrelated', session: 'b' })
  const effect = invoke(forged)
  assert.equal(db.read(result.request).status, 'rejected')
  assert.equal(db.head(db.bound('a')), null)
  assert.equal(db.feedback(result.request), '请核对领航证')
  assert.deepEqual(JSON.parse(effect.insert.split('\n')[1]), {
    line: db.bound('a'),
    base: 0,
    draft: result.draft
  })
  assert.equal(effect.command, undefined)
  const latest = await result.call('world_read', { draft: result.draft })
  assert.equal(latest.feedback, '请核对领航证')
  tap('继续创作')
  assert.equal(tap('继续修订草稿').insert, effect.insert)
})

test('Go filters same-book submissions before projection even beyond the recent trace window', (t) => {
  const { db, session, tap, text, view, invoke } = fixture(t)
  db.createBound('a', blank('共用作品'))
  const book = db.bound('a')
  db.bind('b', book)
  for (const id of ['a', 'b']) {
    const draft = db.head(book).project
    draft.entities = [{ id, name: '私稿' + id, kind: 'character' }]
    const saved = db.propose(book, 1, '待审' + id, draft)
    db.record(book, id, '面板送审', undefined, saved.request)
  }
  for (let i = 0; i < 65; i++) db.record(book, 'b', 'world_read')
  assert.match(text(), /待审a/)
  assert.doesNotMatch(text(), /待审b|私稿b/)
  const b = session('b')
  assert.doesNotMatch(b.text(), /待审a|私稿a/)
  tap('待审a')
  tap('采纳本稿')
  const old = findAction(view(), '确认采纳')
  b.tap('待审b')
  b.tap('采纳本稿')
  b.tap('确认采纳')
  assert.match(invoke(old).toast, /更新/)
  assert.equal(db.head(book).project.entities[0].id, 'b')
  tap('待审a')
  assert.match(text(), /无法采纳/)
  assert.doesNotMatch(text(), /采纳本稿/)
  tap('退回')
  tap('确认退回')
  assert.equal(db.submissions(book, 'a').length, 0)
})

test('Go reads script and manuscript in order without cutting Unicode, then inserts only an anchored reference', (t) => {
  const { db, tap, text, view } = fixture(t)
  const p = project(18).project
  const long = '灯'.repeat(1599) + '🌜' + '海'.repeat(2000) + '灯亮了。'
  p.passages[0].text = long
  db.createBound('a', p)
  tap('阅读作品')
  tap('世界剧本')
  assert.match(text(), /共 18 项/)
  tap('下一页')
  tap('第9盏灯')
  assert.match(text(), /林岚伸手按亮第9盏灯/)
  const script = tap('引用到对话')
  assert.ok(script.insert.includes('"beat":"b9"'))
  assert.doesNotMatch(script.insert, /伸手按亮/)
  tap('下一节')
  assert.match(text(), /第10盏灯/)
  tap('创作台')
  tap('阅读作品')
  tap('手稿正文')
  tap('从头阅读')
  const page = () => controls(view()).find((n) => n.type === 'text' && !n.style).text
  let prose = page()
  for (let i = 0; i < 2; i++) {
    tap('下一页')
    prose += page()
  }
  assert.equal(prose, long)
  const reference = tap('引用到对话').insert
  assert.ok(reference.includes(p.passages[0].id))
  assert.ok(!reference.includes('灯亮了'))
  assert.equal(db.list().length, 1)
})

test('Go references resolve with world_read and cannot silently follow another line or version', async (t) => {
  const { db, tap } = fixture(t)
  db.createBound('a', project(3).project)
  const book = db.bound('a')
  const head = db.head(book)
  const { call } = compactCalls(db, 'a')
  const reference = () => {
    const effect = tap('引用到对话')
    assert.equal(effect.command, undefined)
    const args = JSON.parse(effect.insert.split('\n')[1])
    assert.equal(args.line, book)
    assert.equal(args.base, 1)
    return args
  }
  tap('阅读作品')
  tap('世界剧本')
  tap('读最新一节')
  const scene = reference()
  assert.equal((await call('world_read', scene)).beat, 'b3')
  tap('创作台')
  tap('阅读作品')
  tap('手稿正文')
  tap('从头阅读')
  const passage = reference()
  assert.equal((await call('world_read', passage)).passages.at(-1).id, head.project.passages[0].id)
  tap('创作台')
  tap('故事线与事件')
  tap('全部事件')
  tap('e2')
  assert.equal((await call('world_read', reference())).results[0].data.id, 'e2')
  tap('查看人物')
  assert.equal((await call('world_read', reference())).results[0].data.name, '林岚')

  const [branch] = db.publishLines('a', book, [
    { name: '另一条线', project: head.project, origin: { kind: 'fork', parents: [head.request] } }
  ])
  db.switchLine('a', book, branch)
  await assert.rejects(call('world_read', scene), /其他世界线/)
  db.switchLine('a', branch, book)
  tap('创作台')
  tap('档案与关系')
  tap('林岚')
  tap('修改档案')
  tap('提交待审稿', { summary: '熟悉航标' })
  tap('采纳本稿')
  tap('确认采纳')
  await assert.rejects(call('world_read', passage), /正史已更新/)
})

test('Go invalidates an old form after switching lines and keeps native dossier edits in review', (t) => {
  const { db, view, tap, text, invoke } = fixture(t)
  db.createBound('a', project(3).project)
  const book = db.bound('a')
  const head = db.head(book)
  const [branch] = db.publishLines('a', book, [
    { name: '支线', project: head.project, origin: { kind: 'fork', parents: [head.request] } }
  ])
  tap('档案与关系')
  tap('搜索档案', { search: '林' })
  tap('林岚')
  assert.ok(tap('引用到对话').insert.includes('character:lan'))
  tap('修改档案')
  const old = findAction(view(), '提交待审稿', { summary: '错误目标' })
  db.switchLine('a', book, branch)
  assert.match(invoke(old).toast, /更新/)
  assert.equal(db.submissions(branch, 'a').length, 0)
  tap('世界线与版本')
  tap(head.project.branch)
  tap('切换到这条线')
  assert.equal(db.bound('a'), branch)
  tap('确认切换')
  assert.equal(db.bound('a'), book)
  tap('档案与关系')
  tap('林岚')
  tap('修改档案')
  assert.match(tap('提交待审稿', { summary: '新简介' }).toast, /待审/)
  assert.equal(db.head(book).project.entities[0].summary, undefined)
  tap('林岚')
  assert.match(text(), /新简介/)
  tap('返回')
  tap('采纳本稿')
  tap('确认采纳')
  assert.equal(db.head(book).project.entities[0].summary, '新简介')
  assert.equal(db.head(branch).project.entities[0].summary, undefined)
  tap('故事线与事件')
  tap('全部事件')
  assert.match(text(), /T3/)
})

test('Go requires a separate explicit confirmation for changed locked anchors', (t) => {
  const { db, tap, text } = fixture(t)
  const p = blank('锚点')
  p.storyAnchors = [
    {
      id: 'end',
      title: '终幕',
      strength: 'locked',
      condition: { kind: 'event', event: 'closing', before: 10 }
    }
  ]
  db.createBound('a', p)
  const book = db.bound('a')
  p.storyAnchors = []
  const saved = db.propose(book, 1, '移除终幕', p)
  db.record(book, 'a', '面板送审', undefined, saved.request, 1)
  tap('移除终幕')
  assert.match(text(), /已锁定锚点/)
  tap('采纳本稿')
  assert.match(tap('确认采纳', { locks: '同意' }).toast, /先确认/)
  assert.equal(db.read(saved.request).status, 'pending')
  tap('确认采纳', { locks: '确认变更锚点' })
  assert.equal(db.read(saved.request).status, 'accepted')
})

test('Go persisted tool metadata never echoes manuscript, arguments or untrusted status text', () => {
  const card = toolCard('读取世界')
  assert.equal(card({}, '不是 JSON'), null)
  const meta = card(
    { private: '输入机密' },
    JSON.stringify({
      base: 9,
      status: '伪造机密',
      results: ['正文机密'.repeat(10000)]
    })
  )
  assert.match(JSON.stringify(meta), /基线 v9/)
  assert.doesNotMatch(JSON.stringify(meta), /机密/)
  assert.ok(Buffer.byteLength(JSON.stringify(meta)) < 8192)
})

test('Go only starts a fresh session after a supported empty-chat tap, without opening an existing book', async (t) => {
  const db = new Library(':memory:')
  db.createBound('existing', blank('已有作品'))
  const handlers = new Map()
  const save = (id, fn) => handlers.set(id, fn)
  let created = 0
  const dispose = registerGo(
    { panel: save, dock: save, strip() {}, on: save },
    db,
    (scope) => scope.sessionId,
    async () => ({ sessionId: 'author-' + ++created })
  )
  t.after(() => {
    dispose()
    db.close()
  })
  const dock = handlers.get('world-dock')
  const caps = { features: ['open-params'] }
  assert.doesNotMatch(JSON.stringify(dock.view({}, {})), /新建世界创作会话|已有作品/)
  const welcome = dock.view({}, caps)
  assert.doesNotMatch(JSON.stringify(welcome), /已有作品/)
  const start = findAction(welcome, '新建世界创作会话')
  for (const scope of [{ sessionId: 'existing' }, { backend: 'acp:pi' }])
    assert.equal((await dock.actions.start(scope, start)).open, undefined)
  assert.equal(created, 0)
  const result = await dock.actions.start({}, start)
  assert.deepEqual(result.open, { page: 'session', params: { sessionId: 'author-1' } })
  assert.equal((await dock.actions.start({}, start)).open, undefined)
  assert.equal(created, 1)
  assert.equal(db.bound('author-1'), undefined)
  assert.equal(db.list().length, 1)
})

test('Go releases subscriptions and invalidates both forms and review links on session disposal', async (t) => {
  const { dispose, db, handlers, scope, tap, view, invoke } = fixture(t)
  const stop = handlers.get('world-status-feed')(scope, () => {})
  tap('新建世界')
  const ticket = findAction(view(), '创建并打开', { title: '旧表单' })
  dispose('a')
  stop()
  assert.match(invoke(ticket).toast, /更新/)
  const receipt = await manuscript(db, 'a', '新绑定')
  assert.doesNotMatch(receipt.next, /world-review/)
})
