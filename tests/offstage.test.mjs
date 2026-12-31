import assert from 'node:assert/strict'
import test from 'node:test'
import { blank } from '../dist/project/model.js'
import { authorTools } from './world-tools-fixture.mjs'
import { advanceTo, cast, sceneAt } from '../scripts/fixture-progression.mjs'

function station(extra = {}) {
  return {
    ...blank('渡口'),
    entities: structuredClone(cast),
    domains: { 窗口: ['开放', '留件'], 信件: ['柜内', '已交'], 票: ['有', '无'] },
    actions: [{ id: 'open', at: 0, sets: { 窗口: '开放', 信件: '柜内' } }],
    ...extra
  }
}

const goal = {
  id: 'hold',
  actor: 'pei',
  at: 1,
  until: 3,
  trigger: { via: '柜台传话' },
  target: { 窗口: '留件' }
}
const rule = {
  id: 'hold-letter',
  actor: 'pei',
  needs: {},
  sets: { 窗口: '留件' },
  fragment: { track: 'hidden', title: '柜台私事', detail: '担心他人冒领' }
}
function plot(delay = 1) {
  const first = sceneAt(1)
  first.attempt.messages = [{ to: 'pei', via: '柜台传话', delay, believes: { 票: '有' } }]
  const last = sceneAt(3)
  last.attempt.needs = { 窗口: '开放' }
  last.attempt.sets = { 信件: '已交' }
  return [first, last, advanceTo(3)]
}

test('the author sees the actual collision in a regular continuation without asking for a side scene', async (t) => {
  const a = authorTools(t, station({ goals: [goal], rules: [rule] }))
  a.db.setWritingMode('author', 'story')
  const r = await a.edit(plot())
  assert.equal(r.offstage.autonomous, 1)
  assert.equal(r.offstage.affected, 1)
  assert.deepEqual(r.offstage.main, [{ at: 3, event: 'ev-3', status: 'failed' }])
  assert.doesNotMatch(JSON.stringify(r.offstage), /柜台私事|担心他人|pei|hold-letter/)
  const page = await a.read(r.offstage.read)
  assert.deepEqual(page, await a.read(r.offstage.read))
  const action = page.rows.find((row) => row.kind === 'action')
  assert.equal(action.at, 2)
  assert.equal(action.thread, 'hidden')
  assert.deepEqual(action.usedBy, ['ev-3'])
  assert.equal(page.rows.find((row) => row.kind === 'mail').state, 'answered')
  assert.equal(page.rows.find((row) => row.kind === 'thread').state, 'configured')
  assert.equal(a.db.currentRevision(a.book), 1)
  const revised = await a.edit([{ op: 'goal.put', item: { ...goal, paused: true } }], { draft: r.draft })
  assert.equal(revised.offstage.affected, 0)
  assert.equal(revised.offstage.open, 1)
  await assert.rejects(a.read(r.offstage.read), /最新/)
  assert.deepEqual((await a.read({ draft: revised.draft })).offstage, revised.offstage)
})

test('first belief, old delayed mail and boundary mail survive paging and summaries', async (t) => {
  const p = station()
  p.horizon = 1
  p.actions.push({
    id: 'post',
    at: 1,
    messages: Array.from({ length: 12 }, (_, i) => ({
      to: '客' + i,
      via: '转告',
      delay: i % 2,
      believes: { 票: '有' }
    }))
  })
  const a = authorTools(t, p)
  const step = await a.edit([advanceTo(2)])
  assert.equal(step.offstage.open, 12)
  let read = { draft: step.draft, offstage: true, limit: 3 }
  const rows = []
  while (read) {
    const page = await a.read(read)
    assert.ok(page.rows.length <= 3)
    rows.push(...page.rows)
    read = page.nextRead
  }
  const mail = rows.filter((r) => r.kind === 'mail')
  assert.equal(mail.length, 12)
  assert.ok(mail.every((r) => r.at === 2 && r.source === 'post'))
  assert.equal(new Set(mail.map((r) => r.index)).size, 12)
  assert.equal(mail.filter((r) => r.delivered === 1).length, 6)
  for (const mixed of [{ actor: 'pei' }, { request: 'invalid' }, { at: 2 }, { script: true }, { base: 99 }])
    await assert.rejects(a.read({ offstage: true, ...mixed }))
  await assert.rejects(a.read({ offstage: false }))
})

test('no new creative action on settings alone, and missing conditions are explicit in author inspection', async (t) => {
  const a = authorTools(t, station())
  const base = await a.read({ offstage: true })
  assert.ok(base.rows.some((r) => r.kind === 'thread' && r.state === 'outline'))
  assert.ok(base.rows.some((r) => r.actor === 'pei' && r.state === 'description'))
  const first = await a.edit([{ op: 'rule.put', item: rule }])
  assert.equal(first.offstage, undefined)
  const check = await a.read({ draft: first.draft, offstage: true })
  assert.ok(check.rows.some((r) => r.actor === 'pei' && r.state === 'missingGoal'))
  const b = authorTools(t, station({ goals: [goal] }))
  const r = await b.edit(plot())
  const page = await b.read(r.offstage.read)
  assert.ok(page.rows.some((g) => g.goal === 'hold' && g.state === 'missingRule'))
  assert.equal(r.offstage.autonomous, 0)
})

test('a full interval reports both closures even when the endpoint is open again', async (t) => {
  const a = authorTools(t, station())
  const routines = ['留件', '开放'].map((state, i) => ({
    op: 'routine.put',
    item: { id: state, at: 2 + 2 * i, every: 6, end: 10, sets: { 窗口: state } }
  }))
  const end = plot()[1]
  const r = await a.edit([...routines, end, advanceTo(10)])
  assert.equal(r.offstage.routines, 4)
  assert.equal(r.offstage.affected, 1)
  const page = await a.read(r.offstage.read)
  assert.deepEqual(
    page.rows.filter((e) => e.kind === 'routine').map((e) => e.at),
    [2, 4, 8, 10]
  )
  assert.equal(r.offstage.main[0].status, 'failed')
})

test('old decisions count only their new use, and zero-delay mail waits for another tick', async (t) => {
  const [first, last] = plot(0)
  const prior = station({ goals: [goal], rules: [rule] })
  const a = authorTools(t, prior)
  const initial = await a.edit([first, advanceTo(1)])
  assert.equal(initial.offstage.deliveries, 0)
  const firstPage = await a.read(initial.offstage.read)
  assert.equal(firstPage.rows.find((r) => r.kind === 'mail').state, 'nextRound')
  const second = await a.edit([advanceTo(2)], { draft: initial.draft })
  assert.equal(second.offstage.deliveries, 1)
  assert.equal(second.offstage.autonomous, 1)
  const draft = JSON.parse(a.db.task(a.book, ...second.draft.split('@')).payload)
  const b = authorTools(t, draft.project)
  const r = await b.edit([last, advanceTo(3)])
  assert.equal(r.offstage.deliveries, 1)
  assert.equal(r.offstage.open, 0)
  assert.equal(r.offstage.actions, 0)
  assert.equal(r.offstage.affected, 1)
  const page = await b.read(r.offstage.read)
  const priorUse = page.rows.find((x) => x.kind === 'impact')
  assert.deepEqual(
    page.rows.filter((x) => x.kind === 'mail').map((x) => x.state),
    ['feedback']
  )
  assert.equal(priorUse.at, 2)
  assert.deepEqual(priorUse.usedBy, ['ev-3'])
})

test('a paused goal, a future scene or a named outline alone does not make a rule self-starting', async (t) => {
  const a = authorTools(t, station({ goals: [{ ...goal, paused: true }], rules: [rule] }))
  const read = await a.read({ offstage: true })
  assert.equal(read.rows.find((r) => r.kind === 'goal').state, 'paused')
  assert.equal(read.rows.find((r) => r.kind === 'thread').state, 'outline')
  const p = station({ rules: [rule] })
  p.actions.push({ id: 'later', at: 4, actor: 'pei' })
  const b = authorTools(t, p)
  assert.ok((await b.read({ offstage: true })).rows.some((r) => r.state === 'missingGoal'))
})

test('the latest consequences stay visible and every use of a single earlier action can be paged', async (t) => {
  const p = station({ goals: [goal], rules: [rule] })
  for (let at = 3; at <= 14; at++) {
    p.actions.push({
      id: 'try-' + at,
      actor: 'lan',
      at,
      needs: { 窗口: '开放' },
      fragment: { title: '取件', detail: '出示票据', track: '正文' }
    })
  }
  const a = authorTools(t, p)
  const r = await a.edit([plot()[0], advanceTo(14)])
  assert.equal(r.offstage.actions, 1)
  assert.equal(r.offstage.affected, 12)
  assert.equal(r.offstage.moreMain, 9)
  assert.deepEqual(
    r.offstage.main.map((e) => e.at),
    [14, 13, 12]
  )
  let read = { ...r.offstage.read, limit: 2 }
  const all = []
  while (read) {
    const page = await a.read(read)
    all.push(...page.rows.flatMap((row) => row.usedBy ?? []))
    read = page.nextRead
  }
  assert.deepEqual(
    all,
    Array.from({ length: 12 }, (_, i) => 'try-' + (i + 3))
  )
})
