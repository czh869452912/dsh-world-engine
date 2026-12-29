import { checkedTask } from './preflight-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { blank, evaluate } from '../dist/project/schema.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { editTask, submit, review } from '../dist/application/tasks.js'
import { scriptIndex, scriptPage, scriptTimeline } from '../dist/project/script.js'
import { writingBrief } from '../dist/project/works.js'
import { graph } from '../dist/knowledge/graph.js'
import { historyLens } from '../dist/project/history.js'
import { threadPreview, threadScript } from '../dist/project/threads.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { Library } from '../dist/project/store.js'
import { defaults } from '../dist/plugins/index.js'
import { dispatch } from '../dist/dsh/remote.js'
import { sessionContext } from '../dist/dsh/authoring.js'
import { registerWriter } from '../dist/dsh/writer.js'
import { scriptReading, scriptCoverage } from '../dist/project/scriptReading.js'
import { usageEvidence } from '../dist/project/historyReview.js'
import { productionIssues } from '../dist/project/productionReview.js'
import { compare } from '../dist/project/changes.js'
import { snapshot } from '../dist/engine/index.js'
import {
  historyOps,
  handover,
  planning,
  novelPlan,
  inkPlan,
  historyWrites,
  novelWrite
} from '../scripts/fixture-history.mjs'

const start = () => blank('取信')
const build = (extra = []) => applyBatch(start(), [...historyOps, ...extra], 'h1')
const brief = (v, work = 'main', unit = 'window') => writingBrief(v, defaults, work, unit)
const link = (op = handover) => {
  const { attempt, ...b } = op
  return { ...b, sources: ['event:' + attempt.id] }
}
const clone = structuredClone
const fixture = (t, p = start()) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('author', p)
  return { db, book: db.bound('author') }
}
test('A · a silent preparation followed by a shared handover stands without a work', (t) => {
  const v = build()
  assert.equal(validate(v, []).ok, true)
  assert.equal(v.project.works, undefined)
  assert.equal(v.project.passages.length, 0)
  assert.equal(v.events.length, 2)
  assert.deepEqual(
    scriptTimeline(scriptIndex(v)).map((r) => r.at),
    [7, 8]
  )
  const page = scriptPage(v, {})
  assert.equal(page.beats[1].history.kind, 'scene')
  assert.match(page.beats[1].story, /取件窗/)
  const { db, book } = fixture(t)
  const op = clone(historyOps)
  delete op.at(-2).history
  const bad = editTask(
    db,
    book,
    { task: 'summary', base: 1, step: 0, objective: '写成完整的取信现场', operations: op },
    true
  )
  assert.equal(bad.status, 'blocked')
  assert.equal(submit(db, book, 'summary', 1).request, null)
  const partial = clone(historyOps)
  delete partial.at(-2).history.end
  const draft = editTask(
    db,
    book,
    { task: 'incomplete', base: 1, step: 0, objective: '完整现场', operations: partial },
    true
  )
  assert.equal(draft.status, 'blocked')
  assert.match(JSON.stringify(draft.validation), /收场/)
  const restored = editTask(db, book, { task: 'incomplete', base: 1, step: 1, operations: [link()] }, true)
  assert.equal(restored.status, 'validated')
})
test('B · a successful no-op is not a transfer. Failed, expired and pending results cannot support receipt', (t) => {
  const normal = build()
  const { db, book } = fixture(t, normal.project)
  for (const kind of ['noop', 'failed', 'waiting', 'expired', 'planned']) {
    const p = clone(normal.project)
    const action = p.actions.at(-1)
    if (kind === 'noop') action.sets['持有/letter'] = 'zhou'
    if (kind === 'failed') action.needs['持有/letter'] = 'lan'
    if (['expired', 'waiting'].includes(kind)) {
      p.domains.ticket = ['yes', 'no']
      action.expects = { ticket: 'yes' }
      if (kind === 'expired') {
        action.until = 8
        p.horizon = 9
      }
    }
    if (kind === 'planned') action.at = 9
    const v = evaluate(p)
    const detail = scriptIndex(v).inspect(v.project.beats[1])
    assert.equal(detail.evidence[0].status, kind === 'noop' ? 'success' : kind)
    assert.equal(validate(v, []).ok, false, kind)
    assert.throws(() => db.propose(book, 1, '错误交接', p), /交接|持有|待决|未裁决|结果|步骤/)
  }
})
test('C · POV material excludes other facets and reports, even before sorting or limiting', () => {
  const v = build(planning)
  const one = JSON.stringify(brief(v))
  assert.match(one, /窗里咚的一声/)
  assert.doesNotMatch(one, /名单|抽屉|白纸|膝盖|替信|幕后|drawer|event:|hand|猜测|knock/)
  assert.match(JSON.stringify(brief(v, 'ink', 'opening')), /白纸/)
  const copy = clone(v.project)
  copy.beats[1].title = '内部标题'
  copy.beats[1].intent = '不愿赔偿'
  copy.beats[1].history.steps.unshift({ kind: 'sound', id: 'unseen', text: '私密的声响' })
  assert.equal(JSON.stringify(brief(evaluate(copy))), one)
  const moved = clone(v.project)
  moved.actions[1].messages.reverse()
  assert.throws(() => brief(evaluate(moved)), /消息|送达/)
  const swapped = clone(v.project)
  ;[swapped.actions[1].messages[0], swapped.actions[1].messages[1]] = [
    swapped.actions[1].messages[1],
    swapped.actions[1].messages[0]
  ]
  assert.throws(() => brief(evaluate(swapped)), /消息|取材/)
  for (const changed of [
    { ...inkPlan, view: undefined },
    { ...inkPlan, view: undefined, pov: 'lan' },
    { ...novelPlan, pov: 'zhou' }
  ]) {
    assert.throws(
      () => brief(build([planning[1], changed]), changed.work, changed.unit),
      /视角|片段|叙述|送达/
    )
  }
})
test('F · no history means no migration. Reject duplicate IDs, orphan steps and reused versions', (t) => {
  const legacy = clone(historyOps)
  delete legacy.at(-2).history
  delete legacy.at(-3).history
  const old = applyBatch(start(), legacy, 'legacy')
  const { db, book } = fixture(t, old.project)
  const original = db.head(book)
  assert.deepEqual(original.project, JSON.parse(JSON.stringify(old.project)))
  const v = build([...planning, ...historyWrites])
  const first = db.propose(book, 1, '完整历史', v.project)
  db.decide(first.request, true)
  const reused = clone(v.project)
  reused.beats[1].history.steps[1].text = '十六号'
  assert.throws(() => db.propose(book, 2, '复用', reused), /版本/)
  const missing = clone(v.project)
  missing.beats[1].history.steps.splice(2, 1)
  assert.throws(() => evaluate(missing), /步骤|片段/)
  const dup = clone(v.project)
  dup.beats[1].history.steps[0].id = 'drawer'
  assert.throws(() => evaluate(dup), /重复/)
  assert.deepEqual(db.read(original.request).project, original.project)
})

const run = (db, book, action) => dispatch(db, { session: 'author', action: { book, ...action } })
test('A · a trusted author request for a complete scene survives changing the model objective and later revisions', (t) => {
  const { db, book } = fixture(t)
  const ops = clone(historyOps)
  const actor = 'author'
  run(db, book, { op: 'requireScene', base: 1, enabled: true })
  db.bind('other-session', book)
  assert.match(sessionContext(db, actor), /作者要求本版本新任务交付完整现场/)
  assert.doesNotMatch(sessionContext(db, 'other-session'), /作者要求本版本新任务交付完整现场/)
  const summary = ops.at(-2)
  summary.history = { format: 1, kind: 'note', text: '周叔交出信。' }
  const draft = editTask(
    db,
    book,
    { base: 1, task: 'required', step: 0, objective: '只要简记', operations: ops },
    true,
    actor
  )
  assert.equal(draft.status, 'blocked')
  assert.equal(draft.requireScene, true)
  run(db, book, { op: 'requireScene', base: 1, enabled: false })
  assert.doesNotMatch(sessionContext(db, actor), /作者要求本版本新任务交付完整现场/)
  assert.equal(
    editTask(db, book, { base: 1, task: 'required', step: 1, operations: [link(summary)] }, true, actor)
      .status,
    'blocked'
  )
  const fixed = editTask(db, book, { base: 1, task: 'required', step: 2, operations: [link()] }, true, actor)
  assert.equal(fixed.status, 'validated')
  const requested = submit(db, book, 'required', 3, undefined, checkedTask(db, book, 'required', 3))
  run(db, book, { op: 'requireScene', base: 1, enabled: true })
  assert.equal(db.head(book).through, 0)
  db.decide(requested.request, true)
  assert.equal(db.head(book).through, 8)
  assert.doesNotMatch(sessionContext(db, actor), /作者要求本版本新任务交付完整现场/)
})
test('B/E · a failed action can retain its knock, but the previous prose cannot be relabelled', (t) => {
  const accept = clone(historyOps)
  const hand = accept.at(-2)
  hand.history.steps = hand.history.steps.filter((s) => s.id !== 'receive')
  hand.history.end = '周叔把信留在槽边。'
  const plan = { ...novelPlan, picks: novelPlan.picks.slice(0, 1), reports: [] }
  const text = { op: 'work.write', unit: 'window', paragraphs: ['我把信揣进衣袋。'] }
  const original = applyBatch(start(), [...accept, plan, text], 'v1')
  const { db, book } = fixture(t, original.project)
  const fail = clone(hand.attempt)
  fail.needs = { '持有/letter': 'lan' }
  const task = editTask(
    db,
    book,
    {
      base: 1,
      step: 0,
      task: 'failed',
      objective: '交接失败',
      operations: [{ op: 'event.put', item: fail }, text]
    },
    true
  )
  assert.equal(task.status, 'blocked')
  assert.match(JSON.stringify(task.validation), /原样/)
  const revised = applyBatch(original.project, [{ op: 'event.put', item: fail }, text], 'v2')
  assert.equal(snapshot(revised).get('持有/letter').value, 'zhou')
  assert.throws(() => db.propose(book, 1, '改动事件', revised.project), /原样/)
  const newText = { ...text, paragraphs: ['窗里咚的一声。伸到一半的手缩了回去。'] }
  assert.equal(
    editTask(db, book, { base: 1, step: 1, task: 'failed', operations: [newText] }, true).status,
    'validated'
  )
  db.decide(submit(db, book, 'failed', 2).request, true)
  assert.equal(db.head(book).project.passages[0].outcome, 'failed')
})
test('C · author approval covers the complete output including style, version, book and draft step', async (t) => {
  const { db, book } = fixture(t, build(planning).project)
  const request = db.head(book).request
  const target = { request, work: 'main', unit: 'window' }
  const install = (source) => {
    const tools = new Map()
    registerWriter({ tools: { register: (x) => tools.set(x.name, x) } }, db, book, {
      ...source,
      session: 'writer'
    })
    return (name = 'world_read', args = {}) =>
      tools.get(name).execute(args, { agent: { session: { id: 'writer' } } })
  }
  const invoke = install(target)
  await assert.rejects(invoke(), /不可用/)
  const preview = run(db, book, { op: 'previewWriting', target })
  assert.equal(preview.allowed, false)
  assert.throws(() => run(db, book, { op: 'approveWriting', target, token: 'forged', allow: true }), /预览/)
  run(db, book, { op: 'approveWriting', target, token: preview.token, allow: true })
  assert.equal(await invoke(), JSON.stringify(preview.brief))
  await assert.rejects(invoke('world_read', { unit: 'another' }), /不可用/)
  run(db, book, { op: 'approveWriting', target, token: preview.token, allow: false })
  await assert.rejects(invoke(), /不可用/)
  const style = {
    op: 'work.profile',
    style: { guide: '短句。', examples: ['原信在抽屉里。'], avoid: ['隐瞒名单'] }
  }
  editTask(db, book, { base: 1, step: 0, task: 'secret', objective: '试写', operations: [style] }, true)
  const altered = { ...target, draft: { task: 'secret', step: 1 } }
  const bad = run(db, book, { op: 'previewWriting', target: altered })
  assert.match(JSON.stringify(bad.brief), /原信在抽屉里/)
  const denied = install(altered)
  await assert.rejects(denied(), (e) => !/原信|名单|抽屉/.test(String(e)))
  assert.throws(() =>
    run(db, book, { op: 'approveWriting', target: altered, token: preview.token, allow: true })
  )
  editTask(
    db,
    book,
    { base: 1, step: 1, task: 'secret', operations: [{ op: 'work.profile', style: null }] },
    true
  )
  const final = { ...altered, draft: { task: 'secret', step: 2 } }
  const clean = run(db, book, { op: 'previewWriting', target: final })
  assert.deepEqual(clean.brief, preview.brief)
  assert.notEqual(clean.token, preview.token)
  run(db, book, { op: 'approveWriting', target: final, token: clean.token, allow: true })
  const writer = install(final)
  assert.deepEqual(JSON.parse(await writer()), JSON.parse(JSON.stringify(clean.brief)))
  await writer('world_edit', { paragraphs: novelWrite.paragraphs })
  assert.equal(db.task(book, 'secret').step, 3)
  await assert.rejects(writer(), /不可用/)
  assert.equal(db.head(book).project.passages.length, 0)
})
test('H · the author can trace one action to the exact novel and comic lines at their cited versions', () => {
  const v = build([...planning, ...historyWrites])
  const trace = () => scriptReading(v, { beat: 'hand', step: 'drawer' }).uses.rows
  const [novel, comic] = trace()
  assert.deepEqual(
    trace().map(({ work, facet, pick, row, quote, active }) => [work, facet, pick, row, quote, active]),
    [
      ['main', 'knock', 0, 1, '咚的一声', true],
      ['ink', 'knee', 1, 2, '膝盖', true]
    ]
  )
  assert.equal(novel.page, v.project.passages[0].id)
  assert.equal(novel.pageVersion, v.project.passages[0].version)
  assert.ok(comic.resultVersion)
  assert.equal(comic.resultVersion, v.project.works[1].units[0].result.version)
  v.project.passages[0].version = 'replacement'
  assert.deepEqual(
    trace().map((row) => row.active),
    [false, true]
  )
  assert.equal(trace()[0].pageVersion, novel.pageVersion)
})
test('D · a reading cut, a memory and a narrative grant are independent. Unused selections are absent', (t) => {
  const v = build([...planning, ...historyWrites])
  const { db, book } = fixture(t, v.project)
  const request = db.head(book).request
  const view = (mode, cut, at = 8, work = 'main') =>
    scopedRead(db, book, { request, mode, work, actor: 'lan', at, cut })
  assert.doesNotMatch(JSON.stringify(view('reader', 3)), /白纸|膝盖|抽屉|名单|原信/)
  assert.match(JSON.stringify(view('reader', 1, 8, 'ink')), /白纸/)
  assert.deepEqual(view('reader', 1, 7, 'ink').units, [])
  assert.equal(view('character', 1, 8, 'ink').facets, undefined)
  const first = view('character', 1)
  assert.deepEqual(
    first.facets.map((f) => f.text),
    ['咚的一声', '蓝线']
  )
  assert.doesNotMatch(JSON.stringify(first), /送来就这样|触感|挑开|右沿|剪齐/)
  assert.equal(view('character', 3).observations.length, 0)
  const seen = run(db, book, { op: 'historyLens', request, actor: 'lan', at: 8 })
  assert.match(JSON.stringify(seen), /右沿/)
  assert.doesNotMatch(JSON.stringify(seen), /膝盖|抽屉|名单|原信|event:|knock|drawer/)
  assert.deepEqual(run(db, book, { op: 'historyLens', request, actor: 'lan', at: 7 }).rows, [])
  assert.match(JSON.stringify(run(db, book, { op: 'historyLens', request, actor: 'zhou', at: 7 })), /剪刀/)
  const partial = build([...planning, { ...novelWrite, uses: novelWrite.uses.slice(0, 1) }])
  const linked = usageEvidence(partial.project, partial.project.works[0], partial.project.works[0].units[0])
  assert.equal(linked.length, 1)
  const wrong = build([...planning, { ...novelWrite, uses: [{ pick: 2, row: 2, quote: '送来' }] }])
  assert.match(JSON.stringify(productionIssues(wrong)), /逐字/)
  const draft = build([...planning, { ...inkPlan, work: 'ink' }, { ...historyWrites[1], draft: true }])
  const staged = fixture(t, draft.project)
  assert.throws(
    () =>
      scopedRead(staged.db, staged.book, {
        request: staged.db.head(staged.book).request,
        work: 'ink',
        mode: 'reader',
        at: 8,
        cut: 1
      }),
    /范围/
  )
})
test('E · confirm private edits in a new task step without rewriting pages, reject stale and visible changes', (t) => {
  const v = build([...planning, ...historyWrites])
  const { db, book } = fixture(t, v.project)
  const source = db.head(book)
  const change = { ...link(), intent: '拖到最后一班船开走。' }
  const echo = editTask(
    db,
    book,
    { base: 1, step: 0, task: 'echo', objective: '原样交稿', operations: [change, ...historyWrites] },
    true
  )
  assert.equal(echo.status, 'blocked')
  assert.equal(review(db, book, 'echo', 1, true).confirmation.units.length, 2)
  assert.equal(submit(db, book, 'echo', 1).request, null)
  const edit = editTask(
    db,
    book,
    { step: 0, base: 1, task: 'motive', objective: '修订动机', operations: [change] },
    true
  )
  assert.equal(edit.status, 'blocked')
  assert.equal(edit.confirmation, undefined)
  const report = review(db, book, 'motive', 1, true)
  assert.equal(report.confirmation.units.length, 2)
  const token = report.confirmation.token
  const op = { op: 'reaffirmTask', task: 'motive', step: 1, token }
  assert.throws(() => run(db, book, { ...op, token: 'invalid' }))
  assert.equal(run(db, book, op).confirmed, 2)
  assert.throws(() => run(db, book, op), /最新步骤/)
  const pending = submit(db, book, 'motive', 2)
  assert.equal(pending.status, 'pending')
  assert.equal(db.head(book).request, source.request)
  db.decide(pending.request, true)
  const accepted = db.head(book)
  assert.deepEqual(accepted.project.passages, source.project.passages)
  assert.deepEqual(accepted.events, source.events)
  assert.equal(JSON.stringify(brief(accepted)), JSON.stringify(brief(source)))
  const next = clone(change)
  next.history.steps.find((s) => s.id === 'thread').facets[0].text = '红线挂在缺口。'
  editTask(db, book, { step: 0, base: 2, task: 'color', objective: '修订线索', operations: [next] }, true)
  const changes = review(db, book, 'color', 1, true)
  assert.equal(changes.status, 'blocked')
  assert.deepEqual(
    changes.confirmation.units.map((x) => x.work),
    ['ink']
  )
})

test('G · coverage follows exact event IDs. Re-running old manuscript links does not retype, advance or version them', (t) => {
  const p = blank('旧稿补建')
  p.entities = [
    { kind: 'character', id: 'lan', name: '林岚' },
    { kind: 'character', id: 'zhou', name: '周叔' },
    { kind: 'thread', id: 'list', name: '名单' }
  ]
  p.horizon = 8
  const changes = []
  for (const i of [1, 2, 3]) {
    const unit = 'unit-' + i,
      event = 'event-' + i
    p.actions.push({
      id: event,
      at: i + 4,
      actor: 'lan',
      fragment: { track: '正文', title: '第' + i + '场', detail: '林岚等叫号' }
    })
    p.passages.push({
      id: 'page-' + i,
      event,
      chapter: '第一章',
      version: 'original',
      text: '第' + i + '次铃响。',
      reveals: []
    })
    changes.push(
      {
        op: 'beat.put',
        id: unit,
        sources: ['event:' + event],
        threads: ['正文', 'list'],
        intent: '等传唤',
        choice: '排队',
        stakes: '误船'
      },
      { op: 'work.plan', unit, beats: [unit], pov: 'lan', show: ['铃声'], goal: '等传唤', stop: '铃声止' },
      { op: 'work.bind', unit, event }
    )
  }
  p.actions.push({
    id: 'separate',
    at: 7,
    actor: 'zhou',
    fragment: { track: 'list', title: '备信', detail: '封信', offstage: true, origin: 'event-3' }
  })
  const initial = evaluate(p)
  const { db, book } = fixture(t, p)
  assert.deepEqual(
    scriptReading(initial, { event: 'event-2' }).rows.map((r) => r.text),
    ['第2次铃响。']
  )
  const attached = applyBatch(p, changes, 'links')
  assert.equal(scriptCoverage(attached).unbound.length, 0)
  assert.deepEqual(
    scriptReading(attached, { coverage: 'missing' }).rows.map((r) => r.event),
    ['separate']
  )
  const deferred = applyBatch(
    attached.project,
    [{ op: 'script.defer', event: 'separate', status: 'uncertain', reason: '待核对原件' }],
    'pending'
  )
  assert.equal(scriptCoverage(deferred).deferred.length, 1)
  const extra = {
    op: 'beat.put',
    id: 'other',
    sources: ['event:separate'],
    threads: ['list'],
    intent: '等叫号',
    choice: '封信',
    stakes: '来不及'
  }
  const all = applyBatch(deferred.project, [extra], 'complete')
  assert.equal(scriptCoverage(all).deferred.length, 0)
  assert.equal(scriptCoverage(all).missing.length, 0)
  assert.equal(all.project.beats.length, 4)
  assert.equal(all.project.works[0].units.length, 3)
  const alreadyCovered = applyBatch(
    all.project,
    [{ op: 'script.defer', event: 'separate', status: 'archived', reason: '已有原件' }],
    'duplicate'
  )
  assert.match(JSON.stringify(productionIssues(alreadyCovered)), /暂缓项须引用未入剧本/)
  db.decide(db.propose(book, 1, '补建', all.project).request, true)
  const again = applyBatch(db.head(book).project, [...changes, extra], 'retry')
  assert.deepEqual(again.events, initial.events)
  assert.equal(again.through, initial.through)
  assert.deepEqual(again.project.passages, initial.project.passages)
  assert.deepEqual(JSON.parse(JSON.stringify(again.project)), JSON.parse(JSON.stringify(all.project)))
  assert.equal(validate(again, []).ok, true)
})
test('H/F · long scenes are paged by intact steps. Step revisions check version, deletion retires IDs across intervening edits', (t) => {
  const first = clone(historyOps)
  const extra = Array.from({ length: 25 }, (_, i) => ({
    kind: 'action',
    id: 'move' + i,
    actor: 'lan',
    text: '她移动了一步。'.repeat(120)
  }))
  first.at(-2).history.steps.push(...extra)
  const v = applyBatch(start(), first, 'v1')
  const { db, book } = fixture(t, v.project)
  const seen = []
  let offset = 0
  do {
    const result = scriptReading(v, { beat: 'hand', offset })
    assert.ok(JSON.stringify(result).length < 12288)
    seen.push(...result.rows.flatMap((r) => (r.step ? [r.step.id] : [])))
    offset = result.nextOffset
  } while (offset)
  assert.deepEqual(
    seen,
    first.at(-2).history.steps.map((s) => s.id)
  )
  const change = { op: 'beat.step', id: 'hand', version: 'v1', step: 'move0', remove: true }
  const v2 = applyBatch(v.project, [change], 'v2')
  assert.throws(() => applyBatch(v2.project, [change], 'v3'), /版本/)
  db.decide(db.propose(book, 1, '删掉一步', v2.project).request, true)
  const restored = applyBatch(
    v2.project,
    [{ op: 'beat.step', id: 'hand', version: 'v2', step: 'move0', replace: extra[0] }],
    'v3'
  )
  assert.throws(() => db.propose(book, 2, '复用', restored.project), /不能复用/)
  const reused = clone(v2.project)
  reused.beats[1].version = 'v1'
  reused.beats[1].intent = '新动机'
  assert.throws(() => db.propose(book, 2, '复用', reused), /旧版本号/)
})

// Fixed later evidence. Opening the envelope and hearing a confession confer
// different knowledge. Neither grants the customer a view of the earlier room.
const unseal = {
  op: 'beat.put',
  id: 'unseal',
  threads: ['正文'],
  intent: '验信',
  choice: '拆开蓝线',
  stakes: '去找周叔',
  attempt: { id: 'opened', actor: 'lan', at: 12, needs: { '持有/letter': 'lan' } },
  history: {
    format: 1,
    kind: 'scene',
    act: 'reveal',
    heading: '夜 · 舱内',
    present: ['lan'],
    silent: true,
    start: '信还在衣袋里。',
    steps: [
      {
        id: 'read',
        actor: 'lan',
        kind: 'action',
        text: '林岚解开蓝线，抖开白纸。',
        facets: [{ id: 'sheet', viewer: 'lan', via: 'sight', text: '纸上一个字也没有。' }]
      }
    ],
    end: '白纸铺在膝上。'
  }
}
const testimony = {
  op: 'beat.put',
  id: 'confess',
  threads: ['正文', 'list'],
  intent: '交还原物',
  choice: '承认调包',
  stakes: '林岚是否相信',
  attempt: {
    id: 'confession',
    actor: 'zhou',
    at: 15,
    messages: [{ to: 'lan', via: '事后口述', memory: { note: '我换了信，把原信收起来了。' } }]
  },
  history: { format: 1, kind: 'note', text: '周叔承认调换了信，但没有提到叫号铃。' }
}
const reveal = {
  op: 'work.plan',
  unit: 'discover',
  beats: ['unseal'],
  pov: 'lan',
  at: 12,
  picks: [{ beat: 'unseal', step: 'read', facet: 'sheet' }],
  goal: '发现信件异常',
  stop: '停在眼前的纸上'
}
const later = {
  op: 'work.plan',
  unit: 'recall',
  beats: ['prepare', 'confess'],
  pov: 'lan',
  at: 7,
  tellingAt: 15,
  reports: [{ source: 'event:confession', index: 0 }],
  requires: [{ unit: 'discover', ...reveal.picks[0] }],
  goal: '转述周叔的事后口述',
  stop: '承认换信。'
}
const discovered = {
  op: 'work.write',
  unit: 'discover',
  paragraphs: ['我铺开那张纸。白纸，一个字也没有。'],
  uses: [{ pick: 0, row: 1, quote: '白纸' }]
}
const revelation = [
  ...planning,
  ...historyWrites,
  unseal,
  testimony,
  { op: 'advance', to: 15 },
  reveal,
  discovered,
  later,
  { op: 'work.write', unit: 'recall', paragraphs: ['到这时周叔才告诉我，那天他换了信。'], disclosed: [0] }
]

test('D · delayed testimony is a report, never earlier eyewitness access. The sender can recall a separate perception', (t) => {
  const v = build(revelation)
  assert.deepEqual(productionIssues(v), [])
  const { db, book } = fixture(t, v.project)
  const read = (cut, at, mode = 'reader') =>
    scopedRead(db, book, { request: db.head(book).request, mode, cut, at, actor: 'lan' })
  assert.doesNotMatch(JSON.stringify(read(5, 8)), /白纸|换了信/)
  assert.match(JSON.stringify(read(4, 12)), /白纸/)
  assert.doesNotMatch(JSON.stringify(read(5, 14)), /换了信/)
  assert.match(JSON.stringify(read(5, 15)), /换了信/)
  assert.equal(read(4, 15, 'character').observations.length, 0)
  assert.equal(read(5, 15, 'character').observations[0].at, 15)
  const material = brief(v, 'main', 'recall').scene
  assert.deepEqual(material.visible, [])
  assert.equal(material.at, 7)
  assert.equal(material.tellingAt, 15)
  assert.equal(material.reports[0].via, '事后口述')
  assert.doesNotMatch(JSON.stringify(material), /剪刀|叫号铃|名单|膝盖|抽屉/)
  const late = clone(v.project)
  late.actions.find((a) => a.id === 'confession').messages[0].delay = 1
  assert.throws(() => brief(evaluate(late), 'main', 'recall'), /送达/)
  const zhou = {
    op: 'work.plan',
    unit: 'old',
    pov: 'zhou',
    at: 7,
    tellingAt: 15,
    beats: ['prepare'],
    picks: [{ beat: 'prepare', step: 'scissors', facet: 'remember' }],
    goal: '回忆铃声响起的时刻',
    stop: '放下剪刀'
  }
  assert.match(JSON.stringify(brief(build([...revelation, zhou]), 'main', 'old')), /剪刀/)
  const impostor = { ...zhou, pov: 'lan' }
  assert.throws(() => brief(build([...revelation, impostor]), 'main', 'old'), /视角/)
  assert.throws(
    () => brief(build([...revelation, { ...later, tellingAt: undefined }]), 'main', 'recall'),
    /早于|送达/
  )
})

test('E · reordering or losing the referenced sentence suspends a later reveal without moving world time or other works', (t) => {
  const v = build(revelation)
  const { db, book } = fixture(t, v.project)
  const prior = db.head(book)
  const changed = applyBatch(prior.project, [{ op: 'work.order', unit: 'recall', before: 'discover' }], 'new')
  const conflict = /前置披露.*discover.*sheet/
  assert.match(JSON.stringify(productionIssues(changed)), conflict)
  assert.throws(() => brief(changed, 'main', 'recall'), conflict)
  assert.deepEqual(changed.events, v.events)
  assert.deepEqual(changed.project.works[1], prior.project.works[1])
  const page = prior.project.passages[3]
  const removed = applyBatch(
    prior.project,
    [{ op: 'passage.write', id: page.id, chapter: page.chapter, text: '我把信藏进怀里。' }],
    'newer'
  )
  assert.match(JSON.stringify(productionIssues(removed)), conflict)
  assert.throws(() => brief(removed, 'main', 'recall'), conflict)
  assert.equal(db.head(book).request, prior.request)
  assert.deepEqual(db.read(prior.request).project.passages[3], page)
  const update = applyBatch(
    prior.project,
    [
      {
        op: 'passage.write',
        id: prior.project.passages[0].id,
        chapter: prior.project.passages[0].chapter,
        text: '我抬起头。'
      }
    ],
    'other'
  )
  const w = update.project.works[0],
    u = w.units[0]
  assert.deepEqual(
    usageEvidence(update.project, w, u).map((e) => e.active),
    [false, false, true, true]
  )
})

test('G · identical selected plans and step replacements keep their versions. Re-selecting a changed report pins new content', (t) => {
  const written = build([...planning, ...historyWrites])
  const { db, book } = fixture(t, written.project)
  const before = db.head(book)
  const hand = before.project.beats[1]
  const same = applyBatch(
    before.project,
    [
      ...planning,
      {
        op: 'beat.step',
        id: 'hand',
        version: hand.version,
        step: 'drawer',
        replace: hand.history.steps.find((s) => s.id === 'drawer')
      }
    ],
    'retry'
  )
  assert.deepEqual(same.project, before.project)
  assert.equal(validate(same, []).ok, true)
  const modified = clone(handover.attempt)
  modified.messages[0].memory.note = '他打结后会留下半寸线尾。'
  const refreshed = applyBatch(before.project, [{ op: 'event.put', item: modified }, novelPlan], 'updated')
  const unit = refreshed.project.works[0].units[0]
  assert.equal(unit.version, 'updated')
  assert.match(JSON.stringify(brief(refreshed)), /半寸/)
  assert.notEqual(unit.selection, before.project.works[0].units[0].selection)
  assert.equal(validate(refreshed, []).ok, false)
  const bypass = { ...novelPlan, picks: undefined, reports: [], show: ['抽屉里有原信。'] }
  assert.throws(() => brief(build([bypass])), /picks|片段/)
})

test('E · editing only the opening paragraph or dropping the pick cannot launder a failed handover', (t) => {
  const v = build([novelPlan, novelWrite])
  const { db, book } = fixture(t, v.project)
  const hand = clone(link())
  hand.history.steps.pop()
  hand.history.end = '线还勾在缺口上。林岚空手离开。'
  const action = clone(handover.attempt)
  action.needs = { '持有/letter': 'lan' }
  const plan = { ...novelPlan, picks: novelPlan.picks.slice(0, 3), reports: [], stop: '空手离开。' }
  const text = {
    ...novelWrite,
    paragraphs: ['窗内咚的一声。蓝线挂住了。', ...novelWrite.paragraphs.slice(1)],
    uses: novelWrite.uses.slice(0, 3)
  }
  const ops = [{ op: 'event.put', item: action }, hand, plan, text]
  const changed = applyBatch(v.project, ops, 'fail')
  assert.deepEqual(productionIssues(changed), [])
  assert.throws(() => db.propose(book, 1, '改为失败', changed.project), /第 3 行.*把信收进衣袋/)
  const draft = editTask(
    db,
    book,
    { base: 1, task: 'failed', step: 0, objective: '改为交接受阻', operations: ops },
    true
  )
  assert.equal(draft.status, 'blocked')
  const update = { ...text, paragraphs: [...text.paragraphs.slice(0, 2), '我的手没碰到信。'] }
  const done = editTask(db, book, { base: 1, task: 'failed', step: 1, operations: [update] }, true)
  assert.equal(done.status, 'validated')
  const accepted = db.decide(submit(db, book, 'failed', 2).request, true)
  assert.equal(snapshot(accepted).get('持有/letter').value, 'zhou')
  assert.equal(accepted.project.passages[2].outcome, 'failed')
})

test('E · revision impact points to the cited novel line and leaves the comic without a color change', () => {
  const before = build([...planning, ...historyWrites])
  const next = clone(link())
  next.history.steps.find((s) => s.id === 'thread').facets[0].text = '红线挂住了。'
  const after = applyBatch(before.project, [next], 'change')
  const impact = compare(before, after).impact.before
  assert.deepEqual(
    impact.units.flatMap((u) => (u.links ?? []).map((l) => [u.work, l.facet, l.page, l.row, l.quote])),
    [['main', 'blue', before.project.passages[0].id, 1, '蓝线']]
  )
})

test('J · local prompt replay uses only the selected row, records missing evidence and quarantines simulated output', (t) => {
  const asset = (revision) => ({
    op: 'asset.put',
    item: {
      name: '抽屉里的名单',
      mediaId: 'secret',
      revision,
      kind: 'image',
      target: '原信',
      uri: 'local-only/' + revision,
      credit: '内部参考'
    }
  })
  const v = build([...planning, ...historyWrites, asset(1)])
  const { db, book } = fixture(t, v.project)
  const first = db.head(book)
  const request = first.request
  const target = { request, work: 'main', unit: 'window', row: 1, reference: 'secret' }
  const preview = (target) => run(db, book, { op: 'previewSample', target })
  const actor = preview(target)
  const prompt = JSON.stringify(actor.input)
  assert.match(prompt, /窗里咚的一声/)
  assert.match(prompt, /蓝线/)
  assert.doesNotMatch(prompt, /名单|secret|抽屉|膝盖|白纸|衣袋|剪齐|drawer|local-only|原信|隐瞒/)
  const comic = preview({ request, work: 'ink', unit: 'opening', row: 1 })
  assert.match(JSON.stringify(comic.input), /白纸/)
  assert.doesNotMatch(JSON.stringify(comic.input), /膝盖|咚的一声/)
  const save = {
    op: 'saveSample',
    target,
    token: actor.token,
    simulation: '不当画面，镜头越过窗户拍到抽屉里的名单。'
  }
  assert.throws(() => run(db, book, { ...save, token: comic.token }), /试样/)
  const saved = run(db, book, save)
  assert.equal(saved.status, 'pending')
  assert.equal(run(db, book, save).id, saved.id)
  const history = () => run(db, book, { op: 'samples', work: 'main', unit: 'window' }).rows
  assert.equal(history().length, 1)
  assert.deepEqual(history()[0].changes, [])
  assert.equal(db.head(book).request, first.request)
  assert.doesNotMatch(
    JSON.stringify(scopedRead(db, book, { request, mode: 'reader', work: 'main', at: 8, cut: 3 })),
    /名单|抽屉/
  )
  assert.equal(
    run(db, book, { op: 'previewWriting', target: { work: 'main', unit: 'window', request } }).allowed,
    false
  )
  const newer = applyBatch(first.project, [asset(2)], 'ref2')
  db.decide(db.propose(book, 1, '更新参考', newer.project).request, true)
  const updated = history()[0]
  assert.deepEqual(updated.changes, ['参考素材'])
  assert.equal(updated.provenance.reference.revision, 1)
  assert.deepEqual(updated.input, actor.input)
  assert.equal(updated.simulation, save.simulation)
  assert.throws(() => run(db, book, save), /采纳版本/)
  const next = preview({ ...target, request: db.head(book).request })
  assert.equal(next.provenance.reference.revision, 2)
  assert.equal(JSON.stringify(next.input), prompt)
  const elsewhere = fixture(t, build([...planning, { ...novelWrite, uses: [] }]).project)
  const unproven = run(elsewhere.db, elsewhere.book, {
    op: 'previewSample',
    target: { request: elsewhere.db.head(elsewhere.book).request, work: 'main', unit: 'window', row: 1 }
  })
  assert.equal(unproven.input, undefined)
  assert.match(unproven.gaps[0], /uses/)
})

test('F · first edit of a legacy database protects earlier accepted versions, including after reopen', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-history-upgrade-'))
  const file = join(dir, 'old.db')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const ops = clone(historyOps)
  for (const b of ops.filter((op) => op.op === 'beat.put')) delete b.history
  const a = applyBatch(start(), ops, 'one')
  const revise = (version, choice) => {
    const p = clone(a.project)
    Object.assign(p.beats[0], { version, choice })
    return p
  }
  const b = revise('second', '备信')
  const legacy = new DatabaseSync(file)
  try {
    legacy.exec(
      'CREATE TABLE entries(request TEXT PRIMARY KEY,book TEXT,base INTEGER,label TEXT,payload TEXT,status TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP)'
    )
    const insert = legacy.prepare(
      "INSERT INTO entries(request,book,base,label,payload,status) VALUES(?,'old',?,'旧稿',?,?)"
    )
    insert.run('a', 0, JSON.stringify(a), 'accepted')
    insert.run('ignored', 1, JSON.stringify(evaluate(revise('third', '退回稿'))), 'rejected')
    insert.run('b', 1, JSON.stringify(evaluate(b)), 'accepted')
  } finally {
    legacy.close()
  }
  let db = new Library(file)
  try {
    const stamp = db.changeToken()
    assert.deepEqual(db.read('a').project, JSON.parse(JSON.stringify(a.project)))
    db.head('old')
    assert.equal(db.changeToken(), stamp)
    const conflict = revise(a.project.beats[0].version, '与旧版本不同')
    assert.throws(() => db.propose('old', 2, '旧版复用', conflict), /旧版本号/)
    db.decide(db.propose('old', 2, '第三版', revise('third', '收起剪刀')).request, true)
    db.close()
    db = new Library(file)
    assert.throws(() => db.propose('old', 3, '再用旧版', conflict), /旧版本号/)
    assert.deepEqual(db.read('a').project, JSON.parse(JSON.stringify(a.project)))
  } finally {
    db.close()
  }
})

test('F · a pre-history report basis is unchanged on import and fork. New approvals, drafts and references stay on their line', (t) => {
  const ops = clone(historyOps)
  for (const b of ops.filter((o) => o.op === 'beat.put')) {
    b.story = b.choice
    delete b.history
  }
  const { picks, ...plan } = novelPlan
  const { uses, ...text } = novelWrite
  const v = applyBatch(start(), [...ops, plan, text], 'v0')
  const unit = v.project.works[0].units[0]
  delete unit.selection
  // Frozen using the unmodified 4bb8dd9 runtime with the same v0 commands.
  unit.result.basis = 'b40869180d058c9031682e80e70d6208cefc4167b383b7a27184a50d2335c3d1'
  const { db, book } = fixture(t, v.project)
  const first = db.head(book)
  const stamp = db.changeToken()
  assert.deepEqual(productionIssues(first), [])
  assert.equal(first.project.works[0].units[0].selection, undefined)
  assert.equal(db.changeToken(), stamp)
  const origin = { kind: 'fork', parents: [first.request] }
  const [branch] = db.publishLines('author', book, [{ origin, name: '旧稿副本', project: first.project }])
  assert.deepEqual(db.head(branch).project.works, first.project.works)
  assert.deepEqual(db.head(branch).project.passages, first.project.passages)
  const altered = clone(first.project)
  altered.beats[1].choice = '不交信'
  assert.throws(
    () => db.publishLines('author', book, [{ origin, name: '复用原版本', project: altered }]),
    /版本/
  )
  const target = { request: first.request, work: 'main', unit: 'window' }
  const preview = run(db, book, { op: 'previewWriting', target })
  run(db, book, { op: 'approveWriting', target, token: preview.token, allow: true })
  db.switchLine('author', book, branch)
  assert.throws(() => run(db, book, { op: 'previewWriting', target }), /绑定/)
  assert.throws(() => run(db, branch, { op: 'previewWriting', target }), /最新/)
  const child = { ...target, request: db.head(branch).request }
  assert.equal(run(db, branch, { op: 'previewWriting', target: child }).allowed, false)
  assert.throws(
    () => run(db, branch, { op: 'approveWriting', target: child, token: preview.token, allow: true }),
    /重新打开/
  )
  assert.equal(db.head(book).request, first.request)
})

test('A/B · empty environmental scenes, silent scenes, incomplete drafts and bare mental summaries have separate outcomes', (t) => {
  const scene = {
    op: 'beat.put',
    id: 'wind',
    threads: ['正文'],
    trigger: '海风掀动窗帘',
    intent: '挡住风口',
    choice: '窗闩松脱',
    stakes: '雨水将打进房间',
    attempt: { id: 'gust', at: 1 },
    history: {
      kind: 'scene',
      format: 1,
      act: 'storm',
      heading: '夜 · 空屋',
      present: [],
      silent: true,
      start: '窗户半开。',
      steps: [{ kind: 'environment', id: 'open', text: '风把窗扇推开，雨点打在桌面上。' }],
      end: '窗户大开，纸页被打湿。'
    }
  }
  const v = applyBatch(start(), [scene, { op: 'advance', to: 1 }], 'weather')
  assert.equal(validate(v, [{ kind: 'history.delivery', beats: ['wind'] }]).ok, true)
  const { db, book } = fixture(t)
  const weak = clone(historyOps)
  weak.at(-2).history.steps = [
    { kind: 'action', id: 'stall', actor: 'zhou', text: '周叔权衡再三，终于做出决定。' }
  ]
  weak.at(-2).history.silent = true
  const failed = editTask(
    db,
    book,
    { base: 1, step: 0, task: 'weak', objective: '写一幕取信现场', operations: weak },
    true
  )
  assert.equal(failed.status, 'blocked')
  assert.match(JSON.stringify(failed.validation), /动作/)
  assert.throws(() => db.propose(book, 1, '导入', applyBatch(start(), weak, 'h1').project), /动作/)
  const draft = clone(historyOps)
  draft.at(-2).history.stage = 'draft'
  draft.at(-2).history.steps = []
  const partial = applyBatch(start(), draft, 'loose')
  assert.equal(validate(partial, []).ok, true)
  assert.equal(validate(partial, [{ kind: 'history.delivery', beats: ['hand'] }]).ok, false)
  assert.equal(scriptPage(partial, {}).beats[1].history.state, '阶段稿')
  assert.throws(() => db.propose(book, 1, '写一幕取信现场', partial.project), /完整现场/)
  const ignored = editTask(
    db,
    book,
    { base: 1, step: 0, task: 'adapt', objective: '写一幕影视剧本', operations: [{ op: 'advance', to: 1 }] },
    true
  )
  assert.equal(ignored.requireScene, undefined)
})

test('B · presentation order is local to its act. Simultaneous steps never change events or make a second handover', () => {
  const first = build()
  const other = { ...link(), id: 'other', history: undefined, story: '窗内传来木响。' }
  const earlier = {
    ...link(),
    id: 'prior',
    history: { format: 1, kind: 'note', act: 'letter', order: 0, text: '叫到十七号。' }
  }
  const v = applyBatch(first.project, [other, earlier], 'supplement')
  assert.deepEqual(v.events, first.events)
  assert.deepEqual(
    scriptTimeline(scriptIndex(v)).map((r) => r.beat.id),
    ['prepare', 'prior', 'other', 'hand']
  )
  assert.equal(v.events.filter((e) => e.id === 'handover').length, 1)
  assert.throws(() => applyBatch(v.project, [{ ...earlier, id: 'same' }], 'duplicate'), /order/)
})

test('E · selecting a revised clue cannot renew an unchanged literal quotation of the former color', (t) => {
  const v = build([novelPlan, novelWrite])
  const { db, book } = fixture(t, v.project)
  const changed = clone(link())
  const step = changed.history.steps.find((s) => s.id === 'thread')
  step.text = step.text.replace('蓝', '红')
  step.facets[0].text = step.facets[0].text.replace('蓝', '红')
  const bad = editTask(
    db,
    book,
    { task: 'color', base: 1, step: 0, objective: '改线色', operations: [changed, novelPlan, novelWrite] },
    true
  )
  assert.equal(bad.status, 'blocked')
  assert.match(JSON.stringify(bad.validation), /第 1 行.*蓝线/)
  const red = clone(novelWrite)
  red.uses[1].quote = '红线'
  red.paragraphs[0] = red.paragraphs[0].replace('蓝', '红')
  const good = editTask(db, book, { task: 'color', base: 1, step: 1, operations: [red] }, true)
  assert.equal(good.status, 'validated')
  const approved = db.decide(submit(db, book, 'color', 2).request, true)
  assert.match(approved.project.passages[0].text, /红线/)
  assert.deepEqual(
    approved.project.passages.slice(1),
    db.baseline({ book, base: 1 }).project.passages.slice(1)
  )
})

test('D/E · checking reports cannot revive an edited quote or erase a different intact line', (t) => {
  const v = build([...planning, ...historyWrites])
  const first = v.project.passages[0]
  const without = applyBatch(
    v.project,
    [
      { op: 'passage.write', chapter: first.chapter, id: first.id, text: '窗里咚的一声。' },
      { op: 'work.write', unit: 'window', disclosed: [0] }
    ],
    'rev'
  )
  assert.deepEqual(productionIssues(without), [])
  const w = without.project.works[0],
    u = w.units[0]
  assert.deepEqual(u.result.uses, novelWrite.uses.slice(2))
  assert.deepEqual(u.result.disclosed, [0])
  const { db, book } = fixture(t, without.project)
  const read = (cut) =>
    scopedRead(db, book, { request: db.head(book).request, mode: 'character', actor: 'lan', cut, at: 8 })
  assert.equal(read(1).facets, undefined)
  assert.deepEqual(read(2).facets, [{ via: 'hearing', text: '送来就这样。' }])
  assert.equal(read(3).observations.length, 1)
})

test('D/E · a draft with obsolete prerequisite provenance cannot be handed to a later writer', (t) => {
  const v = build(revelation)
  const { db, book } = fixture(t, v.project)
  const { attempt, ...beat } = unseal
  const revised = { ...beat, sources: ['event:opened'], intent: '核对字迹' }
  const pending = editTask(
    db,
    book,
    { task: 'before', step: 0, base: 1, objective: '验信动机', operations: [revised] },
    true
  )
  assert.equal(pending.status, 'blocked')
  const target = {
    work: 'main',
    unit: 'recall',
    request: db.head(book).request,
    draft: { task: 'before', step: 1 }
  }
  assert.throws(() => run(db, book, { op: 'previewWriting', target }), /前置披露/)
  const token = review(db, book, 'before', 1, true).confirmation.token
  run(db, book, { op: 'reaffirmTask', task: 'before', step: 1, token })
  const preview = run(db, book, {
    op: 'previewWriting',
    target: { ...target, draft: { task: 'before', step: 2 } }
  })
  assert.equal(preview.allowed, false)
  assert.match(JSON.stringify(preview.brief), /我换了信/)
})

test('H/J · a storyboard quote follows the exact frame ID and sound line through a single-shot edit', (t) => {
  const plan = { ...novelPlan, work: 'board' }
  const frame = {
    id: 'A-010',
    seconds: 3,
    framing: '特写',
    camera: '木窗外侧，固定',
    blocking: '木槽在画面正中，隔板挡住窗内。',
    shot: '白信封滑过木槽，蓝线绊住右沿。',
    sound: '窗里咚的一声。',
    cut: '定在绷紧的线尾。'
  }
  const write = {
    op: 'work.write',
    work: 'board',
    unit: 'window',
    output: [frame],
    uses: [{ pick: 0, row: 1, quote: '咚的一声', shot: 'A-010' }]
  }
  const ops = [{ op: 'work.profile', work: 'board', title: '取信分镜', module: 'storyboard' }, plan, write]
  const original = build(ops)
  assert.deepEqual(productionIssues(original), [])
  const fromQuote = (uses, output = [frame]) => build([ops[0], plan, { ...write, output, uses }])
  const link = { pick: 0, quote: '咚的一声' }
  assert.deepEqual(fromQuote([link]).project, original.project)
  const repeated = [frame, { ...frame, id: 'A-020' }]
  assert.throws(() => fromQuote([link], repeated), /原句跨行重复/)
  const specific = fromQuote([{ ...link, shot: 'A-020' }], repeated)
  assert.deepEqual(specific.project, fromQuote([{ ...link, row: 2, shot: 'A-020' }], repeated).project)
  assert.throws(() => fromQuote([{ ...link, shot: 'A-030' }], repeated), /找不到该原句/)
  const { db, book } = fixture(t, original.project)
  const target = { request: db.head(book).request, work: 'board', unit: 'window', row: 1 }
  const sample = run(db, book, { op: 'previewSample', target })
  assert.equal(sample.provenance.shot, frame.id)
  assert.deepEqual(sample.input.lines, ['所闻　窗里咚的一声。'])
  const replace = (sound, uses) =>
    applyBatch(
      original.project,
      [{ ...write, replaceShot: frame.id, output: [{ ...frame, sound }], uses }],
      'new-frame'
    )
  const bad = replace(frame.sound, [{ ...write.uses[0], shot: 'A-020' }])
  assert.match(JSON.stringify(productionIssues(bad)), /镜号/)
  const missing = replace('远处汽笛声。')
  assert.match(JSON.stringify(productionIssues(missing)), /原句/)
  const repaired = replace('远处汽笛声。', [])
  assert.deepEqual(productionIssues(repaired), [])
  assert.equal(scriptReading(repaired, { beat: 'hand', step: 'drawer' }).uses.total, 0)
})

test('scene step roles are validated author links, independent from facts, perceptions and work picks', () => {
  const changed = clone(link())
  const step = changed.history.steps.find((s) => s.id === 'thread')
  const item = { ref: 'object:letter', role: '经手道具' }
  step.links = [item]
  const before = build(planning)
  const v = build([changed, ...planning])
  assert.deepEqual(v.events, before.events)
  assert.deepEqual(historyLens(scriptIndex(v), 'lan', 8), historyLens(scriptIndex(before), 'lan', 8))
  assert.deepEqual(brief(v), brief(before))
  assert.deepEqual(scriptReading(v, { beat: 'hand', step: 'thread' }).step.links, [item])
  assert.ok(
    graph(v)
      .links.get(item.ref)
      .some((edge) => edge.from === 'beat:hand' && edge.kind === item.role)
  )
  assert.equal(scriptPage(v, { query: item.ref }).total, 1)
  assert.equal(scriptPage(v, { query: item.role }).total, 1)
  assert.equal(scriptPage(v, { query: '渡口寄存处' }).total, 2)
  assert.match(scriptPage(v, {}).beats.at(-1).story, /林岚.*十七号/)
  step.links = [item, item]
  assert.throws(() => build([changed]), /关联实体.*重复/)
  step.links = [{ ...item, ref: 'object:absent' }]
  assert.throws(() => build([changed]), /object:absent/)
})
test('the thread reading stream keeps every scene for a shared event, excludes future plans and follows act order', () => {
  const added = {
    ...link(),
    id: 'before',
    history: { kind: 'note', format: 1, act: 'letter', order: 0, text: '取件前的铃声。' }
  }
  const future = {
    ...handover,
    history: undefined,
    id: 'future',
    title: '未发生的事',
    attempt: { id: 'later', actor: 'lan', at: 10 }
  }
  const v = build([added, future])
  const rows = threadScript(v)
  assert.deepEqual(
    rows.map((s) => s.id),
    ['prepare', 'before', 'hand']
  )
  assert.deepEqual(
    rows.slice(1).map((s) => s.event),
    ['handover', 'handover']
  )
  assert.deepEqual(rows.at(-1).threads, ['正文', 'list'])
  assert.equal(rows.at(-1).steps[1].actor, 'lan')
  assert.deepEqual(threadPreview(v, new Set()).script, rows)
  assert.deepEqual(
    scriptTimeline(scriptIndex(v)).map((s) => s.beat.id),
    [...rows.map((s) => s.id), 'future']
  )
})
