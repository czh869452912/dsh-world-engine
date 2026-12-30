import test from 'node:test'
import assert from 'node:assert/strict'
import { authorTools } from './world-tools-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { openArchive, packArchive } from '../dist/project/archive.js'
import { dispatch } from '../dist/dsh/remote.js'

const claim = (id) => ({ op: 'claim.put', id, text: id })
const coverage = (id) => ({ kind: 'coverage', refs: ['claim:' + id] })
const first = {
  objective: '查证真相',
  checks: [coverage('原件')],
  checkpoint: { stage: '复核', done: ['检查供词'], next: '补齐原件' }
}

test('branch an earlier draft while a host objective changes, keeping both works and all pinned checks', async (t) => {
  const goal = {
    id: 'first',
    objective: 'old goal',
    revision: 1,
    phase: 'active',
    activation: 'armed',
    roundsStarted: 2,
    maxGoalRounds: 20
  }
  const a = authorTools(t, blank('驿站'), 'author', undefined, { goals: { get: () => goal } })
  const one = await a.edit([claim('口供')], first)
  const two = await a.edit([claim('原件')], { draft: one.draft, checkpoint: { next: '等待作者审阅' } })
  assert.equal(two.status, 'validated')
  const original = await a.read({ resume: true })
  goal.objective = 'expanded goal'
  goal.revision++
  assert.equal((await a.read({ resume: true })).context, 'changed')
  a.turn(1)
  const args = {
    fromDraft: one.draft,
    key: 'trial',
    objective: '换个说法，也要查证物证',
    checks: [coverage('物证')],
    checkpoint: { next: '找原件和物证' }
  }
  const copy = await a.edit([claim('物证')], args)
  assert.equal(copy.status, 'blocked')
  assert.deepEqual(
    copy.validation.results.map((c) => c.ok),
    [false, true]
  )
  assert.equal((await a.edit([claim('物证')], args)).draft, copy.draft)
  assert.equal((await a.read({ tasks: true })).total, 2)
  const current = await a.read({ resume: true })
  assert.equal(current.draft, copy.draft)
  assert.equal(current.context, 'matched')
  assert.equal(current.savedRevision, 2)
  assert.deepEqual(current.checkpoint, args.checkpoint)
  assert.equal(current.objective, args.objective)
  assert.deepEqual(current.derivedFrom, {
    task: original.task,
    step: 1,
    base: 1,
    objective: first.objective,
    checks: 1
  })
  const both = await a.query({ draft: copy.draft, type: 'claim', sort: 'ref' })
  assert.deepEqual(both.results.map((r) => r.ref).sort(), ['claim:口供', 'claim:物证'].sort())
  assert.equal((await a.read({ task: original.task })).draft, two.draft)
  assert.equal((await a.read({ task: original.task })).context, 'changed')
  const earlier = await a.edit([], { draft: two.draft, checkpoint: { next: '旧要求留档' } })
  assert.equal((await a.read({ resume: true })).draft, copy.draft)
  goal.objective = 'old goal'
  goal.revision++
  assert.equal((await a.read({ resume: true })).draft, earlier.draft)
  goal.objective = 'expanded goal'
  goal.revision++
  const blocked = await a.submit(copy.draft)
  assert.equal(blocked.status, 'blocked')
  const fixed = await a.edit([claim('原件')], { draft: copy.draft })
  assert.equal(fixed.status, 'validated')
  assert.deepEqual(fixed.derivedFrom, current.derivedFrom)
  assert.equal((await a.read({ resume: true })).context, 'matched')
  assert.equal(a.db.head(a.book).project.claims?.length ?? 0, 0)
  const { file } = a.db.exportProject('author', a.book, a.db.head(a.book).request)
  const target = new Library(':memory:')
  t.after(() => target.close())
  target.importProject('new', file, '换机')
  const b = authorTools(null, undefined, 'new', target)
  const resumed = await b.read({ task: current.task })
  assert.deepEqual(resumed.derivedFrom, current.derivedFrom)
  assert.equal(resumed.validation.ok, true)
  assert.equal((await b.read({ task: original.task })).draft, earlier.draft)
  const { info, rows } = openArchive(file)
  const wrong = [...rows()]
  wrong.find((v) => v.type === 'step' && v.data.derivedFrom).data.derivedFrom.step = 77
  const broken = packArchive(info, wrong)
  assert.throws(() => target.importProject('corrupt', broken, '坏副本'), /来源|工程/)
  assert.equal(target.bound('corrupt'), undefined)
  const swapped = [...rows()]
  swapped.find((v) => v.type === 'step' && v.data.derivedFrom).data.checks[0] = coverage('物证')
  assert.throws(() => target.importProject('corrupt', packArchive(info, swapped), '替换条件'), /验收条件/)
  assert.equal(target.bound('corrupt'), undefined)
})

test('a copy keeps the original objective by default, works before first adoption and leaves the source intact', async (t) => {
  const a = authorTools(t, undefined)
  const one = await a.edit([claim('口供')], { ...first, title: '无名之书' })
  const original = await a.read({ resume: true })
  const b = await a.edit([], { fromDraft: one.draft })
  assert.equal(b.status, 'blocked')
  assert.equal(b.derivedFrom.base, 0)
  assert.deepEqual((await a.read({ resume: true })).checkpoint, first.checkpoint)
  const fixed = await a.edit([claim('原件')], { draft: b.draft })
  assert.equal(fixed.status, 'validated')
  assert.equal((await a.read({ task: original.task })).status, 'blocked')
  assert.equal(a.db.list().length, 0)
})

test('copying a draft cannot mix sessions, replace pinned checks, modify a prior step or take a stale base', async (t) => {
  const a = authorTools(t, blank('风口'))
  const one = await a.edit([claim('口供')], first)
  a.db.bind('elsewhere', a.book)
  const b = authorTools(null, undefined, 'elsewhere', a.db)
  const derive = { fromDraft: one.draft }
  const inspect = (session) =>
    dispatch(a.db, { session, action: { op: 'task', book: a.book, task: one.draft.split('@')[0], step: 1 } })
  assert.equal(inspect('author').canDerive, true)
  assert.equal(inspect('elsewhere').canDerive, undefined)
  await assert.rejects(b.edit([], derive), /本会话/)
  await assert.rejects(a.edit([], { ...derive, draft: one.draft }), /fromDraft/)
  await assert.rejects(
    a.edit([], { ...derive, checks: Array.from({ length: 20 }, (_, i) => coverage('other' + i)) }),
    /20/
  )
  await assert.rejects(a.edit([], { ...derive, checks: [] }))
  assert.equal((await a.read({ tasks: true })).total, 1)
  const other = await b.edit([claim('别处')])
  a.db.decide((await b.submit(other.draft)).request, true)
  assert.equal(inspect('author').canDerive, undefined)
  await assert.rejects(a.edit([], derive), /草稿|基线/)
  assert.equal((await a.read({ tasks: true })).total, 1)
})

test('a derived task can be rebased and exported without retiring the task it started from', async (t) => {
  const a = authorTools(t, blank('证人'))
  const firstStep = await a.edit([claim('口供')], first)
  const origin = await a.read({ resume: true })
  const second = await a.edit([claim('原件')], {
    fromDraft: firstStep.draft,
    objective: '新目标',
    checks: [coverage('新条件')]
  })
  const withoutNotes = await a.read({ resume: true })
  assert.equal(withoutNotes.draft, second.draft)
  assert.equal(withoutNotes.checkpoint, undefined)
  const independent = await a.edit([claim('新线索')])
  a.db.decide((await a.submit(independent.draft)).request, true)
  const rebased = await a.edit([], { draft: second.draft, rebase: true, base: 2 })
  assert.equal(rebased.derivedFrom.task, origin.task)
  assert.equal(rebased.rebasedFrom.task, withoutNotes.task)
  assert.deepEqual(
    rebased.validation.results.map((r) => r.ok),
    [true, false]
  )
  const fixed = await a.edit([claim('新条件')], { draft: rebased.draft })
  assert.equal(fixed.status, 'validated')
  const { file } = a.db.exportProject('author', a.book, a.db.head(a.book).request)
  const target = new Library(':memory:')
  t.after(() => target.close())
  target.importProject('new', file, '换机')
  const b = authorTools(null, undefined, 'new', target)
  const current = await b.read({ resume: true })
  assert.equal(current.draft, fixed.draft)
  assert.equal(current.derivedFrom.task, origin.task)
  assert.equal((await b.read({ task: origin.task })).draft, firstStep.draft)
  assert.equal((await b.read({ task: origin.task })).status, 'stale')
})
