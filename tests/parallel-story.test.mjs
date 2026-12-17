import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { binding } from '../dist/dsh/binding.js'
import { dispatch } from '../dist/dsh/remote.js'
import { scopedRead } from '../dist/knowledge/scope.js'
import { trajectory } from '../dist/knowledge/trajectory.js'
import { evaluate } from '../dist/project/schema.js'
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
  const db = new Library(':memory:')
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
  const ready = await submit(second.draft)
  assert.equal(ready.status, 'pending')
  assert.equal(db.head(book).request, request)
  assert.equal(run({ op: 'network', base: 1 }).draft.step, 2)
  run({ op: 'bind' }, 'other')
  assert.equal(run({ op: 'network', base: 1 }, 'other').draft, null)
  approve(ready.request)
  assert.equal(run({ op: 'network', base: 2 }).draft, null)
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
