import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'
import { dispatch } from '../dist/dsh/remote.js'

test('session recovery matches the live objective after compaction, warns on changes and never borrows another goal', async (t) => {
  let goal = {
    id: 'goal-one',
    objective: 'private first objective',
    revision: 1,
    phase: 'active',
    activation: 'armed',
    roundsStarted: 0,
    maxGoalRounds: 10
  }
  const { db, book, read, edit, turn } = authorTools(t, blank('目标'), 'here', undefined, {
    goals: { get: () => goal }
  })
  const make = (name) =>
    edit([{ op: 'claim.put', id: name, text: '缺口' }], { objective: name, checkpoint: { next: '补录' } })
  const one = await make('one')
  const same = await read({ resume: true })
  assert.equal(same.context, 'matched')
  assert.equal(same.savedRevision, 1)
  assert.equal(same.hostGoal.maxGoalRounds, 10)
  assert.doesNotMatch(JSON.stringify(same), /private first objective|goal-one/)
  assert.doesNotMatch(db.task(book, same.task).payload, /private first objective|goal-one|contextKey/)

  goal = { ...goal, id: 'goal-two', objective: 'second objective' }
  assert.equal((await read({ resume: true })).found, false)
  const two = await make('two')
  assert.equal((await read({ resume: true })).draft, two.draft)
  assert.equal((await read({ task: same.task })).context, 'other')

  goal = { ...goal, id: 'goal-one', objective: 'private first objective', revision: 2, maxGoalRounds: 30 }
  assert.equal((await read({ resume: true })).draft, one.draft)
  assert.equal((await read({ resume: true })).context, 'matched')
  goal = { ...goal, objective: 'revised objective', revision: 3 }
  turn(1)
  const edited = await edit([], { draft: one.draft, checkpoint: { next: '新要求另行核对' } })
  turn(2, { kind: 'notice' })
  const changed = await read({ resume: true })
  assert.equal(changed.draft, edited.draft)
  assert.equal(changed.context, 'changed')
  assert.equal(changed.savedRevision, 1)
  assert.equal(changed.hostGoal.revision, 3)
  assert.match(changed.next, /验收条件/)
  goal = { ...goal, activation: 'disarmed', phase: 'paused', revision: 4 }
  assert.match((await read({ resume: true })).next, /等待作者/)
  assert.deepEqual(
    (await read({ tasks: true })).results.map((r) => r.context),
    ['changed', 'other']
  )
  goal = undefined
  assert.equal((await read({ resume: true })).draft, edited.draft)
})

test('checkpoint-only saves, retries and rebases preserve the goal across switches and restarts', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'world-goal-'))
  let b
  t.after(() => {
    b?.db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const path = join(dir, 'library.sqlite')
  const goalA = {
    id: 'A',
    objective: '记录渡口',
    revision: 1,
    phase: 'active',
    activation: 'armed',
    roundsStarted: 1,
    maxGoalRounds: 6
  }
  const goalB = { ...goalA, id: 'B', objective: '复核灯塔', revision: 2 }
  let goal = goalA
  const open = (project) =>
    authorTools(null, project, 'author', new Library(path), { goals: { get: () => goal } })
  const a = open(blank('河岸'))
  let saved
  try {
    const first = await a.edit([], { objective: '渡船', checkpoint: { next: '核对' } })
    const { task } = await a.read({ resume: true })
    goal = goalB
    assert.equal((await a.read({ task })).context, 'other')
    a.turn(1)
    const note = { draft: first.draft, checkpoint: { next: '补渡口时间' } }
    saved = (await a.edit([], note)).draft
    assert.equal((await a.edit([], note)).draft, saved)
    assert.equal((await a.read({ resume: true })).found, false)
    assert.equal((await a.read({ task })).context, 'other')
    const other = await a.edit([{ op: 'claim.put', id: 'light', text: '有灯' }])
    a.db.decide((await a.submit(other.draft)).request, true)
    saved = (await a.edit([], { draft: saved, base: 2, rebase: true })).draft
    const derived = await a.edit([], { fromDraft: saved, objective: '灯塔', checkpoint: { next: '复核' } })
    assert.equal((await a.read({ resume: true })).draft, derived.draft)
  } finally {
    a.db.close()
  }
  b = open()
  assert.equal((await b.read({ resume: true })).objective, '灯塔')
  goal = { ...goalA, revision: 3, maxGoalRounds: 12 }
  const restored = await b.read({ resume: true })
  assert.equal(restored.draft, saved)
  assert.equal(restored.context, 'matched')
  assert.equal(restored.savedRevision, 1)
  assert.equal(restored.checkpoint.next, '补渡口时间')
})

const activeGoal = {
  id: 'harbor',
  objective: '写信',
  phase: 'active',
  activation: 'armed',
  revision: 1,
  roundsStarted: 1,
  maxGoalRounds: 5
}
const automatic = ({ id, revision, roundsStarted }) => ({
  kind: 'goal',
  goalId: id,
  revision,
  round: roundsStarted
})

test('a stale automatic round stops on every write path, even with the old handle or a fresh key', async (t) => {
  let goal = { ...activeGoal }
  const a = authorTools(t, blank('目标保护'), 'a', undefined, { goals: { get: () => goal } })
  const act = (action) => dispatch(a.db, { session: 'a', action: { book: a.book, ...action } })
  act({ op: 'mandate', base: 1, value: { mode: 'review' } })
  a.turn(1, automatic(goal))
  // No checkpoint needed to remember the host binding.
  const receipt = await a.edit([{ op: 'claim.put', id: 'sign', text: '灯' }], {
    checks: [{ kind: 'coverage', refs: ['claim:sign'] }]
  })
  const { task } = await a.read({ resume: true })
  const draft = receipt.draft
  assert.equal((await a.read({ resume: true })).context, 'matched')
  for (const delta of [
    { phase: 'paused' },
    { phase: 'complete' },
    { phase: 'blocked' },
    { activation: 'disarmed' },
    { id: 'other' },
    { objective: '换目标' },
    { revision: 2 },
    { roundsStarted: 2 },
    null
  ]) {
    goal = delta && { ...activeGoal, ...delta }
    for (const args of [{ task }, { draft }]) {
      const report = await a.read(args)
      assert.equal(report.readOnly, true)
      assert.equal(report.acceptance.readOnly, true)
      assert.equal(report.acceptance.submission, 'unavailable')
      assert.ok(report.automaticHold)
    }
    await assert.rejects(a.edit([], { draft, checkpoint: { next: '重试' } }), /目标/)
    await assert.rejects(a.invoke('world_submit', { draft }), /目标/)
    if (delta?.objective) continue
    await assert.rejects(a.edit([], { key: 'fresh', checkpoint: { next: '旁路' } }), /目标/)
  }
  assert.equal(a.db.taskState(a.book, task).step, 1)
  assert.equal((await a.read({ tasks: true })).total, 1)
  goal = { ...activeGoal, phase: 'complete' }
  a.turn(2)
  const direct = await a.read({ draft })
  assert.match(direct.automaticHold, /已完成/)
  assert.equal(direct.acceptance.readOnly, false)
  assert.equal(direct.acceptance.submission, 'authorized')
  const updated = await a.edit([], { draft, checkpoint: { next: '作者补记' } })
  act({ op: 'taskControl', task, step: 2, command: 'pause' })
  await assert.rejects(a.edit([], { draft: updated.draft, checkpoint: { next: '停止' } }), /暂停/)
  await assert.rejects(a.invoke('world_submit', { draft: updated.draft }), /暂停/)
  assert.equal(a.db.currentRevision(a.book), 1)
})

test('automatic continuation respects scope, ambiguity, author choice and changes between rounds', async (t) => {
  let goal
  const a = authorTools(t, blank('选稿'), 'a', undefined, { goals: { get: () => goal } })
  const create = (next) => a.edit([], { checkpoint: { next } })
  const old = await create('未绑定')
  goal = { ...activeGoal }
  a.turn(1)
  const first = await create('第一稿')
  const other = await create('第二稿')
  a.turn(2, automatic(goal))
  const update = (draft) => a.edit([], { draft, checkpoint: { next: '续写' } })
  await assert.rejects(update(old.draft), /未关联/)
  await assert.rejects(update(first.draft), /未被选定/)
  dispatch(a.db, {
    session: 'a',
    action: {
      book: a.book,
      op: 'taskControl',
      task: first.draft.split('@')[0],
      step: 1,
      command: 'select'
    }
  })
  await assert.rejects(update(other.draft), /未被选定/)
  assert.equal((await update(first.draft)).step, 2)
  goal = { ...activeGoal, revision: 2, roundsStarted: 2, maxGoalRounds: 7 }
  a.turn(3, automatic(goal))
  const next = await a.read({ resume: true })
  assert.equal(next.context, 'matched')
  assert.equal((await update(next.draft)).step, 3)
  goal = { ...activeGoal, id: 'other', objective: '另写一章' }
  a.turn(4, automatic(goal))
  await assert.rejects(a.edit([], { fromDraft: next.draft }), /未关联/)
})

test('a short receipt can recover every pinned target and distinguish a passing page from a missing last item', async (t) => {
  const { read, edit } = authorTools(t, blank('明线与暗线'))
  const refs = Array.from({ length: 101 }, (_, i) => 'claim:chapter-' + i)
  const first = await edit(
    [
      { op: 'claim.put', id: 'chapter-0', text: '序' },
      { op: 'gate.put', id: 'opening', title: '序章', check: { kind: 'coverage', refs: refs.slice(0, 1) } }
    ],
    { objective: '按章核对', checkpoint: { next: '读下一章' }, checks: [{ kind: 'coverage', refs }] }
  )
  const entry = first.validation.results[0]
  assert.equal(entry.check.count, 101)
  assert.ok(!entry.check.refs)
  assert.deepEqual(entry.read, { draft: first.draft, check: 0 })
  const page = await read({ ...entry.read, limit: 1 })
  assert.deepEqual(page.receipt, first.validation.receipt)
  assert.ok(page.result.ok)
  assert.equal(page.scope, 'page')
  assert.equal(page.nextOffset, 1)
  assert.equal(first.status, 'blocked')
  assert.equal((await read({ ...entry.read, check: 1 })).gate.id, 'opening')
  const collected = []
  let offset = 0
  do {
    const next = await read({ ...entry.read, offset })
    collected.push(...next.result.check.refs)
    offset = next.nextOffset
  } while (offset !== null)
  assert.deepEqual(collected, refs)
  const last = await read({ ...entry.read, offset: 100 })
  assert.deepEqual(last.result.missing, ['claim:chapter-100'])
  await edit([{ op: 'claim.put', id: 'chapter-100', text: '尾声' }], { draft: first.draft })
  const latest = await read({ resume: true })
  assert.ok(!(await read({ ...entry.read, offset: 100 })).result.ok)
  assert.ok((await read({ draft: latest.draft, check: 0, offset: 100 })).result.ok)
  assert.equal(latest.validation.ok, false)
  await assert.rejects(read({ ...entry.read, actor: '岑' }), /单独/)
  await assert.rejects(read({ ...entry.read, base: 2 }), /已更新/)
  await assert.rejects(read({ ...entry.read, check: 2 }), /序号/)
  await assert.rejects(read({ check: 0 }), /draft/)
})

function database() {
  const dir = mkdtempSync(join(tmpdir(), 'world-recovery-'))
  return { file: join(dir, 'library.db'), clean: () => rmSync(dir, { recursive: true, force: true }) }
}

test('after reopening, a tracked task survives unrelated drafts, an empty context and retries, without trusting notes', async (t) => {
  const { file, clean } = database()
  const db = new Library(file)
  const a = authorTools(null, blank('夜航'), 'one', db)
  const start = () =>
    a.edit([{ op: 'claim.put', id: 'c1', text: '谁带走钥匙？' }], {
      objective: '拆解原文两章',
      key: 'chapters',
      checks: [{ kind: 'coverage', refs: ['claim:c1', 'claim:c2'] }],
      checkpoint: {
        stage: '拆解',
        next: '读第二章',
        open: ['人物去向待核'],
        done: ['全书完成'],
        refs: ['claim:c1']
      }
    })
  const first = await start()
  assert.equal((await start()).draft, first.draft)
  assert.equal(db.sessionTasks(a.book, 'one').length, 1)
  for (let i = 0; i < 23; i++)
    await a.edit([{ op: 'claim.put', id: 'other', text: '其他稿 ' + i }], { objective: '新稿 ' + i })
  assert.ok(!(await a.read()).drafts.some((r) => r.draft === first.draft))
  db.close()
  const b = authorTools(t, undefined, 'one', new Library(file))
  t.after(clean)
  const session = await b.read({ resume: true })
  assert.equal(session.draft, first.draft)
  assert.equal(session.checkpoint.next, '读第二章')
  assert.equal(session.validation.ok, false)
  assert.deepEqual(session.validation.results[0].missing, ['claim:c2'])
  assert.equal((await b.read({ tasks: true, query: '原文' })).results[0].draft, first.draft)
  assert.equal((await b.read({ tasks: true, offset: 20 })).results.length, 4)
  const saved = await b.edit([{ op: 'claim.put', id: 'c2', text: '有人在等候。' }], {
    draft: session.draft,
    checkpoint: { next: '复核' }
  })
  const repeated = await b.edit([{ op: 'claim.put', id: 'c2', text: '有人在等候。' }], {
    draft: session.draft,
    checkpoint: { next: '复核' }
  })
  assert.equal(repeated.draft, saved.draft)
  const recovered = await b.read({ task: session.task })
  assert.equal(recovered.draft, saved.draft)
  assert.equal(recovered.objectiveVersion, session.objectiveVersion)
  assert.equal(recovered.validation.ok, true)
  assert.deepEqual(recovered.checkpoint.open, session.checkpoint.open)
  const directory = (options) =>
    dispatch(b.db, {
      session: 'one',
      action: { op: 'taskPage', book: b.book, base: 1, offset: 0, query: '', filter: 'all', ...options }
    })
  assert.equal(directory({}).total, 24)
  assert.equal(directory({ offset: 20 }).rows.length, 4)
  assert.equal(directory({ filter: 'past' }).total, 0)
  assert.equal(directory({ filter: 'tracked' }).rows[0].task, session.task)
  assert.equal(directory({ query: '拆解原文' }).rows[0].step, 2)
  assert.equal(directory({ query: '%' }).total, 0)
  assert.throws(() => directory({ base: 3 }), /正史已更新/)
  b.db.bind('other', a.book)
  const other = authorTools(null, undefined, 'other', b.db)
  assert.equal((await other.read({ resume: true })).found, false)
  await assert.rejects(other.read({ task: session.task }), /当前会话/)
  await assert.rejects(other.edit([], { draft: saved.draft, checkpoint: { next: '越界' } }), /其他会话/)
  const separate = await other.edit([{ op: 'claim.put', id: 'another', text: '支线' }])
  b.db.decide((await other.submit(separate.draft)).request, true)
  const stale = await b.read({ resume: true })
  assert.equal(stale.status, 'stale')
  assert.equal(stale.head, 2)
  assert.equal(stale.base, 1)
  assert.equal(directory({ base: 2, filter: 'past' }).total, 25)
})

test('large snapshots round trip across SQLite and portable archives including non-BMP boundaries and pending review', async (t) => {
  const { file, clean } = database()
  const text = '🏮渡口'.repeat(4200)
  const p = { ...blank('夜航'), actions: [{ id: 'go', at: 0 }] }
  for (let i = 1; i <= 8; i++)
    p.passages.push({
      id: 'p' + i,
      chapter: '第一章',
      event: 'go',
      text: text + i,
      version: 'v1',
      reveals: []
    })
  const a = authorTools(t, p, 'one', new Library(file))
  const changes = [{ op: 'claim.put', id: 'one', text: '本章待核' }]
  const first = await a.edit(changes, { checkpoint: { next: '对照原文' } })
  const updated = await a.edit([], { draft: first.draft, checkpoint: { next: '核对结尾' } })
  const task = first.draft.split('@')[0]
  assert.equal(JSON.parse(a.db.task(a.book, task, 1).payload).project.passages[0].text, text + 1)
  const side = new DatabaseSync(file)
  t.after(() => side.close())
  t.after(clean)
  const stored = side.prepare('select count(*) count from draft_chunks').get().count
  assert.ok(stored >= 2)
  assert.ok(side.prepare('select length(payload) size from creative_tasks where step=2').get().size < 5000)
  const proposal = await a.submit(updated.draft)
  assert.equal(proposal.status, 'pending')
  const archive = a.db.exportProject('one', a.book, a.db.head(a.book).request).file
  const fresh = new Library(':memory:')
  t.after(() => fresh.close())
  const book = fresh.importProject('new', archive, '夜航副本')
  const b = authorTools(null, undefined, 'new', fresh)
  const current = await b.read({ resume: true })
  assert.equal(current.checkpoint.next, '核对结尾')
  assert.equal(current.status, 'pending')
  assert.equal(fresh.decide(current.request, true).project.passages[7].text, text + 8)
  assert.equal(fresh.head(book).base, 1)
  assert.equal(a.db.head(a.book).base, 0)
  side.prepare('delete from draft_chunks where book=?').run(a.book)
  assert.throws(() => a.db.task(a.book, task, 1), /缺失数据块/)
})
