import { checked, checkedTask } from './preflight-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch, validate } from '../dist/application/operations.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { candidate } from '../dist/application/tasks.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { binding } from '../dist/dsh/binding.js'
import { eventEvidence } from '../dist/project/evidence.js'
import { graph } from '../dist/knowledge/graph.js'
import { network } from '../dist/knowledge/network.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { evolution, threadLedger } from '../dist/project/threads.js'
import { writingBrief, exportWork } from '../dist/project/works.js'
import { Registry, builtin } from '../dist/services/world.js'
import { productionIssues } from '../dist/project/productionReview.js'
import { previewWriting, approveWriting } from '../dist/application/authorization.js'

const p = blank('末班渡船')
p.entities = [
  {
    kind: 'thread',
    id: 'permit',
    name: '拦船',
    profile: { 核心问题: '陆七能拦下去作证的妹妹吗', 阶段: '赶在签放前' }
  },
  { kind: 'character', id: 'lu', name: '陆七' },
  { kind: 'character', id: 'lan', name: '罗岚' },
  { kind: 'character', id: 'shen', name: '沈澄' },
  { kind: 'object', id: 'seal', name: '关印' }
]
p.domains = { '持有/seal': ['lan', 'lu'], 签放: ['待核', '准行', '暂缓'], 塔灯: ['未亮', '白灯', '两短一长'] }
p.actions = [{ id: 'start', at: 0, sets: { '持有/seal': 'lan', 签放: '待核', 塔灯: '未亮' } }]
const reply = (ok) => ({
  sets: { 签放: ok ? '准行' : '暂缓' },
  messages: [
    {
      to: 'lan',
      via: '开匣验印',
      memory: { note: ok ? '关印在匣中，盖印后升青旗。' : '匣中没有关印，改升红旗。' }
    },
    {
      to: 'shen',
      via: '雾隙辨旗',
      delay: 1,
      believes: { 签放: ok ? '准行' : '暂缓' },
      memory: { note: ok ? '看见准行的青旗。' : '看见暂缓放行的红旗。' }
    }
  ]
})

p.entities.push(
  { kind: 'location', id: 'pier', name: '栈桥签放房' },
  { kind: 'thread', id: 'sister', name: '证人', profile: { 核心问题: '谁能护送证人', 阶段: '跳板' } }
)
const take = (holder) => ({
  op: 'beat.put',
  id: 'take-print',
  threads: ['permit', 'sister'],
  title: '取印',
  intent: '拦住即将离港作证的妹妹。',
  choice: '陆七趁罗岚离开，伸手取印。',
  stakes: '罗岚会不会受牵连？',
  place: 'location:pier',
  cast: [
    { ref: 'object:seal', role: '争夺物' },
    { ref: 'character:lan', role: '受影响者' }
  ],
  attempt: {
    id: 'take',
    at: 1,
    actor: 'lu',
    needs: { '持有/seal': 'lan' },
    ...(holder && { sets: { '持有/seal': holder } })
  }
})
const decisions = (holder = 'lu') => [
  { op: 'event.put', item: { id: 'light', actor: 'shen', at: 1, sets: { 塔灯: '白灯' } } },
  take(holder),
  {
    op: 'beat.put',
    id: 'inspect',
    threads: ['正文'],
    intent: '按例放行',
    choice: '罗岚开匣，按有无关印升旗。',
    stakes: '塔上能否看清？',
    attempt: {
      id: 'pass',
      at: 2,
      actor: 'lan',
      needs: { '持有/seal': 'lan' },
      ...reply(true),
      onFailure: reply(false)
    }
  },
  {
    op: 'event.put',
    item: {
      id: 'warn',
      at: 3,
      actor: 'shen',
      expects: { 签放: '暂缓' },
      needs: { 塔灯: '白灯' },
      sets: { 塔灯: '两短一长' }
    }
  },
  { op: 'advance', to: 3 }
]
const scene = {
  op: 'work.plan',
  unit: 'flag',
  beats: ['inspect'],
  pov: 'shen',
  at: 3,
  entry: '塔上，白灯亮着。',
  reports: [{ source: 'event:pass', index: 1 }],
  show: ['她摸了摸塔钥匙，决定打出私号。'],
  goal: '读者感到她在冒险。',
  stop: '第三次按闸。'
}
const profile = {
  op: 'work.profile',
  style: {
    guide: '短句，动作收尾。',
    examples: ['她按住了。'],
    avoid: ['显然'],
    voices: [
      { actor: 'shen', voice: '用灯号判断。' },
      { actor: 'lu', voice: '只说关印。' }
    ]
  }
}
const write = { op: 'work.write', unit: 'flag', paragraphs: ['雾开了一线。红旗。', '第三下，她按住了。'] }
const service = new Registry(builtin)
function fixture(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const tools = new Map(),
    session = 'author'
  db.createBound(session, p)
  const book = db.bound(session)
  registerCompact(
    { tools: { register: (x) => tools.set(x.name, x) } },
    db,
    (e) => binding(db, e.agent.session.id),
    true
  )
  const call = async (name, args = {}) =>
    JSON.parse(
      await tools.get(name).execute(args, { name, agent: { session: { id: session } }, callId: name })
    )
  return { db, book, call, read: (args) => call('world_read', args), tools }
}

test('offstage evidence distinguishes text, a no-op and a transfer that changes a later decision', () => {
  for (const holder of [null, 'lan', 'lu']) {
    const v = applyBatch(p, decisions(holder), 'step1')
    const proof = eventEvidence(v),
      take = proof.get('take')
    const changed = holder === 'lu'
    const r = evolution(v, v.events.slice(1), true, 0, true)
    assert.equal(r.changedThreads, changed ? 2 : 0)
    assert.equal(r.progressed, changed ? 2 : 0)
    assert.equal(r.advanced, changed ? 1 : 0)
    assert.equal(r.recordedOnly, changed ? 0 : 2)
    assert.equal(r.usedThreads, changed ? 2 : 0)
    assert.equal(r.check, false)
    assert.equal(take.changes.length, Number(changed))
    assert.equal(take.uses.length, Number(changed))
    assert.equal(
      validate(v, [{ kind: 'thread.change', thread: 'permit', after: 0, key: '持有/seal', used: true }]).ok,
      changed
    )
    const pass = v.events.find((e) => e.id === 'pass')
    assert.equal(pass.status, changed ? 'failed' : 'success')
    assert.equal(pass.sets.签放, changed ? '暂缓' : '准行')
    assert.equal(
      v.events.some((e) => e.id === 'warn'),
      changed
    )
    assert.equal(threadLedger(v).rows.filter((r) => r.events.some((e) => e.id === 'take')).length, 2)
    if (!changed) continue
    assert.equal(take.changes[0].before, 'lan')
    assert.equal(take.changes[0].after, 'lu')
    assert.deepEqual(
      take.uses.map((u) => u.id),
      ['pass']
    )
    assert.deepEqual(
      proof.get('pass').uses.map((u) => [u.id, u.via]),
      [['warn', 'observation']]
    )
    assert.deepEqual(
      proof.get('pass').changes.map((d) => d.at),
      [2, 3]
    )
    assert.equal(v.events.find((e) => e.id === 'light').causes.length, 0)
    const g = graph(v)
    const beat = g.nodes.get('beat:take-print')
    assert.equal(beat.state, '有后续影响')
    for (const ref of [
      'location:pier',
      'character:lu',
      'character:lan',
      'object:seal',
      'event:take',
      'thread:sister',
      'thread:permit'
    ])
      assert.ok(
        g.links.get(beat.ref).some((e) => [e.from, e.to].includes(ref)),
        ref
      )
    const participation = network(v, false).records.filter((r) => r.layer === '参与' && r.event === 'take')
    assert.equal(participation.filter((r) => r.from === 'character:lu').length, 2)
    assert.equal(participation.filter((r) => r.from === 'character:lan' && r.label === '受影响者').length, 2)
    assert.ok(participation.every((r) => r.to.startsWith('thread:')))
    assert.throws(
      () => applyBatch(v.project, [{ op: 'remove', type: 'entity', id: 'location:pier' }], 'rm'),
      /beat:take-print/
    )
  }
})

test('one DSH draft, filtered POV of a failed action, two approvals and no early reader disclosure', async (t) => {
  const { db, book, call, read, tools } = fixture(t)
  assert.equal(tools.size, 5)
  const initial = await read()
  assert.equal(initial.threads[0].question, '陆七能拦下去作证的妹妹吗')
  assert.equal(initial.threads[0].stage, '赶在签放前')
  const first = await call('world_edit', {
    base: 1,
    objective: '延后签放',
    checks: [{ kind: 'thread.change', thread: 'permit', after: 0 }],
    changes: [...decisions(), profile, scene]
  })
  assert.equal(first.status, 'validated')
  assert.equal(first.production.beats[0].state, '有后续影响')
  const pov = { scene: { unit: 'flag' }, draft: first.draft }
  const brief = await read(pov)
  assert.deepEqual(first.production.next.brief, brief)
  assert.match(JSON.stringify(brief), /红旗/)
  assert.match(JSON.stringify(brief), /灯号判断/)
  assert.doesNotMatch(
    JSON.stringify(brief),
    /关印|取印|陆七|罗岚|event:|持有|take-print|inspect|failed|sister|pass|trigger|来源/
  )
  for (const extra of [
    { actor: 'lu' },
    { refs: ['beat:take-print'] },
    { mode: 'author' },
    { at: 3 },
    { query: '印' },
    { threads: true }
  ])
    await assert.rejects(read({ ...pov, ...extra }), /scene/)
  const second = await call('world_edit', { draft: first.draft, changes: [write] })
  assert.equal(second.status, 'validated', JSON.stringify(second.validation))
  assert.equal(second.writing.scenes, 1)
  await assert.rejects(read(pov), /最新/)
  const [task] = second.draft.split('@')
  const before = candidate(db, book, task, 1),
    after = candidate(db, book, task, 2)
  assert.deepEqual(after.events, before.events)
  assert.deepEqual(after.project.beats, before.project.beats)
  assert.equal(after.project.passages[0].outcome, 'failed')
  assert.equal(after.through, 3)
  assert.deepEqual(after.review.stale, [])
  assert.equal(db.head(book).through, 0)
  const { request } = await call('world_submit', await checked(call, second.draft))
  assert.ok(request)
  assert.equal(db.head(book).through, 0)
  db.decide(request, true)
  const head = db.head(book)
  assert.deepEqual(evaluate(head.project).events, after.events)
  assert.deepEqual(productionIssues(head), [])
  assert.equal((await read({ passage: 'flag-1' })).horizon, 3)
  assert.deepEqual(scopedRead(db, book, { request, mode: 'reader', at: 2, cut: 2 }).passages, [])
  const one = scopedRead(db, book, { request, mode: 'reader', at: 3, cut: 1 })
  assert.equal(one.passages.length, 1)
  assert.doesNotMatch(JSON.stringify(one), /按住|关印|罗岚|陆七|event:|take-print/)
  assert.doesNotMatch(JSON.stringify(await read({ actor: 'shen', at: 2 })), /红旗|关印/)
  const next = await call('world_edit', {
    base: 2,
    changes: [{ op: 'passage.write', id: 'flag-2', text: '第三下，她没松手。' }]
  })
  assert.equal(next.status, 'validated')
  const saved = await call('world_submit', { draft: next.draft })
  db.decide(saved.request, true)
  assert.equal(db.head(book).project.passages[1].text, '第三下，她没松手。')
  assert.deepEqual(db.head(book).events, after.events)
})

test('one script supports another focal character, comic and shots with independent order and text', () => {
  const first = applyBatch(p, [...decisions(), profile, scene], 's1')
  const main = applyBatch(first.project, [write], 's2')
  const later = applyBatch(
    main.project,
    [
      { op: 'work.profile', work: 'lan', module: 'novel', style: { guide: '细笔，交代手续。' } },
      {
        ...scene,
        work: 'lan',
        pov: 'lan',
        at: 2,
        entry: '签放房',
        reports: [{ source: 'event:pass', index: 0 }],
        show: ['罗岚起身。'],
        goal: '读者看出她的迟疑。',
        stop: '升旗。'
      },
      { op: 'work.profile', work: 'pages', module: 'comic' },
      { ...scene, work: 'pages' },
      { op: 'work.profile', work: 'shots', module: 'storyboard' },
      { ...scene, work: 'shots' },
      {
        ...scene,
        work: 'pages',
        unit: 'earlier',
        before: 'flag',
        show: ['白灯亮着。'],
        reports: undefined,
        beats: ['take-print'],
        at: 1
      }
    ],
    's3'
  )
  const mine = writingBrief(later, service, 'main', 'flag'),
    hers = writingBrief(later, service, 'lan', 'flag')
  assert.match(JSON.stringify(hers), /匣中没有关印/)
  assert.doesNotMatch(JSON.stringify(hers), /灯号判断|沈澄|冒险|取印|陆七/)
  assert.doesNotMatch(JSON.stringify(mine), /手续|匣中没有关印/)
  const final = applyBatch(
    later.project,
    [
      { ...write, work: 'lan', paragraphs: ['她的指尖在空匣里绕了个圈。'] },
      {
        op: 'work.write',
        unit: 'flag',
        work: 'pages',
        output: [{ image: '雾缝中的红旗。' }, { image: '手压住灯闸。', dialogue: '走。' }]
      },
      { op: 'work.write', unit: 'earlier', work: 'pages', output: [{ image: '白灯。' }] },
      {
        op: 'work.write',
        unit: 'flag',
        work: 'shots',
        output: [{ shot: '特写，手按住灯闸。', seconds: 2, sound: '闸声。' }]
      }
    ],
    's4'
  )
  assert.equal(validate(final, []).ok, true)
  assert.deepEqual(final.project.passages, main.project.passages)
  assert.deepEqual(final.project.beats, first.project.beats)
  assert.deepEqual(final.events, first.events)
  assert.deepEqual(final.review, main.review)
  assert.match(exportWork(final.project, service, 'pages'), /白灯。[^]*红旗。[^]*走。/)
  assert.doesNotMatch(exportWork(final.project, service, 'pages'), /关印|source|陆七|actor|event:|灯号判断/)
  assert.match(exportWork(final.project, service, 'shots'), /2 秒[^]*闸声/)
  assert.match(exportWork(final.project, service, 'main'), /她按住了/)
  assert.doesNotMatch(exportWork(final.project, service, 'main'), /空匣/)
  assert.match(exportWork(final.project, service, 'lan'), /空匣/)
  const noAdapter = new Registry(builtin.filter((d) => !['novel', 'comic', 'storyboard'].includes(d.id)))
  assert.deepEqual(
    evaluate(JSON.parse(JSON.stringify(final.project)), noAdapter),
    JSON.parse(JSON.stringify(final))
  )
  assert.match(exportWork(final.project, noAdapter, 'shots'), /闸声/)
  assert.throws(() => applyBatch(final.project, [write], 's5', noAdapter), /缺少作品模块/)
  assert.throws(() =>
    applyBatch(
      final.project,
      [{ op: 'work.write', work: 'shots', unit: 'flag', output: [{ shot: '天亮', seconds: 0 }] }],
      's5'
    )
  )
  assert.throws(
    () => applyBatch(final.project, [{ op: 'work.profile', work: 'pages', module: 'novel' }], 's5'),
    /换媒介/
  )
})

test('style-only changes leave written units valid. Changed upstream evidence requires a conscious revision', (t) => {
  const { db, book } = fixture(t)
  const first = applyBatch(p, [...decisions(), profile, scene, write], 's1')
  assert.equal(productionIssues(first).length, 0)
  db.decide(db.propose(book, 1, '落稿', first.project).request, true)
  const restyle = applyBatch(
    first.project,
    [{ op: 'work.profile', style: { guide: '每段收在声音上。' } }],
    's2'
  )
  assert.deepEqual(restyle.project.passages, first.project.passages)
  assert.equal(restyle.project.works[0].units[0].result.styleVersion, 's1')
  assert.equal(restyle.project.works[0].style.version, 's2')
  assert.equal(validate(restyle, []).ok, true)
  const changed = structuredClone(restyle.project)
  changed.actions.find((a) => a.id === 'pass').onFailure.messages[1].memory.note = '旗子看不清。'
  const altered = evaluate(changed)
  assert.deepEqual(altered.review.stale, [])
  assert.equal(validate(altered, []).ok, false)
  assert.equal(productionIssues(altered)[0].unit, 'flag')
  const stale = db.propose(book, 2, '改报告', changed)
  assert.throws(() => db.decide(stale.request, true), /核对原稿/)
  assert.equal(db.head(book).base + 1, 2)
  assert.deepEqual(changed.passages, first.project.passages)
  assert.throws(() => applyBatch(changed, [write], 's3'), /work.plan/)
  const revised = applyBatch(changed, [scene, { ...write, paragraphs: ['雾还是很重。'] }], 's3')
  assert.equal(validate(revised, []).ok, true)
  assert.equal(revised.project.works[0].units[0].result.styleVersion, 's2')
  db.decide(db.propose(book, 2, '改稿', revised.project).request, true)
  assert.deepEqual(
    db.head(book).project.passages.map((t) => t.text),
    ['雾还是很重。']
  )
  const noSource = structuredClone(first.project)
  noSource.beats[0].sources = ['event:unknown']
  assert.equal(validate(evaluate(noSource), []).ok, false)
  const fake = structuredClone(first.project)
  delete fake.works
  assert.throws(() => evaluate(fake), /剧本/)
  assert.throws(() => applyBatch(first.project, [{ ...take('lu'), id: 'again' }], 's3'), /已有行动/)
})

test('only the chosen recipient and delivered report enter an adapted scene', () => {
  const setup = applyBatch(p, decisions(), 's1')
  for (const invalid of [
    { ...scene, at: 2 },
    { ...scene, pov: 'lu' },
    { ...scene, at: 4 },
    { ...scene, reports: [{ source: 'event:pass', index: 9 }] },
    { ...scene, reports: [{ source: 'event:pass', index: 0 }] },
    { ...scene, beats: ['take-print'] }
  ]) {
    const v = applyBatch(setup.project, [invalid], 's2')
    assert.throws(() => writingBrief(v, service, 'main', 'flag'), /送达|时刻/)
    assert.throws(() => applyBatch(v.project, [write], 's3'), /送达|时刻/)
  }
  for (const invalid of [
    { ...scene, beats: ['unknown'] },
    { ...scene, pov: 'nobody' },
    { ...scene, show: [], reports: [] },
    { ...scene, beats: ['inspect', 'inspect'] },
    { ...take('lu'), attempt: undefined, sources: ['event:take'], threads: ['unknown'] }
  ])
    assert.throws(() => applyBatch(setup.project, [invalid], 's2'))
})

test('silent ticks, contradictory reports, saturated trust and relation changes use effective values', () => {
  const q = structuredClone(p)
  q.relations = [{ id: 'before', from: 'character:lan', to: 'character:lu', label: '担保' }]
  const mail = (delta, report = '暂缓', delay = 0) => ({
    to: 'shen',
    via: '口信',
    delay,
    believes: { 签放: report },
    memory: {
      note: '稍等。',
      trust: { person: 'lan', delta },
      attitude: { person: 'lan', aspects: { 谨慎: true } }
    }
  })
  q.actions.push(
    { id: 'early', actor: 'lan', at: 1, messages: [mail(100)] },
    { id: 'echo', actor: 'lu', at: 2, messages: [mail(2)] },
    { id: 'report', actor: 'lu', at: 3, messages: [mail(-10, '准行', 2)] },
    { id: 'deny', actor: 'lan', at: 4, messages: [mail(10, '暂缓', 1)] }
  )
  q.beats = [
    {
      id: 'book',
      version: 'x',
      threads: ['permit'],
      intent: '争取时间',
      choice: '转告信使。',
      stakes: '能否延后？',
      sources: ['event:report']
    }
  ]
  q.relations.push(
    { id: 'same', event: 'early', from: 'character:lan', to: 'character:lu', label: '担保' },
    { id: 'end', event: 'deny', from: 'character:lan', to: 'character:lu', label: '担保', ended: true }
  )
  const early = evaluate({ ...q, horizon: 4 }),
    late = evaluate({ ...q, horizon: 5 })
  const index = eventEvidence(late)
  assert.deepEqual(index.get('echo').changes, [])
  assert.equal(
    index.get('early').changes.some((d) => d.kind === 'relation'),
    false
  )
  assert.equal(index.get('deny').changes[0].kind, 'relation')
  assert.equal(index.get('deny').changes[0].before, '担保')
  assert.equal(index.get('deny').changes[0].after, undefined)
  assert.deepEqual(eventEvidence(early).get('report').changes, [])
  assert.equal(index.get('report').changes.length, 1)
  assert.equal(index.get('report').changes[0].conflict, true)
  assert.equal(evolution(late, [], false, 4).changedThreads, 1)
  assert.equal(evolution(late, [], false, 5).changedThreads, 0)
})

test('a fixed writer sees only one brief, cannot query, address another scene or submit, and cannot outlive a draft step', async (t) => {
  const { registerWriter } = await import('../dist/dsh/writer.js')
  const { db, book, call } = fixture(t)
  const author = await call('world_edit', { base: 1, changes: [...decisions(), profile, scene] })
  const task = author.draft.split('@')[0]
  const config = {
    session: 'isolated',
    request: db.head(book).request,
    unit: 'flag',
    draft: { task, step: 1 }
  }
  const tools = new Map()
  registerWriter({ tools: { register: (x) => tools.set(x.name, x) } }, db, book, config)
  assert.deepEqual([...tools.keys()], ['world_read', 'world_edit'])
  const invoke = (name, args = {}, id = 'isolated') =>
    tools.get(name).execute(args, { agent: { session: { id } } })
  const secret = /关印|陆七|罗岚|拦船|take-print|permit|event:|failed|inspect|flag|pass|draft|actor|source/
  await assert.rejects(invoke('world_read'), /不可用/)
  const preview = previewWriting(db, book, { ...config, work: 'main' })
  approveWriting(db, 'author', book, { ...config, work: 'main' }, preview.token, true)
  const visible = await invoke('world_read')
  assert.doesNotMatch(visible, secret)
  assert.match(visible, /红旗/)
  for (const extra of [
    { scene: { unit: 'inspect' } },
    { actor: 'lu' },
    { mode: 'author' },
    { offset: 1 },
    { refs: ['beat:inspect'] }
  ]) {
    await assert.rejects(invoke('world_read', extra), (e) => !secret.test(String(e)))
    await assert.rejects(
      invoke('world_edit', { ...extra, paragraphs: ['伪稿'] }),
      (e) => !secret.test(String(e))
    )
  }
  await assert.rejects(invoke('world_read', {}, 'author'))
  await assert.rejects(invoke('world_edit', { paragraphs: [] }), (e) => !secret.test(String(e)))
  assert.equal(db.task(book, task).step, 1)
  assert.equal(await invoke('world_edit', { paragraphs: write.paragraphs }), '{"saved":true}')
  assert.equal(db.head(book).through, 0)
  assert.equal(db.task(book, task).step, 2)
  assert.equal(db.task(book, task).proposal, null)
  assert.deepEqual(
    candidate(db, book, task).project.passages.map((t) => t.text),
    write.paragraphs
  )
  await assert.rejects(invoke('world_read'))
  await assert.rejects(invoke('world_edit', { paragraphs: ['覆盖'] }))
  assert.equal(db.task(book, task).step, 2)
})

test('registered work module receives allowlisted copies and may unload without changing a replay', async (t) => {
  const { z } = await import('zod')
  const { openWorld, domainPlugin } = await import('../dist/services/world.js')
  const service = await openWorld(':memory:')
  t.after(() => service.close())
  const { registry } = service.db
  const inputs = []
  const module = {
    id: 'radio',
    version: '1',
    help: 'output 为声音列表',
    prepare(scene) {
      inputs.push(structuredClone(scene))
      scene.visible.push('这是插件的私有副本')
      return '只写声音'
    },
    output: z.array(z.string()).transform((list) => list.map((text) => ({ text }))),
    review(scene, blocks) {
      inputs.push(structuredClone(scene))
      blocks[0].text = '修改私有副本'
      return ['核对声场']
    },
    export: (blocks) => blocks.map((b) => b.text).join(' / ')
  }
  const adapter = await service.ctx.plugin(domainPlugin({ id: 'radio', workModules: [module] }))
  assert.throws(() => registry.register({ id: 'other', workModules: [module] }), /duplicate work module/)
  const state = applyBatch(
    p,
    [...decisions(), { op: 'work.profile', module: 'radio', work: 'audio' }, { ...scene, work: 'audio' }],
    's1',
    registry
  )
  const original = JSON.stringify(state)
  const before = writingBrief(state, registry, 'audio', 'flag')
  assert.equal(before.instructions, '只写声音')
  assert.doesNotMatch(JSON.stringify(before), /私有副本/)
  assert.equal(JSON.stringify(state), original)
  const revised = structuredClone(state.project)
  revised.beats[0].intent = '完全不同的秘密意图'
  const alternate = writingBrief(evaluate(revised, registry), registry, 'audio', 'flag')
  assert.deepEqual(before, alternate)
  const op = { op: 'work.write', work: 'audio', unit: 'flag', output: ['一声闸响。'] }
  const result = applyBatch(state.project, [op], 's2', registry)
  assert.doesNotMatch(
    JSON.stringify(inputs),
    /私有副本|关印|陆七|罗岚|完全不同|event:|failed|permit|project|beats|world/
  )
  assert.deepEqual(result.project.works[0].units[0].result.notes, ['核对声场'])
  assert.equal(exportWork(result.project, registry, 'audio'), '一声闸响。')
  await adapter.dispose()
  assert.deepEqual(evaluate(result.project, registry).events, result.events)
  assert.equal(exportWork(result.project, registry, 'audio'), '一声闸响。')
  assert.throws(() => applyBatch(result.project, [op], 's3', registry), /缺少作品模块/)
})

test('seventeen threads keep their motive and a quiet scene needs no offstage filler', async (t) => {
  const { db, book, read, call } = fixture(t)
  const more = Array.from({ length: 15 }, (_, i) => ({
    id: 'line' + i,
    name: '航道' + i,
    kind: 'thread',
    profile: { 核心问题: '第' + i + '处的谜团', 阶段: '封港前' }
  }))
  const updated = {
    ...p,
    entities: [...p.entities, ...more],
    actions: [
      ...p.actions,
      {
        id: 'urgent',
        at: 2,
        actor: 'lan',
        fragment: { title: '查验', detail: '查验', track: 'line14', offstage: true }
      }
    ]
  }
  db.decide(db.propose(book, 1, '铺垫', updated).request, true)
  const brief = await read()
  assert.equal(brief.threads[0].id, 'line14')
  assert.match(brief.threads[0].why, /T2/)
  assert.equal(brief.threads.length + brief.omitted.threads, 17)
  assert.equal((await read({ threads: true, query: '第12处' })).threads[0].id, 'line12')
  const beat = {
    op: 'beat.put',
    id: 'wait',
    threads: ['正文'],
    title: '等雾散',
    intent: '辨认灯号。',
    choice: '沈澄停在窗边。',
    stakes: '雾何时散？',
    attempt: { id: 'pause', at: 1, actor: 'shen' },
    scene: { show: ['窗边白茫茫。'], goal: '耐心等待。', stop: '风吹开窗。' }
  }
  const first = await call('world_edit', { base: 2, changes: [beat, { op: 'advance', to: 1 }] })
  assert.equal(first.production.beats[0].state, '仅记录')
  const next = await call('world_edit', {
    draft: first.draft,
    changes: [{ ...write, unit: 'wait', paragraphs: ['窗边白茫茫。'] }]
  })
  assert.equal(next.evolution.check, false)
  assert.equal(next.evolution.changedThreads, 0)
  assert.equal((await call('world_submit', await checked(call, next.draft))).status, 'pending')
})

test('reader cuts, disclosure and source positions are independent per work and immune to other same-event reports', async (t) => {
  const { db, book, read } = fixture(t)
  const steps = decisions()
  const pass = steps.find((c) => c.id === 'inspect').attempt
  pass.onFailure.messages[1].memory.trust = { person: 'lu', delta: -30 }
  pass.onFailure.messages.push({ to: 'shen', via: '口信', memory: { note: '陆七拿走了关印。' } })
  const v = applyBatch(
    p,
    [
      ...steps,
      scene,
      { op: 'work.profile', work: 'ink', module: 'comic' },
      { ...scene, work: 'ink' },
      { ...write, disclosed: [0] },
      { op: 'work.write', unit: 'flag', work: 'ink', output: [{ image: '雾开了。' }] }
    ],
    's1'
  )
  const { request } = db.propose(book, 1, '双版', v.project)
  db.decide(request, true)
  const watch = async (work, mode, cut, at = 3) =>
    read({ request, mode, scene: { work }, cut, at, ...(mode === 'character' && { actor: 'shen' }) })
  for (const [w, cut] of [
    ['main', 1],
    ['ink', 1]
  ]) {
    const limited = await watch(w, 'character', cut)
    assert.equal(limited.observations.length, 0)
  }
  const allowed = await watch('main', 'character', 2)
  assert.equal(allowed.observations.length, 1)
  assert.match(JSON.stringify(allowed), /红旗/)
  assert.deepEqual(allowed.mind.trust, [])
  assert.doesNotMatch(JSON.stringify(allowed), /关印|陆七|口信|"lu"|delta|event:|failed/)
  assert.deepEqual((await watch('ink', 'reader', 1, 2)).units, [])
  const image = await watch('ink', 'reader', 1)
  assert.equal(image.units[0].blocks[0].text, '雾开了。')
  assert.doesNotMatch(JSON.stringify(image), /红旗|塔钥匙|关印|陆七|flag|shen|report/)
  await assert.rejects(watch('ink', 'reader', 2))
  assert.throws(() => applyBatch(v.project, [{ ...write, disclosed: [1] }], 's2'), /披露序号/)
})

test('custom prose modules can be the main adapter and copy only an explicit work style', () => {
  const novel = service.workModule('novel')
  const registry = new Registry([
    ...builtin,
    {
      id: 'myvoice',
      workModules: [{ ...novel, id: 'myvoice', version: '2026', prepare: () => '用自己的语气写。' }]
    }
  ])
  const a = applyBatch(
    p,
    [
      ...decisions(),
      { ...profile, module: 'myvoice' },
      scene,
      write,
      { op: 'work.profile', work: 'second', module: 'novel', styleFrom: 'main' },
      { ...scene, work: 'second' }
    ],
    's1',
    registry
  )
  assert.equal(a.project.works[0].moduleVersion, '2026')
  assert.equal(writingBrief(a, registry, 'main', 'flag').instructions, '用自己的语气写。')
  assert.equal(writingBrief(a, registry, 'second', 'flag').scene.style.guide, '短句，动作收尾。')
  const b = applyBatch(a.project, [{ op: 'work.profile', style: { guide: '只写声音。' } }], 's2', registry)
  assert.equal(writingBrief(b, registry, 'main', 'flag').scene.style.guide, '只写声音。')
  assert.equal(writingBrief(b, registry, 'second', 'flag').scene.style.guide, '短句，动作收尾。')
  assert.deepEqual(b.project.passages, a.project.passages)
  assert.deepEqual(b.events, a.events)
  assert.equal(productionIssues(b).length, 0)
})

test('an explicit condition or report needs independent evidence, a second changed field cannot satisfy a named check', () => {
  const steps = decisions()
  const data = structuredClone(p)
  data.domains.风 = ['东', '西']
  data.actions[0].sets.风 = '西'
  steps[1].attempt.sets.风 = '东'
  steps.push({ op: 'event.put', item: { id: 'only-later', actor: 'lan', at: 3, after: ['take'] } })
  const v = applyBatch(data, steps, 's1')
  assert.deepEqual(
    eventEvidence(v)
      .get('take')
      .uses.map((u) => u.id),
    ['pass']
  )
  assert.equal(
    validate(v, [{ kind: 'thread.change', thread: 'permit', after: 0, key: '风', used: true }]).ok,
    false
  )
  assert.equal(
    validate(v, [{ kind: 'thread.change', thread: 'permit', after: 0, key: '持有/seal', used: true }]).ok,
    true
  )
  assert.equal(validate(applyBatch(v.project, [{ ...scene, at: 2 }], 's2'), []).ok, false)
})

test('split scenes, publication reordering and upstream impacts retain text, timeline and quote versions', async () => {
  const { compare } = await import('../dist/project/changes.js')
  const { countScenes } = await import('../dist/project/chapters.js')
  const v = applyBatch(
    p,
    [
      ...decisions(),
      profile,
      scene,
      write,
      {
        ...scene,
        unit: 'back',
        beats: ['take-print', 'inspect'],
        at: 2,
        pov: 'lan',
        reports: [{ source: 'event:pass', index: 0 }]
      },
      { ...write, unit: 'back', paragraphs: ['印匣空了。'] },
      { op: 'work.profile', work: 'art', module: 'comic' },
      { ...scene, work: 'art', beats: ['take-print', 'inspect'] },
      { op: 'work.write', work: 'art', unit: 'flag', output: [{ image: '雾开了。' }] }
    ],
    'v1'
  )
  assert.equal(countScenes(v, 0), 2)
  assert.equal(countScenes(v, 2), 1)
  const reordered = applyBatch(v.project, [{ op: 'work.order', unit: 'back', before: 'flag' }], 'v2')
  assert.equal(validate(reordered, []).ok, true)
  assert.deepEqual(
    reordered.project.passages.map((t) => t.id),
    ['back-1', 'flag-1', 'flag-2']
  )
  assert.deepEqual(
    reordered.project.passages.map((t) => t.version),
    ['v1', 'v1', 'v1']
  )
  assert.deepEqual(v.events, reordered.events)
  assert.deepEqual(v.project.beats, reordered.project.beats)
  assert.deepEqual(v.project.works[1], reordered.project.works[1])
  const edit = applyBatch(
    reordered.project,
    [{ ...take('lu'), attempt: undefined, sources: ['event:take'], choice: '陆七开匣后将印塞进袖中。' }],
    'v3'
  )
  const diff = compare(reordered, edit)
  assert.deepEqual(diff.impact.after.beats, ['take-print'])
  assert.deepEqual(
    diff.impact.after.units.map((u) => u.work + ':' + u.unit),
    ['main:back', 'art:flag']
  )
  assert.deepEqual(
    diff.impact.after.passages.map((t) => t.passage),
    ['back-1']
  )
  assert.deepEqual(
    productionIssues(edit).map((i) => i.unit),
    ['back', 'flag']
  )
  assert.equal(edit.project.passages[0].text, '印匣空了。')
})

test('a planned quiet choice accrues no material change. A documented turn stays an author judgment', () => {
  const quiet = {
    op: 'beat.put',
    id: 'silent',
    threads: ['permit'],
    intent: '挽留',
    choice: '她把担保书退了回去。',
    stakes: '下次谁肯担保？',
    turn: { before: '肯做担保', after: '拒绝再签', evidence: '把担保书退回去。' },
    attempt: { id: 'paper', at: 1, actor: 'lan' }
  }
  const v = applyBatch(p, [quiet], 'v1')
  assert.equal(validate(v, []).ok, true)
  assert.equal(graph(v).nodes.get('beat:silent').state, '待决')
  assert.equal(!!graph(v).nodes.get('event:paper'), false)
  const next = applyBatch(v.project, [{ op: 'advance', to: 1 }], 'v2')
  assert.equal(graph(next).nodes.get('beat:silent').state, '叙事判断')
  assert.equal(validate(next, [{ kind: 'thread.change', thread: 'permit', after: 0 }]).ok, false)
  assert.equal(evolution(next, next.events.slice(1), false, 0).recordedOnly, 1)
  const storm = { ...quiet, id: 'wind', turn: undefined, attempt: { at: 2, id: 'storm' } }
  assert.throws(() => applyBatch(next.project, [storm], 'v3'), /行动/)
  assert.doesNotThrow(() =>
    applyBatch(
      next.project,
      [{ ...storm, trigger: '风暴突然靠岸', cast: [{ ref: 'location:pier', role: '受灾区域' }] }],
      'v3'
    )
  )
})

test('the next writing brief and style recover from a reopened database and track the exact step', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { join } = await import('node:path')
  const { tmpdir } = await import('node:os')
  const dir = mkdtempSync(join(tmpdir(), 'script-resume-')),
    file = join(dir, 'test.db')
  let db = new Library(file)
  try {
    db.createBound('author', p)
    const book = db.bound('author')
    const { editTask, review, submit } = await import('../dist/application/tasks.js')
    const input = {
      base: 1,
      task: 'resume',
      step: 0,
      objective: '准备旗讯',
      operations: [...decisions(), profile, scene]
    }
    const first = editTask(db, book, input, true)
    db.close()
    db = new Library(file)
    assert.deepEqual(review(db, book, 'resume').production, first.production)
    const step = { base: 1, task: 'resume', step: 1, operations: [write] }
    const second = editTask(db, book, step, true)
    assert.equal(editTask(db, book, step, true).step, 2)
    assert.throws(
      () => editTask(db, book, { ...step, operations: [{ ...write, paragraphs: ['不同版本。'] }] }, true),
      /步骤/
    )
    assert.equal(second.production.remaining, 0)
    const result = submit(db, book, 'resume', 2, undefined, checkedTask(db, book, 'resume', 2))
    db.decide(result.request, true)
    db.close()
    db = new Library(file)
    assert.equal(writingBrief(db.head(book), db.registry, 'main', 'flag').scene.style.voice, '用灯号判断。')
    assert.equal(productionIssues(db.head(book)).length, 0)
  } finally {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the published script guide runs verbatim from an unbound DSH author session through one approval', async (t) => {
  const { readFile } = await import('node:fs/promises')
  const doc = await readFile(new URL('../docs/reference/script.md', import.meta.url), 'utf8')
  const [history, ...blocks] = [...doc.matchAll(/```json\s*([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]))
  assert.equal(blocks.length, 3)
  const db = new Library(':memory:')
  t.after(() => db.close())
  const tools = new Map(),
    session = 'new-author'
  registerCompact(
    { tools: { register: (x) => tools.set(x.name, x) } },
    db,
    (e) => binding(db, e.agent.session.id),
    true
  )
  const call = async (name, args = {}, id = session) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id } }, callId: name }))
  const script = await call('world_edit', history, 'history-only')
  const pending = await call('world_submit', await checked(call, script.draft, 'history-only'), 'history-only')
  const story = db.read(pending.request)
  assert.equal(story.project.beats.length, 1)
  assert.equal(story.project.passages.length, 0)
  assert.equal(story.project.works?.length ?? 0, 0)
  await call('world_read')
  assert.ok(!db.bound(session))
  const first = await call('world_edit', blocks[0])
  assert.equal(first.status, 'validated', JSON.stringify(first.validation))
  assert.equal(first.evolution.usedThreads, 1)
  const brief = await call('world_read', { draft: first.draft, scene: { unit: 'flag' } })
  assert.deepEqual(first.production.next.brief, brief)
  assert.doesNotMatch(JSON.stringify(brief), /陆七|罗岚|关印|取印|event:/)
  assert.equal(brief.scene.reports[0].note, '红旗升起。')
  assert.equal(blocks[1].draft, 'DRAFT_1')
  const next = await call('world_edit', { ...blocks[1], draft: first.draft })
  assert.equal(next.status, 'validated', JSON.stringify(next.validation))
  assert.equal(blocks[2].draft, 'DRAFT_2')
  assert.equal(blocks[2].preflight, 'REVIEW_CODE')
  const { preflightReport } = await call('world_read', { draft: next.draft, preflight: true })
  assert.deepEqual(preflightReport.required, ['relations'])
  const proposal = await call('world_submit', {
    ...blocks[2],
    draft: next.draft,
    preflight: preflightReport.preflight
  })
  const book = db.bound(session)
  assert.ok(proposal.request)
  assert.ok(!db.head(book))
  db.decide(proposal.request, true)
  const head = db.head(book)
  assert.equal(head.through, 4)
  assert.deepEqual(
    head.project.passages.map((t) => t.text),
    blocks[1].changes[0].paragraphs
  )
  assert.match(exportWork(head.project, db.registry, 'ink'), /第 2 格/)
  const partial = await call('world_read', {
    request: proposal.request,
    mode: 'reader',
    at: 4,
    cut: 1,
    scene: { work: 'ink' }
  })
  assert.match(JSON.stringify(partial), /雾重新合拢/)
  assert.doesNotMatch(JSON.stringify(partial), /关印|陆七|第三下/)
})

test('official DSH registry exposes only the fixed writer tools and validates their session binding', async () => {
  const { SessionDataService } = await import('@deepseek-ai/dsh-session-data')
  const { default: SessionProjection } = await import('@deepseek-ai/dsh-session-projection')
  const { Context } = await import('@deepseek-ai/cordis')
  const { default: SystemPrompt } = await import('@deepseek-ai/dsh-system-prompt')
  const { default: Tools } = await import('@deepseek-ai/dsh-tools')
  const Native = await import('@deepseek-ai/dsh-tool-registry-native')
  const plugin = await import('../dist/dsh/index.js')
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { join } = await import('node:path')
  const { tmpdir } = await import('node:os')
  const dir = mkdtempSync(join(tmpdir(), 'writer-registry-')),
    database = join(dir, 'test.db')
  const db = new Library(database)
  const ctx = new Context()
  try {
    const project = applyBatch(p, [...decisions(), profile, scene], 'prepare').project
    db.createBound('author', project)
    const book = db.bound('author'),
      request = db.head(book).request
    for (const part of [SessionDataService, SessionProjection, SystemPrompt, Tools, Native])
      await ctx.plugin(part)
    await ctx.plugin(plugin, { database, book, writer: { request, session: 'writer', unit: 'flag' } })
    assert.deepEqual(
      ctx.tools
        .getAll()
        .map((t) => t.name)
        .sort(),
      ['world_edit', 'world_read']
    )
    const run = async (name, args = {}, id = 'writer') => {
      const response = await ctx.tools.execute({
        calls: [{ type: 'tool-call', name, id: 'call', arguments: JSON.stringify(args) }],
        agent: { session: { id } },
        signal: new AbortController().signal
      })
      return response.results[0].result
    }
    assert.equal((await run('world_read', {}, 'author')).isError, true)
    const target = { request, unit: 'flag', work: 'main' }
    assert.equal((await run('world_read')).isError, true)
    approveWriting(db, 'author', book, target, previewWriting(db, book, target).token, true)
    const allowed = await run('world_read')
    assert.equal(allowed.isError, false, JSON.stringify(allowed))
    assert.match(allowed.value, /红旗/)
    assert.doesNotMatch(allowed.value, /陆七|罗岚|关印|event:|failed/)
    const written = await run('world_edit', { paragraphs: write.paragraphs })
    assert.equal(written.isError, false, JSON.stringify(written))
    assert.deepEqual(JSON.parse(written.value), { saved: true })
    assert.equal(db.head(book).request, request)
    assert.equal(db.tasks(book).length, 1)
    assert.equal(db.tasks(book)[0].proposal, null)
  } finally {
    await ctx.fiber.dispose()
    db.close()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('manual prose revisions suspend disclosure until the exact pages are confirmed again', async (t) => {
  const { db, book } = fixture(t)
  const v = applyBatch(p, [...decisions(), scene, { ...write, disclosed: [0] }], 'v1')
  const approve = (v, base) => {
    const { request } = db.propose(book, base, '审阅', v.project)
    db.decide(request, true)
    return request
  }
  const first = approve(v, 1)
  const read = (request) =>
    scopedRead(db, book, { mode: 'character', actor: 'shen', cut: 2, at: 3, request }).observations.length
  assert.equal(read(first), 1)
  const correction = { op: 'passage.write', chapter: '雾', id: 'flag-1', text: '雾没有散。' }
  assert.throws(() => applyBatch(v.project, [{ ...correction, reveals: ['pass'] }], 'v2'), /disclosed/)
  assert.throws(() => applyBatch(v.project, [{ ...write, disclosed: [0, 0] }], 'v2'), /披露序号重复/)
  assert.throws(
    () => applyBatch(v.project, [{ ...scene, reports: [...scene.reports, ...scene.reports] }], 'v2'),
    /消息引用重复/
  )
  const revised = applyBatch(v.project, [correction], 'v2')
  assert.equal(read(approve(revised, 2)), 0)
  assert.equal(read(first), 1)
  const again = applyBatch(revised.project, [{ ...write, disclosed: [0] }], 'v3')
  assert.equal(read(approve(again, 3)), 1)
  const newScene = applyBatch(
    again.project,
    [
      { ...scene, reports: [] },
      { ...write, paragraphs: ['雾没有散。', '她按住了。'] }
    ],
    'v4'
  )
  assert.equal(read(approve(newScene, 4)), 0)
})

test('imported proposals keep work modules pinned and cannot reuse a version for different content', (t) => {
  const { db, book } = fixture(t)
  const initial = applyBatch(p, [...decisions(), profile, scene, write], 's1')
  db.decide(db.propose(book, 1, '初稿', initial.project).request, true)
  for (const change of [
    (p, w) => (p.beats[0].intent = '另一种打算'),
    (p, w) => (w.moduleVersion = '2'),
    (p, w) => (w.style.guide = '改用第三人称'),
    (p, w) => (w.units[0].direction = '改从屋里看'),
    (p, w) => (w.units[0].result.disclosed = [0])
  ]) {
    const edited = structuredClone(initial.project)
    change(edited, edited.works[0])
    assert.throws(() => db.propose(book, 2, '编辑器提案', edited), /锁定的作品模块|更新版本/)
  }
  assert.equal(db.head(book).base + 1, 2)
})

test('a later choice uses only the relevant change, even when a fact, a belief and a report share a key', () => {
  const steps = decisions()
  const check = steps.find((s) => s.id === 'inspect')
  check.threads = ['permit']
  check.attempt.onFailure.messages[1].memory.trust = { person: 'lu', delta: 10 }
  const first = applyBatch(p, steps, 'new')
  const proof = eventEvidence(first).get('pass')
  assert.deepEqual(
    proof.uses[0].changeIndices.map((i) => proof.changes[i].kind),
    ['belief']
  )
  const used = (key) =>
    validate(first, [{ kind: 'thread.change', thread: 'permit', key, after: 1, used: true }])
  assert.equal(used('签放').results[0].change.kind, 'belief')
  assert.equal(used('信任').ok, false)
  const old = applyBatch(
    p,
    [
      take('lu'),
      { op: 'event.put', item: { id: 'return', at: 2, actor: 'lu', sets: { '持有/seal': 'lan' } } },
      {
        op: 'event.put',
        item: { id: 'later', at: 3, actor: 'lan', after: ['take'], needs: { '持有/seal': 'lan' } }
      },
      { op: 'advance', to: 3 }
    ],
    'old'
  )
  assert.deepEqual(eventEvidence(old).get('take').uses, [])
  assert.equal(eventEvidence(old).get('return').uses[0].id, 'later')
})

test('long author batches preserve the next scene and whole references without returning every adaptation', async (t) => {
  const { productionLimit } = await import('../dist/application/production.js')
  const { briefLimit } = await import('../dist/application/brief.js')
  const { db, book, read, call } = fixture(t)
  const items = Array.from({ length: 40 }, (_, i) => ({
    op: 'beat.put',
    id: 'gate-' + i + '-'.repeat(150),
    title: '旗讯' + i + '夜'.repeat(135),
    threads: ['permit'],
    sources: ['event:pass'],
    intent: '拦住渡船',
    choice: '她还在等雾散。'.repeat(80),
    stakes: '是否要替她作证？'.repeat(75),
    scene: { show: ['一面红旗。'], pov: 'shen', at: 3, goal: '等雾散', stop: '捏紧钥匙。' }
  }))
  const batch = await call('world_edit', { base: 1, changes: [...decisions(), ...items] })
  assert.equal(batch.status, 'validated')
  const out = batch.production
  assert.ok(JSON.stringify(out).length <= productionLimit)
  assert.equal(out.next.unit, items[0].id)
  assert.equal(out.totalBeats, items.length + 2)
  assert.equal(out.omitted.units + out.units.length, items.length)
  assert.equal(out.omitted.beats + out.beats.length, out.totalBeats)
  assert.deepEqual(out.next.brief, await read({ scene: { unit: items[0].id }, draft: batch.draft }))
  const one = await call('world_edit', { draft: batch.draft, changes: [{ ...write, unit: items[0].id }] })
  assert.equal(one.production.next.unit, items[1].id)
  assert.equal(one.production.remaining, items.length - 1)
  const { request } = await call('world_submit', await checked(call, one.draft))
  db.decide(request, true)
  const card = await read()
  assert.ok(JSON.stringify(card).length <= briefLimit)
  assert.equal(card.works[0].next, items[1].id)
  assert.ok(card.omitted.beats)
  const ref = 'beat:' + items.at(-1).id
  const found = await read({ refs: [ref], fields: ['id', 'stakes'] })
  assert.equal(found.results[0].data.id, items.at(-1).id)
  assert.equal(found.results[0].data.stakes, items.at(-1).stakes)
})

test('the author can confirm or withdraw disclosures without changing prose, style or the world', () => {
  const confirm = { op: 'work.write', unit: 'flag', disclosed: [0] }
  const planned = applyBatch(p, [...decisions(), profile, scene], 'v1')
  assert.throws(() => applyBatch(planned.project, [confirm], 'v2'), /先按当前剧本/)
  const initial = applyBatch(planned.project, [write], 'v2')
  const changed = applyBatch(initial.project, [{ op: 'work.profile', style: { guide: '着重声音' } }], 'v3')
  const decision = applyBatch(changed.project, [confirm], 'v4')
  const unit = decision.project.works[0].units[0]
  assert.deepEqual(unit.result.disclosed, [0])
  assert.equal(unit.result.styleVersion, 'v1')
  assert.equal(unit.result.version, 'v4')
  assert.deepEqual(decision.project.passages, initial.project.passages)
  assert.deepEqual(decision.events, initial.events)
  assert.deepEqual(decision.project.beats, initial.project.beats)
  const reset = applyBatch(decision.project, [{ ...confirm, disclosed: [] }], 'v5')
  assert.deepEqual(reset.project.works[0].units[0].result.disclosed, [])
  assert.throws(
    () => applyBatch(decision.project, [{ ...scene, goal: '改为惊惧' }, confirm], 'v5'),
    /核对成稿/
  )
  const correction = { op: 'passage.write', id: 'flag-1', chapter: '第一章', text: '旗是红的。' }
  const restored = applyBatch(decision.project, [correction, confirm], 'v5')
  assert.deepEqual(restored.project.works[0].units[0].result.pageVersions, ['v5', 'v2'])
  assert.equal(validate(restored, []).ok, true)
})
