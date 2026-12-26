import { Registry, selectDomains } from '../dist/services/world.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { binding } from '../dist/dsh/binding.js'
import { dispatch } from '../dist/dsh/remote.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { trajectory } from '../dist/knowledge/trajectory.js'
import { evaluate } from '../dist/project/schema.js'
import { threadLedger, threads, storyTracks, evolution } from '../dist/project/threads.js'
const chapter = { op: 'chapter.append', id: 'c', chapter: '入城', at: 1, paragraphs: ['城门初开。'] }
const shadow = {
  op: 'thread.step',
  id: 'b',
  thread: '账本',
  origin: 'scene-c',
  actor: '甲',
  title: '销毁账本',
  detail: '账页化成灰。'
}
async function fixture(t) {
  // Exercise pre-script books with the legacy story commands still enabled.
  const db = new Library(':memory:', new Registry(selectDomains(['script'])))
  t.after(() => db.close())
  const tools = new Map()
  registerCompact(
    { tools: { register: (x) => tools.set(x.name, x) } },
    db,
    (e) => binding(db, e.agent.session.id),
    true
  )
  const invoke = async (name, args = {}) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id: 'a' } }, callId: name }))
  const edit = (changes, draft) => invoke('world_edit', { ...(draft && { draft }), changes })
  const initial = await edit(
    ['甲', '乙', '账本'].map((id) => ({
      op: 'entity.put',
      item: { id, name: id, kind: id === '账本' ? 'thread' : 'character' }
    }))
  )
  const book = db.bound('a')
  const run = (action, session = 'a') => dispatch(db, { session, action: { book, ...action } })
  const approve = (request) => run({ op: 'decide', approve: true, request })
  const submit = (draft, pause) => invoke('world_submit', { draft, ...(pause && { pause }) })
  const request = (await submit(initial.draft)).request
  approve(request)
  return { book, db, edit, invoke, run, approve, submit, request }
}
test('agent receives offstage check and can advance a thread alongside prose without disclosing it', async (t) => {
  const { db, book, invoke, edit, submit, approve, request, run } = await fixture(t)
  assert.equal((await invoke('world_read')).threads[0].id, '账本')
  const first = await edit([chapter])
  assert.match(first.next, /thread.step/)
  assert.equal((await submit(first.draft)).request, null)
  const second = await edit([shadow], first.draft)
  assert.equal(second.evolution.advanced, 1)
  const ready = await submit(second.draft, '多余的暂缓理由')
  assert.ok(!run({ op: 'read', request: ready.request }).pause)
  assert.equal(ready.status, 'pending')
  assert.equal(db.head(book).request, request)
  assert.equal(run({ op: 'network', base: 1 }).draft.step, 2)
  const preview = run({ op: 'threads', base: 1 }).draft
  assert.equal(preview.log.rows[0].events[0].changed, true)
  assert.equal(preview.log.rows[0].events[0].fragment.origin, 'scene-c')
  assert.doesNotMatch(JSON.stringify(preview), /城门初开|messages|informedBy|passages/)
  run({ op: 'bind' }, 'other')
  assert.equal(run({ op: 'network', base: 1 }, 'other').draft, null)
  assert.equal(run({ op: 'threads', base: 1 }, 'other').draft, null)
  approve(ready.request)
  assert.equal(run({ op: 'network', base: 2 }).draft, null)
  assert.equal(run({ op: 'threads', base: 2 }).draft, null)
  const v = trajectory(db, book, ready.request)
  assert.equal(v.events.length, 2)
  const b = v.events.find((e) => e.id === 'b')
  assert.equal(b.origin, 'scene-c')
  assert.equal(b.at, 1)
  assert.deepEqual(b.causes, [])
  assert.equal(b.offstage, true)
  for (const mode of ['character', 'reader']) {
    const result = scopedRead(db, book, { request: ready.request, mode, actor: '甲', cut: 1, at: 1 })
    assert.doesNotMatch(JSON.stringify(result), /账本|账页/)
  }
  assert.equal(trajectory(db, book, request).events.length, 0)
})
test('a quiet chapter can explain a hold, retroactive changes require a separate draft and leave the old snapshot intact', async (t) => {
  const { db, book, approve, edit, submit, run } = await fixture(t)
  const first = await edit([chapter])
  const saved = await submit(first.draft, '等信使抵达')
  assert.equal(run({ op: 'read', request: saved.request }).pause, '等信使抵达')
  approve(saved.request)
  await assert.rejects(edit([{ ...chapter, id: 'next', at: 2 }, shadow]), /影响已有时段/)
  const patch = await edit([shadow])
  assert.equal(patch.historyChange.count, 1)
  assert.equal(patch.changes.to, 1)
  const result = await submit(patch.draft)
  approve(result.request)
  assert.equal(db.read(saved.request).events.length, 1)
  assert.equal(db.head(book).events.length, 2)
  assert.deepEqual(db.head(book).project.passages, db.read(saved.request).project.passages)
  assert.deepEqual(evaluate(db.head(book).project).events, db.head(book).events)
  await assert.rejects(edit([{ ...shadow, id: 'x', at: 0 }]), /同刻或更早/)
})
test('legacy offstage events can be reattached and retimed under review without overwriting canon', async (t) => {
  const { db, book, edit, submit, approve, run, request } = await fixture(t)
  const result = await edit([
    chapter,
    {
      op: 'event.put',
      item: { id: 'old', at: 4, actor: '乙', fragment: { track: '暗线', title: '焚书', detail: '灰烬' } }
    },
    { op: 'advance', to: 4 }
  ])
  const base = await submit(result.draft)
  approve(base.request)
  const attach = {
    op: 'attachStory',
    event: 'old',
    origin: 'scene-c',
    sync: true,
    thread: '账本',
    request: base.request
  }
  assert.throws(() => run({ ...attach, request }), /最新正史/)
  const proposal = run(attach)
  assert.equal(db.head(book).events.at(-1).at, 4)
  const pending = db.read(proposal.request)
  assert.equal(pending.status, 'pending')
  assert.equal(pending.through, 4)
  const e = pending.events.find((e) => e.id === 'old')
  assert.equal(e.at, 1)
  assert.equal(e.fragment.origin, 'scene-c')
  assert.equal(e.fragment.detail, '灰烬')
  approve(pending.request)
  assert.throws(() => run(attach), /最新正史/)
  assert.equal(db.read(base.request).events.at(-1).at, 4)
})
test('chapter receipts count distinct threads, not total events or future plans', async (t) => {
  const { edit, submit, db, book, approve, invoke } = await fixture(t)
  const v = await edit([
    { op: 'entity.put', item: { id: 'signal', kind: 'thread', name: '烟火', aliases: ['引信'] } },
    chapter,
    shadow,
    { ...shadow, id: 'second' },
    { ...shadow, id: 'future', at: 3, thread: '引信' }
  ])
  assert.equal(v.evolution.progressed, 1)
  assert.equal(v.evolution.remaining, 1)
  assert.equal(v.evolution.advanced, 2)
  assert.equal(v.evolution.candidates[0].id, 'signal')
  assert.equal(v.evolution.candidates[0].next, 3)
  assert.match(v.next, /1\/2/)
  assert.match(v.next, /未来安排/)
  approve((await submit(v.draft)).request)
  const head = db.head(book)
  const log = threadLedger(head)
  assert.equal(log.planned, 1)
  assert.equal(log.started, 1)
  assert.deepEqual(log.times, [1])
  assert.equal(log.rows[0].planned[0].id, 'future')
  assert.equal(log.rows[1].events.length, 2)
  assert.equal((await invoke('world_read')).threads[0].next, 3)
})
test('authors can page past the brief and search draft threads without exposing them in a character read', async (t) => {
  const { edit, invoke, submit, approve } = await fixture(t)
  const more = Array.from({ length: 16 }, (_, n) => ({
    op: 'entity.put',
    item: { kind: 'thread', name: '航路' + n, id: 'r' + n }
  }))
  const v = await edit([...more, chapter, shadow])
  const staged = await invoke('world_read', { threads: true, draft: v.draft, query: '销毁' })
  assert.equal(staged.total, 1)
  assert.equal(staged.threads[0].latest.origin, 'scene-c')
  assert.doesNotMatch(JSON.stringify(staged), /城门初开|账页化成灰/)
  assert.equal((await invoke('world_read', { threads: true })).total, 1)
  approve((await submit(v.draft)).request)
  const short = await invoke('world_read')
  assert.equal(short.threads.length + short.omitted.threads, 17)
  const first = await invoke('world_read', { threads: true })
  const second = await invoke('world_read', { threads: true, offset: first.nextOffset, base: first.base })
  assert.equal(first.total, 17)
  assert.equal(second.nextOffset, undefined)
  assert.equal(new Set([...first.threads, ...second.threads].map((t) => t.id)).size, 17)
  await assert.rejects(invoke('world_read', { threads: true, actor: '甲' }), /作者/)
  await assert.rejects(invoke('world_read', { threads: true, mode: 'reader' }), /作者/)
  await assert.rejects(invoke('world_read', { threads: true, base: 1 }), /正史已更新/)
  await assert.rejects(invoke('world_read', { threads: true, offset: -1 }), /offset/)
})
test('batch reattachment checks every item before saving and only retimes the selected events', async (t) => {
  const { db, book, edit, submit, approve, run } = await fixture(t)
  const v = await edit([
    chapter,
    ...[2, 3].map((at) => ({
      op: 'event.put',
      item: { id: 'a' + at, at, actor: '乙', fragment: { track: '暗线', title: '停靠', detail: '雾港' } }
    })),
    { op: 'advance', to: 3 }
  ])
  const { request } = await submit(v.draft)
  approve(request)
  const items = [2, 3].map((i) => ({ event: 'a' + i, origin: 'scene-c', thread: '账本', sync: i === 2 }))
  const send = (items) => run({ op: 'attachStories', request, items })
  const count = db.tasks(book).length
  assert.throws(() => send([items[0], items[0]]), /一次/)
  assert.throws(() => send([items[0], { ...items[1], origin: 'a2' }]), /主场景/)
  assert.equal(db.tasks(book).length, count)
  const proposal = send(items)
  assert.equal(db.head(book).request, request)
  const pending = db.read(proposal.request)
  assert.equal(pending.status, 'pending')
  assert.equal(pending.through, 3)
  assert.deepEqual(pending.project.passages, db.head(book).project.passages)
  assert.equal(threadLedger(db.head(book)).loose, 2)
  assert.equal(threadLedger(pending).loose, 0)
  assert.deepEqual(
    threadLedger(pending).rows[0].events.map((e) => e.at),
    [1, 3]
  )
  approve(proposal.request)
  assert.throws(() => send(items), /最新正史/)
  assert.equal(threadLedger(db.read(request)).loose, 2)
})
test('unrelated receipts, unsuccessful attempts and changes to earlier history do not cover a new chapter', () => {
  const entry = { id: 'e', at: 2, actor: '甲', status: 'success', causes: [], informedBy: [] }
  const declared = { kind: 'thread', id: 't', name: '信件', aliases: ['纸张'] }
  const v = { through: 2, project: { passages: [], actions: [], entities: [declared] }, events: [] }
  const attempt = { ...entry, fragment: { track: '纸张', offstage: true }, status: 'failed' }
  for (const e of [
    attempt,
    { ...attempt, status: 'expired' },
    { ...attempt, status: 'success', at: 1 },
    { ...entry, response: {} },
    { ...entry, routine: 's' }
  ]) {
    const result = evolution({ ...v, events: [e] }, [e], true, 1)
    assert.equal(result.progressed, 0)
    assert.equal(result.check, true)
  }
  const event = { ...attempt, status: 'success' }
  const success = evolution({ ...v, events: [event] }, [event], true, 1)
  assert.equal(success.progressed, 1)
  assert.equal(success.check, false)
  assert.equal(threads({ ...v, events: [attempt] })[0].last, undefined)
})
test('the author ledger resolves unambiguous names and leaves old loose actions available for repair', () => {
  const entities = [
    { kind: 'thread', id: 'letter', name: '信件', aliases: ['纸张', '密信'] },
    { kind: 'thread', id: 'oil', name: '灯油', aliases: ['密信', 'letter'] }
  ]
  const make = (id, actor, track, at) => ({
    id,
    actor,
    at,
    status: 'success',
    fragment: { track },
    causes: [],
    informedBy: []
  })
  const events = [
    make('c', '甲', '灯油', 1),
    make('a', '甲', '暗线', 2),
    make('b', '乙', '暗线', 2),
    make('f', '甲', '纸张', 3)
  ]
  const v = { through: 3, events, project: { passages: [{ event: 'c' }], entities, actions: events } }
  const tracks = storyTracks(v)
  assert.equal(tracks.resolve('密信'), undefined)
  assert.equal(tracks.resolve('letter'), 'letter')
  assert.deepEqual(events.map(tracks.lane), ['正文', '暗线 · 甲', '暗线 · 乙', 'letter'])
  const log = threadLedger(v)
  assert.equal(log.loose, 3)
  assert.deepEqual(log.times, [1, 2, 3])
  assert.deepEqual(log.scenes, [events[0]])
  assert.equal(log.started, 1)
  assert.deepEqual(
    log.rows.map((x) => x.name),
    ['灯油', '信件', '暗线 · 甲', '暗线 · 乙']
  )
  assert.deepEqual(
    threadLedger({ ...v, events: [], project: { entities, passages: [], actions: [] } }).times,
    []
  )
})
