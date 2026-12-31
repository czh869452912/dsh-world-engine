import { Library } from '../dist/project/store.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { dispatch } from '../dist/dsh/remote.js'
import { authorTools } from './world-tools-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch } from '../dist/application/operations.js'
import { frame } from '../dist/knowledge/frame.js'
import { network } from '../dist/knowledge/network.js'
import { consequences, consequenceSummary, consequencePage, reviewCheckpoint } from '../dist/application/consequences.js'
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

test('incidental acting stays inspectable without competing with explicit consequences', async (t) => {
  const p = initial()
  p.entities.find((e) => e.id === 'q').profile = { 性别: '待定', 身份: '观礼者' }
  const { edit, read } = authorTools(t, p)
  const scene = structuredClone(beat)
  scene.cast = [{ ref: 'character:q', role: '观礼者' }]
  scene.history.steps.push({
    id: 'watch', kind: 'action', actor: 'q', text: '宾客站在廊柱旁，望向案前。'
  })
  const a = await edit([...bindings, scene, advance])
  assert.deepEqual(a.consequences.samples.map((r) => r.ref), ['character:p'])
  assert.equal(a.consequences.pending, 1)
  assert.equal(a.consequences.unlinkedActions, 1)
  const details = await read({ ...a.consequences.read, refs: ['character:q'] })
  assert.equal(details.pending, 0)
  const optional = details.items.find((r) => r.step === 'watch' && r.optional)
  assert.match(optional.text, /廊柱/)
  const done = await edit([repair], { draft: a.draft })
  assert.equal(done.consequences.pending, 0)
  const next = structuredClone(scene)
  delete next.attempt
  next.sources = ['event:awardEvent']
  next.history.steps.at(-1).links = [{ ref: 'character:q', role: '伤者' }]
  const linked = await edit([next], { draft: done.draft })
  assert.deepEqual(linked.consequences.samples.map((r) => r.ref), ['character:q'])
  assert.equal(linked.consequences.pending, 1)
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

test('the read option leads to a usable guide and misplaced checkpoint fields have a repair', async (t) => {
  const { call, edit } = setup(t)
  const [help] = await call('world_read', { capabilities: ['state', 'consequences'] })
  assert.equal(help.inputs[0].op, 'state.bind')
  const r = await edit(start)
  assert.match(r.consequences.next, /checkpoint.*reviewed/)
  const page = await call('world_read', {
    ...help.continuity.consequences,
    draft: r.draft, refs: ['character:p'], event: 'awardEvent'
  })
  assert.equal(page.pending, 1)
  await assert.rejects(call('world_edit', { draft: r.draft, stage: '复核', changes: [] }), /checkpoint.*stage/)
  await assert.rejects(call('world_read', { draft: r.draft, related: ['fact:' + wound] }), /实体引用.*refs/)
  const resumed = await call('world_read', { resume: true })
  assert.equal(resumed.draft, r.draft)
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
  const next = structuredClone(x)
  next.history.steps[1].text = '小周摇摇头，蜷起右手。'
  await assert.rejects(
    call('world_edit', {
      draft: changed.draft,
      checkpoint: { reviewed: [{ id: changed.consequences.samples[0].id, reason: '排练' }] },
      changes: [next]
    }),
    /先去掉 checkpoint.reviewed.*最新 draft.*新编号/
  )
  assert.equal((await call('world_read', { resume: true })).draft, changed.draft)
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

const sword = '持有/sword',
  door = '通行/hall',
  position = '位置/p'
const hall = { op: 'state.bind', ref: 'location:hall', key: door, field: '通行' }
function ceremony() {
  const p = initial()
  p.entities.push(
    { kind: 'object', id: 'sword', name: '佩剑' },
    { kind: 'location', id: 'hall', name: '大厅' },
    { kind: 'location', id: 'ward', name: '医务室' }
  )
  Object.assign(p.domains, {
    [sword]: ['p', 'h', 'q', 'lost'],
    [position]: ['hall', 'ward', '在途'],
    [door]: ['开放', '关闭']
  })
  Object.assign(p.actions[0].sets, { [sword]: 'p', [position]: 'hall', [door]: '开放' })
  return p
}

test('a handoff and a move do not resolve a separate injury link, even without keys', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  let r = await edit([...bindings, beat, advance])
  for (const sets of [{ [sword]: 'h' }, { [position]: 'ward' }]) {
    r = await edit([{ op: 'event.patch', event: 'awardEvent', sets }], { draft: r.draft })
    assert.equal(r.status, 'validated')
    assert.equal(r.consequences.pending, 1)
    assert.equal(r.consequences.samples[0].ref, 'character:p')
    assert.equal(r.consequences.samples[0].step, 'take')
    assert.equal((await read({ draft: r.draft, preflight: true })).preflightReport.consequences.pending, 1)
    assert.equal((await read({ resume: true })).consequences.pending, 1)
  }
  const fixed = await edit([repair], { draft: r.draft })
  assert.equal(fixed.consequences.pending, 0)
  const page = await read({ ...fixed.consequences.read, refs: ['character:p'] })
  assert.deepEqual(new Set(page.items.flatMap((r) => r.result?.key ?? [])), new Set([sword, position, wound]))
})

test('explicit transfer keys use the real endpoints, including after binding the item', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  b.history.steps[0].links = ['character:p', 'character:h', 'object:sword'].map((ref) => ({
    ref,
    role: ref === 'character:h' ? '新持有人' : '交接',
    keys: [sword]
  }))
  b.attempt.sets[sword] = 'h'
  const a = await edit([b, advance])
  assert.equal(a.consequences.pending, 0)
  const bound = await edit([{ op: 'state.bind', ref: 'object:sword', key: sword, field: '持有人' }], {
    draft: a.draft
  })
  assert.equal(bound.consequences.pending, 0)
  const lost = await edit([{ op: 'event.patch', event: 'awardEvent', sets: { [sword]: 'lost' } }], {
    draft: bound.draft
  })
  assert.equal(lost.consequences.pending, 1)
  assert.equal(lost.consequences.samples[0].ref, 'character:h')
  const rows = (await read({ ...lost.consequences.read, limit: 20 })).items
  assert.ok(!rows.some((r) => r.ref === 'character:lost'))
  const record = rows.find((r) => r.ref === 'object:sword' && r.result)
  assert.deepEqual(record.result.refs, ['object:sword', 'character:p'])
  assert.equal(record.result.after, 'lost')
})

test('an explicit handoff key cannot borrow direction from a different item in the same event', async (t) => {
  const p = ceremony()
  const seal = '持有/seal'
  p.entities.push({ kind: 'object', id: 'seal', name: '印玺' })
  p.domains[seal] = ['h', 'p']
  p.actions[0].sets[seal] = 'h'
  const { edit } = authorTools(t, p)
  const b = structuredClone(beat)
  Object.assign(b.attempt.sets, { [sword]: 'h', [seal]: 'p' })
  b.history.steps[0].links = [
    { ref: 'character:p', role: '新持有人', keys: [sword] },
    { ref: 'character:h', role: '原持有人', keys: [sword] },
    { ref: 'object:sword', role: '持有人' }
  ]
  const bind = { op: 'state.bind', ref: 'object:sword', key: sword, field: '持有人' }
  const a = await edit([bind, b, advance])
  assert.deepEqual(
    a.consequences.samples.map((r) => [r.ref, r.key]),
    [
      ['character:h', sword],
      ['character:p', sword]
    ]
  )
  b.history.steps[0].links[0].keys = [seal]
  b.history.steps[0].links[1].keys = [seal]
  delete b.attempt
  b.sources = ['event:awardEvent']
  const fixed = await edit([b], { draft: a.draft })
  assert.equal(fixed.consequences.pending, 0)
})

function emptyScene() {
  const b = structuredClone(beat)
  delete b.attempt
  b.id = 'closing'
  b.sources = ['event:shut']
  b.title = '封门'
  b.trigger = '风把门吹上了'
  b.history.present = []
  b.history.start = '日光斜落在门槛上。'
  b.history.end = '门缝中的光线消失了。'
  b.history.steps = [
    {
      id: 'sound',
      kind: 'sound',
      text: '门闩咔嗒一声落下。',
      changes: [{ key: door, from: '开放', to: '关闭' }]
    }
  ]
  return b
}
const shut = { op: 'event.put', item: { id: 'shut', at: 1, sets: { [door]: '关闭' } } }

test('empty and multi-source scenes sharing one event retain its effect without duplicating it', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const second = emptyScene()
  second.id = 'later'
  second.history.order = 2
  second.sources.push('event:torch')
  second.history.steps[0].source = second.sources[0]
  second.history.present = ['h']
  second.history.steps.push({
    id: 'light',
    kind: 'action',
    actor: 'h',
    source: second.sources[1],
    text: '学徒点燃了火把。'
  })
  const saved = await edit([
    hall,
    shut,
    emptyScene(),
    { op: 'event.put', item: { id: 'torch', at: 2, actor: 'h', sets: { [rank]: '一阶' } } },
    second,
    { op: 'advance', to: 2 }
  ])
  assert.equal(saved.status, 'validated')
  const page = (filter) => read({ ...saved.consequences.read, refs: ['location:hall'], ...filter })
  for (const beat of ['closing', 'later', undefined]) {
    const args = beat ? { beat } : {}
    assert.equal((await page(args)).total, 1)
    const result = await page({ ...args, event: 'shut' })
    assert.equal(result.total, 1)
    assert.equal(result.items[0].result.after, '关闭')
  }
  assert.equal((await read({ ...saved.consequences.read, beat: 'closing', event: 'torch' })).total, 0)
})

test('attaching or editing an empty scene preserves the result of its unchanged source', () => {
  const original = applyBatch(ceremony(), [hall, shut, advance], 'before')
  const attached = applyBatch(original.project, [emptyScene()], 'attached')
  const b = emptyScene()
  b.history.steps[0].text = '风声停了，门闩落下。'
  const rewritten = applyBatch(attached.project, [b], 'rewritten')
  for (const [from, to] of [
    [original, attached],
    [attached, rewritten]
  ]) {
    const page = consequencePage(consequences(from, to, 'scope'), { beat: 'closing', event: 'shut' }, 0, 8)
    assert.equal(page.total, 1)
    assert.equal(page.items[0].result.after, '关闭')
  }
  assert.deepEqual(consequences(rewritten, rewritten, 'scope'), [])
})

test('an actor linked in one scene stays traceable from another scene sharing the event', () => {
  const other = emptyScene()
  other.id = 'inside'
  other.history.order = 2
  other.history.present = ['h']
  const close = { ...shut, item: { ...shut.item, actor: 'h' } }
  const p = ceremony()
  const after = applyBatch(p, [hall, close, emptyScene(), other, advance], 'both')
  const rows = consequences(evaluate(p), after, 'scope')
  for (const beat of ['closing', 'inside']) {
    const page = consequencePage(rows, { beat, refs: ['character:h'] }, 0, 8)
    assert.equal(page.total, 1)
    assert.equal(page.items[0].event, 'shut')
  }
})

test('reassigning a scene keeps revoked effects and deliveries under their original source', () => {
  const prior = {
    ...shut,
    item: { ...shut.item, messages: [{ to: 'q', via: '门卫', believes: { [door]: '关闭' } }] }
  }
  const before = applyBatch(ceremony(), [hall, prior, emptyScene(), advance], 'before')
  const b = emptyScene()
  b.sources = ['event:wind']
  const after = applyBatch(
    before.project,
    [
      { op: 'event.patch', event: 'shut', changes: { sets: {}, messages: [] } },
      { ...shut, item: { ...shut.item, id: 'wind' } },
      b
    ],
    'reassigned'
  )
  const rows = consequences(before, after, 'scope')
  const items = (event) => consequencePage(rows, { beat: b.id, event }, 0, 20).items
  assert.ok(items('shut').some((row) => row.previous?.key === door))
  assert.ok(items('shut').some((row) => row.ref === 'character:q' && row.via === '门卫'))
  assert.deepEqual(
    items('wind').map((row) => row.result?.key),
    [door]
  )
})

test('rewriting an earlier venue state flags scenes using place, never bystanders', () => {
  const later = structuredClone(beat)
  later.place = 'location:hall'
  later.attempt = { id: 'entry', at: 2, actor: 'h' }
  later.history.steps = [{ id: 'walk', kind: 'action', actor: 'h', text: '学徒推门走入大厅。' }]
  const before = applyBatch(
    ceremony(),
    [...bindings, hall, { op: 'event.put', item: { id: 'wind', at: 1 } }, later, { op: 'advance', to: 2 }],
    'a'
  )
  const after = applyBatch(
    before.project,
    [{ op: 'event.patch', event: 'wind', sets: { [door]: '关闭', [wound]: '右臂伤' } }],
    'b'
  )
  const rows = consequences(before, after, 'scope')
  const deps = rows.filter((r) => r.previousState)
  assert.deepEqual(
    deps.map((r) => [r.beat, r.ref]),
    [['award', 'location:hall']]
  )
  assert.equal(deps[0].previousState[0].value, '开放')
  assert.equal(deps[0].before[0].value, '关闭')
  assert.equal(consequenceSummary(rows, 'a').pending, 0)
})

test('review decisions survive batch 101, restart and pagination, with scoped invalidation', async (t) => {
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(), 'world-review-'))
  const file = join(dir, 'book.db')
  let db = new Library(file)
  t.after(() => {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  let f = authorTools(null, initial(), 's', db)
  const scenes = Array.from({ length: 101 }, (_, i) => {
    const b = structuredClone(beat)
    b.id = 'scene' + i
    b.attempt = { id: 'event' + i, at: i + 1, actor: 'h' }
    b.history.order = i
    return b
  })
  let saved = await f.edit(bindings)
  for (let i = 0; i < scenes.length; i += 40) {
    const part = scenes.slice(i, i + 40)
    saved = await f.edit([...part, { op: 'advance', to: i + part.length }], { draft: saved.draft })
  }
  assert.equal(saved.consequences.pending, 101)
  const notes = []
  for (let req = { ...saved.consequences.read, limit: 20 }; notes.length < 101; ) {
    const page = await f.read(req)
    for (const r of page.items) if (r.id) notes.push({ id: r.id, reason: '排练 ' + r.event })
    req = page.nextRead
    assert.ok(req || notes.length === 101)
  }
  const note = (draft, reviewed) => f.edit([], { draft, checkpoint: { reviewed } })
  await assert.rejects(note(saved.draft, notes), /100/)
  const a = await note(saved.draft, notes.slice(0, 100))
  assert.equal(a.consequences.pending, 1)
  const b = await note(a.draft, notes.slice(100))
  assert.equal(b.consequences.pending, 0)
  const bundle = db.exportProject('s', f.book, db.workingHead(f.book).request)
  db.close()
  db = new Library(file)
  f = authorTools(null, undefined, 's', db)
  const restored = await f.read({ resume: true })
  assert.equal(restored.consequences.pending, 0)
  assert.equal(restored.consequences.reviewed, 101)
  assert.ok(!JSON.stringify(restored).includes('排练 event100'))
  const request = restored.consequences.reviewedRead
  await assert.rejects(f.read({ draft: b.draft, reviewed: true }), /consequences:true/)
  await assert.rejects(f.read({ ...request, actor: 'q' }), /不能同时/)
  const reviews = []
  for (let req = { ...request, limit: 20 }; req; ) {
    const page = await f.read(req)
    assert.equal(page.total, 101)
    reviews.push(...page.items.map((r) => ({ id: r.id, reason: r.reviewed })))
    req = page.nextRead
  }
  assert.deepEqual(reviews, notes)
  const other = new Library(':memory:')
  t.after(() => other.close())
  const copy = other.importProject('copy', bundle.file, '副本')
  const { review } = await import('../dist/application/tasks.js')
  const [task, n] = b.draft.split('@')
  const imported = review(other, copy, task, Number(n))
  assert.equal(imported.consequences.pending, 101)
  const changed = await f.edit([{ op: 'event.patch', event: 'event50', sets: { [rank]: '一阶' } }], {
    draft: b.draft
  })
  assert.equal(changed.consequences.pending, 1)
  assert.equal(changed.consequences.reviewed, 100)
  assert.equal(changed.consequences.samples[0].event, 'event50')
  await assert.rejects(note(changed.draft, [notes[50]]), /已变化/)
  const cleared = await note(changed.draft, [])
  assert.equal(cleared.consequences.pending, 101)
})

test('an explicit role accounts only for its part in a handoff or journey', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  Object.assign(b.attempt.sets, { [sword]: 'h', [position]: 'ward' })
  b.history.steps.push(
    {
      id: 'pass',
      kind: 'action',
      actor: 'p',
      text: '小周交出佩剑。',
      links: [
        { ref: 'character:p', role: '原持有人' },
        { ref: 'character:h', role: '新持有人' },
        { ref: 'object:sword', role: '交接物' }
      ]
    },
    {
      id: 'leave',
      kind: 'action',
      actor: 'p',
      text: '小周离开大厅，来到医务室。',
      links: [
        { ref: 'character:p', role: '移动者' },
        { ref: 'location:hall', role: '出发地' },
        { ref: 'location:ward', role: '目的地' }
      ]
    }
  )
  const result = await edit([...bindings, hall, b, advance])
  assert.equal(result.consequences.pending, 1)
  assert.equal(result.consequences.samples[0].role, '伤者')
  const done = await edit([repair], { draft: result.draft })
  assert.equal(done.consequences.pending, 0)
  const changed = await edit([{ op: 'event.patch', event: 'awardEvent', sets: { [position]: '在途' } }], {
    draft: done.draft
  })
  const row = await read({ ...changed.consequences.read, refs: ['location:ward'] })
  assert.equal(row.pending, 1)
  assert.equal(row.items[0].step, 'leave')
  const reassigned = await edit([{ op: 'event.patch', event: 'awardEvent', sets: { [sword]: 'q' } }], {
    draft: changed.draft
  })
  const recipient = await read({ ...reassigned.consequences.read, refs: ['character:h'] })
  assert.equal(recipient.pending, 1)
  assert.equal(recipient.items[0].role, '新持有人')
})

test('a partial change cannot settle an ambiguous role, names and aliases select a precise field', async (t) => {
  const { edit } = authorTools(t, initial())
  const b = structuredClone(beat)
  b.history.steps[0].links = [{ ref: 'character:h', role: '被作用者' }]
  b.history.steps[1] = {
    id: 'promote',
    kind: 'action',
    actor: 'h',
    text: '学徒佩上一阶勋章。',
    links: [{ ref: 'character:h', role: '阶位' }]
  }
  const bind = { op: 'state.bind', ref: 'character:h', key: own, field: '伤势' }
  const a = await edit([...bindings, bind, b, advance])
  assert.equal(a.consequences.pending, 1)
  assert.equal(a.consequences.samples[0].step, 'take')
  const r = await edit([{ op: 'event.patch', event: 'awardEvent', sets: { [own]: '右臂伤' } }], {
    draft: a.draft
  })
  assert.equal(r.consequences.pending, 0)
})

test('an injury cue survives a promotion, and recording an injury does not require a promotion', async (t) => {
  const { edit } = authorTools(t, initial())
  const b = structuredClone(beat)
  b.history.steps = [b.history.steps[0]]
  b.history.steps[0].links = [{ ref: 'character:h', role: '伤者' }]
  const a = await edit([...bindings, b, advance])
  assert.equal(a.consequences.pending, 1)
  const bind = { op: 'state.bind', ref: 'character:h', key: own, field: '伤势' }
  const bound = await edit([bind], { draft: a.draft })
  assert.equal(bound.consequences.samples[0].key, own)
  const woundOnly = await edit(
    [{ op: 'event.patch', event: 'awardEvent', changes: { sets: { [own]: '右臂伤' } } }],
    { draft: bound.draft }
  )
  assert.equal(woundOnly.consequences.pending, 0)
})

test('Web and Go show review reasons and open cues only for the current session and latest step', async (t) => {
  const { fixture } = await import('./go-fixture.mjs')
  const f = fixture(t)
  const { edit, book } = authorTools(null, ceremony(), 'a', f.db)
  f.db.bind('b', book)
  const b = structuredClone(beat)
  b.attempt.sets[sword] = 'h'
  b.history.steps = Array.from({ length: 10 }, (_, i) => ({
    ...b.history.steps[0],
    id: 'take' + i,
    text: '小周按住右臂，第' + (i + 1) + '次演练。'
  }))
  const a = await edit([...bindings, b, advance], { objective: '练剑复核' })
  const [task] = a.draft.split('@')
  const reason = '使用了道具剑，手臂没有受伤。'
  const r = await edit([], {
    draft: a.draft,
    checkpoint: { reviewed: [{ id: a.consequences.samples[0].id, reason }] }
  })
  assert.equal(r.consequences.pending, 9)
  const page = (session, step, reviewed) =>
    dispatch(f.db, {
      session,
      action: { op: 'taskConsequences', book, task, step, reviewed, offset: 0 }
    })
  assert.throws(() => page('b', 2, true), /其他会话/)
  assert.throws(() => page('a', 1, true), /最新一步/)
  assert.equal(page('a', 2, false).page.total, 9)
  assert.equal(page('a', 2, true).items[0].reviewed, reason)
  f.tap('创作记录')
  f.tap('练剑复核')
  f.tap('校验与送审')
  assert.match(f.text(), /9 项待判断.*1 项已判断/)
  f.tap('查看待核对项')
  f.tap('下一页')
  assert.match(f.text(), /第10次演练/)
  f.tap('返回')
  if (!f.text().includes('查看已判断理由')) f.tap('返回')
  f.tap('查看已判断理由')
  f.tap('小周 · 伤者')
  assert.ok(f.text().includes(reason))
  assert.ok(f.text().includes(sword))
  assert.ok(f.text().includes('无伤'))
  assert.equal(f.db.head(book).through, 0)
})

test('repeating an unchanged value does not replace the event that made it effective', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  Object.assign(b.attempt.sets, { [sword]: 'h', [wound]: '右臂伤' })
  const a = await edit([
    ...bindings,
    { op: 'state.bind', ref: 'object:sword', field: '持有人', key: sword },
    b,
    { op: 'event.put', id: 'retell', at: 2, sets: { ...b.attempt.sets } },
    { op: 'event.put', id: 'healed', at: 3, sets: { [wound]: '无伤' } },
    { op: 'event.put', id: 'secondCut', at: 4, sets: { [wound]: '右臂伤' } },
    { op: 'advance', to: 4 }
  ])
  assert.equal(a.status, 'validated')
  const refs = ['character:h', 'character:p', 'object:sword']
  const at = (time) => read({ draft: a.draft, refs, include: ['related'], at: time })
  const point = (r) => r.data.state.map((s) => [s.key, s.value, s.from, s.source])
  const repeated = await at(2)
  assert.equal((await read({ ...a.consequences.read, event: 'retell' })).total, 0)
  const raw = await read({ draft: a.draft, refs: ['fact:' + sword], at: 2 })
  assert.equal(raw.results[0].data.source, 'retell', 'raw facts still trace the latest writer')
  assert.deepEqual(repeated.results.map(point), (await at(1)).results.map(point))
  const transfer = repeated.relations.find((r) => r.fact === sword)
  assert.deepEqual(point(repeated.results[2]), [[sword, 'h', transfer.at, transfer.event]])
  assert.deepEqual(point((await at(3)).results[1]), [[wound, '无伤', 3, 'healed']])
  assert.deepEqual(point((await at(4)).results[1]), [[wound, '右臂伤', 4, 'secondCut']])
})

test('a redundant historical assignment leaves later scene dependencies unchanged', () => {
  const later = structuredClone(beat)
  later.attempt = { id: 'rest', at: 3, actor: 'p' }
  later.history.steps = [{ id: 'raise', actor: 'p', kind: 'action', text: '小周抬起右臂。' }]
  const before = applyBatch(
    initial(),
    [
      ...bindings,
      { op: 'event.put', item: { id: 'cut', at: 1, sets: { [wound]: '右臂伤' } } },
      { op: 'event.put', item: { id: 'check', at: 2 } },
      later,
      { op: 'advance', to: 3 }
    ],
    'before'
  )
  const dependencies = (value) => {
    const after = applyBatch(
      before.project,
      [{ op: 'event.patch', event: 'check', sets: { [wound]: value } }],
      'after'
    )
    return consequences(before, after, 'scope').filter((r) => r.previousState)
  }
  assert.deepEqual(dependencies('右臂伤'), [])
  assert.equal(dependencies('无伤').length, 1)
})

test('an unbound fact can be traced by its linked person without changing the dossier', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  b.history.steps[0].links[0].keys = [wound]
  const a = await edit([b, advance])
  assert.equal(a.consequences.pending, 1)
  const fixed = await edit([repair], { draft: a.draft })
  assert.equal(fixed.consequences.pending, 0)
  const actual = async (filter) => {
    let req = { ...fixed.consequences.read, ...filter, limit: 1 }
    const found = []
    do {
      const page = await read(req)
      found.push(...page.items.filter((r) => r.result?.key === wound))
      req = page.nextRead
    } while (req)
    return found
  }
  const event = 'awardEvent'
  assert.deepEqual((await actual({ event })).map((r) => [r.ref, r.linked]), [['character:p', true]])
  await assert.rejects(read({ ...fixed.consequences.read, refs: ['character:p', 'event:awardEvent'] }),
    /event.*awardEvent/)
  for (const filter of [{}, { beat: b.id }, { event }, { beat: b.id, event }]) {
    const rows = await actual({ ...filter, refs: ['character:p'] })
    assert.deepEqual(rows.map((r) => [r.ref, r.result.before, r.result.after]), [
      ['character:p', '无伤', '右臂伤']
    ])
  }
  assert.deepEqual(await actual({ refs: ['character:q'] }), [])
  assert.equal((await read({ draft: fixed.draft, refs: ['character:p'] })).results[0].data.state, undefined)
})

test('link evidence follows its exact scene and event, including when an old result is revoked', () => {
  const first = structuredClone(beat)
  delete first.attempt
  first.sources = ['event:cut', 'event:healed']
  for (const step of first.history.steps) {
    step.source = 'event:cut'
    step.links = [{ ref: 'character:p', role: '伤者', keys: [wound] }]
  }
  const other = structuredClone(first)
  other.id = 'other'
  other.history.order = 2
  for (const step of other.history.steps) delete step.links
  const p = ceremony()
  const before = applyBatch(p, [
    { op: 'event.put', item: { id: 'cut', at: 1, sets: { [wound]: '右臂伤' } } },
    { op: 'event.put', item: { id: 'healed', at: 2, sets: { [wound]: '无伤' } } },
    first, other, { op: 'advance', to: 2 }
  ], 'before')
  const refs = ['character:p']
  const effects = (rows, filter) => consequencePage(rows, filter, 0, 40).items
    .filter((r) => r.result?.key === wound || r.previous?.key === wound)
  const added = consequences(evaluate(p), before, 'scope')
  assert.equal(effects(added, { event: 'cut' }).length, 1)
  assert.equal(effects(added, { event: 'cut', beat: other.id }).length, 1)
  assert.equal(effects(added, { refs, beat: first.id, event: 'cut' }).length, 1)
  assert.deepEqual(effects(added, { refs, beat: other.id }), [])
  assert.deepEqual(effects(added, { refs, event: 'healed' }), [])
  const after = applyBatch(before.project, [
    { op: 'event.patch', event: 'cut', changes: { sets: {} } },
    { ...first, history: { ...other.history, order: 1 } }
  ], 'after')
  const removed = consequences(before, after, 'scope')
  assert.equal(effects(removed, { refs, beat: first.id })[0]?.previous?.after, '右臂伤')
  assert.deepEqual(effects(removed, { refs, beat: other.id }), [])
})

test('an unrelated binding or effect cannot invalidate another explicit key judgment', async (t) => {
  const location = { op: 'state.bind', ref: 'character:p', field: '位置', key: position }
  for (const fields of [[bindings[1]], [location], [bindings[1], location]]) {
    const { edit, read } = authorTools(t, ceremony())
    const b = structuredClone(beat)
    b.attempt.at = 2
    b.history.steps[0].links[0].keys = [wound]
    b.history.steps[1].links = [{ ref: 'character:p', role: '位置', keys: [position] }]
    const a = await edit([
      ...fields, { op: 'event.put', id: 'earlier', at: 1, sets: { [wound]: '右臂伤' } },
      b, { op: 'advance', to: 2 }
    ])
    const reviewed = a.consequences.samples.map(({ id, key }) => ({
      id, reason: key === wound ? '旧伤' : '仍在原地'
    }))
    const saved = await edit([], { draft: a.draft, checkpoint: { reviewed } })
    const changed = await edit([
      { op: 'event.patch', event: 'earlier', sets: { [wound]: '无伤' } }
    ], { draft: saved.draft })
    assert.deepEqual(changed.consequences.samples.map((s) => s.key), [wound])
    assert.equal(changed.consequences.reviewed, 1)
    const fixed = await edit([repair], { draft: changed.draft })
    assert.equal(fixed.consequences.pending, 0)
    const resumed = await read({ resume: true })
    assert.equal(resumed.consequences.reviewed, 1)
    const page = await read(resumed.consequences.reviewedRead)
    assert.deepEqual(page.items.map((r) => [r.key, r.reviewed]), [[position, '仍在原地']])
  }
})

test('the first edit of an old checkpoint preserves only still-supported keyed reasons', () => {
  const p = ceremony()
  const head = evaluate(p)
  const b = structuredClone(beat)
  b.history.steps[0].links[0].keys = [wound, position]
  const before = applyBatch(p, [...bindings, b, advance], 'legacy')
  // Captured from the same fixture and scope in 38e5eb1.
  const old = [
    { id: '29e5c299246608af5d00981e', reason: '旧伤' },
    { id: 'b5fcbd77d6108744b1f8e493', reason: '仍在原地' }
  ]
  const current = consequences(head, before, 'legacy', old)
  assert.equal(consequenceSummary(current, 'draft').reviewed, 2)
  const after = applyBatch(before.project, [repair], 'changed')
  const carry = (scope, notes, restore) => reviewCheckpoint(head, after, scope, notes, undefined, restore)
  const kept = carry('legacy', old, () => before)
  assert.deepEqual(kept, [{ id: current.find((r) => r.key === position).id, reason: '仍在原地' }])
  assert.deepEqual(carry('other', old, () => before), [])
  assert.deepEqual(carry('legacy', kept, () => assert.fail('no extra replay')), kept)
  assert.throws(() => reviewCheckpoint(head, after, 'legacy', kept, old), /已变化/)
})

test('unbound link keys invalidate only judgments whose prior evidence changed', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  b.attempt.at = 2
  b.history.steps[0].links[0].keys = [wound, position]
  const a = await edit([
    { op: 'event.put', id: 'earlier', at: 1, sets: { [wound]: '右臂伤' } },
    b,
    { op: 'advance', to: 2 }
  ])
  const judgments = a.consequences.samples.map(({ id, key }) => ({
    id, reason: key === wound ? '旧伤，无新伤' : '仍在原地'
  }))
  assert.equal(judgments.length, 2)
  const c = await edit([], { draft: a.draft, checkpoint: { reviewed: judgments } })
  assert.equal(c.consequences.pending, 0)
  const change = (value) => ({ op: 'event.patch', event: 'earlier', sets: { [wound]: value } })
  const d = await edit([change('无伤')], { draft: c.draft })
  assert.equal(d.consequences.pending, 1)
  assert.equal(d.consequences.reviewed, 1)
  assert.equal(d.consequences.samples[0].prior.value, '无伤')
  const page = await read({ ...d.consequences.read, event: 'awardEvent' })
  const evidence = page.items.find((x) => x.key === wound)
  assert.equal(evidence.before.find((s) => s.key === wound).source, 'init')
  assert.equal(page.items.find((x) => x.key === position).reviewed, '仍在原地')
  await assert.rejects(edit([], { draft: d.draft, checkpoint: { reviewed: judgments } }), /已变化/)
  assert.equal((await read({ draft: d.draft, refs: ['character:p'] })).results[0].data.state, undefined)
})

test('explicit key evidence also works in an unchanged scene, without applying a dossier binding', () => {
  const b = structuredClone(beat)
  b.attempt.at = 2
  b.history.steps[0].links[0].keys = [wound]
  const before = applyBatch(initial(), [
    { op: 'event.put', item: { id: 'earlier', at: 1 } },
    b, { op: 'advance', to: 2 }
  ], 'before')
  const after = applyBatch(before.project, [
    { op: 'event.patch', event: 'earlier', sets: { [wound]: '右臂伤' } }
  ], 'rewrite')
  const rows = consequences(before, after, 'scope')
  const dependency = rows.find((r) => r.previousState)
  assert.equal(dependency?.beat, 'award')
  assert.equal(dependency?.step, 'take')
  assert.equal(dependency?.previousState[0].value, '无伤')
  assert.equal(dependency?.before[0].value, '右臂伤')
  assert.equal(consequenceSummary(rows, 'x').pending, 0)
})

test('a shortened consequence keeps the requested fact among its prior values', async (t) => {
  const { edit, read } = authorTools(t, ceremony())
  const b = structuredClone(beat)
  b.attempt.at = 2
  b.history.steps[0].links[0].keys = [wound]
  const keys = Array.from({ length: 6 }, (_, i) => 'other-' + i)
  const value = '甲'.repeat(710)
  const other = keys.map((key) => ({
    op: 'state.bind', ref: 'character:p', field: key, key, values: [value, '乙']
  }))
  const result = await edit([
    ...other,
    ...bindings,
    { op: 'event.put', id: 'initial', at: 1, sets: Object.fromEntries(keys.map((key) => [key, value])) },
    b,
    { op: 'advance', to: 2 }
  ])
  const page = await read({ ...result.consequences.read, refs: ['character:p'], limit: 1 })
  const item = page.items[0]
  assert.ok(item.shortened)
  assert.ok(item.before.length <= 3)
  assert.equal(item.before.find((field) => field.key === item.key)?.value, '无伤')
  assert.equal(item.before.find((field) => field.key === item.key)?.source, 'init')
})
