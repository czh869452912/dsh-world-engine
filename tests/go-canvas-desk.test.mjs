import assert from 'node:assert/strict'
import test from 'node:test'
import { DeskFeed } from '../dist/dsh/go/canvasDesk.js'
import { desk } from '../dist/dsh/go/desk.js'
import { pact } from '../dist/sample/pact.js'
import { blank } from '../dist/project/schema.js'
import { network } from '../dist/knowledge/network.js'
import { controls, findAction, fixture, manuscript } from './go-fixture.mjs'

const native = (t, features = ['canvas', 'files']) =>
  fixture(t, features, {}, undefined, ['chips', 'segmented', 'collapsible'])

function screen({ handlers, scope }) {
  const canvas = handlers.get('world-desk')
  let frame
  const stop = canvas.data(scope, (data) => {
    assert.ok(Buffer.byteLength(JSON.stringify(data)) <= 30720)
    frame = data
  })
  const run = (value, session = scope) => canvas.actions.activate(session, { value })
  const select = (tab) => run({ frame: frame.ticket, tab })
  const event = (label, values) => {
    const { action, value } = findAction(frame.view, label, values)
    return { frame: frame.ticket, ...(action === 'navigate' ? { ticket: value.value } : value) }
  }
  const tap = (label, values) => run(event(label, values))
  return { read: () => frame, run, select, event, tap, stop }
}

test('Go outlined choices have separate tickets, and full screen only appears with canvas support', (t) => {
  for (const features of [[], ['canvas']]) {
    const f = native(t, features)
    f.db.createBound('a', pact('雾港', f.db.registry))
    const view = f.view()
    const nodes = controls(view)
    const links = nodes.filter((n) => n.type === 'chips')
    assert.ok(!nodes.some((n) => n.type === 'segmented'))
    assert.deepEqual(
      links.map((n) => n.options.length),
      [3, 3, 6, 3]
    )
    assert.ok(links[1].label.startsWith('01'))
    assert.equal(
      nodes.some((n) => n.action?.id === 'expand'),
      !!features.length
    )
    if (features.length) assert.equal(f.tap('雾港').open, 'canvas:world-desk')
    const first = findAction(view, '继续创作')
    const second = findAction(view, '档案关系')
    f.invoke({ ...first, value: { ...first.value, bind: second.value.bind } })
    assert.equal(f.view().title, '雾港')
    f.invoke(second)
    assert.equal(f.view().title, '档案与关系')
    f.tap('功能索引')
    assert.equal(f.view().title, '功能索引')
    f.tap('返回')
    assert.equal(f.view().title, '档案与关系')
  }
})

test('Go desk is session-scoped and retires the old frame on navigation, rebinding and disposal', (t) => {
  const f = native(t)
  const other = screen({ ...f, scope: { sessionId: 'b' } })
  assert.match(other.read().notice, /作品/)
  assert.equal(other.select('panel').open, 'panel:world')
  const inactive = screen({ ...f, scope: { sessionId: 'other' } })
  assert.equal(inactive.read(), null)
  const book = pact('雾港', f.db.registry)
  f.db.createBound('a', book)
  const d = screen(f)
  const home = d.read()
  assert.equal(home.kind, 'home')
  assert.equal(home.stats.entries, network(f.db.head(f.db.bound('a')), false).nodes.length)
  assert.doesNotMatch(JSON.stringify(home), /world_read|sessionId|world_submit/)
  const ticket = d.event('档案关系')
  assert.match(d.run(ticket, { sessionId: 'b' }).toast, /更新/)
  assert.equal(d.read(), home)
  assert.deepEqual(d.run(ticket), [])
  assert.match(d.run(ticket).toast, /更新/)
  assert.equal(d.read().kind, 'people')
  const fresh = d.event('返回')
  f.allowed.delete('a')
  assert.match(d.run(fresh).toast, /主会话/)
  f.allowed.add('a')
  f.dispose('a')
  assert.equal(d.read(), null)
  assert.match(d.run(fresh).toast, /更新/)
  assert.match(other.read().notice, /作品/)
  other.stop()
  other.stop()
})

test('Go desk keeps read, search, quote and map gestures separate from native editor and export forms', (t) => {
  const f = native(t)
  f.db.createBound('a', pact('雾港', f.db.registry))
  const d = screen(f)
  d.select('read')
  d.tap('从头阅读')
  assert.equal(d.read().reading, true)
  const first = d.read().view.title
  d.tap('下一节')
  assert.notEqual(d.read().view.title, first)
  d.tap('上一节')
  assert.equal(d.read().view.title, first)
  d.select('index')
  d.tap('查找功能', { query: '档案关系' })
  assert.deepEqual(Object.values(d.read().inputs), ['档案关系'])
  d.tap('档案与关系')
  d.tap('搜索档案', { search: '渡船会' })
  assert.deepEqual(Object.values(d.read().inputs), ['渡船会'])
  d.tap('返回')
  assert.equal(d.read().kind, 'directory')
  d.tap('返回')
  assert.equal(d.read().view.title, first)
  assert.match(d.tap('引用到对话').insert, /world_read/)
  assert.equal(d.tap('修改段落').open, 'panel:world-detail')
  assert.ok(controls(f.view('world-detail')).some((n) => n.type === 'textField' && n.value))
  assert.equal(f.view().title, '雾港')
  assert.equal(d.read().view.title, first)
  d.select('home')
  assert.equal(d.tap('导出迁移').open, 'panel:world-detail')
  assert.deepEqual(d.tap('关系图谱'), [])
  assert.equal(d.read().map.layer, 'relations')
  d.select('desk')
  assert.equal(d.read().kind, 'home')
  d.select('atlas')
  assert.equal(d.select('panel').open, 'panel:world-detail')
  assert.equal(f.view('world-detail').title, '世界图谱')
  d.tap('按时刻查找', { query: '渡船会', at: '2' })
  assert.deepEqual(Object.values(d.read().inputs), ['渡船会', '2'])
  assert.deepEqual(d.tap('打开交互图谱'), [])
  assert.equal(d.read().map.at, 2)
  d.select('desk')
  assert.equal(d.read().kind, 'atlas')
  assert.equal(f.db.currentRevision(f.db.bound('a')), 1)
})

test('Go desk cannot execute approval or rejection even with a native confirmation ticket', async (t) => {
  const f = native(t)
  await manuscript(f.db, 'a', '首稿')
  const d = screen(f)
  assert.equal(d.read().pending, 1)
  d.select('review')
  const frame = d.read()
  assert.equal(frame.kind, 'review')
  assert.equal(d.tap('采纳本稿').open, 'panel:world-detail')
  const nativeApproval = findAction(f.view('world-detail'), '确认采纳')
  assert.equal(f.view().title, '首稿')
  assert.match(f.invoke(nativeApproval).toast, /更新/)
  assert.match(d.run({ frame: frame.ticket, ...nativeApproval.value }).toast, /更新/)
  assert.equal(f.db.currentRevision(f.db.bound('a')), 0)
  assert.equal(d.tap('退回').open, 'panel:world-detail')
  assert.match(
    f.handlers.get('world-detail').actions[nativeApproval.action](f.scope, nativeApproval).toast,
    /更新/
  )
  assert.equal(f.db.submissions(f.db.bound('a'), 'a').length, 1)
  assert.equal(d.read(), frame)
  d.tap('采纳本稿')
  const confirm = findAction(f.view('world-detail'), '确认采纳')
  f.handlers.get('world-detail').actions[confirm.action](f.scope, confirm)
  assert.match(d.tap('采纳本稿').toast, /更新/)
  assert.equal(d.read().kind, 'home')
  assert.equal(d.read().pending, 0)
  assert.equal(d.read().revision, 1)
})

test('Go desk uses a single canvas for a graph, native node details and return, with no active old map', (t) => {
  const f = native(t)
  f.db.createBound('a', pact('雾港', f.db.registry))
  const d = screen(f)
  d.tap('关系图谱')
  const frame = d.read()
  const graph = frame.map
  assert.ok(graph.nodes.length)
  const explore = (value, scope = f.scope) => f.handlers.get('world-desk').actions.explore(scope, { value })
  const node = { op: 'open', index: 0, ticket: graph.ticket }
  assert.match(explore(node, { sessionId: 'b' }).toast, /更新/)
  assert.equal(explore(node).open, 'panel:world-detail')
  assert.ok(findAction(f.view('world-detail'), '在图谱中定位'))
  assert.equal(f.view().title, '雾港')
  assert.deepEqual(explore({ op: 'play', ticket: graph.ticket }), [])
  const playing = d.read().map
  d.select('desk')
  assert.equal(d.read().kind, 'home')
  assert.match(explore({ ...node, ticket: playing.ticket }).toast, /更新/)
  d.select('read')
  assert.equal(f.tap('雾港').open, 'canvas:world-desk')
  assert.equal(d.read().kind, 'home')
  d.stop()
  assert.equal(d.read(), null)
  assert.equal(f.view().title, '雾港')
})

test('Go compact native index can jump to the last page and return without repeated taps', (t) => {
  const f = native(t)
  f.db.createBound('a', pact('雾港', f.db.registry))
  f.tap('索引')
  const first = controls(f.view()).find((n) => n.type === 'list').items[0].title
  f.tap('末页')
  assert.notEqual(controls(f.view()).find((n) => n.type === 'list').items[0].title, first)
  f.tap('首页')
  assert.equal(controls(f.view()).find((n) => n.type === 'list').items[0].title, first)
  f.tap('查找功能', { query: '作品库' })
  assert.ok(findAction(f.view(), '剧本与作品'))
  const d = screen(f)
  d.select('index')
  d.tap('末页')
  d.tap('首页')
  assert.equal(controls(d.read().view).find((n) => n.type === 'list').items[0].title, first)
})

test('Go profile tools stay visible while quoting requires its own direct gesture', (t) => {
  const f = native(t)
  const book = blank('渡口')
  book.entities = [{ kind: 'character', id: 'keeper', name: '顾迟' }]
  f.db.createBound('a', book)
  f.tap('档案关系')
  f.tap('顾迟')
  const profile = f.view()
  const tools = profile.children.find((item) => item.type === 'chips' && item.label === '管理档案')
  assert.deepEqual(
    tools.options.map((o) => o.label),
    ['当时所知', '修改档案', '管理关系', '档案字段', '档案素材']
  )
  assert.ok(!controls(profile).some((node) => node.type === 'actions'))
  const quote = controls(profile).find((node) => node.title === '引用到对话')
  assert.equal(quote.trailing, '仅填入')
  const forged = { bind: tools.bind, value: quote.action.args.ticket }
  assert.equal(f.invoke({ action: 'navigate', value: forged }).insert, undefined)
  assert.match(f.tap('引用到对话').insert, /character:keeper/)
  f.tap('修改档案')
  assert.ok(findAction(f.view(), '提交待审稿'))
  assert.equal(f.db.currentRevision(f.db.bound('a')), 1)
})

test('Go desk blanks detached subscriptions and does not republish idle workspaces', (t) => {
  const { db } = native(t)
  db.createBound('a', pact('雾港', db.registry))
  const frames = []
  const feed = new DeskFeed((frame) => frames.push(frame))
  feed.update()
  feed.clear()
  assert.deepEqual(frames, [null])
  const s = desk(db, 'a')
  feed.update(s)
  feed.update(s)
  assert.equal(frames.length, 2)
  const frame = frames[1].ticket
  feed.clear()
  assert.equal(frames.at(-1), null)
  assert.equal(feed.handle(s, { frame, tab: 'review' }), undefined)
  feed.update(s)
  assert.notEqual(frames.at(-1).ticket, frame)
})
