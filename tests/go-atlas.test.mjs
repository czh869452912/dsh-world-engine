import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { pact } from '../dist/sample/pact.js'
import { project } from '../scripts/fixture-scale.mjs'
import { desk } from '../dist/dsh/go/desk.js'
import { atlasData, AtlasFeed } from '../dist/dsh/go/atlas.js'
import { fixture, compactCalls, manuscript, findAction } from './go-fixture.mjs'

test('One gesture replays only the authorized subscription and pauses on change, end or disposal', (t) => {
  const { db } = fixture(t)
  db.createBound('a', pact('海雾'))
  db.createBound('b', pact('群岛'))
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const frames = []
  const feed = new AtlasFeed((data) => frames.push(data))
  const data = () => frames.at(-1)
  const step = (session = 'a') => {
    t.mock.timers.tick(950)
    feed.update(session, db)
  }
  const act = (op, values = {}) => feed.handle(desk(db, 'a'), { op, ticket: data().ticket, ...values })
  step()
  assert.equal(data().at, 5)
  assert.deepEqual(act('play', { at: 999 }), [])
  assert.equal(data().at, 0)
  assert.equal(data().playing, true)
  const start = data().ticket
  feed.update('a', db)
  assert.equal(data().ticket, start)
  step()
  assert.ok(data().at > 0)
  const midway = data().at
  assert.equal(act('pause', { ticket: start }), undefined)
  assert.deepEqual(act('pause'), [])
  step()
  assert.equal(data().at, midway)
  act('play')
  while (data().playing && frames.length < 16) step()
  assert.equal(data().at, 5)
  assert.equal(data().playing, undefined)
  const end = data().ticket
  step()
  assert.equal(data().ticket, end)
  act('play')
  act('time', { at: 2 })
  step()
  assert.equal(data().at, 2)
  act('play')
  step('b')
  assert.equal(data().title, '群岛')
  assert.equal(data().playing, undefined)
  assert.equal(data().at, 5)
  step()
  act('play')
  feed.update(undefined, db)
  assert.equal(data().nodes, undefined)
  step()
  assert.equal(data().at, 5)
  assert.equal(data().playing, undefined)
})

test('Go pins the shown tick and edition, including through a source switch and a native link drill-down', (t) => {
  const { db, handlers, scope, text, tap } = fixture(t, ['canvas'])
  db.createBound('a', pact('渡口'))
  const book = db.bound('a')
  const first = db.head(book)
  let frame
  const canvas = handlers.get('world-atlas')
  t.after(canvas.data(scope, (data) => (frame = data)))
  const act = (op, rest = {}) =>
    canvas.actions.explore(scope, { value: { ticket: frame.ticket, op, ...rest } })
  act('time', { at: 4 })
  act('pin', { at: 0, request: '伪造' })
  assert.deepEqual(frame.comparison.pin, { title: '主线 v1', at: 4 })
  assert.equal(frame.comparison.count, 0)
  act('latest')
  assert.equal(frame.at, 5)
  assert.equal(frame.comparison.count, 2)
  assert.equal(frame.comparison.pin.at, 4)
  const index = frame.edges.findIndex((e) => e.label === '信任 15')
  assert.ok(index >= 0)
  assert.equal(act('wire', { index }).open, 'panel:world')
  assert.match(text(), /主线 v1 · T4/)
  assert.match(text(), /无生效关系/)
  assert.match(text(), /信任 15/)
  assert.equal(act('compare').open, 'panel:world')
  assert.match(text(), /对照 主线 v1 · T4/)
  tap('筛选关系', { query: '沈澄' })
  assert.match(text(), /对照 主线 v1 · T4/)
  act('layer', { layer: 'events' })
  assert.equal(frame.comparison, undefined)
  act('layer', { layer: 'lines' })
  act('snapshot', { index: 0 })
  assert.equal(frame.comparison.pin.at, 4)
  assert.equal(frame.readOnly, true)
  assert.ok(!JSON.stringify(frame).includes(first.request))
  act('source', { source: 'canon' })
  assert.equal(frame.comparison.pin.at, 4)
  act('pin')
  assert.equal(frame.comparison, undefined)
})

test('Go does not reuse a withdrawn submission as a pinned reference or copy the pin to another session', (t) => {
  const { db } = fixture(t)
  db.createBound('a', pact('潮声'))
  const book = db.bound('a')
  const next = db.head(book).project
  next.entities = [{ id: 'special', kind: 'character', name: '首航员' }]
  const { request } = db.propose(book, 1, '港口未决稿', next)
  db.record(book, 'a', '面板送审', undefined, request)
  db.bind('b', book)
  let frame
  const feed = new AtlasFeed((value) => (frame = value))
  feed.update('a', db)
  const act = (op, rest = {}) => feed.handle(desk(db, 'a'), { ticket: frame.ticket, op, ...rest })
  act('source', { source: 'pending' })
  act('pin')
  act('source', { source: 'canon' })
  assert.match(frame.comparison.pin.title, /港口未决稿/)
  assert.equal(frame.comparison.removed, 1)
  assert.ok(!JSON.stringify(frame).includes(request))
  const old = frame.ticket
  db.decide(request, false)
  assert.equal(act('compare', { ticket: old }), undefined)
  feed.update('a', db)
  assert.equal(frame.expiredPin, true)
  assert.equal(frame.comparison, undefined)
  assert.doesNotMatch(JSON.stringify(frame), /首航员|港口未决稿/)
  act('pin')
  assert.ok(frame.comparison.pin)
  feed.update('b', db)
  assert.equal(frame.comparison, undefined)
})

test('Go localizes engine links without renaming author relationships', (t) => {
  const { db } = fixture(t)
  db.createBound('a', pact('渡口'))
  const { data } = atlasData(desk(db, 'a'), { layer: 'all' })
  assert.ok(data.edges.some((e) => e.layer === 'negotiates' && e.label === '协商'))
  assert.ok(data.edges.some((e) => e.layer === 'round' && e.label === '协商回合'))
  assert.deepEqual(
    data.edges.filter((e) => /^[a-z]+$/i.test(e.label)),
    []
  )
  const p = blank('海岛')
  p.actions = [
    {
      id: 'one',
      at: 1,
      fragment: { title: '遇见', track: '岛上', detail: '相遇', relation: ['安', '桥', 'trust'] }
    }
  ]
  p.horizon = 1
  db.createBound('b', p)
  const custom = atlasData(desk(db, 'b'), { layer: 'all' }).data
  assert.ok(custom.edges.some((e) => e.label === 'trust'))
})

test('Go relation views use effective ties, delayed trust and ended links at the selected tick', (t) => {
  const { db } = fixture(t)
  const p = blank('故交')
  const a = 'character:a',
    b = 'character:b'
  const tie = { id: 'tie', from: a, to: b, label: '师生' }
  p.entities = [
    { id: 'a', name: '甲', kind: 'character' },
    { id: 'b', name: '乙', kind: 'character' }
  ]
  p.horizon = 5
  p.actions = [
    {
      id: 'cut',
      at: 3,
      messages: [
        { to: 'a', via: '信', delay: 2, memory: { note: '原来如此', trust: { person: 'b', delta: 30 } } }
      ]
    }
  ]
  p.relations = [tie, { ...tie, id: 'end', ended: true, event: 'cut' }]
  db.createBound('a', p)
  const s = desk(db, 'a')
  assert.equal(atlasData(s, { at: 2 }).data.edges[0].label, '师生')
  assert.deepEqual(atlasData(s, { at: 4 }).data.edges, [])
  assert.equal(atlasData(s, { at: 5 }).data.edges[0].label, '信任 30')
})

test('Go offline canvas routes only current opaque node indices to the same author panel', (t) => {
  const refreshes = []
  const { db, tap, text, scope, handlers, session, view, invoke } = fixture(t, ['canvas'], {
    refresh: (panel, target) => refreshes.push([panel, target])
  })
  db.createBound('a', pact('雾港同盟'))
  db.bind('b', db.bound('a'))
  tap('世界图谱')
  const launch = findAction(view(), '打开交互图谱')
  assert.match(invoke({ ...launch, action: 'run' }).toast, /更新/)
  assert.equal(invoke(launch).open, 'canvas:world-atlas')
  const canvas = handlers.get('world-atlas')
  let message
  const stop = canvas.data(scope, (data) => (message = data))
  const value = { ticket: message.ticket, op: 'open', index: 0, ref: 'character:伪造' }
  assert.equal(canvas.actions.explore(session('b').scope, { value }).open, undefined)
  assert.deepEqual(refreshes, [])
  assert.equal(canvas.actions.explore(scope, { value }).open, 'panel:world')
  assert.deepEqual(refreshes, [['world', scope]])
  assert.match(text(), /沈澄/)
  assert.doesNotMatch(text(), /伪造|打开交互图谱/)
  const dossier = findAction(view(), '打开档案')
  assert.notEqual(dossier.action, launch.action, 'the canvas still owns the launch control')
  assert.match(invoke({ ...dossier, action: launch.action }).toast, /更新/)
  assert.equal(invoke(dossier).refresh, true)
  assert.match(text(), /沈澄/)
  tap('返回')
  assert.match(text(), /打开档案/)
  assert.deepEqual(canvas.actions.explore(scope, { value: { ...value, op: 'layer', layer: 'events' } }), [])
  assert.equal(refreshes.length, 1)
  assert.equal(message.layer, 'events')
  assert.equal(canvas.actions.explore(scope, { value }).open, undefined)
  assert.doesNotMatch(JSON.stringify(message), /diplomacy:stock/)
  stop()
  const stopOther = canvas.data({ sessionId: 'ordinary' }, (data) => (message = data))
  assert.doesNotMatch(JSON.stringify(message), /沈澄|同盟/)
  stopOther()
})
test('Go diagrams retain membership and direction, and open only a visible pair in this edition', (t) => {
  const { db, handlers, scope, session, text } = fixture(t, ['canvas'])
  const p = blank('渡口')
  p.horizon = 3
  p.entities = [
    { id: 'a', name: '周宁', aliases: ['小宁'], kind: 'character', summary: '我曾经教过许川。' },
    { id: 'b', name: '许川', kind: 'character' },
    { id: 'f', name: '照影会', kind: 'faction' },
    { id: 'g', name: '航务局', kind: 'faction' }
  ]
  const a = 'character:a',
    f = 'faction:f'
  p.relations = [
    { id: 'f', from: a, to: f, label: '轮值', membership: true },
    { id: 'g', from: a, to: 'faction:g', label: '供应' }
  ]
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  const q = db.head(book).project
  q.relations.push({ id: 'h', from: f, to: a, label: '任命' })
  const { request } = db.propose(book, 1, '改选', q)
  db.record(book, 'a', '面板送审', undefined, request)
  const canvas = handlers.get('world-atlas')
  let data
  t.after(canvas.data(scope, (d) => (data = d)))
  const act = (op, rest = {}, target = scope) =>
    canvas.actions.explore(target, { value: { ticket: data.ticket, op, ...rest } })
  act('source', { source: 'pending' })
  const index = data.edges.findIndex((e) => e.label === '轮值')
  const item = data.edges[index]
  assert.equal(data.nodes[item.b].kind, 'faction')
  assert.equal(item.membership, true)
  assert.equal(data.edges.find((e) => e.label === '供应').membership, undefined)
  assert.ok(data.edges.some((e) => e.label === '任命' && e.a === item.b && e.b === item.a))
  assert.equal(act('wire', { index: -1 }).open, undefined)
  assert.equal(act('wire', { index }, session('b').scope).open, undefined)
  assert.equal(act('wire', { index, pair: 'forged' }).open, 'panel:world')
  assert.match(text(), /关系沿革/)
  assert.match(text(), /待审稿/)
  assert.match(text(), /任命/)
  assert.match(text(), /轮值/)
  const { ticket, comparison } = data
  const key = data.keys[item.a]
  act('mentions')
  assert.deepEqual(data.comparison, comparison)
  assert.ok(data.edges.some((e) => e.layer === '提及' && !e.mark))
  assert.equal(act('wire', { ticket, index }).open, undefined)
  assert.equal(act('directory', { mode: 'matrix' }).open, 'panel:world')
  assert.match(text(), /势力交叉表/)
  assert.equal(act('directory', { mode: 'unknown' }).open, undefined)
  act('search', { query: '小宁' })
  assert.equal(data.total, 1)
  assert.equal(data.keys[0], key)
  act('layer', { layer: 'events' })
  assert.equal(act('wire', { index: 0 }).open, undefined)
  assert.equal(act('directory', { mode: 'matrix' }).open, undefined)
  act('time', { at: 0 })
  assert.equal(data.pinned, true)
  act('latest')
  assert.equal(data.pinned, false)
  assert.equal(data.at, data.through)
  assert.doesNotMatch(JSON.stringify(data), /character:a|faction:f|"request"/)
})

test('Go applies the DSH relationship layers before pagination and can recover from an empty layer', (t) => {
  const { db } = fixture(t)
  const p = blank('人海')
  p.entities = [
    { id: 'f', kind: 'faction', name: '商会' },
    ...Array.from({ length: 39 }, (_, i) => ({ id: 'p' + i, kind: 'character', name: '旅客' + i })),
    { id: 'a', name: '周宁', kind: 'character', summary: '我见过顾迟。' },
    { id: 'b', name: '许川', kind: 'character' },
    { id: 'c', name: '顾迟', kind: 'character' }
  ]
  p.relations = Array.from({ length: 39 }, (_, i) => ({
    id: 'm' + i,
    from: 'character:p' + i,
    to: 'faction:f',
    label: '轮值',
    membership: true
  }))
  p.relations.push({ id: 'pair', from: 'character:a', to: 'character:b', label: '接应' })
  db.createBound('a', p)
  let data
  const feed = new AtlasFeed((d) => (data = d))
  feed.update('a', db)
  const act = (op, rest) => feed.handle(desk(db, 'a'), { ticket: data.ticket, op, ...rest })
  const select = (subset) => act('subset', { subset })
  assert.equal(data.total, 43)
  assert.ok(data.total > data.limit)
  select('kind:member')
  assert.equal(data.total, 40)
  assert.ok(data.edges.every((e) => e.membership))
  act('next')
  assert.ok(data.offset > 0)
  select('people')
  assert.equal(data.offset, 0)
  assert.deepEqual(data.nodes.map((n) => n.name).sort(), ['周宁', '许川'].sort())
  assert.equal(data.edges[0].label, '接应')
  const ticket = data.ticket
  select('constructor')
  assert.equal(data.ticket, ticket)
  select('hints')
  assert.equal(data.mentions, true)
  assert.equal(data.edges.length, 1)
  assert.equal(data.edges[0].layer, '提及')
  act('mentions')
  assert.equal(data.mentions, false)
  assert.equal(data.subset, undefined)
  select('linked')
  assert.equal(data.total, 42)
  select('kind:contact')
  assert.equal(data.total, 0)
  assert.ok(data.subsets.includes('people'))
  act('overview')
  assert.equal(data.total, 43)
  assert.equal(data.subset, undefined)
  select('people')
  act('layer', { layer: 'groups' })
  assert.equal(data.subset, undefined)
  assert.equal(data.total, 40)
  assert.ok(!data.subsets.includes('people'))
  act('layer', { layer: 'events' })
  assert.equal(data.subsets, undefined)
})

test('Go sheets above a canvas reposition the existing map and release its controls on close', (t) => {
  const refreshes = []
  const { db, handlers, tap, view, text, invoke, scope, session } = fixture(t, ['canvas'], {
    refresh: (panel, target) => refreshes.push([panel, target])
  })
  db.createBound('a', pact('雾港同盟'))
  db.bind('b', db.bound('a'))
  tap('世界图谱')
  const launch = findAction(view(), '打开交互图谱')
  assert.equal(invoke(launch).open, 'canvas:world-atlas')
  let map
  const canvas = handlers.get('world-atlas')
  const stop = canvas.data(scope, (value) => (map = value))
  const other = session('b')
  const stopOther = canvas.data(other.scope, () => {})
  const open = { op: 'open', index: 0, ticket: map.ticket }
  assert.equal(canvas.actions.explore(scope, { value: open }).open, 'panel:world')
  assert.match(text(), /关闭面板即可回到图谱/)
  tap('返回')
  tap('事件与因果')
  tap('按时刻查找', { at: '3', query: '旗' })
  const locate = findAction(view(), '在图谱中定位')
  assert.notEqual(locate.action, launch.action)
  assert.match(invoke({ ...locate, action: launch.action }).toast, /更新/)
  assert.equal(map.ticket, open.ticket)
  other.tap('世界图谱')
  assert.match(other.text(), /打开交互图谱/)
  assert.doesNotMatch(other.text(), /在图谱中定位/)
  stopOther()
  assert.deepEqual(refreshes, [['world', scope]])
  const result = invoke(locate)
  assert.match(result.toast, /图谱已定位/)
  assert.equal(result.open, undefined)
  assert.deepEqual([map.layer, map.at, map.query], ['events', 3, '旗'])
  assert.notEqual(map.ticket, open.ticket)
  stop()
  assert.deepEqual(refreshes, [
    ['world', scope],
    ['world', scope]
  ])
  assert.match(invoke(locate).toast, /更新/)
  assert.doesNotMatch(text(), /在图谱中定位|关闭面板/)
  assert.equal(tap('打开交互图谱').open, 'canvas:world-atlas')
})
test('Go local event cards use the same message, actor and consequence captions as the Web dial', (t) => {
  const { db } = fixture(t)
  db.createBound('a', pact('雾港同盟'))
  const s = desk(db, 'a')
  const at = (time) => atlasData(s, { layer: 'events', at: time }).data
  const full = at(5)
  const last = full.nodes.find((node) => node.name === '沈澄放下救生筏')
  assert.equal(last.track, '救援')
  assert.deepEqual(
    last.nearby.map(([i, title, side]) => [full.nodes[i].name, title, side]),
    [
      ['滩头升起求救旗', '消息来源', 0],
      ['沈澄', '行动者', 0]
    ]
  )
  const prior = at(4)
  assert.equal(prior.nextAt, 5)
  assert.doesNotMatch(JSON.stringify(prior), /沈澄放下救生筏/)
  for (const row of prior.nodes) assert.ok(row.nearby.every(([i]) => i >= 0 && i < prior.nodes.length))
  assert.equal(at(1).nextAt, 3)
})

test('Go list fallback is usable without canvas, with stable time and safe search', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', pact('雾港同盟'))
  tap('世界图谱')
  assert.doesNotMatch(text(), /打开交互图谱/)
  tap('势力与任职')
  tap('按时刻查找', { at: '0', query: '渡船会' })
  tap('渡船会')
  assert.match(text(), /T0/)
  const args = JSON.parse(tap('引用到对话').insert.split('\n')[1])
  assert.equal(args.at, 0)
  assert.ok(args.refs[0].startsWith('faction:'))
})
test('Go canvas bounds long projects and never projects another session proposal or arbitrary graph data', (t) => {
  const { db } = fixture(t)
  const p = project(550).project
  db.createBound('a', p)
  const book = db.bound('a')
  db.bind('b', book)
  const q = db.head(book).project
  q.entities[0].summary = '属于第二个会话'
  const pending = db.propose(book, 1, '新稿', q)
  db.record(book, 'b', '面板送审', undefined, pending.request)
  let data
  const feed = new AtlasFeed((d) => (data = d))
  feed.update('a', db)
  const act = (op, rest) => feed.handle(desk(db, 'a'), { ticket: data.ticket, op, ...rest })
  for (const layer of ['relations', 'events', 'all']) {
    act('layer', { layer })
    assert.ok(data.nodes.length <= 28)
    assert.ok(data.edges.length <= 70)
    assert.ok(Buffer.byteLength(JSON.stringify(data)) < 32768)
    assert.doesNotMatch(JSON.stringify(data), /属于第二个会话|"payload"|"project"|"request"|"ref"/)
  }
  act('source', { source: 'pending' })
  assert.equal(data.nodes, undefined)
  feed.update('b', db)
  feed.handle(desk(db, 'b'), { ticket: data.ticket, op: 'source', source: 'pending' })
  assert.match(JSON.stringify(data), /属于第二个会话/)
  feed.update(undefined, db)
  assert.equal(data.nodes, undefined)
})

test('Go opens the exact reviewed snapshot, preserves filters in both directions and refuses stale tickets', (t) => {
  const { db, scope, tap, text, handlers, session } = fixture(t, ['canvas'])
  db.createBound('a', project(3).project)
  const book = db.bound('a')
  db.bind('b', book)
  for (const label of ['甲稿', '乙稿']) {
    const p = db.head(book).project
    p.entities[0].summary = label + '现场'
    const entry = db.propose(book, 1, label, p)
    db.record(book, 'a', '面板送审', undefined, entry.request)
  }
  const [last, first] = db.submissions(book, 'a')
  tap('审阅稿件')
  tap('甲稿')
  tap('待审稿图谱')
  assert.match(text(), /甲稿现场/)
  assert.doesNotMatch(text(), /乙稿现场/)
  tap('全部资料')
  tap('按时刻查找', { at: '1', query: '林岚' })
  tap('打开交互图谱')
  const canvas = handlers.get('world-atlas')
  let data
  const stop = canvas.data(scope, (x) => (data = x))
  t.after(stop)
  const act = (op, extra = {}, s = scope) =>
    canvas.actions.explore(s, { value: { op, ticket: data.ticket, ...extra } })
  assert.deepEqual([data.layer, data.at, data.query, data.source], ['all', 1, '林岚', 'picked'])
  assert.match(JSON.stringify(data), /甲稿现场/)
  assert.doesNotMatch(JSON.stringify(data), /乙稿现场|"request"/)
  assert.equal(act('open', { index: 0 }, session('b').scope).open, undefined)
  act('source', { source: 'pending' })
  assert.match(JSON.stringify(data), /乙稿现场/)
  act('source', { source: 'picked', request: last.request })
  assert.match(JSON.stringify(data), /甲稿现场/)
  assert.equal(act('open', { index: 0 }).open, 'panel:world')
  assert.match(text(), /只读/)
  assert.doesNotMatch(text(), /打开档案|引用到对话|修改档案|乙稿现场/)
  tap('返回')
  assert.match(text(), /全部 · /)
  db.decide(first.request, false)
  assert.equal(act('open', { index: 0 }).open, undefined)
  assert.match(text(), /稿件状态已变化/)
  tap('创作台')
  tap('创作记录')
  tap('送审记录')
  tap('甲稿')
  tap('本稿图谱')
  assert.match(tap('在图谱中定位').toast, /图谱已定位/)
  assert.match(JSON.stringify(data), /历史送审稿/)
  assert.match(JSON.stringify(data), /甲稿现场/)
  assert.doesNotMatch(JSON.stringify(data), /乙稿现场/)
})
test('Go can browse a historical canon atlas without retargeting current dossier edits', (t) => {
  const { db, tap, text } = fixture(t)
  db.createBound('a', project(1).project)
  const book = db.bound('a'),
    first = db.head(book)
  const p = db.head(book).project
  p.entities[0].name = '新姓名'
  db.decide(db.propose(book, 1, '更名', p).request, true)
  tap('世界线与版本')
  tap(first.project.branch)
  tap('v1　' + first.label)
  tap('本版图谱')
  tap('林岚')
  assert.match(text(), /v1/)
  assert.doesNotMatch(text(), /新姓名|引用到对话|打开档案/)
})

test('Go follows only this author’s saved steps, keeps a canon view pinned and falls back after rejection', async (t) => {
  const { db } = fixture(t)
  const first = await manuscript(db, 'a', '潮声')
  db.decide(first.request, true)
  const book = db.bound('a')
  db.bind('b', book)
  function open() {
    let data
    const feed = new AtlasFeed((d) => (data = d))
    const read = () => {
      feed.update('a', db)
      return data
    }
    read()
    const run = (op, extra = {}) => feed.handle(desk(db, 'a'), { ticket: data.ticket, op, ...extra })
    return { read, run }
  }
  const live = open(),
    canon = open()
  live.run('source', { source: 'follow' })
  live.run('layer', { layer: 'all' })
  live.run('search', { query: '林岚' })
  const edit = (session, word, draft) =>
    compactCalls(db, session, 'more').call('world_edit', {
      objective: '更改介绍',
      ...(draft && { draft }),
      changes: [{ op: 'entity.patch', ref: 'character:lin', summary: word }]
    })
  await edit('b', '其他会话')
  assert.doesNotMatch(JSON.stringify(live.read()), /其他会话/)
  const created = await edit('a', '第一步')
  assert.equal(created.status, 'validated')
  assert.match(JSON.stringify(live.read()), /第一步/)
  assert.equal(live.read().readOnly, true)
  assert.equal(live.read().layer, 'all')
  assert.equal(live.read().query, '林岚')
  const updated = await edit('a', '第二步', created.draft)
  assert.match(JSON.stringify(live.read()), /第二步/)
  assert.doesNotMatch(JSON.stringify(canon.read()), /第一步|第二步/)
  const submitted = await compactCalls(db, 'a', 'send').call('world_submit', { draft: updated.draft })
  assert.equal(submitted.status, 'pending')
  assert.match(live.read().sourceTitle, /待审稿/)
  db.decide(submitted.request, false)
  assert.match(live.read().sourceTitle, /正史/)
  assert.doesNotMatch(JSON.stringify(live.read()), /第一步|第二步|其他会话/)
  assert.equal(live.read().readOnly, false)
  assert.equal(live.run('open', { index: 0 }).origin, undefined)
})

test('Go atlas distinguishes new, modified and prose-only items and opens the selected change log', (t) => {
  const { db, tap, text, handlers, scope, session } = fixture(t, ['canvas'])
  db.createBound('a', pact('雾港同盟', db.registry))
  const book = db.bound('a')
  const p = db.head(book).project
  p.entities = [
    { id: '沈澄', name: '沈澄', kind: 'character', summary: '本夜当值的渡船会代表。' },
    { id: 'keeper', name: '顾迟', kind: 'character' }
  ]
  p.relations = [{ id: 's', from: 'character:keeper', to: 'character:沈澄', label: '接应' }]
  p.passages[0].text += '雾越来越浓。'
  p.passages[0].version = 'new'
  const { request } = db.propose(book, 1, '补充守夜人', p)
  db.record(book, 'a', '面板送审', undefined, request)
  db.bind('b', book)
  tap('补充守夜人')
  tap('待审稿图谱')
  tap('打开交互图谱')
  const canvas = handlers.get('world-atlas')
  let data
  t.after(canvas.data(scope, (d) => (data = d)))
  const act = (op, extra = {}, target = scope) =>
    canvas.actions.explore(target, { value: { ticket: data.ticket, op, ...extra } })
  assert.deepEqual(data.comparison, { base: 1, only: false, removed: 0, count: 2 })
  assert.deepEqual(
    data.nodes.filter((n) => n.mark).map((n) => n.mark),
    ['变更', '新增']
  )
  assert.equal(data.edges.find((e) => e.label === '接应').mark, '新增')
  const original = data.ticket
  act('changes')
  assert.equal(data.nodes.length, 2)
  assert.equal(data.edges.length, 1)
  assert.equal(act('compare', { ticket: original }).open, undefined)
  assert.equal(act('compare', {}, session('b').scope).open, undefined)
  assert.equal(act('compare').open, 'panel:world')
  assert.match(text(), /顾迟/)
  assert.match(text(), /待审稿/)
  act('layer', { layer: 'events' })
  assert.equal(data.comparison.only, false)
  act('changes')
  assert.deepEqual(
    data.nodes.map((n) => n.mark),
    ['正文']
  )
  act('time', { at: 3 })
  assert.equal(data.nodes.length, 0)
  act('time', { at: 4 })
  assert.equal(data.nodes[0].name, '滩头升起求救旗')
  assert.equal(act('compare').open, 'panel:world')
  assert.match(text(), /仅正文/)
  assert.match(text(), /剧情演进/)
  act('source', { source: 'canon' })
  assert.equal(data.comparison, undefined)
  assert.equal(act('compare').open, undefined)
  assert.doesNotMatch(JSON.stringify(data), /顾迟|补充守夜人/)
  db.decide(request, false)
  assert.equal(act('compare').open, undefined)
})
test('Go keeps ended links out of the active graph and in the native change list', (t) => {
  const { db, handlers, scope, text } = fixture(t, ['canvas'])
  const p = blank('故人')
  p.entities = ['云深', '柳明', '雨晴'].map((id) => ({ id, name: id, kind: 'character' }))
  p.relations = [{ id: 'friends', from: 'character:云深', to: 'character:柳明', label: '知己' }]
  p.horizon = 2
  p.actions = [{ id: 'cut', at: 2 }]
  db.createBound('a', p)
  const book = db.bound('a')
  const q = db.head(book).project
  q.relations.push({ ...q.relations[0], id: 'break', event: 'cut', ended: true })
  const { request } = db.propose(book, 1, '反目', q)
  db.decide(request, true)
  const canvas = handlers.get('world-atlas')
  let data
  t.after(canvas.data(scope, (d) => (data = d)))
  const act = (op, extra = {}) =>
    canvas.actions.explore(scope, { value: { ticket: data.ticket, op, ...extra } })
  assert.equal(data.comparison.removed, 1)
  act('changes')
  assert.deepEqual(
    data.nodes.map((n) => n.mark),
    ['联系变动', '联系变动']
  )
  assert.equal(data.edges.length, 0)
  act('compare')
  assert.match(text(), /已解除/)
  act('time', { at: 1 })
  assert.equal(data.comparison.removed, 0)
  assert.equal(data.nodes.length, 0)
  act('layer', { layer: 'all' })
  assert.equal(data.comparison, undefined)
})
