import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { dispatch } from '../dist/dsh/remote.js'
import { campus } from '../dist/sample/campus.js'
import { sampleDossiers, harborDossiers } from '../dist/sample/dossiers.js'
import { blank } from '../dist/project/schema.js'
import { explorePaths } from '../dist/application/worldlines.js'
import { project } from '../scripts/fixture-scale.mjs'
import { plotLayout } from '../src/client/plotLayout.js'
import { atlasIndex } from '../dist/knowledge/atlasIndex.js'
import { visibleEntries, describeSelection } from '../dist/knowledge/selection.js'
import { neighborhood } from '../dist/knowledge/neighborhood.js'
import { skyTree, skyPositions } from '../dist/studio/skyTree.js'
import { AtlasFeed } from '../dist/dsh/go/atlas.js'
import { desk } from '../dist/dsh/go/desk.js'

function family(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const session = 'audit-campus'
  const call = (op, params = {}) =>
    dispatch(db, { session, action: { book: db.bound(session), op, ...params } })
  const plan = (recipe) => {
    const { token } = call('linePlan', { recipe })
    return call('linePlan', { recipe, token }).lines
  }

  const p = campus('文化祭 · 钟楼下')
  p.entities = sampleDossiers.campus
  p.storyAnchors = [
    {
      id: 'date-confirmed',
      title: '小满已应约',
      condition: { kind: 'fact', key: '答复', equals: '赴约', at: 6 }
    }
  ]
  db.createBound(session, p)
  const { book, head } = call('state')
  const choices = [
    ['试探', 'borrow', '借橡皮试探', '小满借橡皮时看了一眼纸条。', '小满问我借橡皮。'],
    ['直说', 'ask', '直接要回纸条', '小满伸出手，说那张纸条是写给她的。', '小满说她才是收信人。']
  ]
  const report = explorePaths(
    head,
    db.registry,
    6,
    choices.map(([id, key, title, detail, note]) => ({
      id,
      changes: [
        {
          op: 'event.put',
          item: {
            id: key,
            at: 5,
            actor: '小满',
            after: ['pass'],
            expects: { 邀约对象: '小满' },
            messages: [{ to: '夏禾', via: '当面', memory: { note } }],
            fragment: { title, track: '纸条', detail }
          }
        },
        {
          op: 'event.put',
          item: {
            id: 'arrive',
            at: 6,
            actor: '小满',
            after: [key],
            sets: { 答复: '赴约' },
            fragment: { title: '到钟楼下赴约', track: '文化祭', detail: '小满在钟楼下站定。' }
          }
        }
      ]
    })),
    ['date-confirmed']
  )

  const branches = report.paths.map((v) => plan({ ...v.recipe, name: v.id, source: head.request }).at(-1))
  call('lineSwitch', { target: branches[0].book })
  const [source, other] = branches.map((v) => db.head(v.book).request)
  const paired = plan({
    kind: 'parallel',
    source,
    other,
    chapter: '文化祭开幕',
    name: '试探后开幕',
    otherName: '直说后开幕',
    requires: ['date-confirmed'],
    note: '开幕的钟声响起，红纸屑飘过两人的肩。'
  }).slice(-2)
  call('lineSwitch', { target: paired[0].book })
  plan({
    kind: 'meeting',
    name: '两个小满',
    source: db.head(paired[0].book).request,
    other: db.head(paired[1].book).request,
    actor: '小满',
    alias: '另一位小满',
    recipient: '林澈',
    note: '钟楼下，林澈看见了第二个小满。',
    memories: [0],
    facts: []
  })
  call('lineSwitch', { target: book })
  const lines = db.lines(book)

  const requests = lines.map((l) => l.versions.at(-1).request)
  return { db, lines, book, call, requests }
}
test('story projection preserves both memories, both pages and the two sources of a real meeting', (t) => {
  const { call, requests, db, book } = family(t)
  const plot = call('linePlot', { requests })
  const { nodes, routes, joins } = plot
  const [main, a, b, pa, pb, meeting] = routes
  assert.deepEqual(
    main.steps.map((i) => nodes[i].at),
    [0, 1, 3]
  )
  assert.equal(nodes[main.steps[1]].points.length, 2)
  assert.deepEqual(a.steps.slice(0, 4), b.steps.slice(0, 4))
  assert.equal(nodes[a.steps[3]].points[0].kind, '收信')
  assert.equal(nodes[a.steps[3]].at, 4)
  assert.notEqual(a.steps[4], b.steps[4])
  assert.notEqual(a.steps[5], b.steps[5])
  assert.deepEqual(
    joins.map((j) => j.kind),
    ['result', 'text']
  )
  assert.deepEqual(
    joins[0].memories[0].quotes.map((q) => q.note),
    ['小满问我借橡皮。', '小满说她才是收信人。']
  )
  assert.deepEqual(
    joins[1].members.map((m) => m.node),
    [pa.steps.at(-1), pb.steps.at(-1)]
  )
  assert.ok(joins[1].members.every((m) => !m.changed))
  const end = nodes[meeting.steps.at(-1)]
  assert.equal(end.previous, pa.steps.at(-1))
  assert.equal(end.meeting.from, pb.steps.at(-1))
  assert.equal(end.meeting.alias, '另一位小满')
  const { edges, byNode } = plotLayout(plot)
  assert.equal(edges.filter((e) => e.to === byNode[end.index]).length, 2)
  assert.equal(edges.filter((e) => e.meeting).length, 1)
  assert.equal(byNode[a.steps[5]].col, byNode[b.steps[5]].col)
  assert.notEqual(byNode[a.steps[5]].row, byNode[b.steps[5]].row)
  for (const [request, match, missing] of [
    [a.request, '借橡皮', '收信人'],
    [b.request, '收信人', '借橡皮']
  ]) {
    const data = call('lineSky', { request, time: 6 })
    assert.match(data.catalog.notes.find((m) => m.actor === '夏禾').note, new RegExp(match))
    assert.ok(!JSON.stringify(data).includes(missing))
    assert.ok(!JSON.stringify(call('lineSky', { request, time: 3 })).includes('原来正面写着我的名字'))
  }
  assert.equal(db.bound('audit-campus'), book)
  assert.equal(db.head(book).request, main.request)
  assert.throws(() => call('lineSky', { request: main.request, time: 4 }), /无效/)
  db.createBound('unrelated', campus('别的书'))
  const foreign = db.head(db.bound('unrelated')).request
  assert.throws(() => call('linePlot', { requests: [a.request, foreign] }), /同一作品/)
  assert.throws(() => call('lineSky', { request: foreign, time: 3 }), /同一作品/)
})

test('pinned parent survives a later edit and a changed paired passage is visibly distinct', (t) => {
  const { db, call, lines, requests } = family(t)
  const rev = db.head(lines[3].book)
  const p = structuredClone(rev.project)
  const page = p.passages.at(-1)
  page.text = '另一个开幕式。'
  page.version = 'new'
  const edit = db.propose(rev.book, rev.base + 1, '修改共用章节', p)
  db.decide(edit.request, true)
  const tips = requests.with(3, edit.request)
  const plot = call('linePlot', { requests: tips })
  assert.ok(plot.routes.find((r) => r.request === rev.request))
  assert.ok(plot.joins.find((j) => j.kind === 'text').members[0].changed)
  const end = plot.nodes[plot.routes[5].steps.at(-1)]
  assert.equal(plot.routes[end.meeting.source].request, rev.request)
  assert.equal(call('linePlot', { requests }).joins.find((j) => j.kind === 'text').members[0].changed, false)
})

test('definition, time and success are all required to show a shared result', (t) => {
  const { db, call, lines, requests } = family(t)
  const rev = db.head(lines[2].book)
  const p = structuredClone(rev.project)
  p.storyAnchors[0].condition = { kind: 'fact', key: '邀约对象', equals: '小满', at: 6 }
  const edit = db.propose(rev.book, 1, '同名锚点，条件不同', p)
  db.decide(edit.request, true)
  for (const pair of [
    [requests[1], edit.request],
    [requests[0], requests[1]]
  ])
    assert.equal(call('linePlot', { requests: pair }).joins.length, 0)
})

test('opening forks and time-ordered choices use actual points and keep repeated chapters addressable', () => {
  const event = (index, previous, at, ...routes) => ({
    index,
    previous,
    at,
    routes,
    points: [{ kind: '事件', id: 'e' + index, title: '场景' + index, at }]
  })
  const nodes = [
    event(0, undefined, 2, 0, 1),
    event(1, 0, 9, 0),
    event(2, 0, 4, 1),
    event(3, undefined, 1, 2)
  ]
  const routes = [[0, 1], [0, 2], [3]].map((steps) => ({ steps, chapters: [] }))
  const map = plotLayout({ nodes, routes, joins: [] })
  assert.deepEqual(
    map.forks.map((list) => list.map((c) => c.node.at)),
    [
      [1, 2],
      [4, 9]
    ]
  )
  assert.equal(map.edges.length, 2)
  const scenes = Array.from({ length: 9 }, (_, i) => event(i, i ? i - 1 : undefined, i, 0))
  const chapters = [
    { title: '相遇', events: ['e0', 'e1', 'e2'] },
    { title: '别离', events: ['e3', 'e4', 'e5'] },
    { title: '回忆', events: ['e0', 'e6', 'e7', 'e8'] }
  ]
  const book = plotLayout({
    nodes: scenes,
    routes: [{ steps: scenes.map((n) => n.index), chapters }],
    joins: []
  })
  assert.deepEqual(
    book.cards.map((c) => c.section),
    ['相遇', '别离', '回忆']
  )
  assert.deepEqual(
    book.cards.flatMap((c) => c.items),
    scenes
  )
})

function sky(view, viewer = '', time = view.through) {
  const data = visibleEntries(view, time, viewer)
  const catalog = atlasIndex(view, time, viewer)
  const graph = neighborhood(data, catalog)
  return { catalog, graph, tree: skyTree(data, graph) }
}

test('Go can visit a visible story turn, without publishing route keys, dialogue or memory evidence', (t) => {
  const { db, requests } = family(t)
  let frame
  const feed = new AtlasFeed((v) => {
    frame = v
  })
  const act = (op, value) => feed.handle(desk(db, 'audit-campus'), { ticket: frame.ticket, op, ...value })
  feed.update('audit-campus', db, () => ({ kind: 'atlas', lineage: true }))
  assert.deepEqual(
    frame.turns.map((m) => m.kind),
    ['分歧', '共同结果', '共用正文', '交汇']
  )
  const raw = JSON.stringify(frame)
  assert.ok(requests.every((id) => !raw.includes(id)))
  assert.doesNotMatch(raw, /记忆|小满问我借橡皮|她才是收信人|date-confirmed|cross-/)
  const old = frame.ticket
  assert.equal(act('turn', { index: 1, member: 2 }), undefined)
  assert.deepEqual(act('turn', { index: 1, member: 1, at: 200 }), [])
  assert.equal(frame.at, 6)
  assert.equal(frame.layer, 'events')
  assert.equal(frame.readOnly, true)
  assert.ok(frame.nodes.some((n) => n.name === '直接要回纸条'))
  assert.equal(act('turn', { ticket: old, index: 0, member: 0 }), undefined)
})
function checkSpots(tree, scope, width, height, lens = {}) {
  const { spots } = skyPositions(tree, { scope: scope.id, ...lens }, width, height)
  assert.equal(
    spots.reduce((n, s) => n + s.item.count, 0),
    scope.count
  )
  for (const [i, a] of spots.entries()) {
    assert.ok(
      a.x >= a.width / 2 && a.y >= a.height / 2 && a.x <= width - a.width / 2 && a.y <= height - a.height / 2
    )
    for (const b of spots.slice(i + 1))
      assert.ok(
        Math.abs(a.x - b.x) >= (a.width + b.width) / 2 || Math.abs(a.y - b.y) >= (a.height + b.height) / 2
      )
  }
}

test('the atlas covers isolated dossiers, confirmed pairs, literal mentions and unregistered actors', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const settings = blank('雾港 · 仅设定')
  settings.entities = structuredClone(harborDossiers)
  settings.relations = [
    { id: 'post', from: 'character:罗岚', to: 'faction:港务处', label: '港务长', membership: true },
    { id: 'tower', from: 'character:沈澄', to: 'location:西灯塔', label: '守塔' },
    { id: 'family', from: 'character:沈舟', to: 'character:沈澄', label: '父女' }
  ]
  db.createBound('audit-setting', settings)

  const v = db.head(db.bound('audit-setting'))
  const { catalog, graph, tree } = sky(v)
  assert.equal(tree.leaves.length, 8)
  assert.equal(catalog.ties.length, 3)
  assert.ok(graph.explore({ kind: 'person', name: '沈澄' }).some((l) => l.caption.includes('守塔')))
  assert.equal(
    describeSelection(v, { time: 0, base: 1, viewer: '', kind: 'entity', key: 'object:铜印' }).selection
      .title,
    '铜印'
  )
  assert.throws(
    () => describeSelection(v, { time: 0, base: 1, viewer: '沈澄', kind: 'entity', key: 'object:铜印' }),
    /找不到对象/
  )
  for (const width of [240, 310, 740]) checkSpots(tree, tree.root, width, 360)
  dispatch(db, { session: 'audit-port', action: { op: 'create', sample: true, name: '港口' } })
  const port = db.head(db.bound('audit-port')),
    all = sky(port)
  assert.equal(all.tree.leaves.length, 19)
  assert.ok(all.tree.items.has('character:值夜人'))
  assert.ok(all.catalog.mentions.some((m) => m.ref === 'object:铜印' && m.event === 'seal' && m.passage))
  assert.ok(!all.catalog.ties.some((r) => r.to === 'object:铜印' && r.label === '持有'))
  for (const width of [246, 320, 762]) checkSpots(all.tree, all.tree.root, width, 360)
  const secret = structuredClone(port)
  secret.project.entities.push({ kind: 'object', id: 'secret', name: '秘密藏品' })
  const known = (h) => sky(h, '沈澄').tree.leaves.map(({ title, id, layer }) => [title, id, layer])
  assert.deepEqual(known(port), known(secret))
  assert.equal(atlasIndex(secret, secret.through, '沈澄'), undefined)
})

test('a 240-scene single version has 24 chapters, each event within three choices with no duplicated leaves', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('long', project(240).project)
  const book = db.bound('long'),
    v = db.head(book)
  const { tree } = sky(v)
  assert.equal(tree.root.count, 241)
  assert.deepEqual(
    tree.root.children.map((c) => c.count),
    [40, 40, 40, 40, 40, 40, 1]
  )
  const ids = []
  function walk(node, depth) {
    if (!node.children) {
      assert.ok(depth <= 3)
      ids.push(node.id)
      return
    }
    for (const w of [252, 320, 760]) checkSpots(tree, node, w, 360)
    for (const c of node.children) walk(c, depth + 1)
  }
  walk(tree.root, 0)
  assert.equal(new Set(ids).size, 241)
  assert.equal(ids.length, 241)
  const plot = dispatch(db, { session: 'long', action: { op: 'linePlot', book, requests: [v.request] } })
  const layout = plotLayout(plot)
  assert.equal(layout.cards.length, 24)
  assert.deepEqual(
    layout.cards.map((c) => c.section),
    plot.routes[0].chapters.map((c) => c.title)
  )
  assert.equal(plot.nodes.length, 240)
  assert.equal(new Set(layout.cards.flatMap((c) => c.items)).size, 240)
  let frame
  const feed = new AtlasFeed((f) => {
    frame = f
  })
  feed.update('long', db, () => ({ kind: 'atlas', layer: 'events' }))
  const old = frame.ticket
  const page = Math.floor(239 / frame.limit)
  assert.ok(frame.ranges.some((r) => r.page === page && r.from === 1))
  const jump = (index, ticket = frame.ticket) => feed.handle(desk(db, 'long'), { ticket, op: 'page', index })
  assert.equal(jump(-1), undefined)
  assert.equal(jump(999), undefined)
  assert.deepEqual(jump(page), [])
  assert.ok(frame.nodes.some((n) => n.kind === 'event' && n.at === 1))
  assert.equal(jump(0, old), undefined)
  assert.ok(Buffer.byteLength(JSON.stringify(frame)) < 30000)
})

test('narrow skies separate long titles even at a pole and retain every early and late observation', () => {
  for (const count of [22, 77, 10000]) {
    const entries = Array.from({ length: count }, (_, at) => ({
      name: '浓雾里的第' + (at + 1) + '次目击，同一条漫长的岸线',
      at,
      track: '码头',
      text: '灯火'
    }))
    const tree = skyTree(entries, neighborhood(entries))
    for (const width of [224, 280, 320, 720])
      for (const yaw of [0, 0.5, 1, 3, 4, 5]) checkSpots(tree, tree.root, width, 360, { yaw })
    const visit = (n) => (n.children ? n.children.flatMap(visit) : [n.target.entry.at])
    assert.deepEqual(
      visit(tree.root),
      entries.map((e) => e.at)
    )
    assert.equal(new Set(tree.leaves.map((n) => n.id)).size, count)
  }
})
