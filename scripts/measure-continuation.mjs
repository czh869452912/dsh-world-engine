// Six user turns, each with the same deterministic request to extend the script.
// This measures the application's behavior, not a model's ability to interpret prose.
import assert from 'node:assert/strict'
import { observe } from '../dist/engine/index.js'
import { applyBatch } from '../dist/application/operations.js'
import { candidate } from '../dist/application/tasks.js'
import { blank } from '../dist/project/schema.js'
import { letter, offer, roleTools, via } from '../tests/role-fixture.mjs'
import { advanceTo, cast, sceneAt } from './fixture-progression.mjs'

const holding = { id: 'hold', actor: 'pei', at: 1, until: 5, trigger: { via }, target: { 窗口: '留件' } }
const people = [...cast, { kind: 'character', name: '守灯人', id: 'keeper' }]
const state = {
  ...blank('末班渡轮'),
  entities: people,
  domains: { 票: ['有', '无'], 窗口: ['开', '留件'], 雾灯: ['亮', '灭'] },
  actions: [{ id: 'start', at: 0, sets: { 窗口: '开', 票: '有', 雾灯: '灭' } }]
}

function station(mode) {
  const project = structuredClone(state)
  // This goal must never activate. The fog light itself has an independent schedule.
  project.goals.push({ ...holding, id: 'absent', actor: 'keeper', trigger: { via: '未发出的口令' } })
  project.rules.push({ ...offer('keeper'), offer: undefined })
  if (mode === 'rules') project.goals.push(holding)
  if (mode !== 'description') project.rules.push(offer('pei'))
  const cycles = ['亮', '灭'].map((value, i) => ({
    op: 'routine.put',
    item: { id: '灯' + i, at: 2 + i * 2, every: 4, end: 6, sets: { 雾灯: value } }
  }))
  return applyBatch(project, cycles, 'setup').project
}

async function run(mode) {
  const a = roleTools(null, () => ({ choice: mode === 'wait' ? 0 : 1 }), station(mode))
  try {
    if (mode !== 'disabled') a.grant()
    let draft, ending, firstImpact
    let handoffs = 0
    let maxSummary = 0
    for (let at = 1; at <= 6; at++) {
      a.turn(at)
      const b = sceneAt(at)
      if (at === 1) {
        b.attempt.messages = Array.from({ length: 12 }, (_, i) => letter('客' + i))
        if (mode !== 'withdrawn') b.attempt.messages.push(letter('pei'))
      }
      if (at === 3) b.attempt.needs = { 窗口: '开' }
      if (draft) {
        const resumed = await a.read({ draft })
        assert.equal(resumed.scriptEnding.end, ending)
        b.history.start = resumed.scriptEnding.end
        handoffs++
      }
      b.history.end = b.history.steps.at(-1).text
      const r = await a.edit([b, advanceTo(at)], draft ? { draft } : { objective: '继续写' })
      assert.equal(r.step, at)
      assert.equal(r.scriptEnding.beat, b.id)
      assert.equal(r.scriptEnding.end, b.history.end)
      ending = r.scriptEnding.end
      draft = r.draft
      if (r.offstage.main?.length) firstImpact ??= at
      const summary = JSON.stringify({ ...r.offstage, read: undefined })
      assert.doesNotMatch(summary, /不公开的动机|请拦一下|柜台传话|守灯人|pei/)
      maxSummary = Math.max(maxSummary, summary.length)
    }
    const v = candidate(a.db, a.book, draft.split('@')[0])
    const first = await a.read({ draft, offstage: true, limit: 3 })
    const mail = []
    for (let page = first; page; page = page.nextRead && (await a.read(page.nextRead)))
      mail.push(...page.rows.filter((row) => row.kind === 'mail' && row.via === via))
    const history = { ...v, world: v.project.world, branch: v.project.branch }
    const decisions = v.events.filter((e) => e.decision)
    const schedule = v.events.filter((e) => e.routine).map((e) => [e.at, e.sets.雾灯])
    const pickup = v.events.find((e) => e.id === 'ev-3').status
    assert.deepEqual(schedule, [
      [2, '亮'],
      [4, '灭'],
      [6, '亮']
    ])
    assert.equal(
      decisions.some((e) => e.actor === 'keeper'),
      false
    )
    assert.deepEqual(observe(history, 'lan'), [])
    assert.equal(mail.length, mode === 'withdrawn' ? 12 : 13)
    assert.equal(a.db.currentRevision(a.book), 1)
    return {
      mode,
      handoffs,
      letters: mail.length,
      schedule,
      silent: 'keeper',
      calls: a.calls.length,
      decisions: decisions.map((e) => [e.at, e.actor]),
      pickup,
      firstImpact: firstImpact ?? null,
      maxSummary
    }
  } finally {
    a.db.close()
  }
}
export async function sixTurns() {
  const rows = []
  for (const mode of ['description', 'disabled', 'rules', 'choose', 'wait', 'withdrawn'])
    rows.push(await run(mode))
  return rows
}
