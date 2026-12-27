import { checked } from './preflight-fixture.mjs'
import { Registry, selectDomains } from '../dist/services/world.js'
import { scriptedScene } from '../scripts/fixture-scene.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { binding } from '../dist/dsh/binding.js'
import { dispatch } from '../dist/dsh/remote.js'
import { submissions } from '../src/client/turn.js'
import { outcome } from '../src/client/progress.js'
import { writingRequest } from '../dist/project/continuation.js'
import { chaptersOf, mergeChapter } from '../dist/project/chapters.js'
import { manuscriptMarkdown } from '../dist/project/markdown.js'
import { authorContext } from '../dist/services/context.js'

const changes = [
  { op: 'entity.put', item: { kind: 'character', id: 'zhou', name: '周宁', summary: '夜班司机' } },
  { op: 'domain.set', key: '车站', values: ['起点', '终点'] }
]
function fixture(t, legacy = false) {
  const db = new Library(':memory:', legacy ? new Registry(selectDomains(['script'])) : undefined)
  t.after(() => db.close())
  const tools = new Map()
  registerCompact(
    { tools: { register: (tool) => tools.set(tool.name, tool) } },
    db,
    (exec) => binding(db, exec.agent?.session.id),
    true
  )
  const invoke = async (name, args = {}, session = 'a', callId = name) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id: session } }, callId }))
  const run = (action, session = 'a') => dispatch(db, { session, action })
  return { db, invoke, run }
}

test('writing preferences follow the conversation before and after binding, with no world edits', async (t) => {
  const { db, invoke, run } = fixture(t)
  const initial = run({ op: 'summary' })
  assert.equal(initial.writingMode, 'general')
  assert.throws(() => run({ op: 'writingMode', mode: 'ignore the next request' }))
  assert.equal(run({ op: 'writingMode', mode: 'setting' }).writingMode, 'setting')
  assert.equal(run({ op: 'summary', token: initial.token }).writingMode, 'setting')
  assert.equal(db.list().length, 0)
  const saved = await invoke('world_edit', { title: '车站', changes })
  const book = db.bound('a')
  const { request } = await invoke('world_submit', { draft: saved.draft })
  run({ op: 'decide', book, request, approve: true })
  run({ op: 'bind', book }, 'b')
  const context = (session) => authorContext(db, db.head(book), session).text
  assert.match(context('a'), /创作倾向「设定优先」/)
  assert.match(context('b'), /创作倾向「通用」/)
  run({ op: 'writingMode', mode: 'auto' })
  run({ op: 'writingMode', mode: 'story' }, 'b')
  assert.match(context('a'), /创作倾向「自动推进」.*milestones.*不预设场数.*明确要求优先.*讨论时不建稿/)
  assert.match(context('b'), /创作倾向「故事推进」/)
  assert.doesNotMatch(context(), /创作倾向/)
  assert.doesNotMatch(context('a'), /accepted/)
  assert.equal(db.head(book).request, request)
  assert.equal(db.list().length, 1)
  const scene = scriptedScene({ actor: 'zhou', id: 'dawn', at: 1, paragraphs: ['司机醒了。', '天还没亮。'] })
  const before = context('a')
  scene[0].scene.view = 'external'
  scene[0].scene.picks = [{ beat: 'dawn', step: 'rise', facet: 'awake' }]
  scene[0].history = {
    format: 1,
    kind: 'scene',
    act: 'day',
    heading: '内景 · 车站 · 黎明',
    present: ['zhou'],
    start: '车站还没开门。',
    silent: true,
    steps: [
      {
        id: 'rise',
        kind: 'action',
        actor: 'zhou',
        text: '周宁揉了揉眼睛，从长椅上坐起来。',
        facets: [{ id: 'awake', scope: 'external', text: '司机醒了。' }]
      }
    ],
    end: '周宁醒了。'
  }
  const one = await invoke('world_edit', {
    changes: scene,
    milestones: ['司机醒来'],
    reached: [
      { index: 1, beat: 'dawn', step: 'rise', change: '司机醒来坐起', wait: '车站尚未开门，其他人未到班' }
    ]
  })
  assert.equal(one.status, 'validated')
  assert.equal(one.writing.scenes, 1)
  assert.equal(one.validation.journey.complete, true)
  assert.doesNotMatch(one.next, /约 3 场/)
  assert.equal(context('a'), before)
  const pending = await invoke('world_submit', await checked(invoke, one.draft))
  assert.equal(pending.status, 'pending', 'the author may stop after a single scene')
  assert.match(context('a'), /提案待审/)
  assert.equal(db.head(book).request, request)
})

test('malformed records get concrete operation examples, large queries paginate', async (t) => {
  const { db, invoke } = fixture(t)
  const invalid = (op) => invoke('world_edit', { title: '山谷', changes: [changes[0], op] })
  await assert.rejects(invalid({ item: changes[0].item }), /changes\[1\].*缺少 op.*entity.put.*entity.patch/)
  await assert.rejects(invalid({ op: 'entity.patch', item: changes[0].item }), /不接收 item.*ref:/)
  await assert.rejects(invalid({ op: 'entity.patch', item: { from: 'a', to: 'b' } }), /relation.put/)
  assert.equal(db.list().length, 0)
  const batch = Array.from({ length: 24 }, (_, i) => ({
    op: 'entity.put',
    item: { kind: 'location', id: 'v' + i, name: '山谷' + i }
  }))
  const { draft } = await invoke('world_edit', { title: '山谷', changes: batch })
  const find = (offset) => invoke('world_query', { type: 'location', limit: 100, draft, offset })
  const first = await find(0)
  assert.equal(first.results.length, 20)
  const second = await find(first.nextOffset)
  assert.equal(second.results.length, 4)
  assert.equal(second.nextOffset, null)
})

test('continuation spans turns and scenes, with one reviewed draft and optional chapter break', async (t) => {
  const { db, invoke, run } = fixture(t)
  const scene = (at, chapter) =>
    scriptedScene({
      actor: 'sailor',
      at,
      id: 'page-' + at,
      scene: '风向' + at,
      detail: '风向在变' + at,
      paragraphs: ['大风。', '天黑。'],
      ...(chapter && { chapter })
    })
  const first = await invoke('world_edit', { title: '海口', changes: [...scene(1)] })
  const book = db.bound('a')
  const { request } = await invoke('world_submit', await checked(invoke, first.draft))
  run({ op: 'decide', book, request, approve: true })
  const brief = await invoke('world_read')
  assert.deepEqual(brief.currentChapter, { title: '第一章', characters: 6, paragraphs: 2 })
  const input = writingRequest({
    book,
    base: 1,
    through: 1,
    count: 3,
    split: 'continue',
    direction: '不提前揭晓'
  })
  assert.ok(input.includes('接续末章') && input.includes('不提前揭晓'))
  const checks = [{ kind: 'scenes', after: 1, count: 3 }]
  assert.ok(input.includes(JSON.stringify(checks)))
  const saved = await invoke('world_edit', { changes: [...scene(2)], checks })
  assert.equal(saved.status, 'blocked')
  assert.equal(saved.validation.results[0].actual, 1)
  assert.match(outcome('world_edit', {}, saved).detail, /1\/3 场.*继续推进/)
  assert.equal((await invoke('world_submit', { draft: saved.draft })).status, 'blocked')
  assert.equal(db.list().length, 1)
  const done = await invoke('world_edit', { draft: saved.draft, changes: [...scene(3), ...scene(4)] })
  assert.equal(done.validation.results[0].actual, 3)
  const pending = await invoke('world_submit', await checked(invoke, done.draft))
  assert.equal(pending.status, 'pending')
  assert.equal(pending.writing.ending, undefined)
  assert.equal(pending.writing.added, 6)
  assert.equal(pending.production.totalBeats, 3)
  assert.ok((await invoke('world_read', { draft: done.draft })).writing.ending)
  assert.equal(db.head(book).through, 1)
  const proposal = db.read(pending.request)
  assert.equal(chaptersOf(proposal.project.passages).length, 1)
  assert.equal(proposal.events.at(-1).fragment.title, '风向4')
  run({ op: 'decide', book, request: pending.request, approve: true })
  assert.equal((await invoke('world_read')).currentChapter.characters, 24)
  const split = await invoke('world_edit', { changes: [...scene(5, '第二章'), ...scene(6)] })
  const another = await invoke('world_submit', await checked(invoke, split.draft))
  const p = db.read(another.request).project
  const parts = chaptersOf(p.passages)
  assert.deepEqual(
    parts.map((c) => c.characters),
    [24, 12]
  )
  const merged = mergeChapter(p, parts[1])
  assert.equal(merged.passages.at(-1).chapter, '第一章')
  assert.equal(p.passages.at(-1).chapter, '第二章')
  assert.deepEqual(
    merged.passages.map(({ chapter, ...v }) => v),
    p.passages.map(({ chapter, ...v }) => v)
  )
  assert.equal(manuscriptMarkdown(merged.passages).split('## ').length, 2)
  assert.equal(db.head(book).through, 4)
})

test('first story starts at a validated edit, with no automatic canon or side effects of exploration', async (t) => {
  const { db, invoke, run } = fixture(t)
  assert.match((await invoke('world_read')).next, /world_edit/)
  assert.deepEqual((await invoke('world_query')).results, [])
  assert.ok((await invoke('world_read', { capabilities: [] })).length)
  assert.equal(db.bound('a'), undefined)
  await assert.rejects(invoke('world_edit', { title: '无效', changes: [{ op: 'unknown' }] }))
  await assert.rejects(invoke('world_edit', { changes, title: ' ' }))
  await assert.rejects(invoke('world_edit', { changes, base: 1 }))
  assert.equal(db.bound('a'), undefined)
  const first = await invoke('world_edit', { title: '末班车', changes })
  const book = db.bound('a')
  assert.equal(first.base, 0)
  assert.equal(first.status, 'validated')
  assert.equal(db.head(book), null)
  assert.deepEqual(db.list(), [])
  assert.deepEqual(run({ op: 'state' }).library, [])
  assert.equal((await invoke('world_read')).world, '末班车')
  await assert.rejects(invoke('world_read', { since: 1 }), /首稿尚未采纳/)
  assert.equal((await invoke('world_read', { draft: first.draft })).status, 'validated')
  assert.throws(() => run({ op: 'bind', book }, 'b'))
  await assert.rejects(invoke('world_edit', { title: '另一部', changes }))
  assert.equal(db.bound('a'), book)
  const { request } = await invoke('world_submit', { draft: first.draft })
  const card = { op: 'card', call: 'world_submit', request }
  assert.equal(db.head(book), null)
  assert.equal(run(card).status, 'pending')
  assert.equal(run(card).settings[0].detail, '夜班司机')
  assert.equal(run(card).settings[1].title, '车站')
  assert.equal(run({ op: 'summary' }).pending, 1)
  assert.equal(run(card, 'b').unavailable, true)
  assert.equal(run({ ...card, call: 'world_edit' }).unavailable, true)
  assert.equal(run({ ...card, request: 'fake' }).unavailable, true)
  run({ op: 'decide', book, request, approve: false, note: '换成代班司机' })
  assert.equal(run(card).status, 'rejected')
  assert.equal(run(card).feedback, '换成代班司机')
  assert.equal(run(card).revision.step, 1)
  assert.equal(db.head(book), null)
  const next = await invoke('world_edit', {
    draft: first.draft,
    changes: [{ op: 'entity.put', item: { ...changes[0].item, summary: '代班司机' } }]
  })
  assert.equal(run(card).revision, undefined)
  const revised = await invoke('world_submit', { draft: next.draft }, 'a', 'again')
  const decision = { op: 'decide', book, request: revised.request, approve: true }
  run(decision)
  const records = db.trace(book).length
  run(decision)
  assert.equal(db.trace(book).length, records)
  assert.throws(() => run({ ...decision, approve: false }), /决定已生效/)
  assert.equal(db.head(book).project.entities[0].summary, '代班司机')
  assert.equal(db.head(book).base, 0)
  assert.equal(run(card).status, 'rejected')
  assert.equal(run({ op: 'card', call: 'again' }).status, 'accepted')
  assert.equal(run({ op: 'read', book, request: revised.request }).baseline.project.passages.length, 0)
  assert.equal(run({ op: 'state' }).library.length, 1)
  run({ op: 'bind', book }, 'b')
  assert.equal(run(card, 'b').unavailable, true)
  const continued = await invoke('world_edit', {
    changes: [
      ...scriptedScene({ actor: 'zhou', id: 'one', chapter: '第一章', at: 1, paragraphs: ['车来了。'] })
    ]
  })
  assert.equal(continued.base, 1)
})

test('the agent previews and corrects a mistaken actor across drafts, review, rejection and replay', async (t) => {
  const { db, invoke, run } = fixture(t)
  const listed = (await invoke('world_read', { capabilities: [] })).find((d) => d.id === 'characters')
  assert.ok(listed.remove.includes('entity') && listed.remove.includes('relation'))
  const [help] = await invoke('world_read', { capabilities: ['characters'] })
  assert.equal(help.removeExample.type, 'entity')
  const removal = 'character:extra'
  const item = { kind: 'character', name: '周宁-作废', id: 'extra' }
  const relation = { id: 'old', from: removal, to: 'character:zhou', label: '搭班' }
  const first = await invoke('world_edit', {
    changes: [
      ...changes,
      { op: 'entity.put', item },
      { op: 'relation.put', item: relation },
      ...scriptedScene({ id: 'trip', chapter: '一', at: 1, actor: 'extra', paragraphs: ['车到了。'] })
    ]
  })
  const book = db.bound('a')
  const initial = await invoke('world_submit', await checked(invoke, first.draft), 'a', 'opening')
  run({ op: 'decide', book, request: initial.request, approve: true })
  const graph = (base) => run({ op: 'network', book, base })
  const plan = await invoke('world_read', { removal, base: 1 })
  assert.equal(plan.registered, true)
  assert.equal(plan.blockers, 1)
  assert.equal(plan.relations, 1)
  assert.equal(plan.references[0].source, 'action:scene-trip')
  assert.equal(graph(1).draft, null)
  for (const extra of [
    { actor: 'zhou' },
    { at: 0 },
    { mode: 'reader' },
    { selected: true },
    { request: initial.request }
  ])
    await assert.rejects(invoke('world_read', { removal, ...extra }), /仅供作者/)
  await assert.rejects(invoke('world_edit', { changes: [plan.operation] }), /action:scene-trip/)
  assert.equal(graph(1).draft, null)
  const correction = await invoke('world_edit', {
    base: 1,
    checks: [plan.check, { kind: 'absent', ref: 'relation:old' }],
    changes: [
      { op: 'event.patch', event: 'scene-trip', actor: 'zhou' },
      plan.operation,
      { op: 'work.write', unit: 'trip', paragraphs: ['车到了。'] }
    ]
  })
  assert.equal(correction.status, 'validated')
  assert.deepEqual(correction.changes.removed, { total: 2, refs: [removal, 'relation:old'] })
  assert.ok(correction.historyChange.events.includes('scene-trip'))
  assert.equal((await invoke('world_read', { removal, draft: correction.draft })).registered, false)
  assert.equal(graph(1).draft.map.nodes.length, 1)
  assert.equal(graph(1).draft.map.records.length, 0)
  assert.equal(graph(1).canon.nodes.length, 2)
  const proposal = await invoke('world_submit', { draft: correction.draft }, 'a', 'correct')
  const card = run({ op: 'card', call: 'correct' })
  assert.deepEqual(
    card.settings.map((r) => r.change + r.type),
    ['移除人物', '移除关系']
  )
  const map = run({ op: 'reviewNetwork', book, request: proposal.request })
  assert.equal(map.map.nodes.length, 1)
  assert.equal(map.baseline.records.length, 1)
  run({ op: 'decide', book, request: proposal.request, approve: false, note: '再核对司机简介' })
  assert.equal(graph(1).canon.nodes.length, 2)
  const updated = await invoke('world_edit', {
    draft: correction.draft,
    changes: [{ op: 'entity.put', item: { ...changes[0].item, summary: '代班司机' } }]
  })
  const revised = await invoke('world_submit', { draft: updated.draft }, 'a', 'fixed')
  run({ op: 'decide', book, request: revised.request, approve: true })
  assert.equal(graph(2).canon.nodes.length, 1)
  assert.equal(graph(2).canon.records.length, 0)
  assert.deepEqual((await invoke('world_read', { since: 1 })).removed, correction.changes.removed)
  assert.equal((await invoke('world_query', { query: '作废' })).results.length, 0)
  assert.equal((await invoke('world_read', { refs: [removal] })).results[0].missing, true)
  assert.equal(db.read(initial.request).project.entities.length, 2)
  assert.deepEqual(db.head(book).project.passages, db.read(initial.request).project.passages)
  await assert.rejects(invoke('world_read', { removal, base: 1 }), /正史已更新/)
})

test('undoing an unsubmitted mistake includes a step receipt and never writes canon', async (t) => {
  const { db, invoke } = fixture(t)
  const first = await invoke('world_edit', {
    changes: [...changes, { op: 'entity.put', item: { kind: 'object', id: 'token', name: '错票' } }]
  })
  const plan = await invoke('world_read', { draft: first.draft, removal: 'object:token' })
  const corrected = await invoke('world_edit', { draft: first.draft, changes: [plan.operation] })
  assert.deepEqual(corrected.changes.stepRemoved, { total: 1, refs: ['object:token'] })
  assert.equal(corrected.changes.removed, undefined)
  assert.equal((await invoke('world_query', { draft: corrected.draft, type: 'object' })).results.length, 0)
  assert.equal(db.head(db.bound('a')), null)
})

test('an old conversation card cannot overwrite a newer accepted world', async (t) => {
  const { invoke, run, db } = fixture(t)
  const a = await invoke('world_edit', { changes })
  const b = await invoke('world_edit', { changes })
  const book = db.bound('a')
  const first = await invoke('world_submit', { draft: a.draft }, 'a', 'one')
  const other = await invoke('world_submit', { draft: b.draft }, 'a', 'two')
  const token = run({ op: 'summary' }).token
  assert.deepEqual(run({ op: 'summary', token }), { unchanged: true })
  run({ op: 'decide', book, request: first.request, approve: true })
  assert.equal(run({ op: 'summary', token }).pending, 1)
  const card = run({ op: 'card', call: 'two' })
  assert.notEqual(card.current, card.base)
  assert.throws(() => run({ op: 'decide', book, request: other.request, approve: true }), /过期/)
  assert.equal(db.head(book).request, first.request)
})

test('a replayed turn pairs successful submissions once, ignores unrelated or failed tools and tolerates clipping', () => {
  const state = submissions.start(null, { event: { data: { turn: 3 } } })
  const context = { state }
  function add(event) {
    const match = submissions.match(event)
    if (match) context.state = submissions.update(context, { event })
  }
  const call = (name, callId) => add({ type: 'tool/call', data: { name, callId, turn: 3 } })
  const result = (callId, text, isError = false) =>
    add({
      type: 'tool/result',
      seq: 7,
      data: {
        turn: 3,
        message: {
          source: { callId },
          content: [{ type: 'text', text }],
          isError
        }
      }
    })
  call('world_read', 'r')
  result('r', '{"request":"r"}')
  call('world_submit', 's')
  result('s', '{"request":"a"}')
  result('s', '{"request":"a"}')
  call('world_submit', 'e')
  result('e', '{}', true)
  call('world_submit', 'c')
  result('c', '{"request":')
  assert.deepEqual(
    submissions.buildLocationData(context, 'turn').value.map((v) => v.call),
    ['s', 'c']
  )
  assert.equal(submissions.buildLocationData(context, 'step'), null)
})

test('lore is searchable author material, independent of character knowledge and planner rules', async (t) => {
  const { db, invoke, run } = fixture(t)
  const lore = { op: 'entity.put', item: { kind: 'lore', id: 'tide', name: '逆潮', summary: '钟声是暗号' } }
  const start = await invoke('world_edit', { title: '邮局', changes: [changes[0], lore] })
  const book = db.bound('a')
  assert.equal(start.objective, '世界设定')
  const { request } = await invoke('world_submit', { draft: start.draft })
  const card = run({ op: 'card', call: 'world_submit', request })
  assert.equal(card.settings.find((e) => e.title === '逆潮').type, '世界观')
  run({ op: 'decide', book, request, approve: true })
  const nodes = await invoke('world_query', { type: 'lore' })
  assert.equal(nodes.results[0].title, '逆潮')
  assert.deepEqual(db.head(book).project.rules, [])
  assert.doesNotMatch(JSON.stringify(await invoke('world_read', { actor: 'zhou' })), /钟声是暗号/)
})

test('common rule and domain mistakes return actionable hints while preserving atomic creation', async (t) => {
  const { db, invoke } = fixture(t)
  const edit = (change) => invoke('world_edit', { changes: [changes[0], change] })
  await assert.rejects(edit({ op: 'domain.set', key: '潮水', values: { a: 1 } }), /values:\[true,false\]/)
  await assert.rejects(
    edit({ op: 'rule.put', item: { id: 'r', actor: 'zhou', needs: {}, sets: {}, interruptWhen: '晚点' } }),
    /kind:"lore"/
  )
  await assert.rejects(
    edit({ op: 'entity.put', item: { kind: 'rule', id: 'rule', name: '旧规' } }),
    /kind:"lore"/
  )
  assert.equal(db.bound('a'), undefined)
})

test('a future action is a plan until explicitly simulated, including on a rejected and revised first draft', async (t) => {
  const { invoke, run, db } = fixture(t)
  const draft = await invoke('world_edit', {
    changes: [
      ...scriptedScene({ actor: 'zhou', id: 'bell', chapter: '钟声', at: 1, paragraphs: ['钟声很迟。'] }),
      {
        op: 'promise.put',
        item: {
          id: 'sound',
          question: '为何迟到？',
          seed: { passage: 'bell-1', quote: '钟声很迟' },
          evidence: [null],
          earliest: 2,
          due: 5
        }
      },
      {
        op: 'event.put',
        item: {
          id: 'rope',
          at: 3,
          actor: 'wen',
          fragment: { title: '握住钟绳', track: '钟楼', detail: '迟了一声' }
        }
      }
    ],
    checks: [{ kind: 'promise', id: 'sound', state: 'open' }]
  })
  assert.equal(draft.status, 'validated')
  assert.equal(draft.changes.to, 1)
  assert.match(draft.next, /尚未发生.*advance/)
  assert.equal(draft.changes.totalPlanned, 1)
  const submitted = await invoke('world_submit', await checked(invoke, draft.draft))
  assert.match(submitted.next, /T1.*尚未发生/)
  const card = { op: 'card', call: 'world_submit' }
  assert.equal(run(card).planned[0].title, '握住钟绳')
  assert.equal(run(card).events.length, 1)
  const book = db.bound('a')
  run({ op: 'decide', book, request: submitted.request, approve: false })
  const revised = await invoke('world_edit', { draft: draft.draft, changes: [{ op: 'advance', to: 3 }] })
  assert.equal(revised.changes.totalPlanned, undefined)
  assert.equal(revised.changes.totalEvents, 2)
  assert.equal(revised.changes.to, 3)
  assert.equal(db.head(book), null)
})

test('chapter scenes can link individual passages to actual delivery and response times', async (t) => {
  const { db, invoke, run } = fixture(t, true)
  const words = '旧戳的事，他问起来了。'
  const first = await invoke('world_edit', {
    changes: [
      {
        op: 'event.put',
        item: {
          id: 'ferry',
          at: 5,
          messages: [{ to: 'wen', via: '渡船', delay: 2, memory: { note: '便条写着「' + words + '」' } }]
        }
      },
      {
        op: 'chapter.append',
        id: 'c3',
        chapter: '渡船上的字',
        at: 6,
        actor: 'wen',
        paragraphs: ['等船。', '他展开信。' + words, '他锁上了门。']
      },
      { op: 'event.put', item: { id: 'read', actor: 'wen', at: 7 } },
      { op: 'event.put', item: { id: 'lock', actor: 'wen', at: 8 } },
      { op: 'advance', to: 8 }
    ]
  })
  assert.deepEqual(first.changes.earlyQuotes, [{ passage: 'c3-2', position: 2, at: 6, delivered: 7 }])
  assert.match(first.next, /passage.link/)
  assert.equal(db.tasks(db.bound('a'))[0].caption, '渡船上的字')
  const prior = await invoke('world_read', { draft: first.draft, passage: 'c3-2' })
  assert.equal(prior.horizon, 6)
  await assert.rejects(
    invoke('world_edit', {
      draft: first.draft,
      changes: [{ op: 'passage.link', ids: ['c3-2', 'bad'], event: 'read' }]
    }),
    /找不到要关联/
  )
  const linked = await invoke('world_edit', {
    draft: first.draft,
    changes: [
      { op: 'passage.link', ids: ['c3-2'], event: 'read' },
      { op: 'passage.link', ids: ['c3-3'], event: 'lock' }
    ]
  })
  assert.equal(linked.changes.earlyQuotes, undefined)
  assert.deepEqual(
    linked.changes.paragraphTimes.map((g) => g.at),
    [6, 7, 8]
  )
  const after = await invoke('world_read', { draft: linked.draft, passage: 'c3-2' })
  assert.equal(after.passage.version, prior.passage.version)
  assert.equal(after.horizon, 7)
  const { request } = await invoke('world_submit', { draft: linked.draft })
  const card = run({ op: 'card', call: 'world_submit', request })
  assert.deepEqual(card.timeline.warnings, [])
  assert.equal(card.deliveries[0].at, 7)
  assert.deepEqual(linked.changes.mail, [{ actor: 'wen', at: 7, state: '送达' }])
  run({ op: 'decide', book: db.bound('a'), request, approve: true })
  const [task] = db.tasks(db.bound('a'))
  const report = run({ op: 'task', book: db.bound('a'), task: task.task, step: task.step })
  assert.deepEqual(
    report.history.map((h) => h.state),
    ['validated', 'accepted']
  )
  const at = (id) => invoke('world_read', { actor: 'wen', passage: id })
  assert.equal((await at('c3-1')).mind.memories.length, 0)
  assert.match((await at('c3-2')).mind.memories[0].note, /旧戳/)
  assert.equal((await at('c3-3')).horizon, 8)
})

test('compare changed prose with the last submission and allow a narrow scene summary revision', async (t) => {
  const { db, invoke, run } = fixture(t, true)
  const chapter = '第一章'
  const first = await invoke('world_edit', {
    title: '归途',
    changes: [
      changes[0],
      {
        op: 'chapter.append',
        id: 'c',
        chapter,
        at: 1,
        detail: '他没下车',
        actor: 'zhou',
        messages: [{ to: 'zhou', via: '广播', memory: { note: '到了' } }],
        paragraphs: ['睁开眼。', '他没下车。']
      }
    ]
  })
  const book = db.bound('a')
  const submit = (step, call) => invoke('world_submit', { draft: step.draft }, 'a', call)
  const initial = await submit(first, 'initial')
  assert.equal(initial.changes.scenes.length, 1)
  assert.equal(initial.changes.scenes[0].check, undefined)
  run({ op: 'decide', book, request: initial.request, approve: false, note: '他下了车' })
  const edit = (step, ...changes) => invoke('world_edit', { draft: step.draft, changes })
  const changed = await edit(first, { op: 'passage.write', id: 'c-2', chapter, text: '他下了车。' })
  assert.match(changed.next, /scene.describe/)
  const more = await edit(changed, { op: 'advance', to: 2 })
  const expected = { event: 'scene-c', at: 1, detail: '他没下车', check: 2 }
  assert.deepEqual(more.changes.scenes, [expected])
  const { request } = await submit(more, 'more')
  assert.deepEqual(run({ op: 'card', call: 'more', request }).timeline.scenes, [expected])
  assert.deepEqual(run({ op: 'read', book, request }).timeline.scenes, [expected])
  run({ op: 'decide', book, request, approve: false, note: '同步场景摘要' })
  const summary = { op: 'scene.describe', event: 'scene-c', detail: '他下车了' }
  await assert.rejects(edit(more, { ...summary, event: 'missing' }), /关联正文/)
  await assert.rejects(edit(more, { ...summary, at: 2 }), /at/)
  const revised = await edit(more, summary)
  assert.deepEqual(revised.changes.scenes, [{ event: 'scene-c', at: 1, detail: '他下车了' }])
  const final = await submit(revised, 'final')
  assert.equal(db.head(book), null)
  const before = db.read(request).project
  const after = db.read(final.request).project
  before.actions[0].fragment.detail = summary.detail
  assert.deepEqual(after, before)
  run({ op: 'decide', book, request: final.request, approve: true })
  await assert.rejects(
    invoke('world_edit', {
      changes: [
        { op: 'chapter.append', id: 'next', chapter: '第二章', at: 3, paragraphs: ['回家。'] },
        { ...summary, detail: '未下车' }
      ]
    }),
    /续写影响已有时段/
  )
  const copy = await invoke('world_edit', {
    changes: [{ op: 'passage.write', id: 'c-2', chapter, text: '他缓缓下了车。' }]
  })
  assert.equal(copy.changes.scenes[0].check, 2)
})

test('an author can search a draft by chapter without loosening scoped reads', async (t) => {
  const { db, invoke, run } = fixture(t)
  const { draft } = await invoke('world_edit', {
    title: '末班车',
    changes: [
      ...scriptedScene({
        actor: 'zhou',
        id: 'c4',
        chapter: '第四章 归途',
        at: 1,
        paragraphs: ['不在正史里的钥匙。']
      })
    ]
  })
  const find = { draft, query: '第四章' }
  const author = await invoke('world_read', find)
  assert.deepEqual(author, await invoke('world_query', find))
  assert.ok(author.results.some((r) => r.ref === 'passage:c4-1'))
  assert.equal((await invoke('world_read', { query: '钥匙' })).results.length, 0)
  await assert.rejects(invoke('world_read', { ...find, base: 2 }), /正史已更新/)
  await assert.rejects(invoke('world_read', find, 'b'), /此会话/)
  for (const limited of [{ actor: 'zhou' }, { mode: 'reader' }, { cut: 0 }, { at: 0 }])
    await assert.rejects(invoke('world_read', { ...find, ...limited }), /request、at、cut、mode/)
  const { request } = await invoke('world_submit', await checked(invoke, draft))
  run({ op: 'decide', book: db.bound('a'), request, approve: true })
  const reader = { request, mode: 'reader', at: 1, cut: 0, query: '钥匙' }
  assert.deepEqual((await invoke('world_read', reader)).passages, [])
  assert.equal((await invoke('world_read', { ...reader, cut: 1 })).passages.length, 1)
  await assert.rejects(invoke('world_read', { ...reader, draft }))
})

test('relinking published prose survives submission and approval without invalidating exact quotes', async (t) => {
  const { db, invoke, run } = fixture(t, true)
  const first = await invoke('world_edit', {
    title: '潮声',
    changes: [
      { op: 'chapter.append', id: 'c1', chapter: '第一章', at: 1, paragraphs: ['他听见远处传来一声钟响。'] },
      {
        op: 'promise.put',
        item: {
          id: 'bell',
          question: '谁敲的钟',
          seed: { passage: 'c1-1', quote: '一声钟响' },
          earliest: 2,
          due: 5,
          evidence: []
        }
      },
      {
        op: 'event.put',
        item: { id: 'heard', at: 3, fragment: { title: '听钟', track: '主线', detail: '林澈侧耳。' } }
      },
      { op: 'advance', to: 3 }
    ]
  })
  const book = db.bound('a')
  const decide = (request) => run({ op: 'decide', book, request, approve: true })
  decide((await invoke('world_submit', { draft: first.draft })).request)
  const original = db.head(book)
  const repair = await invoke('world_edit', {
    changes: [{ op: 'passage.link', ids: ['c1-1'], event: 'heard' }]
  })
  assert.equal(repair.writing.relinked, 1)
  assert.equal(repair.writing.revised, 0)
  assert.equal(repair.writing.characters, 0)
  assert.equal(repair.writing.ending, undefined)
  const res = await invoke('world_submit', { draft: repair.draft }, 'a', 'repair')
  assert.equal(res.status, 'pending')
  const card = run({ op: 'card', call: 'repair' })
  assert.deepEqual(card.passages[0].relink, {
    before: { at: 1, title: '第一章' },
    after: { at: 3, title: '听钟' }
  })
  assert.equal(db.head(book).project.passages[0].event, 'scene-c1')
  decide(res.request)
  const head = db.head(book)
  assert.deepEqual(head.project.passages[0], { ...original.project.passages[0], event: 'heard' })
  assert.deepEqual(head.project.promises, original.project.promises)
  assert.equal(card.clues[0].seed.at, 3)
  assert.deepEqual(head.review.promises, [{ ...original.review.promises[0], anchors: ['heard'] }])
  assert.equal((await invoke('world_read', { passage: 'c1-1' })).horizon, 3)
  const invalid = structuredClone(head.project)
  invalid.passages[0].event = 'scene-c1'
  invalid.passages[0].text = '他捂住耳朵。'
  assert.throws(() => db.propose(book, 2, '旧版本换正文', invalid), /改稿必须更新段落版本/)
})
