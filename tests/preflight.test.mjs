import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { sessionContext, historyExample } from '../dist/dsh/authoring.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { dispatch } from '../dist/dsh/remote.js'
import { sceneCueIssues } from '../dist/project/sceneChecks.js'
import { sceneReview } from '../dist/application/preflight.js'
import { reviewed } from './preflight-fixture.mjs'

const entities = [
  { kind: 'character', name: '周叔', id: 'zhou' },
  { kind: 'character', name: '林岚', id: 'lan', aliases: ['小林'] },
  { kind: 'character', name: '裴宁', id: 'pei' },
  { kind: 'location', name: '寄存处', id: 'gate' }
]
function fixture(t) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('s', { ...blank('渡口'), entities })
  const book = db.bound('s')
  const tools = new Map()
  registerCompact({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, () => book, true)
  const call = async (name, args = {}) =>
    JSON.parse(
      await tools
        .get(name)
        .execute(JSON.parse(JSON.stringify(args)), { name, agent: { session: { id: 's' } }, callId: name })
    )
  const edit = (changes, draft) => call('world_edit', { changes, draft })
  const submit = (draft, input) => call('world_submit', { draft, ...input })
  const check = async (draft) => (await call('world_read', { draft, preflight: true })).preflightReport
  const run = (op, action = {}, session = 's') => dispatch(db, { session, action: { op, book, ...action } })
  const configure = (settings, base = 1) => run('authorSettings', { settings, base })
  return { db, book, run, call, edit, submit, check, configure }
}
const { beat, advance, adaptation, manuscript } = historyExample
const scene = (step) => ({ ...beat, history: { ...beat.history, steps: [step, ...beat.history.steps] } })
const mood = { kind: 'environment', id: 'mist', text: '林岚的房间里光线昏暗，门牌写着“休息”。' }
const note = { ...beat, history: { kind: 'note', format: 1, text: '他们在窗口道别。' } }
test('ambient checks distinguish actors, aliases, speech, static names and environmental sounds', async (t) => {
  const { db, book, edit, submit, check } = fixture(t)
  for (const [kind, text, actor] of [
    ['environment', '窗上挂着水珠。小林推开门。'],
    ['environment', '两人默默地走过空旷的长廊。'],
    ['environment', '窗外起雾。林岚叹了口气。'],
    ['sound', '林岚问道：“来了吗？”'],
    ['sound', '“明晚见。”'],
    ['environment', '走廊尽头，她缓缓低下头。'],
    ['sound', '雨敲在铁皮上。', 'lan']
  ]) {
    const r = await edit([scene({ ...mood, kind, text, actor }), advance])
    assert.equal(r.status, 'blocked')
    assert.match(r.validation.production[0].reason, /mist.*action.*dialogue/)
    assert.equal((await submit(r.draft)).request, null)
    await assert.rejects(check(r.draft), /validation/)
  }
  const clean = await edit([scene(mood), advance])
  assert.equal(clean.status, 'validated')
  for (const text of ['风把窗扇推开。', '远处有模糊的交谈声。', '林岚的脚步声由近及远。']) {
    const row = scene({ ...mood, kind: 'sound', text })
    assert.deepEqual(sceneCueIssues(blank(''), { entities, beats: [row] }), [])
  }
  const old = { ...scene({ ...mood, text: '林岚走进门。' }), version: '1' }
  assert.deepEqual(
    sceneCueIssues({ beats: [old] }, { entities, beats: [{ ...old, version: '2', title: '补标题' }] }),
    []
  )
  assert.equal(db.list().filter((r) => r.status === 'pending').length, 0)
  assert.equal(db.head(book).through, 0)
})

test('an edit receipt can authorize review without fetching the same report twice', async (t) => {
  const { edit, call, submit } = fixture(t)
  const one = await edit([beat, advance])
  assert.ok(one.preflight.ticket)
  const two = await edit([{ op: 'entity.patch', ref: 'character:pei', profile: { 动机: '上船' } }], one.draft)
  assert.notEqual(one.preflight.ticket, two.preflight.ticket)
  assert.equal((await call('world_read', { draft: one.draft })).preflight, undefined)
  const input = (r) => reviewed({ preflight: r.preflight.ticket, required: r.preflight.required })
  assert.equal((await submit(two.draft, input(one))).status, 'blocked')
  assert.equal((await submit(two.draft, { preflight: two.preflight.ticket })).status, 'blocked')
  assert.equal((await submit(two.draft, input(two))).status, 'pending')
})

test('preflight is explicit, latest-step only and shared by tool and author submission paths', async (t) => {
  const { db, book, edit, call, submit, check, run } = fixture(t)
  const r = await edit([beat, advance])
  const task = r.draft.split('@')[0]
  assert.equal(r.status, 'validated')
  assert.deepEqual(r.preflight.required, ['offstage', 'relations', 'effects'])
  assert.equal(r.preflight.details, undefined)
  assert.match(r.next, /preflight:true/)
  assert.equal((await submit(r.draft)).status, 'blocked')
  assert.throws(() => run('taskSubmit', { task, step: 1 }), /复核/)
  for (const args of [
    { preflight: true },
    { draft: r.draft, preflight: false },
    { draft: r.draft, preflight: true, actor: 'zhou' },
    { preflight: true, draft: r.draft, mode: 'reader' }
  ])
    await assert.rejects(call('world_read', args))
  const first = await check(r.draft)
  assert.equal(first.preflight, r.preflight.ticket)
  assert.equal(first.details.outside[0].id, 'pei')
  assert.deepEqual(first.details.recordOnly, ['close'])
  const input = reviewed(first)
  for (const reason of ['无', '已检查无问题', '关系与态度本轮没有变化', '本场无变化，无需更新']) {
    assert.equal((await submit(r.draft, { ...input, relations: reason })).status, 'blocked', reason)
  }
  assert.equal((await submit(r.draft, { ...input, effects: input.offstage })).status, 'blocked')
  const next = await edit(
    [{ op: 'entity.patch', ref: 'character:pei', profile: { 动机: '等待末班船' } }],
    r.draft
  )
  assert.equal((await submit(next.draft, input)).status, 'blocked')
  await assert.rejects(check(r.draft), /最新/)
  const actual = run('taskPreflight', { task, step: 2 })
  assert.notEqual(first.preflight, actual.preflight)
  assert.equal(db.list().length, 1)
  const pending = await submit(next.draft, reviewed(actual))
  assert.equal(pending.status, 'pending')
  assert.equal((await submit(next.draft)).request, pending.request)
  assert.equal(
    run('card', { call: 'world_submit', request: pending.request }).reviewNotes.effects,
    input.effects
  )
  assert.equal(db.head(book).through, 0)
  assert.ok(db.trace(book).some((x) => x.source === '送审前复核'))
  run('decide', { request: pending.request, approve: false })
  const third = await edit(
    [{ op: 'entity.patch', ref: 'character:pei', profile: { 动机: '等候返航' } }],
    next.draft
  )
  const args = { task, step: third.step }
  assert.throws(() => run('taskSubmit', { ...args, ...reviewed(actual) }), /复核/)
  const saved = run('taskSubmit', { ...args, ...reviewed(run('taskPreflight', args)) })
  assert.equal(run('read', saved).reviewNotes.relations, input.relations)
  run('decide', { request: saved.request, approve: true })
  assert.equal(db.head(book).through, 8)
})
test('preflight distinguishes a static tie and a named track from effective changes and delivered messages', async (t) => {
  const { db, book, edit, check, submit, run } = fixture(t)
  const edge = {
    op: 'relation.put',
    id: 'keeper',
    from: 'character:lan',
    to: 'character:zhou',
    label: '委托保管'
  }
  const thread = { op: 'entity.put', kind: 'thread', id: 'late', name: '末班船' }
  const late = { ...beat, threads: ['正文', 'late'] }
  const r = await edit([thread, edge, late, advance])
  const first = await check(r.draft)
  assert.deepEqual(first.required, ['offstage', 'relations', 'effects'])
  assert.equal(first.untimed, 1)
  assert.equal(first.idle, 1)
  assert.equal(first.details.threads[0].id, 'late')
  const next = await edit(
    [
      { op: 'remove', type: 'relation', id: 'keeper' },
      { ...edge, id: 'trust', event: 'close' },
      { op: 'domain.set', key: '柜门', values: ['开', '关'] },
      {
        op: 'event.put',
        item: { ...beat.attempt, sets: { 柜门: '关' }, messages: [{ to: 'pei', via: '铃声', delay: 2 }] }
      }
    ],
    r.draft
  )
  const proof = await check(next.draft)
  assert.deepEqual(proof.required, ['offstage'])
  assert.equal(proof.relations, 1)
  assert.equal(proof.effects, 1)
  assert.equal(proof.delivered, 0)
  assert.equal(proof.offstage, 0)
  assert.equal(proof.progressed, 1)
  assert.equal(proof.idle, 0)
  assert.equal((await submit(next.draft)).status, 'blocked')
  const sent = await submit(next.draft, reviewed(proof))
  run('decide', { request: sent.request, approve: true })
  const mail = await edit([{ op: 'advance', to: 10 }])
  assert.equal((await check(mail.draft)).delivered, 1)
  assert.equal(db.head(book).through, 8)
  assert.equal(sceneReview(db.head(book), db.head(book)), undefined)
})
test('follow is opt-in and scoped, freezes at task creation, and needs a live quotation in the chosen view', async (t) => {
  const { db, book, edit, run, configure, submit, check } = fixture(t)
  const settings = { follow: true, perspective: 'character', actor: 'lan' }
  assert.equal(run('state').authorSettings.follow, false)
  assert.throws(() => configure({ ...settings, actor: 'absent' }), /人物/)
  assert.throws(() => configure(settings, 0), /版本/)
  assert.deepEqual(configure(settings).settings, settings)
  assert.match(sessionContext(db, 's'), /自动跟随.*lan/)
  db.bind('another', book)
  assert.equal(db.authorSettings('another', book).follow, false)
  assert.equal(db.authorSettings('s', 'other-line').follow, false)
  assert.equal(db.head(book).through, 0)
  const r = await edit([beat, advance])
  const follow = r.validation.follow
  assert.equal(r.status, 'blocked')
  assert.deepEqual(follow.plan.picks, adaptation.picks)
  assert.equal(follow.plan.pov, 'lan')
  assert.doesNotMatch(JSON.stringify(follow), /膝盖|knee/)
  configure({ ...settings, follow: false })
  assert.equal((await submit(r.draft)).status, 'blocked')
  const planned = await edit([adaptation], r.draft)
  assert.equal(planned.validation.follow.unit, 'hear')
  const written = await edit([{ ...manuscript, uses: undefined }], planned.draft)
  assert.equal(written.status, 'blocked')
  const done = await edit([{ op: 'work.write', unit: 'hear', uses: manuscript.uses }], written.draft)
  assert.equal(done.status, 'validated')
  assert.equal(done.validation.follow.remaining, 0)
  run('decide', {
    request: (await submit(done.draft, reviewed(await check(done.draft)))).request,
    approve: true
  })
  assert.equal(db.head(book).project.passages.length, 1)
  assert.equal(db.authorSettings('s', book).follow, false)
})

test('follow covers every enacted main scene, leaves private scenes alone, and never grants access to unmatched facets', async (t) => {
  const { edit, configure, call } = fixture(t)
  configure({ follow: true, perspective: 'character', actor: 'lan' })
  const next = {
    ...beat,
    id: 'later',
    title: '离开窗口',
    history: { ...beat.history, order: 3 },
    attempt: { ...beat.attempt, id: 'walk', at: 9 }
  }
  const hidden = {
    ...next,
    id: 'inside',
    threads: ['drawer'],
    history: { ...beat.history, order: 4 },
    attempt: { ...beat.attempt, id: 'lock', at: 10 }
  }
  const future = {
    ...next,
    id: 'tomorrow',
    history: { ...beat.history, stage: 'draft', order: 5 },
    attempt: { ...beat.attempt, id: 'open', at: 20 }
  }
  const r = await edit([
    { op: 'entity.put', kind: 'thread', id: 'drawer', name: '抽屉' },
    beat,
    next,
    hidden,
    future,
    { op: 'advance', to: 10 }
  ])
  assert.deepEqual(r.validation.follow.missing, ['window', 'later'])
  const plan = {
    ...adaptation,
    at: 9,
    beats: ['window', 'later'],
    picks: [...adaptation.picks, { ...adaptation.picks[0], beat: 'later' }]
  }
  const done = await edit([plan, manuscript], r.draft)
  assert.deepEqual(done.validation.follow.missing, ['later'])
  assert.equal(done.status, 'blocked')
  const draft = await edit([{ ...manuscript, draft: true }], done.draft)
  assert.equal(draft.validation.follow.remaining, 2)
  const final = await edit(
    [
      {
        ...manuscript,
        paragraphs: ['窗里咚的一声。', '窗后又响了一下。'],
        uses: [...manuscript.uses, { pick: 1, row: 2, quote: '又响了一下' }]
      }
    ],
    draft.draft
  )
  assert.equal(final.validation.follow.remaining, 0)
  assert.equal(final.status, 'validated', JSON.stringify(final.validation))
  const changed = await edit(
    [{ op: 'passage.write', id: 'hear-1', chapter: '取件窗', text: '柜台传来一声轻响。' }],
    final.draft
  )
  assert.deepEqual(changed.validation.follow.missing, ['window'])
  assert.equal(changed.status, 'blocked')
  configure({ follow: true, perspective: 'external' })
  const home = await call('world_read')
  assert.deepEqual(home.script.manuscriptFollow, { view: 'external' })
  const missing = await edit([beat, advance])
  assert.equal(missing.status, 'blocked')
  assert.equal(missing.validation.follow.plan, undefined)
  assert.match(missing.next, /beat.step.*scope:external/)
  assert.doesNotMatch(JSON.stringify(missing.validation.follow), /knee|knock|抽屉/)
})
test('follow and persistent delivery requirements spare settings, unadapted notes, and manuscript-only backfill', async (t) => {
  const { db, book, edit, configure, run, submit, check } = fixture(t)
  configure({ follow: true, perspective: 'external' })
  const setup = await edit([{ op: 'entity.patch', ref: 'character:lan', profile: { 动机: '取信' } }])
  assert.equal(setup.status, 'validated')
  assert.equal(setup.preflight, undefined)
  const outline = await edit([note, advance])
  assert.equal(outline.status, 'validated')
  assert.equal(outline.validation.follow, undefined)
  configure({ follow: true, perspective: 'external', complete: true })
  assert.equal((await edit([note, advance])).status, 'blocked')
  const noFollow = { follow: false, perspective: 'external' }
  configure(noFollow)
  const old = await edit([beat, advance])
  run('decide', {
    request: (await submit(old.draft, reviewed(await check(old.draft)))).request,
    approve: true
  })
  configure({ follow: true, perspective: 'external' }, 2)
  const adaptationOnly = await edit([adaptation, manuscript])
  assert.equal(adaptationOnly.validation.follow, undefined)
  assert.equal(adaptationOnly.preflight, undefined)
  assert.equal((await submit(adaptationOnly.draft)).status, 'pending')
  assert.equal(db.head(book).through, 8)
})

test('an actor who appeared earlier is a candidate again after the main scene cuts away', async (t) => {
  const { edit, check } = fixture(t)
  const change = { op: 'entity.patch', ref: 'character:lan', profile: { 目标: '在末班船前取回信件' } }
  const later = {
    ...beat,
    id: 'later',
    title: '独自关窗',
    attempt: { id: 'alone', at: 9, actor: 'zhou' },
    cast: [],
    history: {
      ...beat.history,
      order: 3,
      present: ['zhou'],
      silent: true,
      steps: [{ id: 'turn', kind: 'action', actor: 'zhou', text: '周叔转身拉上窗闩。' }]
    }
  }
  const start = await edit([change, beat, later, { op: 'advance', to: 9 }])
  const report = await check(start.draft)
  const lan = report.details.outside.find((r) => r.id === 'lan')
  assert.equal(lan.lastSeen, 8)
  assert.equal(lan.goal, '在末班船前取回信件')
  assert.ok(!report.details.outside.some((r) => r.id === 'zhou'))
  const simultaneous = await edit(
    [
      {
        ...later,
        id: 'pier',
        attempt: { id: 'outside', at: 9, actor: 'lan' },
        history: {
          ...later.history,
          order: 4,
          present: ['lan'],
          steps: [{ id: 'walk', kind: 'action', actor: 'lan', text: '林岚走向栈桥。' }]
        }
      }
    ],
    start.draft
  )
  assert.deepEqual(
    (await check(simultaneous.draft)).details.outside.map((r) => r.id),
    ['pei']
  )
})

test('a follow-up edit can resolve all review topics with actual offstage action, a timed relation and a delivery', async (t) => {
  const { edit, check, submit, run, db, book } = fixture(t)
  const start = await edit([beat, advance])
  const first = await check(start.draft)
  const result = await edit(
    [
      { op: 'entity.put', kind: 'thread', id: 'boat', name: '末班船' },
      { op: 'domain.set', key: '汽笛', values: ['停', '响'] },
      {
        op: 'beat.put',
        id: 'pier',
        title: '催船',
        threads: ['boat'],
        intent: '叫人上船',
        choice: '鸣笛',
        stakes: '会有人迟到吗',
        history: { kind: 'note', format: 1, text: '裴宁在栈桥鸣笛。' },
        attempt: { id: 'siren', actor: 'pei', at: 7, sets: { 汽笛: '响' } }
      },
      {
        op: 'event.put',
        item: { ...beat.attempt, messages: [{ to: 'lan', via: '窗口', memory: { note: '明早再来。' } }] }
      },
      {
        op: 'relation.put',
        id: 'keep',
        from: 'character:lan',
        to: 'character:zhou',
        event: 'close',
        label: '托管'
      }
    ],
    start.draft
  )
  const report = await check(result.draft)
  assert.deepEqual(report.required, [])
  assert.deepEqual(report.details.offstage, ['siren'])
  assert.deepEqual(report.details.progressed, ['boat'])
  assert.equal(report.details.deliveries[0].name, '林岚')
  assert.equal(report.relations, 1)
  assert.equal(report.details.signals[0].name, '林岚')
  assert.equal((await submit(result.draft, reviewed(first))).status, 'blocked')
  const sent = await submit(result.draft, { preflight: report.preflight })
  assert.equal(sent.status, 'pending')
  assert.deepEqual(db.reviewNotes(sent.request), {})
  assert.equal(db.head(book).through, 0)
  run('decide', { request: sent.request, approve: true })
  assert.equal(db.head(book).through, 8)
})
