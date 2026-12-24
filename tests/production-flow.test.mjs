import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { blank } from '../dist/project/schema.js'
import { builtin } from '../dist/plugins/index.js'
import { Registry } from '../dist/services/registry.js'
import { readPage } from '../dist/dsh/readPage.js'
import { Library } from '../dist/project/store.js'
import { applyBatch } from '../dist/application/operations.js'
import { productionDelta } from '../dist/application/production.js'
import { productionChanges } from '../dist/project/productionChanges.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { registerWriter } from '../dist/dsh/writer.js'
import { dispatch } from '../dist/dsh/remote.js'
import {
  historyOps,
  handover,
  planning,
  novelPlan,
  novelWrite,
  inkWrite,
  historyWrites
} from '../scripts/fixture-history.mjs'

const make = (...ops) => applyBatch(blank('渡口'), [...historyOps, ...ops], 'init').project
const full = () => make(...planning, ...historyWrites)
const original = ({ attempt, ...beat }) => ({ ...beat, sources: ['event:' + attempt.id] })
const pick = novelPlan.picks
const again = {
  ...novelPlan,
  unit: 'revisit',
  goal: '回想听见的声音',
  requires: [{ unit: 'window', ...pick[0] }]
}
const after = { ...novelWrite, unit: 'revisit', paragraphs: ['再后来我才知道那一声是抽屉。'], uses: [] }
const revise = { op: 'passage.write', id: 'window-2', text: '“以前就是这样。”', chapter: '第一章' }

function setup(t, project) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('author', project)
  const book = db.bound('author')
  const head = () => db.head(book)
  const tools = new Map()
  registerCompact({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, () => book, true)
  let callId = 0
  const call = async (name, args) =>
    JSON.parse(
      await tools.get(name).execute(args, {
        name,
        agent: { session: { id: 'author' } },
        callId: String(++callId)
      })
    )
  const edit = (changes, fields = {}) => call('world_edit', { changes, ...fields })
  const read = (args) => call('world_read', args)
  const submit = (draft) => call('world_submit', { draft })
  const run = (action) => dispatch(db, { session: 'author', action: { book, ...action } })
  const accept = (request) => run({ op: 'decide', request, approve: true })
  const reader = (cut) =>
    run({ op: 'lineRead', scope: { mode: 'reader', request: head().request, cut, at: 8 } })
  const version = () => db.lines(book)[0].versions.at(-1)
  const card = () => dispatch(db, { session: 'author', action: { op: 'card', call: String(callId) } })
  return { db, book, head, edit, read, run, submit, accept, reader, version, card }
}

test('a restricted writer can suggest visible quotes but only the author can record the chosen subset', async (t) => {
  const { db, book, head, run, read, submit, accept } = setup(
    t,
    make({ ...novelPlan, show: ['蓝线', '我听见一声。'] })
  )
  const target = { request: head().request, work: 'main', unit: 'window' }
  const tools = new Map()
  registerWriter({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, book, {
    ...target,
    session: 'writer'
  })
  const invoke = (args) => tools.get('world_edit').execute(args, { agent: { session: { id: 'writer' } } })
  const { token } = run({ op: 'previewWriting', target })
  const { scene } = await read({ scene: { unit: 'window' } })
  assert.deepEqual(scene.prompts, [4, 5])
  assert.equal(scene.visible[scene.prompts[0]], '蓝线')
  run({ op: 'approveWriting', target, token, allow: true })
  const paragraphs = novelWrite.paragraphs
  const quotes = novelWrite.uses.map(({ pick, ...rest }) => ({ index: pick, ...rest }))
  for (const bad of [
    { uses: novelWrite.uses },
    { disclosed: [0] },
    { quotes: [{ ...quotes[1], beat: 'hand' }] },
    { quotes: [{ ...quotes[1], index: 4 }] },
    { quotes: [{ ...quotes[2], quote: '送来' }] },
    { quotes: [{ ...quotes[1], row: 2 }] },
    { quotes: [quotes[0], quotes[0]] }
  ])
    await assert.rejects(invoke({ paragraphs, ...bad }), /不可用|未保存|invalid arguments/)
  assert.equal(db.tasks(book).length, 0)
  assert.deepEqual(JSON.parse(await invoke({ paragraphs, quotes })), { saved: true })
  const [{ task, step }] = db.tasks(book)
  const report = run({ op: 'task', task, step })
  assert.deepEqual(
    report.suggestions.rows.map((r) => r.link),
    novelWrite.uses
  )
  assert.equal(report.suggestions.rows[2].source, '送来就这样。')
  const agent = await read({ draft: task + '@' + step })
  assert.equal(agent.suggestions, undefined)
  assert.equal(agent.suggestedQuotes, 4)
  const confirm = (selected) => run({ op: 'confirmQuotes', task, step, selected })
  assert.throws(() => confirm([0, 0]), /无效/)
  assert.throws(() => confirm([5]), /无效/)
  assert.deepEqual(confirm([1, 2]), { step: 2, confirmed: 2 })
  assert.throws(() => confirm([0]), /已变化/)
  assert.equal(run({ op: 'task', task, step: 2 }).suggestions, undefined)
  const ticket = await submit(task + '@2')
  assert.equal(ticket.status, 'pending')
  assert.equal(head().project.works[0].units[0].result, undefined)
  accept(ticket.request)
  assert.deepEqual(head().project.works[0].units[0].result.uses, novelWrite.uses.slice(1, 3))
})

test('submitting without confirming writer suggestions grants no disclosure and invalidates the checklist', async (t) => {
  const { db, book, head, run, submit, accept, read } = setup(t, make(novelPlan))
  const target = { request: head().request, work: 'main', unit: 'window' }
  const { token } = run({ op: 'previewWriting', target })
  run({ op: 'approveWriting', target, token, allow: true })
  const tools = new Map()
  registerWriter({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, book, {
    ...target,
    session: 'guest'
  })
  await tools
    .get('world_edit')
    .execute(
      { paragraphs: novelWrite.paragraphs, quotes: [{ index: 0, row: 1, quote: '咚的一声' }] },
      { agent: { session: { id: 'guest' } } }
    )
  const [{ task, step }] = db.tasks(book)
  const ticket = await submit(task + '@' + step)
  assert.equal(ticket.status, 'pending')
  const confirm = () => run({ op: 'confirmQuotes', task, step, selected: [0] })
  assert.throws(confirm, /已变化/)
  assert.equal(run({ op: 'task', task, step }).suggestions, undefined)
  accept(ticket.request)
  assert.throws(confirm, /已变化/)
  assert.equal(head().project.works[0].units[0].result.uses, undefined)
  assert.equal(
    (await read({ request: head().request, at: 8, cut: 3, mode: 'character', actor: 'lan' })).facets,
    undefined
  )
})

test('partial changes preserve draft visibility, including line cuts, until a reviewed full write', async (t) => {
  const { run, accept, head, reader, version, edit, submit } = setup(
    t,
    make(novelPlan, { ...novelWrite, draft: true })
  )
  assert.equal(version().cut, 0)
  assert.equal(version().authorCut, 3)
  run({
    op: 'production',
    base: 1,
    request: 'more',
    label: '第一章',
    changes: [
      { op: 'work.write', unit: 'window', append: true, chapter: '第一章', paragraphs: ['船影渐远。'] }
    ]
  })
  accept('more')
  assert.equal(head().project.works[0].units[0].result.draft, true)
  assert.equal(version().authorCut, 4)
  assert.equal(version().cut, 0)
  assert.deepEqual(reader(0).passages, [])
  assert.throws(() => reader(1), /超出版本范围/)
  assert.match(run({ op: 'workExport', work: 'main', request: head().request }).markdown, /阶段稿/)
  const next = await edit([novelWrite])
  assert.deepEqual(next.production.works[0].reader, { before: 0, after: 3 })
  const ticket = await submit(next.draft)
  assert.equal(ticket.status, 'pending')
  assert.equal(version().cut, 0)
  accept(ticket.request)
  assert.equal(version().cut, 3)
  assert.deepEqual(
    reader(3).passages.map((p) => p.text),
    novelWrite.paragraphs
  )
})

test('mixed drafts and unbound paragraphs share a reader prefix independent of author numbering', (t) => {
  const p = make(novelPlan, { ...novelWrite, draft: true }, { ...novelPlan, unit: 'revisit' }, after)
  p.passages.unshift({ ...p.passages[0], id: 'legacy', text: '序章' })
  const { reader, version } = setup(t, p)
  assert.equal(version().authorCut, 5)
  assert.equal(version().cut, 2)
  assert.deepEqual(
    reader(2).passages.map((p) => [p.number, p.text]),
    [
      [1, '序章'],
      [2, after.paragraphs[0]]
    ]
  )
})

test('workbench page numbers count only visible rows and retain the full unpaged protocol', (t) => {
  const p = make(novelPlan, { ...novelWrite, draft: true })
  for (let n = 1; n <= 43; n++) p.passages.push({ ...p.passages[0], id: 'archived-' + n, text: '原文 ' + n })
  const { reader, run, head } = setup(t, p)
  const scope = { request: head().request, mode: 'reader', at: 8, cut: 43 }
  const page = (offset, fields = {}) => run({ op: 'lineRead', scope: { ...scope, ...fields }, offset })
  const first = page(0)
  assert.deepEqual(first.page, { total: 43, size: 20, offset: 0, next: 20 })
  const second = page(first.page.next)
  const third = page(second.page.next)
  assert.deepEqual(third.page, { total: 43, size: 3, offset: 40, previous: 20 })
  assert.deepEqual(page(third.page.previous), second)
  assert.deepEqual([...first.passages, ...second.passages, ...third.passages], reader(43).passages)
  assert.equal(page(0, { at: 7 }).page.total, 0)
  assert.equal(page(0, { query: '原文 4' }).page.total, 5)
  assert.throws(() => page(0, { mode: 'author' }), /读者视角/)
  assert.equal(page(0, { mode: 'reader', cut: 0 }).page.size, 0)
})

test('a raw proposal cannot move evidence behind the dependent scene or split one scene', (t) => {
  const initial = make(novelPlan, novelWrite, again, after)
  initial.passages.push({ ...initial.passages[0], id: 'legacy' })
  const { run, head } = setup(t, initial)
  const propose = (project) => run({ op: 'propose', request: 'reordered', label: '重排', base: 1, project })
  const p = head().project
  p.passages.unshift(p.passages.splice(3, 1)[0])
  assert.throws(() => propose(p), /主手稿段序/)
  const other = head().project
  other.passages.splice(1, 0, other.passages.pop())
  assert.throws(() => propose(other), /每场连续/)
})

test('replanning cannot redirect old quotes or unlock a dependent brief including on old books', async (t) => {
  for (const legacy of [false, true]) {
    const p = make(novelPlan, { ...novelWrite, paragraphs: ['窗里咚的一声。'], uses: [novelWrite.uses[0]] })
    if (legacy) delete p.works[0].units[0].result.evidence
    const { head, edit, read, run, submit } = setup(t, p)
    const r = await edit([
      { ...novelPlan, picks: [pick[1], pick[0], ...pick.slice(2)] },
      { ...again, requires: [{ unit: 'window', ...pick[1] }] }
    ])
    assert.equal(r.status, 'blocked')
    const detail = await read({ draft: r.draft, script: true, beat: 'hand', step: 'thread' })
    assert.deepEqual(detail.uses.rows, [])
    const drawer = await read({ draft: r.draft, script: true, beat: 'hand', step: 'drawer' })
    if (!legacy) assert.equal(drawer.uses.rows[0].active, false)
    const [task, step] = r.draft.split('@')
    const target = {
      request: head().request,
      work: 'main',
      unit: 'revisit',
      draft: { task, step: Number(step) }
    }
    assert.throws(() => run({ op: 'previewWriting', target }), /前置披露/)
    assert.equal((await submit(r.draft)).status, 'blocked')
  }
})

test('a reviewed unbind preserves passages and events, and offers the exact old scene for a new binding', async (t) => {
  const { head, read, edit, submit, accept, run } = setup(t, full())
  const before = head()
  const scene = { unit: 'window' }
  const impact = await read({ scene, removal: 'unbind' })
  assert.equal(impact.blocked, undefined)
  assert.equal(impact.pages, 3)
  assert.equal(impact.uses, 4)
  const draft = await edit([{ op: 'work.remove', unit: 'window', mode: 'unbind' }])
  const ticket = await submit(draft.draft)
  assert.equal(ticket.status, 'pending')
  assert.equal(head().request, before.request)
  accept(ticket.request)
  assert.deepEqual(head().project.passages, before.project.passages)
  assert.deepEqual(head().events, before.events)
  const old = await read({ request: before.request, mode: 'character', actor: 'lan', at: 8, cut: 3 })
  assert.equal(old.facets.length, 4)
  assert.equal(
    (await read({ request: head().request, mode: 'character', actor: 'lan', at: 8, cut: 3 })).facets,
    undefined
  )
  const queue = await read({ script: true, coverage: 'unbound' })
  assert.deepEqual(
    queue.rows.map((c) => [c.event, c.unit, c.state]),
    [['handover', 'window', 'ready']]
  )
  const clash = await edit([{ ...novelPlan, unit: 'other' }])
  const conflict = await read({ script: true, coverage: 'unbound', draft: clash.draft })
  assert.equal(conflict.rows[0].state, 'conflict')
  assert.equal(conflict.rows[0].unit, undefined)
  run({
    op: 'production',
    base: 2,
    request: 'reattach',
    label: '重新关联',
    changes: [{ op: 'work.bind', unit: 'window', event: 'handover' }]
  })
  accept('reattach')
  assert.deepEqual(head().project.passages, before.project.passages)
  assert.deepEqual(head().events, before.events)
  assert.equal((await read({ script: true, coverage: 'unbound' })).total, 0)
  assert.equal(head().project.works[0].units[0].result.uses, undefined)
})

test('cancellation, result withdrawal and unbinding have distinct effects with dependency and publication guards', async (t) => {
  const plan = make(novelPlan)
  const change = (mode) => ({ op: 'work.remove', unit: 'window', mode })
  assert.equal(applyBatch(plan, [change('plan')], 'cancel').project.works[0].units.length, 0)
  const written = make(novelPlan, novelWrite)
  assert.throws(() => applyBatch(written, [change('plan')], 'invalid'), /已有成稿/)
  const clear = applyBatch(written, [change('result')], 'clear').project
  assert.equal(clear.passages.length, 0)
  assert.equal(clear.works[0].units.length, 1)
  assert.equal(clear.works[0].units[0].result, undefined)
  const quoted = structuredClone(written)
  quoted.promises = [
    {
      question: '是谁？',
      seed: { passage: 'window-1', version: 'init', quote: '蓝线' },
      evidence: [],
      earliest: 9,
      due: 11
    }
  ]
  assert.throws(() => applyBatch(quoted, [change('result')], 'clear'), /伏笔/)
  assert.deepEqual(applyBatch(quoted, [change('unbind')], 'unlink').project.promises, quoted.promises)
  const dependent = setup(t, make(novelPlan, novelWrite, again, after))
  assert.deepEqual((await dependent.read({ scene: { unit: 'window' }, removal: 'result' })).requiredBy, [
    'revisit'
  ])
  await assert.rejects(dependent.edit([change('unbind')]), /后场依赖/)
  const staged = setup(t, make(novelPlan, { ...novelWrite, draft: true }))
  await assert.rejects(staged.edit([change('unbind')]), /阶段稿/)
  const raw = staged.head().project
  delete raw.works[0].units[0].result
  assert.throws(
    () => staged.run({ op: 'propose', request: 'raw', base: 1, project: raw, label: '保留' }),
    /阶段稿/
  )
  const later = make({ op: 'advance', to: 9 }, { ...novelPlan, tellingAt: 9 }, novelWrite)
  assert.throws(() => applyBatch(later, [change('unbind')], 'unlink'), /披露时间/)
  const rawLate = setup(t, later)
  const unbound = rawLate.head().project
  delete unbound.works[0].units[0].result
  assert.throws(
    () => rawLate.run({ op: 'propose', request: 'early', base: 1, project: unbound, label: '解绑' }),
    /提前披露/
  )
  assert.throws(
    () => applyBatch(unbound, [{ op: 'work.bind', unit: 'window', event: 'handover' }], 'late'),
    /披露时刻/
  )
  const queue = await setup(t, unbound).read({ script: true, coverage: 'unbound' })
  assert.equal(queue.rows[0].state, 'conflict')
  assert.match(queue.rows[0].reason, /T8/)
})

test('legacy queue deferral survives approval and does not manufacture a beat', async (t) => {
  const p = applyBatch(
    blank('旧书'),
    [{ op: 'chapter.append', id: 'old', at: 1, chapter: '旧书', actor: 'lin', paragraphs: ['到站。'] }],
    'initial'
  ).project
  const { head, read, run, accept } = setup(t, p)
  const queue = async () => (await read({ script: true, coverage: 'unbound' })).rows[0]
  assert.equal((await queue()).state, 'missing')
  run({
    op: 'production',
    base: 1,
    label: '暂缓补建',
    request: 'defer',
    changes: [{ op: 'script.defer', event: 'scene-old', status: 'deferred', reason: '等待原稿' }]
  })
  accept('defer')
  assert.equal((await queue()).state, 'deferred')
  assert.equal((await queue()).reason, '等待原稿')
  assert.equal(head().project.beats?.length ?? 0, 0)
  assert.deepEqual(head().project.passages, p.passages)
})

test('changing or deleting a facet cannot keep a quoted old clue by dropping its link', async (t) => {
  for (const remove of [true, false]) {
    const { head, edit, submit } = setup(t, make(novelPlan, novelWrite))
    const old = handover.history.steps.find((s) => s.id === 'thread')
    const replace = { ...old, text: old.text.replaceAll('蓝线', '红线') }
    if (remove) delete replace.facets
    else replace.facets = old.facets.map((f) => ({ ...f, text: f.text.replaceAll('蓝线', '红线') }))
    const changed = {
      op: 'beat.step',
      id: 'hand',
      step: 'thread',
      replace,
      version: head().project.beats[1].version
    }
    const plan = { ...novelPlan, picks: pick.filter((p) => p.facet !== 'blue') }
    const detached = await edit([{ op: 'work.remove', unit: 'window', mode: 'unbind' }, changed, plan])
    assert.equal(detached.status, 'blocked')
    assert.match(detached.validation.production[0].reason, /蓝线/)
    assert.equal((await submit(detached.draft)).status, 'blocked')
    const uses = novelWrite.uses
      .filter((u) => u.pick !== 1)
      .map((u) => ({ ...u, pick: u.pick > 1 ? u.pick - 1 : u.pick }))
    const r = await edit([changed, plan, { ...novelWrite, uses }])
    assert.equal(r.status, 'blocked')
    assert.match(r.validation.production[0].reason, /蓝线/)
    assert.equal((await submit(r.draft)).status, 'blocked')
    const fixed = await edit(
      [{ ...novelWrite, uses, paragraphs: novelWrite.paragraphs.map((s) => s.replace('蓝线', '红线')) }],
      { draft: r.draft }
    )
    assert.equal(fixed.status, 'validated')
  }
})

test('a suspended citation still identifies a surviving old clue after a separate manual revision', async (t) => {
  const { head, edit, submit, accept, reader } = setup(t, make(novelPlan, novelWrite))
  const text = novelWrite.paragraphs[0] + '我慢慢松开手。'
  const handwritten = await edit([{ ...revise, id: 'window-1', text }])
  accept((await submit(handwritten.draft)).request)
  assert.equal(reader(1).passages[0].text, text)
  const original = handover.history.steps.find((s) => s.id === 'thread')
  const { facets, ...step } = original
  const change = {
    op: 'beat.step',
    id: 'hand',
    step: 'thread',
    replace: { ...step, text: step.text.replaceAll('蓝线', '红线') },
    version: head().project.beats[1].version
  }
  const plan = { ...novelPlan, picks: pick.filter((p) => p.facet !== 'blue') }
  const detached = await edit([{ op: 'work.remove', unit: 'window', mode: 'unbind' }, change, plan])
  assert.equal(detached.status, 'blocked')
  assert.match(detached.validation.production[0].reason, /蓝线/)
  const same = await edit([
    change,
    plan,
    { ...novelWrite, paragraphs: [text, ...novelWrite.paragraphs.slice(1)], uses: [] }
  ])
  assert.equal(same.status, 'blocked')
  assert.match(same.validation.production[0].reason, /蓝线/)
})

function redThread(head) {
  const step = handover.history.steps.find((s) => s.id === 'thread')
  const red = (s) => ({ ...s, text: s.text.replaceAll('蓝线', '红线') })
  return {
    op: 'beat.step',
    id: 'hand',
    version: head.project.beats[1].version,
    step: 'thread',
    replace: { ...red(step), facets: step.facets.map(red) }
  }
}

test('moving a quoted clue suspends disclosure but keeps the new passage locatable through return and resubmission', async (t) => {
  const { head, edit, submit, accept, run, read, book, db } = setup(t, make(novelPlan, novelWrite))
  const first = head()
  const text = ['窗里咚的一声。', '蓝线挂在缺口上。“送来就这样。”', novelWrite.paragraphs[2]]
  const draft = await edit(
    text.slice(0, 2).map((value, i) => ({ ...revise, id: 'window-' + (i + 1), text: value }))
  )
  const ticket = await submit(draft.draft)
  assert.equal(ticket.status, 'pending')
  assert.equal(db.retainedCount(ticket.request), 0)
  run({ op: 'decide', request: ticket.request, approve: false, note: '再看线尾' })
  assert.equal(head().request, first.request)
  assert.equal(db.retainedCount(first.request), 0)
  assert.equal(db.retainedCount(ticket.request), 0)
  const retry = await edit([{ ...revise, text: text[1] }], { draft: draft.draft })
  const sent = await submit(retry.draft)
  assert.equal(sent.status, 'pending')
  accept(sent.request)
  const reminders = run({ op: 'retainedQuotes', request: sent.request })
  assert.deepEqual(
    reminders.items.map((r) => [r.quote, r.page, r.position]),
    [['蓝线', 'window-2', 2]]
  )
  assert.throws(() => run({ op: 'retainedQuotes', request: first.request }), /正史已更新/)
  const lens = (request) => read({ request, mode: 'character', actor: 'lan', at: 8, cut: 3 })
  assert.ok((await lens(first.request)).facets.some((f) => JSON.stringify(f).includes('蓝线')))
  assert.doesNotMatch(JSON.stringify((await lens(head().request)).facets), /蓝线/)
  const changed = [redThread(head()), novelPlan, { ...novelWrite, paragraphs: text, uses: [] }]
  const conflict = await edit(changed)
  assert.equal(conflict.status, 'blocked')
  assert.match(conflict.validation.production[0].reason, /蓝线/)
  assert.match(conflict.validation.production[0].reason, /window-2/)
  assert.equal((await submit(conflict.draft)).status, 'blocked')
  const raw = applyBatch(head().project, changed, 'raw').project
  assert.throws(() => db.propose(book, 2, '手工修订', raw), /蓝线/)
  const fix = await edit(
    [{ ...novelWrite, paragraphs: text.map((s) => s.replace('蓝线', '红线')), uses: [] }],
    { draft: conflict.draft }
  )
  assert.equal(fix.status, 'validated')
  accept((await submit(fix.draft)).request)
  assert.ok(db.retainedQuotes(head().request).every((r) => r.quote !== '蓝线'))
  assert.equal(db.retainedCount(sent.request), 1)
  assert.doesNotMatch(JSON.stringify((await lens(head().request)).facets ?? []), /蓝线|红线/)
})

test('a withdrawn citation survives multiple approvals, unbind and rebind only as an author check', async (t) => {
  const { head, edit, submit, accept, read } = setup(t, make(novelPlan, novelWrite))
  const approve = async (change) => {
    const draft = await edit([change])
    assert.equal(draft.status, 'validated')
    accept((await submit(draft.draft)).request)
  }
  await approve({ op: 'work.write', unit: 'window', uses: [] })
  await approve({ op: 'work.remove', unit: 'window', mode: 'unbind' })
  const detached = await edit([redThread(head()), novelPlan])
  assert.equal(detached.status, 'blocked')
  assert.match(detached.validation.production[0].reason, /window-1/)
  await approve({ op: 'work.bind', unit: 'window', event: 'handover' })
  const view = await read({ request: head().request, mode: 'character', actor: 'lan', at: 8, cut: 3 })
  assert.equal(view.facets, undefined)
  const rebound = await edit([redThread(head()), novelPlan, { ...novelWrite, uses: [] }])
  assert.equal(rebound.status, 'blocked')
  assert.match(rebound.validation.production[0].reason, /蓝线/)
})

test('old duplicates are not relocations and every new placement gets its own review target', async (t) => {
  const repeated = { ...novelWrite, paragraphs: [...novelWrite.paragraphs] }
  repeated.paragraphs[2] += '那根蓝线呢？'
  const old = make(novelPlan, repeated)
  const erased = { ...revise, id: 'window-1', text: '窗里咚的一声。' }
  const next = applyBatch(old, [erased], 'changed').project
  const clue = (a, b) => productionChanges(a, b).find((r) => r.quote === '蓝线').location
  assert.equal(clue(old, next).state, 'missing')
  const { db, head, edit, submit, accept } = setup(t, make(novelPlan, novelWrite))
  const before = head().project
  const changes = [
    erased,
    { ...revise, text: '蓝线。“送来就这样。”' },
    { ...revise, id: 'window-3', text: repeated.paragraphs[2] }
  ]
  const moved = await edit(changes)
  accept((await submit(moved.draft)).request)
  assert.equal(clue(before, head().project).state, 'multiple')
  assert.deepEqual(
    db.retainedQuotes(head().request).map((r) => r.position),
    [2, 3]
  )
})

test('a move to an unbound paragraph of the same event remains reviewable across the unbind itself', async (t) => {
  const { db, book, head, edit } = setup(t, make(novelPlan, novelWrite))
  const before = head()
  const move = [
    { op: 'work.remove', unit: 'window', mode: 'unbind' },
    { ...revise, id: 'window-1', text: '窗里咚的一声。' },
    { ...revise, id: 'extra', event: 'handover', text: '蓝线挂在缺口上。' }
  ]
  const after = applyBatch(before.project, move, 'move')
  const at = productionChanges(before.project, after.project).find((row) => row.quote === '蓝线').location
  assert.equal(at.state, 'moved')
  assert.equal(at.page, 'extra')
  const mixed = applyBatch(before.project, [...move, redThread(before), novelPlan], 'mixed')
  assert.throws(() => db.propose(book, 1, '同时改为红线', mixed.project), /蓝线/)
  db.decide(db.propose(book, 1, '移到新段', after.project).request, true)
  const conflict = await edit([redThread(head()), novelPlan])
  assert.equal(conflict.status, 'blocked')
  assert.match(conflict.validation.production[0].reason, /extra.*蓝线/)
})

test('a moved comic frame stays within its own work, and long quotes reference the original use', async (t) => {
  const quote = '夜'.repeat(178) + '🌊灯光闪烁'
  const long = {
    ...novelWrite,
    paragraphs: [quote, ...novelWrite.paragraphs.slice(1)],
    uses: [{ pick: 1, row: 1, quote }]
  }
  const { db, head, edit, submit, accept } = setup(t, make(...planning, long, inkWrite))
  const original = head().project
  const changes = [
    { ...revise, id: 'window-1', text: quote + '。' },
    { ...inkWrite, output: inkWrite.output.slice().reverse(), uses: [] }
  ]
  const moved = await edit(changes)
  assert.equal(moved.status, 'validated')
  accept((await submit(moved.draft)).request)
  const diff = productionChanges(original, head().project)
  const line = diff.find((r) => r.kind === 'use' && r.work === 'main')
  assert.equal(line.location.state, 'same')
  assert.equal(line.location.useIndex, 0)
  assert.equal(line.quote, '夜'.repeat(178) + '…')
  const white = diff.find((r) => r.kind === 'use' && r.quote === '白纸')
  assert.equal(white.location.state, 'moved')
  assert.equal(white.location.row, 2)
  const reminders = db.retainedQuotes(head().request)
  assert.ok(reminders.some((r) => r.work === 'ink' && r.row === 2 && r.quote === '白纸'))
  assert.ok(reminders.every((r) => r.work === 'ink' && !r.page))
})

test('only the originating line inherits an orphan on fork, reattachment and removal retire it independently', async (t) => {
  const { db, book, head, edit, submit, accept } = setup(t, make(novelPlan, novelWrite))
  const change = (changes) => edit(changes, { line: book, base: head().base + 1 })
  const approve = async (changes) => {
    const draft = await change(changes)
    assert.equal(draft.status, 'validated')
    accept((await submit(draft.draft)).request)
    return db.retainedQuotes(head().request)
  }
  const drop = { op: 'work.write', unit: 'window', uses: novelWrite.uses.filter((u) => u.pick !== 1) }
  const [clue] = await approve([drop])
  assert.equal(clue.quote, '蓝线')
  const { request, project } = head()
  const [child] = db.publishLines('author', book, [
    { name: '另一处渡口', project, origin: { kind: 'fork', parents: [request] } }
  ])
  assert.deepEqual(db.retainedQuotes(db.head(child).request), [clue])
  assert.deepEqual(await approve([{ ...drop, uses: novelWrite.uses }]), [])
  assert.deepEqual(await approve([drop]), [clue])
  assert.deepEqual(await approve([{ ...revise, id: 'window-1', text: '窗里咚的一声。' }]), [])
  assert.deepEqual(await approve([{ ...revise, id: 'window-1', text: novelWrite.paragraphs[0] }]), [])
  assert.deepEqual(db.retainedQuotes(db.head(child).request), [clue])
  assert.equal(
    (await change([redThread(head()), novelPlan, { ...novelWrite, uses: [] }])).status,
    'validated'
  )
})

test('reopening the library preserves author-only reminders and rechecks a pending legacy proposal at acceptance', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'world-quote-'))
  const file = join(folder, 'book.db')
  let db = new Library(file)
  t.after(() => {
    db.close()
    rmSync(folder, { recursive: true, force: true })
  })
  const initial = make(novelPlan, novelWrite)
  db.createBound('author', initial)
  const book = db.bound('author')
  const dropped = applyBatch(initial, [{ op: 'work.write', unit: 'window', uses: [] }], 'drop')
  const request = db.propose(book, 1, '撤销披露', dropped.project).request
  db.decide(request, true)
  const reminders = db.retainedQuotes(request)
  assert.ok(reminders.some((r) => r.quote === '蓝线'))
  const stale = applyBatch(
    dropped.project,
    [redThread(dropped), novelPlan, { ...novelWrite, uses: [] }],
    'stale'
  )
  db.close()
  // Model a pending proposal created by a client unaware of the side table.
  const old = new DatabaseSync(file)
  try {
    old
      .prepare(
        "INSERT INTO entries(request,book,base,label,payload,status) VALUES('pending-old',?,2,'旧版草稿',?,'pending')"
      )
      .run(book, JSON.stringify(stale))
  } finally {
    old.close()
    db = new Library(file)
  }
  assert.deepEqual(db.retainedQuotes(request), reminders)
  assert.throws(() => db.decide('pending-old', true), /window-1.*蓝线/)
  assert.equal(db.read('pending-old').status, 'pending')
  assert.equal(db.retainedCount('pending-old'), 0)
  assert.equal(db.head(book).request, request)
  assert.deepEqual(db.retainedQuotes(request), reminders)
  db.decide('pending-old', false)
  const state = dispatch(db, { session: 'author', action: { op: 'state' } })
  assert.equal(state.retained, reminders.length)
  assert.ok(!Object.hasOwn(state.head.project, 'retained'))
  const read = (offset) =>
    dispatch(db, { session: 'author', action: { op: 'retainedQuotes', book, request, offset } })
  assert.deepEqual(read(0).items, reminders)
  assert.deepEqual(read(1).items, reminders.slice(1))
  assert.throws(() => read(-1))
})

test('an earlier withdrawal cannot hide a later failed handover while the old outcome is still quoted', async (t) => {
  const { head, edit, submit, accept, db } = setup(t, make(novelPlan, novelWrite))
  const dropped = await edit([{ op: 'work.write', unit: 'window', uses: [] }])
  accept((await submit(dropped.draft)).request)
  const hand = structuredClone(original(handover))
  hand.history.steps.pop()
  hand.history.end = '线还勾在缺口上。林岚空手离开。'
  const action = { ...handover.attempt, needs: { '持有/letter': 'lan' } }
  const plan = { ...novelPlan, picks: novelPlan.picks.slice(0, 3), reports: [], stop: '空手离开。' }
  const text = { ...novelWrite, paragraphs: ['我站在窗前。', ...novelWrite.paragraphs.slice(1)], uses: [] }
  const conflict = await edit([{ op: 'event.put', item: action }, hand, plan, text])
  assert.equal(conflict.status, 'blocked')
  assert.match(conflict.validation.production[0].reason, /事件结果改变.*window-3.*把信收进衣袋/)
  const repaired = await edit([{ ...text, paragraphs: [...text.paragraphs.slice(0, 2), '我转身就走。'] }], {
    draft: conflict.draft
  })
  assert.equal(repaired.status, 'validated')
  accept((await submit(repaired.draft)).request)
  assert.ok(db.retainedQuotes(head().request).every((r) => r.step !== 'receive'))
})

test('a paraphrase never automatically reactivates the old disclosure or claims a literal conflict', async (t) => {
  const { head, edit, submit, accept, read } = setup(t, make(novelPlan, novelWrite))
  const text = '窗里咚的一声。那缕海水颜色的细绳挂在缺口上。'
  const edited = await edit([{ ...revise, id: 'window-1', text }])
  accept((await submit(edited.draft)).request)
  const view = await read({ request: head().request, mode: 'character', actor: 'lan', at: 8, cut: 3 })
  assert.doesNotMatch(JSON.stringify(view.facets ?? []), /蓝线/)
  const rewritten = await edit([
    redThread(head()),
    novelPlan,
    { ...novelWrite, uses: [], paragraphs: [text, ...novelWrite.paragraphs.slice(1)] }
  ])
  assert.equal(rewritten.status, 'validated')
})

test('continuation protects the same accepted prefix for combined, split and multi-step event commands', async (t) => {
  const later = {
    op: 'beat.put',
    id: 'depart',
    title: '离港',
    threads: ['正文'],
    intent: '避开追问',
    choice: '独自离开',
    stakes: '没了末班船',
    attempt: { id: 'later', actor: 'lan', at: 9 },
    scene: { unit: 'depart', pov: 'lan', at: 9, show: ['末班船离开。'], goal: '登船', stop: '离港' }
  }
  const event = { op: 'event.put', item: later.attempt }
  const next = [
    { op: 'advance', to: 9 },
    { op: 'work.write', unit: 'depart', paragraphs: ['我看见船离开了。'] }
  ]
  const { edit, head } = setup(t, full())
  for (const changes of [[later], [event, original(later)]]) {
    await assert.rejects(
      edit([...changes, ...next, revise], { checks: [{ kind: 'scenes', after: 8, count: 1 }] }),
      /续写不能改动原段/
    )
    await assert.rejects(edit([...changes, ...next, revise]), /续写不能改动原段/)
  }
  const first = await edit([event, revise])
  await assert.rejects(edit([original(later), ...next], { draft: first.draft }), /续写不能改动原段/)
  assert.equal((await edit([revise])).status, 'validated')
  assert.equal(head().project.passages[1].text, novelWrite.paragraphs[1])
})

test('draft delivery still requires the named output', async (t) => {
  const { edit, submit } = setup(t, make())
  const r = await edit([{ op: 'work.profile', work: 'demo', module: 'screenplay' }], {
    checks: [{ kind: 'work.delivery', work: 'demo', units: ['absent'], stage: 'draft' }]
  })
  assert.equal(r.status, 'blocked')
  assert.equal((await submit(r.draft)).status, 'blocked')
  const counted = setup(t, make(novelPlan, { ...novelPlan, unit: 'revisit' }))
  const single = await counted.edit([novelWrite], {
    checks: [{ kind: 'work.delivery', work: 'main', count: 2, stage: 'draft' }]
  })
  assert.equal(single.status, 'blocked')
  assert.equal((await counted.edit([after], { draft: single.draft })).status, 'validated')
  assert.throws(
    () =>
      applyBatch(
        make(novelPlan, novelWrite),
        [{ op: 'work.write', unit: 'window', draft: true, uses: [] }],
        'metadata'
      ),
    /draft/
  )
})

test('two edits to one scene share the input version for one batch only', async (t) => {
  const { head, edit, submit } = setup(t, make())
  const beat = head().project.beats[1]
  const ops = beat.history.steps.slice(0, 2).map((s) => ({
    op: 'beat.step',
    id: beat.id,
    version: beat.version,
    step: s.id,
    replace: { ...s, text: s.text + '！' }
  }))
  const r = await edit(ops)
  assert.equal(r.status, 'validated')
  await assert.rejects(edit(ops, { draft: r.draft }), /版本/)
  assert.equal((await submit(r.draft)).status, 'pending')
})

test('a confirmed scene downgrade is blocked at edit and submit, chapter labels do not create tasks', async (t) => {
  const { edit, submit } = setup(t, make())
  const { head, run } = setup(t, make(novelPlan, novelWrite))
  const a = await edit([{ ...original(handover), history: { format: 1, kind: 'note', text: '周叔递信。' } }])
  assert.equal(a.status, 'blocked')
  assert.equal((await submit(a.draft)).status, 'blocked')
  const project = head().project
  Object.assign(project.passages[0], { version: 'v2', chapter: '第一章 完整现场' })
  assert.doesNotThrow(() =>
    run({ op: 'propose', label: project.passages[0].chapter, base: 1, request: 'chapter', project })
  )
})

test('every author comparison surfaces expired quotes and a reviewed annotation can repair them', async (t) => {
  const { head, edit, read, submit, accept, card, run } = setup(t, full())
  const start = head().request
  const r = await edit([revise])
  const expired = (rows) => rows.find((c) => c.kind === 'use' && c.page === 'window-2')
  const change = expired(r.production.diff.changes)
  assert.equal(change.before, '有效')
  assert.equal(change.after, '失效')
  assert.equal(change.facet, 'words')
  const ticket = await submit(r.draft)
  assert.deepEqual(expired(JSON.parse(JSON.stringify(card())).production.diff.changes), change)
  accept(ticket.request)
  assert.deepEqual(expired((await read({ request: start, compareTo: head().request })).production), change)
  assert.deepEqual(expired((await read({ since: 1 })).production.changes), change)
  const fix = await edit([{ ...revise, text: '我听见他说“送来就这样。”' }])
  accept((await submit(fix.draft)).request)
  const before = head().project.passages
  run({
    op: 'production',
    base: 3,
    request: 'restore',
    label: '核对引文',
    changes: [{ op: 'work.write', unit: 'window', uses: novelWrite.uses }]
  })
  accept('restore')
  assert.deepEqual(head().project.passages, before)
  assert.equal(expired((await read({ since: 3 })).production.changes).after, '有效')
})

test('a comparison explains sight, hearing, the scene boundary and telling time even for identical sentences', () => {
  const p = make(novelPlan)
  const v = structuredClone(p)
  const facet = v.beats[1].history.steps
    .flatMap((s) => s.facets ?? [])
    .find((f) => f.viewer === 'lan' && f.via === 'hearing')
  facet.via = 'sight'
  v.beats[0].history.end = '窗前只剩一把剪刀。'
  v.works[0].units[0].tellingAt = 10
  const rows = productionChanges(p, v)
  const find = (id) => rows.find((row) => row.beat === id)
  assert.match(find('hand').before, /所闻/)
  assert.match(find('hand').after, /所见/)
  assert.match(find('prepare').after, /收场.*剪刀/)
  assert.match(rows.find((row) => row.unit === 'window').after, /讲述时刻.*10/)
})

test('comic-only edits, removal of links and order-only changes do not disappear in a version comparison', async (t) => {
  const { head, edit, read, submit, accept, card } = setup(t, full())
  const start = head().request
  const ink = historyWrites[1]
  const draft = await edit([{ ...ink, output: [{ image: '白纸塞进信封，柜门在画面边缘。' }, ink.output[1]] }])
  accept((await submit(draft.draft)).request)
  const diff = await read({ request: start, compareTo: head().request })
  const row = diff.production.find((d) => d.work === 'ink' && d.unit === 'opening' && d.kind === 'unit')
  assert.match(row.before, /折成三折/)
  assert.match(row.after, /柜门/)
  assert.deepEqual(diff.passages, [])
  assert.deepEqual(diff.events, [])
  const again = await edit([{ op: 'work.write', unit: 'window', paragraphs: novelWrite.paragraphs }])
  const ticket = await submit(again.draft)
  assert.equal(
    card().production.diff.changes.filter((c) => c.kind === 'use' && c.before === '有效' && !c.after).length,
    4
  )
  accept(ticket.request)

  const other = setup(t, make(novelPlan, novelWrite, { ...novelPlan, unit: 'revisit' }, after))
  const first = other.head().request
  const order = await other.edit([{ op: 'work.order', work: 'main', unit: 'revisit', before: 'window' }])
  other.accept((await other.submit(order.draft)).request)
  const moves = await other.read({ request: first, compareTo: other.head().request })
  assert.equal(moves.passageOrder.length, 4)
  assert.deepEqual(
    moves.production.map((c) => [c.unit, c.from, c.to]),
    [
      ['revisit', 2, 1],
      ['window', 1, 2]
    ]
  )
})

test('targeted operation help follows the registry, and input errors point back to a runnable example', async (t) => {
  const { read, edit } = setup(t, full())
  const capabilities = [
    'beat.put',
    'beat.step',
    'script.defer',
    'work.plan',
    'work.write',
    'work.order',
    'work.bind',
    'work.profile',
    'work.remove'
  ]
  const [{ inputs }] = await read({ capabilities })
  assert.deepEqual(inputs.map((x) => x.op).sort(), capabilities.sort())
  for (const { op, example, required } of inputs) {
    const parsed = new Registry(builtin).command(op).schema.parse(example)
    assert.equal(parsed.op, op)
    assert.ok(required.every((k) => Object.hasOwn(parsed, k)))
  }
  const remove = inputs.find((item) => item.op === 'work.remove')
  assert.deepEqual(remove.required, ['op', 'unit', 'mode'])
  assert.deepEqual(remove.optional, ['work'])
  await assert.rejects(
    edit([revise, { op: 'work.remove', unit: 'window' }]),
    /changes\.1\.mode.*capabilities.*work\.remove/
  )
  await assert.rejects(
    edit([{ op: 'work.unknown' }]),
    (e) => e.message.includes('work.unknown') && !e.message.includes('capabilities:["work.unknown"]')
  )
  const [whole] = await read({ capabilities: ['script'] })
  assert.equal(whole.inputs, undefined)
})

test('the flat tool schema rejects conflicting purposes and enforces base for a plain draft receipt', async (t) => {
  const { edit, read, head } = setup(t, full())
  const { draft } = await edit([revise])
  assert.equal((await read({ draft, base: 1 })).base, 1)
  await assert.rejects(read({ draft, base: 0 }), /正史已更新/)
  for (const args of [
    { draft, since: 1 },
    { draft, at: 1 },
    { draft, offset: 1 },
    { draft, fields: ['name'] },
    { refs: ['event:handover'], passage: 'window-2' },
    { refs: [], since: 1 },
    { selected: true, actor: 'lan' },
    { passage: 'window-2', at: 8 },
    { capabilities: [], actor: 'lan' },
    { offset: -1, actor: 'lan' },
    { limit: 0, actor: 'lan' },
    { actor: 'lan', at: 9 },
    { actor: 'lan', cut: 1 },
    { request: head().request, at: 8, cut: 1, mode: 'reader', actor: 'lan' },
    { script: false }
  ])
    await assert.rejects(read(args), undefined, JSON.stringify(args))
})

test('actor pages resolve display names, filter before counting and keep all private material out of cursors', async (t) => {
  const { read, run, head } = setup(t, full())
  const scope = { mode: 'character', request: head().request, at: 8, cut: 3 }
  const line = (actor) => run({ op: 'lineRead', scope: { ...scope, actor } })
  assert.deepEqual(line('林岚'), line('lan'))
  assert.match(JSON.stringify(line('林岚').facets), /送来就这样/)
  const whole = await read({ actor: 'lan' })
  assert.deepEqual(await read({ actor: '林岚' }), whole)
  const facets = [],
    observations = [],
    memories = []
  let offset = 0
  do {
    const part = await read({ actor: '林岚', at: 8, base: 1, limit: 1, offset })
    assert.doesNotMatch(JSON.stringify(part), /抽屉|白纸|周叔|膝盖|event:|drawer|prepare|original/)
    facets.push(...(part.facets ?? []))
    observations.push(...part.observations)
    memories.push(...part.mind.memories)
    if (part.nextOffset !== undefined) assert.equal(part.nextOffset, offset + 1)
    offset = part.nextOffset
  } while (offset !== undefined)
  assert.deepEqual(facets, whole.facets)
  assert.deepEqual(observations, whole.observations)
  assert.deepEqual(memories, whole.mind.memories)
  assert.equal(facets.length, 4)
  assert.deepEqual(
    facets.map((f) => f.via),
    ['hearing', 'sight', 'hearing', 'touch']
  )
  const before = await read({ actor: 'lan', at: 7, limit: 1 })
  assert.equal(before.facets, undefined)
  assert.equal(before.nextOffset, undefined)
  assert.equal(before.omitted, undefined)
  const p = full()
  p.entities.push({ id: 'other', name: '林岚', kind: 'character' })
  const homonyms = setup(t, p)
  await assert.rejects(homonyms.read({ actor: '林岚' }), /重名/)
  assert.deepEqual(await homonyms.read({ actor: 'lan' }), whole)
})

test('agent reads page the filtered version or original passage without changing author controls', async (t) => {
  const { head, read, run } = setup(t, full())
  const source = { request: head().request, at: 8, cut: 3 }
  const byPassage = { passage: 'window-3', actor: 'lan' }
  const character = { ...source, mode: 'character', actor: 'lan' }
  const reader = { ...source, mode: 'reader' }
  async function rows(args, key) {
    const all = []
    let offset = 0
    do {
      const page = await read({ ...args, offset, limit: 1 })
      all.push(...(page[key] ?? []))
      if (args.mode !== 'author')
        assert.doesNotMatch(JSON.stringify(page), /白纸|名单|抽屉|周叔|膝盖|drawer|prepare|original/)
      if (page.nextOffset !== undefined) assert.equal(page.nextOffset, offset + 1)
      offset = page.nextOffset
    } while (offset !== undefined)
    return all
  }
  assert.deepEqual(await rows(byPassage, 'facets'), (await read({ actor: 'lan' })).facets)
  assert.deepEqual(await rows(character, 'facets'), run({ op: 'lineRead', scope: character }).facets)
  assert.deepEqual(await rows(reader, 'passages'), run({ op: 'lineRead', scope: reader }).passages)
  const early = await read({ ...character, at: 7, limit: 1 })
  assert.equal(early.nextOffset, undefined)
  assert.equal(early.omitted, undefined)
  const author = { ...source, mode: 'author' }
  assert.deepEqual(await rows(author, 'events'), run({ op: 'lineRead', scope: author }).events)
  const ink = await read({ ...reader, scene: { work: 'ink' }, cut: 1, limit: 1 })
  assert.equal(ink.units[0].blocks.length, 2)
})

test('restricted scene metadata preserves the approved sense, moment and verbatim constraint without source IDs', async (t) => {
  const { read } = setup(t, full())
  const main = (await read({ scene: { unit: 'window' } })).scene
  assert.deepEqual(main.perceptions[0], { index: 0, at: 8, via: 'hearing' })
  assert.deepEqual(main.perceptions[2], { index: 2, at: 8, via: 'hearing', verbatim: true })
  assert.equal(main.visible[main.perceptions[2].index], '送来就这样。')
  assert.doesNotMatch(JSON.stringify(main), /drawer|knock|event:|白纸|膝盖|抽屉|周叔|兰|lan|viewer|source/)
  const ink = (await read({ scene: { work: 'ink', unit: 'opening' } })).scene
  assert.equal(ink.view, 'narrator')
  assert.deepEqual(
    ink.perceptions.map((f) => f.at),
    [7, 8]
  )
  assert.doesNotMatch(JSON.stringify(ink), /drawer|knee|event:|viewer|source/)
})

test('a large filtered record and adjacent rows can be recovered exactly within the page budget', () => {
  const sections = {
    facets: [{ text: '甲'.repeat(11010) + '𠮷' + '"'.repeat(6000) }, { text: '下一句' }],
    observations: [{ text: '仅限本人的见闻' }]
  }
  const plain = [],
    parts = [],
    messages = []
  let offset = 0
  do {
    const result = readPage(sections, offset, 2)
    assert.ok(JSON.stringify(result).length < 12288)
    plain.push(...result.data.facets)
    messages.push(...result.data.observations)
    parts.push(...(result.page.parts ?? []))
    assert.ok(!result.page.nextOffset || result.page.nextOffset > offset)
    offset = result.page.nextOffset
  } while (offset !== undefined)
  assert.equal(parts[0].count, parts.length)
  assert.deepEqual(JSON.parse(parts.map((p) => p.text).join('')), sections.facets[0])
  assert.deepEqual(plain, sections.facets.slice(1))
  assert.deepEqual(messages, sections.observations)
})

test('a receipt can omit large rows but a version cursor never skips an oversized first change', () => {
  const rows = [
    { kind: 'decision', title: '旧事件', after: '\u0001'.repeat(1200) },
    { kind: 'unit', unit: 'next' }
  ]
  const receipt = productionDelta(rows, { max: 1024, limit: 5 })
  assert.equal(receipt.omitted, 2)
  const first = productionDelta(rows, { offset: 0, limit: 5 })
  assert.equal(first.omitted, 1)
  const second = productionDelta(rows, { offset: first.changes.length, limit: 5 })
  assert.deepEqual([...first.changes, ...second.changes], rows)
})

test('a short draft receipt and a compact review card preserve the total lost disclosures', async (t) => {
  const units = Array.from({ length: 9 }, (_, i) => 'scene' + i)
  const source = make(
    ...units.map((unit) => ({ ...novelPlan, unit })),
    ...units.map((unit) => ({ ...novelWrite, unit }))
  )
  const { edit, submit, accept, read, card } = setup(t, source)
  const result = await edit(units.map((unit) => ({ op: 'work.write', unit, uses: [] })))
  const ticket = await submit(result.draft)
  for (const report of [result, ticket, card()]) {
    const { losses, total, omitted, changes } = report.production.diff
    assert.equal(losses, 36)
    assert.equal(total, 45)
    assert.ok(omitted > 0)
    assert.equal(omitted + changes.length, total)
    assert.ok(changes.every((c) => c.kind === 'use' && c.before === '有效'))
  }
  accept(ticket.request)
  let offset = 0
  const restored = []
  do {
    const page = await read({ since: 1, offset, limit: 7 })
    assert.equal(page.production.losses, 36)
    restored.push(...page.production.changes)
    offset = page.nextOffset
  } while (offset !== undefined)
  assert.equal(new Set(restored.map((c) => JSON.stringify(c))).size, 45)
  assert.equal(restored.length, 45)
})

test('version comparisons can resume without repeating or losing production changes', async (t) => {
  const { edit, submit, accept, read, head } = setup(t, full())
  const request = head().request
  const x = await edit([{ op: 'work.write', unit: 'window', paragraphs: novelWrite.paragraphs }])
  accept((await submit(x.draft)).request)
  for (const input of [{ since: 1 }, { request, compareTo: head().request }]) {
    const rows = (data) => (Array.isArray(data.production) ? data.production : data.production.changes)
    const all = rows(await read(input))
    const paged = []
    let offset = 0
    do {
      const next = await read({ ...input, offset, limit: 1 })
      paged.push(...rows(next))
      offset = next.nextOffset
    } while (offset !== undefined)
    assert.equal(all.filter((c) => c.kind === 'use').length, 4)
    assert.deepEqual(paged, all)
  }
})

test('only world inputs reach simulation providers, including a mixed write and advance', () => {
  const project = make(novelPlan)
  project.extensions = { weather: { version: '1', data: {} } }
  const allowed = [
    'world',
    'branch',
    'horizon',
    'entities',
    'relations',
    'actions',
    'goals',
    'rules',
    'domains',
    'extensions'
  ]
  const simulation = {
    version: '1',
    compile(data, p) {
      assert.deepEqual(Object.keys(p).sort(), allowed.sort())
      assert.equal(p.actions[0].id, 'prep')
      p.actions[0].id = 'only-the-copy'
      return p.passages?.some((t) => t.text.includes('下雨')) ? [{ id: 'weather:rain', at: 8 }] : []
    }
  }
  const registry = new Registry([...builtin, { id: 'weather', simulation }])
  const legacy = new Registry([
    ...builtin,
    { id: 'weather', simulation: { version: '1', compile: (_, p) => p.passages.map((t) => t.text) } }
  ])
  assert.throws(
    () => applyBatch(project, [], 'old', legacy),
    (e) => /weather@1.*SimulationInput.*正文/.test(e.message) && e.cause instanceof TypeError
  )
  const write = { op: 'work.write', unit: 'window', paragraphs: ['下雨了。'] }
  const first = applyBatch(project, [], 'start', registry)
  for (const ops of [[write], [write, { op: 'advance', to: 8 }]]) {
    const result = applyBatch(project, ops, 'edit', registry)
    assert.deepEqual(result.events, first.events)
    assert.deepEqual(result.waiting, first.waiting)
    assert.equal(result.project.passages[0].text, '下雨了。')
  }
})
