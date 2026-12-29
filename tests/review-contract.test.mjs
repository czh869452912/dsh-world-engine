import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fixture as goFixture } from './go-fixture.mjs'
import { authorTools } from './world-tools-fixture.mjs'
import { dispatch } from '../dist/dsh/remote.js'
import { sourceDomain } from '../dist/dsh/sources.js'
import { digest } from '../dist/project/digest.js'
import { blank } from '../dist/project/schema.js'
import { mergeProjects } from '../dist/project/merge.js'

const claim = (id, fields = {}) => ({ op: 'claim.put', id, text: id, ...fields })
const api =
  ({ db, book }, session = 'author') =>
  (op, fields = {}) =>
    dispatch(db, { session, action: { op, book, ...fields } })
const coordinates = (draft) => ({ task: draft.split('@')[0], step: Number(draft.split('@')[1]) })

test('conflicts show the first different leaf, page the exact revision, and disallow stale choices', () => {
  const initial = blank('河岸')
  const mk = (text, version = 'v1') => ({
    ...initial,
    claims: [{ id: 'gate', text, status: 'reported', supports: [{ source: 'book', locator: 'L3', version }] }]
  })
  const prefix = '🏮白塔。'.repeat(880)
  const base = mk(prefix + '未定'),
    a = mk(prefix + '向北'),
    b = mk(prefix + '向南')
  const [c] = mergeProjects(base, a, b).conflicts
  assert.deepEqual(c.field, ['text'])
  assert.match(c.local, /向北/)
  assert.match(c.incoming, /向南/)
  assert.ok(c.local.length < 480)
  const read = (page) => mergeProjects(base, a, b, {}, { key: c.key, page }).detail
  const content = Array.from({ length: read(0).pages }, (_, i) => read(i).incoming.content).join('')
  assert.deepEqual(JSON.parse(content), b.claims[0])
  assert.throws(() => mergeProjects(base, a, mk(prefix + '向西'), { [c.key]: 'incoming' }), /变化/)
  const [v] = mergeProjects(base, mk('相同', 'v2'), mk('相同', 'v3')).conflicts
  assert.deepEqual(v.field, ['supports', '0', 'version'])
  assert.equal(v.local, 'v2')
  assert.equal(v.incoming, 'v3')
  assert.equal(mergeProjects(base, a, initial).conflicts[0].incoming, undefined)
  const repeated = '白'.repeat(500)
  const [suffix] = mergeProjects(base, mk(repeated), mk(repeated + '白')).conflicts
  assert.notEqual(suffix.local, suffix.incoming)
  assert.equal(suffix.marks.local.start, suffix.marks.local.end)
  const sequence = (...ids) => ({ ...initial, passages: ids.map((id) => ({ id })) })
  const versions = [sequence('a', 'b', 'c'), sequence('b', 'a', 'c'), sequence('a', 'c', 'b')]
  const [order] = mergeProjects(...versions).conflicts
  assert.deepEqual(order.path, ['passages', '(order)', 'sequence'])
  assert.deepEqual([order.local, order.incoming], ['b', 'a'])
  assert.deepEqual(
    mergeProjects(...versions, { [order.key]: 'incoming' }).project.passages,
    versions[2].passages
  )
})

test('directory, step, recovery, proposal and chat recheck a replaced, missing and restored source', async (t) => {
  const path = mkdtempSync(join(tmpdir(), 'source-review-'))
  t.after(() => rmSync(path, { recursive: true, force: true }))
  const file = join(path, 'book.txt')
  const quote = '林岚听见了钟声。'
  writeFileSync(file, quote)
  const a = authorTools(t, blank('钟声'))
  const act = api(a)
  a.db.registry.register(sourceDomain(JSON.stringify({ book: file })))
  const [caps] = await a.read({ capabilities: ['source.quotes'] })
  const { version, source } = caps.resources[0]
  assert.deepEqual(caps.checkExamples, [{ kind: 'source.quotes', source, version, ids: ['heard'] }])
  const { draft } = await a.edit(
    [claim('heard', { supports: [{ source, version, locator: 'L1', quote }] })],
    {
      objective: '核对原文',
      checkpoint: { next: '读回信' },
      checks: [{ kind: 'source.quotes', source, version, ids: ['heard'] }]
    }
  )
  async function check(status) {
    const report = act('task', coordinates(draft))
    assert.equal(report.status, status)
    assert.equal((await a.read({ tasks: true })).results[0].status, status)
    assert.equal((await a.read({ resume: true })).status, status)
    assert.equal((await a.read()).drafts[0].status, status)
    const listing = act('taskPage', { base: 1, filter: 'all', query: '', offset: 0 }).rows[0]
    assert.equal(listing.assessment, 'current')
    assert.equal(!!listing.passed, status === 'validated')
    assert.ok(listing.savedPassed)
  }
  await check('validated')
  const state = (stamp) => dispatch(a.db, { session: 'author', action: { op: 'state', stamp } })
  const initial = state()
  assert.equal(state(initial.stamp).unchanged, true)
  const token = a.db.changeToken()
  writeFileSync(file, quote + '修改')
  assert.notEqual(a.db.changeToken(), token)
  const refreshed = state(initial.stamp)
  assert.equal(refreshed.tasks[0].passed, 0)
  assert.equal(refreshed.liveDraft.passed, 0)
  assert.equal((await a.read({ tasks: true, query: 'validated' })).total, 0)
  assert.equal((await a.read({ tasks: true, query: 'blocked' })).total, 1)
  await check('blocked')
  unlinkSync(file)
  await check('blocked')
  writeFileSync(file, quote)
  await check('validated')
  const { request } = await a.invoke('world_submit', { draft }, 'review')
  const card = () => dispatch(a.db, { session: 'author', action: { op: 'card', call: 'review', request } })
  for (const state of ['version-mismatch', 'unverified', undefined]) {
    if (state === 'version-mismatch') writeFileSync(file, '变更')
    else if (state) unlinkSync(file)
    else writeFileSync(file, quote)
    const result = card().deliveryChecks[0]
    assert.deepEqual(result, act('read', { request }).deliveryChecks[0])
    assert.equal(result.state, state)
    if (state) assert.throws(() => a.db.decide(request, true), /未通过/)
  }
  assert.equal(a.db.decide(request, true).status, 'accepted')
})

test('other session can inspect, cannot advance or submit, and an author copy has independent grants', async (t) => {
  const a = authorTools(t, blank('交接'))
  const first = await a.edit([claim('A')], {
    checkpoint: { next: '读信' },
    checks: [{ kind: 'coverage', refs: ['claim:A'] }]
  })
  a.db.bind('other', a.book)
  const b = authorTools(null, undefined, 'other', a.db)
  const act = api(a, 'other')
  assert.equal(act('task', coordinates(first.draft)).readOnly, true)
  assert.equal((await b.read()).drafts[0].access, 'read-only')
  await assert.rejects(b.edit([claim('B')], { draft: first.draft }), /其他会话/)
  await assert.rejects(b.submit(first.draft), /其他会话/)
  assert.throws(() => act('taskSubmit', coordinates(first.draft)), /其他会话/)
  const copy = act('taskControl', { ...coordinates(first.draft), command: 'copy' })
  const resume = await b.read({ task: copy.task })
  assert.equal(resume.validation.results.length, 1)
  const second = await b.edit([claim('C')], { draft: resume.draft, checkpoint: { next: '另查' } })
  assert.equal(second.step, 2)
  await assert.rejects(b.submit(second.draft), /保留草稿/)
  assert.equal((await a.read({ resume: true })).draft, first.draft)
  assert.equal(a.db.head(a.book).project.claims, undefined)
})

test('same objective requires author selection, retained through edits and compaction, completion stays visible', async (t) => {
  const goal = {
    id: 'host',
    objective: '复核两章',
    phase: 'active',
    revision: 1,
    activation: 'armed',
    roundsStarted: 1,
    maxGoalRounds: 4
  }
  const a = authorTools(t, blank('多稿'), 'author', undefined, { goals: { get: () => goal } })
  const act = api(a)
  const first = await a.edit([claim('A')], { objective: '稿甲', checkpoint: { next: '复核' } })
  const next = await a.edit([claim('B')], {
    objective: '稿乙',
    fromDraft: first.draft,
    checkpoint: { next: '再查' }
  })
  const home = await a.read()
  assert.deepEqual(home.nextRead, { resume: true })
  const conflict = await a.read(home.nextRead)
  assert.equal(conflict.selection, 'required')
  assert.equal(conflict.draft, undefined)
  assert.equal(conflict.candidates.length, 2)
  assert.equal(conflict.candidates[0].fromDraft, first.draft)
  assert.equal(conflict.candidates[0].planned, '再查')
  act('taskControl', { ...coordinates(first.draft), command: 'select' })
  a.turn(1)
  await a.edit([claim('C')], { draft: next.draft })
  a.turn(2, { kind: 'notice' })
  assert.equal((await a.read({ resume: true })).draft, first.draft)
  act('taskControl', { ...coordinates(first.draft), command: 'pause' })
  await assert.rejects(a.edit([claim('X')], { draft: first.draft }), /暂停/)
  act('taskControl', { ...coordinates(first.draft), command: 'resume' })
  const edit = await a.edit([claim('D')], { draft: first.draft })
  assert.equal((await a.read({ resume: true })).draft, edit.draft)
  const earlier = await a.read({ draft: first.draft })
  assert.deepEqual(earlier.nextRead, { draft: edit.draft })
  assert.equal((await a.read(earlier.nextRead)).draft, edit.draft)
  goal.phase = 'complete'
  const end = await a.read({ resume: true })
  assert.equal(end.hostGoal.phase, 'complete')
  assert.equal(end.readOnly, true)
  assert.equal(end.acceptance.readOnly, true)
  assert.equal(end.acceptance.submission, 'unavailable')
  assert.match(end.next, /已完成/)
})

test('author opinion is tied to both sides of a disagreement and never certifies the story', async (t) => {
  const a = authorTools(t, blank('口供'))
  const act = api(a)
  const start = await a.edit([
    claim('A'),
    claim('B', { status: 'hypothesis', counters: [{ ref: 'claim:A' }] })
  ])
  const changed = await a.edit([{ op: 'claim.patch', id: 'B', changes: { status: 'confirmed' } }], {
    draft: start.draft
  })
  assert.equal(changed.validation.claims.total, 1)
  const target = coordinates(changed.draft)
  const page = (scope = 'all', current = target) =>
    act('evidencePage', { target: current, scope, query: '', offset: 0 })
  const version = page('review').rows[0].report.evidenceVersion
  const opinion = { target, id: 'B', version, note: '保留证人之间的分歧，留给作者处理' }
  act('claimOpinion', opinion)
  assert.equal(page('review').matched, 0)
  assert.equal((await a.read({ draft: changed.draft })).validation.claims, undefined)
  const update = { op: 'claim.patch', id: 'A', changes: { text: '第二份供词' } }
  const paths = (
    await a.simulate({
      draft: changed.draft,
      until: 2,
      paths: [
        { id: 'keep', changes: [] },
        { id: 'change', changes: [update] }
      ]
    })
  ).paths
  assert.equal(paths[0].reviewDelta.remaining, 0)
  assert.equal(paths[0].claims, undefined)
  assert.equal(paths[1].reviewDelta.added.items[0].id, 'B')
  assert.equal(
    (await a.simulate({ draft: changed.draft, until: 2, assumptions: [update] })).reviewDelta.added.total,
    1
  )
  const saved = page().rows.find((r) => r.claim.id === 'B')
  assert.equal(saved.report.decision.note, opinion.note)
  assert.equal(saved.report.decision.revision, changed.draft)
  assert.equal(a.db.head(a.book).project.claims, undefined)
  const next = await a.edit([{ op: 'claim.patch', id: 'A', changes: { text: '第二份供词' } }], {
    draft: changed.draft
  })
  assert.equal(next.validation.claims.total, 1)
  assert.equal(page('review', coordinates(next.draft)).matched, 1)
  assert.throws(() => act('claimOpinion', opinion), /变化/)
  assert.throws(() => act('claimOpinion', { ...opinion, target: coordinates(next.draft) }), /变化/)
})

test('long condition has the same pointer on resume and Web, zero conditions are explicit', async (t) => {
  const a = authorTools(t, blank('核验'))
  const receipt = await a.edit([claim('A')], { checkpoint: { open: ['缺少第二章'] } })
  assert.equal(receipt.acceptance.coverage, 'unregistered')
  assert.match(receipt.next, /未登记验收条件/)
  const refs = Array.from({ length: 1000 }, (_, i) => 'claim:' + i)
  const start = await a.edit([claim('B')], {
    checks: [{ kind: 'coverage', refs }],
    checkpoint: { next: '核对' }
  })
  const result = start.validation.results[0]
  const web = api(a)('task', coordinates(start.draft))
  const recovery = await a.read({ resume: true })
  assert.equal(recovery.validation.results[0].check.count, 1000)
  assert.deepEqual(recovery.validation.results[0].read, result.read)
  assert.deepEqual(web.validation.results[0].read, result.read)
  assert.ok(!JSON.stringify(web).includes('claim:997'))
  assert.equal(
    api(a)('checkPage', { ...coordinates(start.draft), offset: 980, check: 0 }).result.check.refs.at(-1),
    'claim:999'
  )
})

test('new agents discover inactive checks and can recover by the original input path', async (t) => {
  const a = authorTools(t, blank('初次使用'))
  const evidence = (await a.read({ capabilities: [] })).find((d) => d.id === 'evidence')
  assert.ok(evidence.checks.includes('coverage'))
  const [help] = await a.read({ capabilities: ['claim.put', 'coverage'] })
  const failure = async (task) => {
    let caught
    try {
      await task
    } catch (e) {
      caught = e
    }
    assert.ok(caught, 'expected a rejected input')
    return JSON.parse(caught.message.split('\n').at(-1))
  }
  const invalid = claim('wrong', { status: 'sure' })
  const flat = await failure(a.edit([invalid]))
  assert.equal(flat.path, 'changes.0.status')
  assert.equal(flat.saved, false)
  assert.equal((await a.read(flat.read))[0].id, 'evidence')
  const { op, ...item } = invalid
  assert.equal((await failure(a.edit([{ op, item }]))).path, 'changes.0.item.status')
  assert.equal((await a.read()).drafts.length, 0)
  const result = await a.edit([help.inputs[0].example], { checks: help.checkExamples })
  assert.equal(result.validation.ok, true)
  const batch = await failure(a.query({ batch: [{ type: 'claim' }, { draft: result.draft }] }))
  assert.equal(batch.index, 1)
  assert.equal((await a.query(batch.example)).batch.length, 1)
  const mixed = await failure(a.read({ resume: true, refs: ['claim:heard'] }))
  assert.equal(mixed.code, 'incompatible_read')
  assert.equal((await a.read(mixed.read)).draft, result.draft)
})

test('author mandate limits editing and submission and is never delegated with a read', async (t) => {
  const a = authorTools(t, blank('委托'))
  const act = api(a)
  const set = (value) => act('mandate', { value, base: 1 })
  set({ mode: 'read', objective: '私有说明', stop: '原文不全时停下', rounds: 3 })
  assert.equal((await a.read()).mandate.rounds, 3)
  await assert.rejects(a.edit([claim('X')]), /仅限查阅/)
  set({ mode: 'draft', objective: '私有说明' })
  const first = await a.edit([claim('A')])
  assert.equal(first.acceptance.submission, 'unavailable')
  set(null)
  await assert.rejects(a.submit(first.draft), /草稿/)
  a.db.bind('reader', a.book)
  const b = authorTools(null, undefined, 'reader', a.db)
  const view = await b.read({ draft: first.draft })
  assert.equal(view.acceptance.readOnly, true)
  assert.equal(view.acceptance.mandate, undefined)
  assert.doesNotMatch(JSON.stringify(view), /私有说明/)
  await assert.rejects(b.edit([claim('Y')], { fromDraft: first.draft }), /其他会话/)
  act('taskControl', { command: 'review', ...coordinates(first.draft) })
  set({ mode: 'read' })
  const recovered = await a.read({ resume: true })
  assert.equal(recovered.readOnly, true)
  assert.match(recovered.next, /查阅/)
  await assert.rejects(a.edit([claim('Y')], { draft: first.draft }), /仅限查阅/)
  set(null)
  assert.equal((await a.read({ draft: first.draft })).acceptance.submission, 'authorized')
  assert.equal((await a.submit(first.draft)).status, 'pending')
  assert.equal(a.db.head(a.book).project.claims, undefined)
})

test('a trial compares unresolved evidence and saves a verified draft once without affecting its source', async (t) => {
  const a = authorTools(t, blank('候选'))
  const act = api(a)
  const start = await a.edit([claim('A'), claim('B', { counters: [{ ref: 'claim:A' }] })], {
    checks: [{ kind: 'coverage', refs: ['claim:B'] }]
  })
  const paths = [
    {
      id: '保留',
      changes: [{ op: 'claim.put', item: { id: 'C', text: '另一说', counters: [{ ref: 'claim:A' }] } }]
    },
    { id: '另解', changes: [{ op: 'claim.patch', id: 'B', changes: { counters: [] } }] }
  ]
  const report = await a.simulate({ draft: start.draft, until: 2, paths })
  const [one, two] = report.paths
  assert.equal(one.reviewDelta.added.total, 1)
  assert.equal(two.reviewDelta.resolved.total, 1)
  assert.equal((await a.read({ tasks: true })).total, 1)
  const recipe = { ...one.recipe, draft: start.draft, name: one.id, source: report.source }
  const save = () => act('trialDraft', { recipe })
  assert.throws(() => act('trialDraft', { recipe: { ...recipe, proof: 'wrong' } }), /试演已变化/)
  const saved = save()
  assert.deepEqual(save(), saved)
  const copy = await a.read({ task: saved.task })
  assert.equal(copy.derivedFrom.checks, 1)
  assert.equal(copy.acceptance.submission, 'unavailable')
  assert.equal(copy.validation.claims, 2)
  assert.equal((await a.read({ draft: start.draft })).validation.claims.total, 1)
  assert.equal(a.db.head(a.book).through, 0)
  const single = await a.simulate({
    draft: start.draft,
    until: 2,
    assumptions: [{ op: 'remove', type: 'claim', id: 'B' }]
  })
  assert.equal(single.reviewDelta.removed.total, 1)
  assert.equal(single.reviewDelta.resolved.total, 0)
})

test('a handoff reads the exact proposal and author opinion in selected order, excluding character and foreign reads', async (t) => {
  const a = authorTools(t, blank('核对'))
  const act = api(a)
  const draft = await a.edit([claim('A'), claim('B', { counters: [{ ref: 'claim:A' }] })])
  const proposal = await a.submit(draft.draft)
  const target = { request: proposal.request }
  const row = act('evidencePage', { target, scope: 'review', query: '', offset: 0 }).rows[0]
  const version = row.report.evidenceVersion
  act('claimOpinion', { target, id: 'B', version, note: '保留两份证词' })
  const read = { ...target, refs: ['claim:B', 'claim:A'] }
  const receipt = await a.read(read)
  assert.equal(receipt.readOnly, true)
  assert.equal(receipt.evidence[0].ref, 'claim:B')
  assert.equal(receipt.evidence[0].evidenceVersion, version)
  assert.equal(receipt.evidence[0].decision.note, '保留两份证词')
  assert.equal(receipt.evidence[0].needsReview, false)
  assert.equal(receipt.results[0].data.text, 'B')
  assert.equal(
    (await a.read({ draft: draft.draft, refs: read.refs })).evidence[0].decision.note,
    '保留两份证词'
  )
  await assert.rejects(a.read({ ...read, actor: 'lan' }))
  await assert.rejects(a.read({ ...target, refs: ['event:secret'] }))
  const b = authorTools(null, blank('另一本'), 'other', a.db)
  await assert.rejects(b.read(read), /本书/)
  assert.equal(a.db.head(a.book).project.claims, undefined)
})

test('shelf restrictions survive a rolled back first draft and attach to the first book only', async (t) => {
  const a = authorTools(t)
  const set = (value) => dispatch(a.db, { session: 'author', action: { op: 'mandate', value, base: 0 } })
  set({ mode: 'read', objective: '先查证' })
  const home = await a.read()
  assert.equal(home.mandate.objective, '先查证')
  assert.doesNotMatch(home.next, /world_edit/)
  await assert.rejects(a.edit([claim('new')]), /仅限查阅/)
  assert.ok(!a.db.bound('author'))
  set({ mode: 'draft', objective: '只存草稿' })
  await assert.rejects(a.edit([claim('X', { status: 'bad' })]))
  assert.ok(!a.db.bound('author'))
  assert.equal((await a.read()).mandate.mode, 'draft')
  const draft = await a.edit([claim('new')])
  assert.equal(draft.acceptance.mandate.mode, 'draft')
  assert.equal((await a.read()).mandate.mode, 'draft')
  assert.equal(a.db.access.terms('', 'author'), undefined)
  assert.throws(() => set({ mode: 'review' }), /变化/)
  await assert.rejects(a.submit(draft.draft), /草稿/)
  const b = authorTools(null, blank('旧稿'), 'reader', a.db)
  const c = authorTools(null, undefined, 'new reader', a.db)
  dispatch(a.db, { session: 'new reader', action: { op: 'mandate', base: 0, value: { mode: 'read' } } })
  a.db.bind('new reader', b.book)
  await assert.rejects(c.edit([claim('other')]), /仅限查阅/)
})

test('Go reviews disable approval after the author replaces a cited work and recover on restore', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'go-source-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const { db, tap, text } = goFixture(t)
  const filename = join(dir, 'letter.txt')
  const quote = '信里没有提到钟声。'
  writeFileSync(filename, quote)
  db.registry.register(sourceDomain(JSON.stringify({ letter: filename })))
  const a = authorTools(null, blank('证词'), 'a', db)
  const { version, source } = (await a.read({ capabilities: ['source.quotes'] }))[0].resources[0]
  const draft = await a.edit([claim('letter', { supports: [{ source, version, quote, locator: 'L1' }] })], {
    objective: '核对来信',
    checks: [{ kind: 'source.quotes', source, version, ids: ['letter'] }]
  })
  const pending = await a.submit(draft.draft)
  tap('核对来信')
  assert.match(text(), /采纳本稿/)
  writeFileSync(filename, '替换后的文本')
  assert.match(text(), /原著文件版本已改变/)
  assert.doesNotMatch(text(), /采纳本稿/)
  writeFileSync(filename, quote)
  assert.match(text(), /采纳本稿/)
  tap('采纳本稿')
  unlinkSync(filename)
  assert.doesNotMatch(text(), /确认采纳/)
  assert.equal(db.read(pending.request).status, 'pending')
})

test('proposal manifest pages are pinned to the request across rejection and later draft edits', async (t) => {
  const a = authorTools(t, blank('清单交接'))
  const refs = Array.from({ length: 31 }, (_, i) => 'claim:item' + i)
  const first = await a.edit(
    refs.map((ref) => claim(ref.slice(6))),
    { checks: [{ kind: 'coverage', refs }] }
  )
  const { request } = await a.submit(first.draft)
  const act = api(a)
  const read = act('read', { request }).deliveryChecks[0].read
  assert.deepEqual(read, { request, check: 0 })
  const page = await a.read({ ...read, limit: 20 })
  assert.equal(page.result.check.refs.length, 20)
  assert.equal(page.scope, 'page')
  const next = await a.read(page.nextRead)
  assert.deepEqual(act('checkPage', { ...read, offset: 20 }).result, next.result)
  assert.equal(next.result.check.refs.at(-1), refs.at(-1))
  a.db.decide(request, false)
  await a.edit([{ op: 'remove', type: 'claim', id: 'item30' }], { draft: first.draft })
  assert.equal((await a.read(page.nextRead)).result.ok, true)
  assert.equal((await a.read({ resume: true })).status, 'blocked')
  await assert.rejects(a.read({ ...read, draft: first.draft }), /draft/)
})

test('unowned archive drafts require an author copy, with portable provenance and independent terms', async (t) => {
  const a = authorTools(t, blank('交接'))
  const { db } = a
  api(a)('mandate', { base: 1, value: { mode: 'review', objective: '本机私有委托' } })
  const draft = await a.edit([claim('A')], {
    checkpoint: { next: '读信' },
    checks: [{ kind: 'coverage', refs: ['claim:A'] }]
  })
  db.bind('exporter', a.book)
  const transfer = (from, to) => {
    const book = db.bound(from)
    const { file } = db.exportProject(from, book, db.workingHead(book).request)
    db.importProject(to, file, '交接本')
    return authorTools(null, undefined, to, db)
  }
  const b = transfer('exporter', 'reader')
  const foreign = (await b.read()).drafts[0]
  assert.equal(foreign.access, 'read-only')
  const position = coordinates(foreign.draft)
  const act = api(b, 'reader')
  assert.equal(act('task', position).readOnly, true)
  await assert.rejects(b.edit([claim('B')], { draft: foreign.draft }), /其他会话/)
  assert.throws(() => act('taskSubmit', position), /其他会话/)
  const copy = act('taskControl', { ...position, command: 'copy' })
  const mine = await b.read({ task: copy.task })
  assert.deepEqual(mine.mandate, { mode: 'draft' })
  assert.equal(mine.derivedFrom.task, position.task)
  assert.equal(mine.validation.results.length, 1)
  await b.edit([claim('B')], { draft: mine.draft })
  const c = transfer('reader', 'third')
  const copied = await c.read({ resume: true })
  assert.equal(copied.step, 2)
  assert.equal(copied.derivedFrom.step, 1)
  assert.equal(copied.mandate, undefined)
  assert.equal(copied.acceptance.submission, 'confirm-intent')
  assert.equal((await a.read({ resume: true })).draft, draft.draft)
})

test('a paused draft can be explicitly resumed for rebase after the baseline advances', async (t) => {
  const a = authorTools(t, blank('暂停迁移'))
  const original = await a.edit([claim('A')], { checkpoint: { next: '补证' } })
  const control = (command) => api(a)('taskControl', { ...coordinates(original.draft), command })
  control('pause')
  const other = await a.edit([claim('B')])
  a.db.decide((await a.submit(other.draft)).request, true)
  const migrate = () => a.edit([], { draft: original.draft, base: 2, rebase: true })
  await assert.rejects(migrate(), /暂停/)
  assert.throws(() => control('select'), /基线/)
  control('resume')
  const revised = await migrate()
  assert.equal(revised.base, 2)
  assert.notEqual(revised.draft, original.draft)
})

test('choosing among unbound drafts or changing the host objective is for inspection only', async (t) => {
  let goal
  const a = authorTools(t, blank('新目标'), 'author', undefined, { goals: { get: () => goal } })
  const first = await a.edit([claim('A')], { checkpoint: { next: '一' } })
  await a.edit([claim('B')], { checkpoint: { next: '二' } })
  goal = {
    id: 'host',
    objective: '核对三章',
    phase: 'active',
    revision: 1,
    activation: 'armed',
    roundsStarted: 1,
    maxGoalRounds: 4
  }
  assert.equal((await a.read({ resume: true })).selection, 'required')
  api(a)('taskControl', { ...coordinates(first.draft), command: 'select' })
  const lookup = await a.read({ resume: true })
  assert.equal(lookup.draft, first.draft)
  assert.equal(lookup.context, 'unbound')
  assert.equal(lookup.readOnly, true)
  assert.equal(lookup.acceptance.submission, 'unavailable')
  const current = await a.edit([claim('C')], { checkpoint: { next: '三' } })
  assert.equal((await a.read({ resume: true })).draft, current.draft)
  goal.objective = '改查第四章'
  const changed = await a.read({ resume: true })
  assert.equal(changed.context, 'changed')
  assert.equal(changed.acceptance.readOnly, true)
  assert.equal(changed.acceptance.submission, 'unavailable')
})

test('a chosen draft stays on the first Web and agent screens after more than twenty alternatives', async (t) => {
  const a = authorTools(t, blank('多稿目录'))
  const act = api(a)
  const draft = await a.edit([claim('start')], { objective: '主稿', checkpoint: { next: '核对' } })
  const primary = coordinates(draft.draft)
  act('taskControl', { ...primary, command: 'select' })
  for (let i = 0; i < 22; i++) await a.edit([claim('side' + i)], { objective: '备选' + i })
  const page = { base: 1, filter: 'all', query: '', offset: 0 }
  assert.equal(act('taskPage', page).rows[0].task, primary.task)
  assert.equal(act('state').tasks[0].task, primary.task)
  assert.equal(act('state').liveDraft.task, primary.task)
  assert.ok(act('draftPreview', { base: 1, ...primary, section: 'settings' }).draft)
  const directory = await a.read({ tasks: true, limit: 1 })
  assert.equal(directory.results[0].draft, draft.draft)
  assert.equal(directory.results[0].selected, true)
  assert.equal((await a.read(directory.nextRead)).results[0].objective, '备选21')
  assert.equal((await a.read({ tasks: true, query: '备选' })).total, 22)
  assert.equal((await a.read()).drafts[0].draft, draft.draft)
  assert.equal((await a.read({ resume: true })).draft, draft.draft)
  a.db.bind('second', a.book)
  const other = api(a, 'second')
  assert.notEqual(other('taskPage', page).rows[0].task, primary.task)
  assert.equal(other('taskPage', { ...page, offset: 20 }).rows.at(-1).readOnly, 1)
})

test('goal switches refresh the selected draft in preview, list, brief and recovery without a DB write', async (t) => {
  const goal = { id: 'one', objective: '写第一册', phase: 'active', revision: 1, activation: 'armed',
    roundsStarted: 1, maxGoalRounds: 5 }
  const a = authorTools(t, blank('明暗两卷'), 'author', undefined, { goals: { get: () => goal } })
  const web = (op, args = {}) =>
    dispatch(a.db, { session: 'author', action: { book: a.book, op, ...args } }, true, {
      key: digest(goal.id), objective: digest(goal.objective), revision: goal.revision
    })
  async function make(name) {
    const d = await a.edit([claim(name)], { objective: name })
    const ref = coordinates(d.draft)
    web('taskControl', { ...ref, command: 'select' })
    await a.edit([claim(name + '乙')], { objective: name + '乙' })
    return ref
  }
  const one = await make('一')
  goal.id = 'two'
  const two = await make('二')
  const before = web('state')
  assert.equal(before.liveDraft.task, two.task)
  assert.equal(web('state', { stamp: before.stamp }).unchanged, true)
  const preview = (ref) => web('draftPreview', { base: 1, ...ref, section: 'settings' }).draft
  assert.equal(preview(one), null)
  assert.ok(preview(two))
  goal.id = 'one'
  const after = web('state', { stamp: before.stamp })
  assert.notEqual(after.stamp, before.stamp)
  assert.equal(after.liveDraft.task, one.task)
  assert.equal(after.tasks[0].task, one.task)
  assert.equal(after.tasks.filter((v) => v.selected).length, 1)
  assert.equal((await a.read({ resume: true })).task, one.task)
  assert.equal((await a.read({ tasks: true, limit: 1 })).results[0].task, one.task)
  assert.equal((await a.read()).drafts[0].draft, one.task + '@1')
  assert.equal(preview(two), null)
  assert.ok(preview(one))
  assert.equal(web('movement', { base: 1 }).draft.task, one.task)
  const edit = await a.edit([claim('修订')], { draft: one.task + '@1' })
  assert.equal(preview(one), null)
  assert.ok(preview(coordinates(edit.draft)))
  assert.equal(web('state').liveDraft.step, 2)
  goal.objective = '另查'
  assert.equal(web('state').liveDraft, undefined)
})
