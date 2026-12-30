import { Library } from '../dist/project/store.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { dispatch } from '../dist/dsh/remote.js'
import { authorTools } from './world-tools-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch } from '../dist/application/operations.js'
import { frame } from '../dist/knowledge/frame.js'
import { network } from '../dist/knowledge/network.js'
import { consequences, consequenceSummary, consequencePage } from '../dist/application/consequences.js'
import { stateReader } from '../dist/project/state.js'
import { reviewed } from './preflight-fixture.mjs'
const rank = '位阶/h',
  wound = '伤势/p',
  own = '伤势/h'
const initial = () => ({
  ...blank('授勋'),
  entities: [
    {
      kind: 'character',
      id: 'h',
      name: '学徒',
      profile: { 性别: '待定', 位阶: '无位阶', 身份: '平民', 装束: '布衣' }
    },
    { kind: 'character', id: 'p', name: '小周', profile: { 性别: '待定', 身份: '侍从', 伤势: '无伤' } },
    { kind: 'character', id: 'q', name: '宾客' }
  ],
  domains: { [rank]: ['无位阶', '一阶'], [wound]: ['无伤', '右臂伤'], [own]: ['无伤', '右臂伤'] },
  actions: [{ id: 'init', at: 0, sets: { [rank]: '无位阶', [wound]: '无伤', [own]: '无伤' } }]
})
function setup(t) {
  const { db, book, invoke: call } = authorTools(t, initial(), 's')
  const edit = (changes, draft) => call('world_edit', draft ? { changes, draft } : { changes })
  const read = (draft, at, refs = ['character:h', 'character:p']) =>
    call('world_read', { ...(draft && { draft }), at, refs })
  return { db, book, call, edit, read }
}
const beat = {
  op: 'beat.put',
  id: 'award',
  title: '授勋',
  threads: ['正文'],
  intent: '完成仪式',
  choice: '接过佩剑',
  stakes: '剑刃尚未入鞘',
  attempt: { id: 'awardEvent', at: 1, actor: 'h', sets: { [rank]: '一阶' } },
  history: {
    format: 1,
    kind: 'scene',
    act: 'knight',
    order: 1,
    heading: '日 · 大厅',
    present: ['h', 'p', 'q'],
    start: '小周捧剑站在台阶下。',
    silent: true,
    steps: [
      {
        id: 'take',
        kind: 'action',
        actor: 'h',
        text: '学徒接过剑，剑尖划伤小周右臂。',
        links: [{ ref: 'character:p', role: '伤者' }]
      },
      { id: 'hold', kind: 'action', actor: 'p', text: '小周用左手按住右臂的伤口。' }
    ],
    end: '鲜血顺着小周右臂流下。'
  }
}
const advance = { op: 'advance', to: 1 },
  patch = (profile) => ({ op: 'entity.patch', ref: 'character:h', profile })

const bindings = [
  { op: 'state.bind', ref: 'character:h', key: rank, field: '位阶', aliases: ['阶位'], ordered: true },
  { op: 'state.bind', ref: 'character:p', key: wound, field: '伤势' }
]
const repair = { op: 'event.patch', event: 'awardEvent', sets: { [wound]: '右臂伤' } }
const start = [...bindings, beat, advance]

test('an old book needs no conversion to flag a missing outcome, and observers remain silent', async (t) => {
  const { edit, read } = authorTools(t, initial())
  const r = await edit([beat, advance])
  assert.equal(r.status, 'validated')
  assert.deepEqual(
    r.consequences.samples.map((s) => [s.ref, s.step]),
    [['character:p', 'take']]
  )
  const page = await read(r.consequences.read)
  assert.equal(page.items[0].staticNotes.伤势, '无伤')
  assert.equal(page.items[0].before.length, 0)
  assert.ok(page.items.some((row) => row.ref === 'character:q' && !row.id))
  const next = await edit([...bindings, repair], { draft: r.draft })
  assert.equal(next.consequences.pending, 0)
  assert.deepEqual(next.changes.bindings.items.find((b) => b.key === rank).legacyFields, ['位阶'])
})

test('a new near-duplicate field suggests review without merging or guessing a value', async (t) => {
  const { edit, read } = authorTools(t, initial())
  const r = await edit([patch({ 阶位: '一阶', 获得身份: '骑士', 新装束: '披风' })])
  assert.equal(r.status, 'validated')
  assert.deepEqual(r.changes.fieldReview.items.map((x) => x.similar).sort(), ['位阶', '身份', '装束'].sort())
  const p = (await read({ draft: r.draft, refs: ['character:h'] })).results[0].data.profile
  assert.equal(p.位阶, '无位阶')
  assert.equal(p.阶位, '一阶')
  const bound = await edit([bindings[0], patch({ 原位阶: '无位阶' })])
  assert.equal(bound.changes.fieldReview.items[0].key, rank)
  const ok = await edit([patch({ 籍贯: '盐港' })])
  assert.equal(ok.changes.fieldReview, undefined)
})

test('one book reuses its scale and explicit alias in queries without copying the first person’s state', async (t) => {
  const { edit, query, read } = authorTools(t, initial())
  const key = '位阶/p'
  const r = await edit([...start, { op: 'state.bind', ref: 'character:p', key, field: '位阶' }])
  const args = { draft: r.draft, type: 'character', where: { 'profile.阶位': '一阶' }, fields: ['阶位'] }
  assert.equal((await query({ ...args, at: 0 })).total, 0)
  const hit = await query({ ...args, at: 1 })
  assert.deepEqual(
    hit.results.map((s) => [s.ref, s.data.阶位]),
    [['character:h', '一阶']]
  )
  const p = (await read({ draft: r.draft, refs: ['character:p'] })).results[0].data
  const other = p.state.find((b) => b.key === key)
  assert.deepEqual(other.aliases, ['阶位'])
  assert.ok(other.ordered && other.unknown)
  await assert.rejects(
    edit([{ op: 'domain.set', key, values: ['一阶', '无位阶'] }], { draft: r.draft }),
    /定义不一致/
  )
})

test('author tools expose one temporal value, preserve old notes and point to the right repair', async (t) => {
  const { db, book, call, edit, read } = setup(t)
  const help = await call('world_read', { capabilities: ['state.bind', 'event.patch'] })
  assert.match(JSON.stringify(help), /ordered/)
  assert.match(JSON.stringify(help), /failureSets/)
  assert.match(JSON.stringify(help), /consequences/)
  const r = await edit(start)
  assert.equal(r.status, 'validated')
  const { draft } = r
  const at0 = await read(draft, 0),
    at1 = await read(draft, 1)
  assert.equal(at0.results[0].data.profile.位阶, '无位阶')
  assert.equal(at1.results[0].data.profile.位阶, '一阶')
  assert.equal(at1.results[0].data.state[0].source, 'awardEvent')
  assert.equal(at1.results[0].data.state[0].from, 1)
  assert.equal(at1.results[0].data.state[0].ordered, true)
  assert.doesNotMatch(JSON.stringify(at0), /一阶|awardEvent/)
  assert.equal(r.consequences.pending, 1)
  assert.equal(r.consequences.samples[0].ref, 'character:p')
  assert.equal(r.consequences.samples[0].step, 'take')
  assert.deepEqual(r.consequences.samples[0].recorded, [rank])
  const detail = await call('world_read', r.consequences.read)
  assert.equal(detail.items[0].before[0].value, '无伤')
  assert.equal(detail.items[0].source, 'action:awardEvent')
  assert.ok(!detail.items.some((row) => row.ref === 'character:q' && row.reason))
  const prior = await call('world_read', { draft, related: ['character:h'], at: 0 })
  assert.equal(prior.focus[0].state[0].value, '无位阶')
  await assert.rejects(edit([patch({ 阶位: '一阶' })], draft), /位阶\/h.*event.patch/)
  await assert.rejects(edit([patch({ 位阶: '一阶' })], draft), /已绑定/)
  const done = await edit([repair], draft)
  assert.equal(done.consequences.pending, 0)
  const values = (await read(done.draft, 1)).results
  assert.equal(values[0].data.profile.位阶, '一阶')
  assert.equal(values[1].data.profile.伤势, '右臂伤')
  assert.equal(db.head(book).through, 0)
  const report = await call('world_read', { draft: done.draft, preflight: true })
  const sent = await call('world_submit', { draft: done.draft, ...reviewed(report.preflightReport) })
  assert.equal(sent.status, 'pending')
  assert.equal(db.head(book).through, 0)
  db.decide(sent.request, true)
  assert.equal((await read(undefined, 0)).results[1].data.profile.伤势, '无伤')
  assert.equal((await read(undefined, 1)).results[1].data.profile.伤势, '右臂伤')
  const version = db.head(book).project.beats[0].version
  const prose = await edit([
    {
      op: 'beat.step',
      id: 'award',
      version,
      step: 'take',
      changes: { text: '学徒接过剑，剑尖划伤宾客。', links: [{ ref: 'character:q', role: '受伤' }] }
    }
  ])
  assert.ok(prose.consequences.samples.some((r) => r.ref === 'character:q'))
  const rewritten = await edit([
    { op: 'event.patch', event: 'awardEvent', changes: { sets: { [rank]: '一阶' } } }
  ])
  assert.equal(rewritten.consequences.pending, 1)
  const history = await call('world_read', {
    draft: rewritten.draft,
    consequences: true,
    refs: ['character:p']
  })
  assert.ok(history.items.some((r) => r.previous?.after === '右臂伤'))
  const revert = await edit([{ op: 'state.unbind', ref: 'character:h', key: rank }])
  assert.equal((await read(revert.draft, 1)).results[0].data.profile.位阶, '无位阶')
  assert.equal((await read(revert.draft, 1, ['fact:' + rank])).results[0].data.value, '一阶')
})

test('read-only draft details retain evidence and withhold live edit targets', async (t) => {
  const { db, book, read, edit } = authorTools(t, initial())
  const saved = await edit(start)
  const { draft } = saved
  const [task] = draft.split('@')
  assert.equal(saved.consequences.samples[0].target.op, 'event.patch')
  db.access.pause(book, task, true)
  const frozen = await read({ draft })
  assert.equal(frozen.consequences.samples[0].target, undefined)
  assert.match((await read(frozen.consequences.read)).next, /只读/)
  db.access.pause(book, task, false)
  await edit([repair], { draft })
  assert.match((await read(saved.consequences.read)).next, /只读/)
})

test('checkpoint judgments are soft, scoped to the actual evidence and recoverable without chat', async (t) => {
  const { call, edit } = setup(t)
  const r = await edit(start)
  const { id } = r.consequences.samples[0]
  const checkpoint = { reviewed: [{ id, reason: '实际在表演，血袋由小周藏在衣袖里。' }] }
  const f = await call('world_edit', { draft: r.draft, changes: [], checkpoint })
  assert.equal(f.consequences.pending, 0)
  const resume = await call('world_read', { resume: true })
  assert.equal(resume.consequences.pending, 0)
  const report = await call('world_read', f.consequences.read)
  assert.ok(report.items.some((x) => x.reviewed?.includes('表演')))
  await assert.rejects(call('world_read', { ...f.consequences.read, actor: 'p' }), /不能同时/)
  const x = structuredClone(beat)
  delete x.attempt
  x.sources = ['event:awardEvent']
  x.history.steps[1].text = '小周的右臂失去知觉。'
  const changed = await edit([x], f.draft)
  assert.equal(changed.consequences.pending, 1)
  assert.notEqual(changed.consequences.samples[0].id, id)
  await assert.rejects(call('world_edit', { draft: changed.draft, checkpoint, changes: [] }), /已变化/)
  x.history.steps[1].changes = [{ key: wound, to: '右臂伤' }]
  const blocked = await edit([x], changed.draft)
  assert.equal(blocked.status, 'blocked')
  assert.match(blocked.validation.production[0].reason, /awardEvent.*T1/)
  const noted = await call('world_edit', {
    draft: blocked.draft,
    changes: [],
    checkpoint: { reviewed: [{ id: blocked.consequences.samples[0].id, reason: '仍有争议' }] }
  })
  assert.equal(noted.status, 'blocked')
  assert.equal((await call('world_submit', { draft: noted.draft })).request, null)
  const fixed = await edit([repair], noted.draft)
  assert.equal(fixed.status, 'validated')
  assert.equal(fixed.consequences.pending, 0)
})

test('separate two consequences of the same actor, page cues and use actual failure effects', async (t) => {
  const { call, edit } = setup(t)
  const x = structuredClone(beat)
  x.history.steps[0].links = [{ ref: 'character:h', role: '伤者', keys: [rank, own] }]
  const bind = { op: 'state.bind', ref: 'character:h', field: '伤势', key: own }
  const r = await edit([...bindings, bind, x, advance])
  assert.ok(r.consequences.samples.some((a) => a.key === own))
  const page = await call('world_read', { ...r.consequences.read, limit: 1 })
  assert.ok(page.total > 1)
  const next = await call('world_read', page.nextRead)
  assert.notDeepEqual(page.items, next.items)
  assert.equal(next.total, page.total)
  const failed = structuredClone(beat)
  failed.attempt.needs = { [rank]: '一阶' }
  failed.history.steps[1].changes = [{ key: wound, to: '右臂伤' }]
  const first = await edit([...bindings, failed, advance])
  assert.equal(first.status, 'blocked')
  const second = await edit(
    [{ op: 'event.patch', event: 'awardEvent', failureSets: repair.sets }],
    first.draft
  )
  assert.equal(second.status, 'validated')
  assert.ok(!second.consequences.samples?.some((s) => s.ref === 'character:p'))
})

test('unknown is not a future value, aliases are explicit, and old revisions are never edited', () => {
  const p = initial()
  delete p.actions[0].sets[rank]
  const original = structuredClone(p)
  const v = applyBatch(
    p,
    [
      ...start,
      { op: 'state.bind', ref: 'character:h', field: '法师位阶', key: 'mage', values: [0, 1], ordered: true }
    ],
    'v'
  )
  assert.deepEqual(p, original)
  const map = network(v)
  const h = frame(map, 0).nodes.get('character:h')
  assert.equal(h.profile.位阶, '待定')
  assert.equal(h.state[0].unknown, true)
  assert.equal(frame(map, 1).nodes.get('character:h').profile.位阶, '一阶')
  assert.equal(stateReader(v)(v.project.entities[0]).profile.法师位阶, '待定')
  assert.throws(
    () =>
      applyBatch(
        v.project,
        [{ op: 'state.bind', ref: 'character:h', field: '阶位', key: 'new', values: ['甲'] }],
        'v'
      ),
    /歧义/
  )
  assert.throws(
    () => applyBatch(v.project, [{ op: 'remove', type: 'entity', id: 'character:p' }], 'v'),
    /引用/
  )
  assert.throws(
    () =>
      evaluate({ ...v.project, stateBindings: [{ ...v.project.stateBindings[0], ref: 'character:none' }] }),
    /缺少绑定对象/
  )
  assert.throws(() => applyBatch(v.project, [{ op: 'domain.set', key: rank, values: ['旧'] }], 'v'))
  assert.deepEqual(evaluate(JSON.parse(JSON.stringify(v.project))).events, v.events)
})

test('one transfer covers the item and both parties, a later delivery changes only knowledge', () => {
  const p = initial()
  p.entities.push(
    { kind: 'object', id: 'sword', name: '剑' },
    { kind: 'faction', id: 'order', name: '骑士团' }
  )
  p.domains['持有/sword'] = ['faction:order', 'h']
  p.actions[0].sets['持有/sword'] = 'faction:order'
  const v = applyBatch(
    p,
    [
      {
        op: 'event.put',
        item: {
          id: 'transfer',
          at: 1,
          actor: 'h',
          sets: { '持有/sword': 'h' },
          messages: [{ to: 'p', delay: 2, via: '旁人转告', believes: { '持有/sword': 'h' } }]
        }
      },
      advance
    ],
    'v'
  )
  const rows = consequences(evaluate(p), v, 'scope')
  assert.deepEqual(
    new Set(rows.filter((r) => r.result).map((r) => r.ref)),
    new Set(['object:sword', 'faction:order', 'character:h'])
  )
  assert.ok(!rows.some((r) => r.ref === 'character:p'))
  const later = applyBatch(v.project, [{ op: 'advance', to: 3 }], 'next')
  const delivered = consequences(v, later, 'scope')
  assert.ok(delivered.some((r) => r.ref === 'character:p' && r.at === 3 && r.via === '旁人转告'))
  assert.ok(!delivered.some((r) => r.result?.kind === 'fact' && r.at === 3))
})

test('same-tick state is not causal evidence, and a no-op does not count as a change', async (t) => {
  const { edit } = setup(t)
  const x = structuredClone(beat)
  const peer = { op: 'event.put', item: { id: 'accident', at: 1, sets: { [wound]: '右臂伤' } } }
  x.history.steps[1].facts = [{ key: wound, equals: '右臂伤' }]
  assert.equal((await edit([...bindings, x, peer, advance])).status, 'validated')
  x.history.steps[1].changes = [{ key: wound, to: '右臂伤' }]
  assert.equal((await edit([...bindings, x, peer, advance])).status, 'blocked')
  delete x.history.steps[1].facts
  x.attempt.sets[wound] = '无伤'
  x.history.steps[1].changes = [{ key: wound, to: '无伤' }]
  assert.equal((await edit([...bindings, x, advance])).status, 'blocked')
})

test('a display binding does not reopen old scenes, and a rewind groups affected steps without losing them', () => {
  const p = initial()
  const scenes = Array.from({ length: 20 }, (_, i) => {
    const b = structuredClone(beat)
    b.id = 'lamp' + i
    b.history.order = i + 1
    b.history.steps = [{ id: 'light', actor: 'h', kind: 'action', text: '他点亮一盏灯。' }]
    b.attempt = { id: 'event' + i, at: i + 1, actor: 'h' }
    return b
  })
  const v = applyBatch(p, [...scenes, { op: 'advance', to: 20 }], 'v')
  const current = applyBatch(v.project, bindings, 'bind')
  assert.deepEqual(consequences(v, current, 'draft'), [])
  assert.deepEqual(consequences(current, v, 'undo'), [])
  const added = consequenceSummary(consequences(evaluate(p), current, 'draft'), 'draft')
  assert.equal(added.pending, 0)
  const updated = applyBatch(
    current.project,
    [{ op: 'event.patch', event: 'event0', sets: { [rank]: '一阶', [wound]: '右臂伤' } }],
    'change'
  )
  const rows = consequences(current, updated, 'draft')
  const summary = consequenceSummary(rows, 'draft')
  assert.equal(summary.pending, 0)
  assert.equal(summary.dependencies, 1)
  assert.match(summary.samples[0].reason, /19 处/)
  assert.equal(summary.samples[0].step, 'light')
  assert.equal(summary.samples[0].previousValue, '无位阶')
  assert.equal(summary.samples[0].prior.value, '一阶')
  assert.equal(rows.filter((r) => r.role === '前置状态已改变').length, 19)
  const page = consequencePage(rows, { beat: 'lamp17' }, 0, 2)
  assert.equal(page.items[0].before[0].value, '一阶')
})

test('a change to the middle of history flags later scenes until recovery even if the final value is unchanged', () => {
  const next = structuredClone(beat)
  next.id = 'later'
  next.attempt = { id: 'laterEvent', actor: 'p', at: 2 }
  next.history.order = 2
  next.history.steps = [{ kind: 'action', id: 'lift', actor: 'p', text: '小周伸出右臂把门闩抬了起来。' }]
  const treatment = { op: 'event.put', item: { id: 'recover', at: 3, sets: { [wound]: '无伤' } } }
  const v = applyBatch(initial(), [...start, next, treatment, { op: 'advance', to: 4 }], 'v')
  const fixed = applyBatch(v.project, [repair], 'repair')
  assert.equal(stateReader(fixed)(fixed.project.entities[1]).profile.伤势, '无伤')
  const deps = consequences(v, fixed, 'same').filter((r) => r.role === '前置状态已改变')
  assert.equal(deps.length, 1)
  assert.equal(deps[0].beat, 'later')
  assert.equal(deps[0].previousState[0].value, '无伤')
  assert.equal(deps[0].before[0].value, '右臂伤')
  assert.equal(frame(network(v), 2).nodes.get('character:p').profile.伤势, '无伤')
  assert.equal(frame(network(fixed), 2).nodes.get('character:p').profile.伤势, '右臂伤')
})

test('actor views cannot distinguish hidden changes, even through status, aliases or counts', async (t) => {
  const { call, edit } = setup(t)
  const a = await edit(start)
  const b = await edit([repair], a.draft)
  for (const args of [
    { actor: 'q', at: 1 },
    { actor: 'q', at: 1, refs: ['belief:' + wound] }
  ]) {
    const before = await call('world_read', { draft: a.draft, ...args })
    const after = await call('world_read', { draft: b.draft, ...args })
    assert.deepEqual(after, before)
    if (args.refs) assert.deepEqual(after.results, [{ ref: 'belief:' + wound, missing: true }])
    else assert.doesNotMatch(JSON.stringify(after), /右臂|伤势|阶位|consequences/)
  }
  await assert.rejects(call('world_read', { actor: 'q', draft: b.draft, refs: ['character:q'] }), /人物视角/)
  assert.equal(
    (await call('world_read', { draft: b.draft, refs: ['character:h'], fields: ['阶位'] })).results[0].data
      .阶位,
    '一阶'
  )
})

test('Web dossier, raw record and linked facts agree at the selected time', (t) => {
  const { db, book } = authorTools(t, applyBatch(initial(), [...start, repair], 'v').project, 's')
  const data = (at) =>
    dispatch(db, { session: 's', action: { op: 'catalog', book, base: 1, ref: 'character:h', at } })
  const past = data(0),
    current = data(1)
  assert.equal(past.node.data.profile.位阶, '无位阶')
  assert.equal(current.node.data.profile.位阶, '一阶')
  const fact = (page) => page.related.find((r) => r.ref === 'fact:' + rank)
  assert.match(fact(past).summary, /无位阶/)
  assert.match(fact(current).summary, /一阶/)
  assert.doesNotMatch(JSON.stringify(past), /awardEvent|一阶/)
  assert.throws(() => data(2))
})

test('Go reads the same state timeline and hides field edits when viewing the past', async (t) => {
  const { fixture } = await import('./go-fixture.mjs')
  const f = fixture(t)
  f.db.createBound('a', applyBatch(initial(), [...start, repair], 'v').project)
  f.tap('档案与关系')
  f.tap('小周')
  assert.match(f.text(), /右臂伤.*awardEvent/)
  f.tap('← T0')
  assert.match(f.text(), /无伤.*init/)
  assert.doesNotMatch(f.text(), /右臂伤|编辑档案|修改档案|档案字段/)
  f.tap('T1 →')
  assert.match(f.text(), /右臂伤/)
  f.tap('档案字段')
  assert.match(f.text(), /动态字段/)
})

test('archive restores an editable candidate without accepting it or reusing another book’s decision', async (t) => {
  const { db, book, edit, call } = setup(t)
  const r = await edit(start)
  const [sample] = r.consequences.samples
  const checked = await call('world_edit', {
    draft: r.draft,
    changes: [],
    checkpoint: { reviewed: [{ id: sample.id, reason: '可能是佯伤。' }] }
  })
  const bundle = db.exportProject('s', book, db.workingHead(book).request)
  const other = new Library(':memory:')
  t.after(() => other.close())
  const restored = other.importProject('copy', bundle.file, '副本')
  const { review, candidate } = await import('../dist/application/tasks.js')
  const [task, n] = checked.draft.split('@')
  const result = review(other, restored, task, Number(n))
  assert.equal(result.status, 'validated')
  assert.equal(result.consequences.pending, 1)
  assert.notEqual(result.consequences.samples[0].id, sample.id)
  const view = candidate(other, restored, task, Number(n))
  assert.equal(stateReader(view)(view.project.entities[0]).profile.位阶, '一阶')
  assert.equal(other.head(restored).through, 0)
})

test('separate branch bindings commute, same-attribute conflicts stay visible and rejection leaves canon unchanged', async (t) => {
  const { mergeProjects } = await import('../dist/project/merge.js')
  const p = initial()
  const left = applyBatch(p, [bindings[0]], 'left').project
  const right = applyBatch(p, [bindings[1]], 'right').project
  const both = mergeProjects(p, left, right)
  assert.equal(both.conflicts.length, 0)
  assert.equal(evaluate(both.project).project.stateBindings.length, 2)
  const renamed = applyBatch(p, [{ ...bindings[0], aliases: ['级别'] }], 'right').project
  assert.ok(mergeProjects(p, left, renamed).conflicts.some((c) => c.path[0] === 'stateBindings'))
  const { db, book, call, edit } = setup(t)
  const r = await edit([...start, repair])
  const report = await call('world_read', { draft: r.draft, preflight: true })
  const sent = await call('world_submit', { draft: r.draft, ...reviewed(report.preflightReport) })
  db.decide(sent.request, false, '退回重写')
  assert.equal(db.head(book).through, 0)
  assert.equal(db.head(book).project.stateBindings, undefined)
})

test('multi-source links and roles attach to their exact event; a repeated name does not imply presence', () => {
  const p = initial()
  const b = structuredClone(beat)
  delete b.attempt
  b.sources = ['event:awardEvent', 'event:later']
  b.history.steps[0].source = b.sources[0]
  b.history.steps[1].source = b.sources[1]
  const v = applyBatch(
    p,
    [
      ...bindings,
      { op: 'event.put', item: beat.attempt },
      { op: 'event.put', item: { id: 'later', at: 2, actor: 'p', sets: { [wound]: '右臂伤' } } },
      b,
      { op: 'advance', to: 2 }
    ],
    'v'
  )
  const rows = consequences(evaluate(p), v, 's')
  assert.ok(
    rows.some((r) => r.event === 'awardEvent' && r.ref === 'character:p' && r.reason && r.step === 'take')
  )
  assert.ok(!rows.some((r) => r.event === 'later' && r.reason))
  assert.ok(!rows.some((r) => r.ref === 'character:q'))
})
