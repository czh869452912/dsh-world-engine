import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, roleTools, via } from './role-fixture.mjs'
import { advanceTo } from '../scripts/fixture-progression.mjs'
import { blank, evaluate } from '../dist/project/schema.js'
import { offstageScan } from '../dist/application/offstage.js'
import { eventEvidence } from '../dist/project/evidence.js'
import { compare } from '../dist/project/changes.js'
import { scriptIndex } from '../dist/project/script.js'
import { visibleEntries } from '../dist/knowledge/selection.js'
import { storylines } from '../dist/plugins/storylines.js'
import { query } from '../dist/knowledge/query.js'
import { defaults } from '../dist/plugins/index.js'
import { replyProblems } from '../dist/project/reply.js'
import { roleChoices } from '../dist/application/roleChoices.js'
import { digest } from '../dist/project/digest.js'
import { replyLimit, schema } from '../dist/project/model.js'
import { advance } from '../dist/engine/index.js'

async function edit(book, cuts, invalidReservation = false) {
  const host = roleTools(undefined, () => ({ choice: 1 }), book)
  try {
    host.grant()
    let draft
    for (const to of cuts) {
      const response = await host.edit([advanceTo(to)], draft ? { draft } : { objective: '到指定时刻' })
      assert.equal(response.status, invalidReservation ? 'blocked' : 'validated')
      if (invalidReservation) assert.equal(response.validation.responses[0].id, 'later')
      draft = response.draft
    }
    const view = evaluate(host.data(draft).project)
    assert.equal(host.db.head(host.book).through, 0)
    return { calls: host.calls.length, view }
  } finally {
    host.db.close()
  }
}

test('a later decision using a letter cannot cancel the original invitation across step boundaries', async () => {
  for (const open of [true, false]) {
    const p = fixture('pei')
    p.domains.archive = [true, false]
    p.actions.push(
      { id: 'signal', at: 3, sets: { archive: open } },
      { id: 'archive', at: 4, actor: 'pei', expects: { 票: '有' }, needs: { archive: true } }
    )
    let reference
    for (const cuts of [[4], [1, 4], [2, 4], [1, 2, 3, 4]]) {
      const { view, calls } = await edit(p, cuts)
      assert.equal(calls, 1)
      assert.equal(view.events.find((e) => e.decision?.rule === 'rule-pei').at, 2)
      assert.equal(view.events.find((e) => e.id === 'pick').status, 'failed')
      assert.equal(view.events.find((e) => e.id === 'archive').status, open ? 'success' : 'failed')
      reference ??= view.events
      assert.deepEqual(view.events, reference)
    }
  }
})

test('an explicit reservation holds only its addressed letter, even beyond the current horizon', async () => {
  const p = fixture('pei')
  const response = { source: 'private-origin', via, delivered: 2, index: 0, reason: '等到四刻再处理' }
  p.actions.push({ id: 'later', at: 4, actor: 'pei', response })
  for (const cuts of [[4], [2, 4]]) assert.equal((await edit(p, cuts)).calls, 0)
  p.actions[1].messages.push({ ...p.actions[1].messages[0], via: '另一路' })
  p.actions.at(-1).response = { ...response, via: '另一路', index: 1 }
  assert.equal((await edit(p, [4])).calls, 1)
  p.actions[1].messages[1].via = via
  p.actions.at(-1).response = { source: response.source, via, delivered: 2, reason: '没有指定哪一封' }
  assert.equal((await edit(p, [4], true)).calls, 1)
  p.actions.at(-1).response = response
  p.actions.at(-1).at = p.actions.at(-1).until = 1
  assert.equal((await edit(p, [4], true)).calls, 1)
})

test('a delayed sibling does not renumber a selected receipt or become visible a tick early', async () => {
  const p = fixture('pei')
  p.actions[1].messages.unshift({ to: 'someone', via: 'night', delay: 8 })
  const { view } = await edit(p, [3])
  assert.equal(view.project.goals[0].trigger.exact.index, 1)
  assert.equal(query(view, { type: 'goal' }).results[0].state, 'satisfied')
  const source = query(view, { refs: ['event:private-origin'], fields: ['messages', 'messageIndices'] })
    .results[0]
  assert.deepEqual(source.data.messageIndices, [1])
  assert.equal(source.data.messages.length, 1)
  const book = blank('迟信')
  book.domains = { seen: [true] }
  book.actions = [{ id: 'mail', at: 1, messages: [{ to: 'A', via, delay: 2, believes: { seen: true } }] }]
  book.goals = [{ id: 'g', actor: 'A', at: 1, until: 5, target: { seen: true }, trigger: { via } }]
  const later = evaluate({ ...book, horizon: 4 })
  assert.equal(query(later, { type: 'goal', at: 2 }).results[0].state, 'dormant')
  assert.equal(query(later, { type: 'goal', at: 3 }).results[0].state, 'satisfied')
})

test('a successful first step is not the state of a subsequently withdrawn goal', () => {
  const p = blank('撤单')
  p.domains = { lamp: [true], safe: [true] }
  p.actions = [{ id: 'abort', at: 1, messages: [{ to: 'A', via, delay: 1 }] }]
  p.goals = [{ id: 'go', actor: 'A', at: 1, until: 4, target: { safe: true }, withdraw: { via } }]
  p.rules = [
    { id: 'prep', actor: 'A', needs: {}, sets: { lamp: true } },
    { id: 'ride', actor: 'A', needs: { lamp: true }, sets: { safe: true } }
  ]
  for (const [horizon, state] of [
    [1, 'planned'],
    [2, 'withdrawn'],
    [5, 'withdrawn']
  ]) {
    const view = evaluate({ ...p, horizon })
    const row = offstageScan(evaluate(p), view, defaults).entries.find((e) => e.kind === 'goal')
    assert.equal(row.state, state)
    assert.equal(row.lastAttempt, 'success')
    assert.equal(query(view, { type: 'goal' }).results[0].state, state)
  }
})

function port() {
  const p = blank('港')
  p.domains = { 门: [true], 船: [true], 钥匙: [true], 涨潮: [true] }
  const memory = { note: '陈失约', trust: { person: '陈', delta: -5 } }
  p.actions = [{ id: 'rumor', at: 1, messages: [{ to: '吴', via, memory }] }]
  p.goals = [{ id: 'open', at: 2, until: 4, actor: '吴', target: { 门: true } }]
  p.rules = [
    { id: 'unlock', actor: '吴', needs: {}, sets: { 门: true }, cost: 2 },
    { id: 'sail', actor: '吴', needs: {}, sets: { 船: true }, trust: { person: '陈', min: 0 } }
  ]
  return p
}

test('trust consulted on an unrelated alternative remains in the historical log only', () => {
  const p = port()
  const view = evaluate({ ...p, horizon: 3 })
  const action = view.events.find((e) => e.goal === 'open')
  assert.deepEqual(action.informedBy, ['rumor'])
  const projected = query(view, { refs: ['event:' + action.id], fields: ['informedBy', 'considered'] })
    .results[0]
  assert.deepEqual(projected.data, { informedBy: [], considered: ['rumor'] })
  assert.deepEqual(action.informedBy, ['rumor'])
  assert.equal(action.decision.trust[0].rule, 'sail')
  assert.deepEqual(eventEvidence(view).get('rumor').uses, [])
  const row = offstageScan(evaluate(p), view, defaults).entries.find(
    (e) => e.kind === 'mail' && e.source === 'rumor'
  )
  assert.equal(row.state, 'open')
  assert.equal(query(view, { type: 'signal' }).results[0].state, 'open')
})

test('script, storylines, atlas and revision review use the same evidence without mutating the log', () => {
  for (const relevant of [false, true]) {
    const p = port()
    p.horizon = 3
    p.actions[0].fragment = { track: '岸边', title: '送信', detail: '送到港口' }
    p.rules[0].fragment = { track: '港口', title: '开门', detail: '开门' }
    if (relevant) p.rules[1].sets = { 门: true }
    const view = evaluate(p)
    const action = view.events.find((e) => e.goal === 'open')
    const expected = relevant ? ['rumor'] : []
    const beat = { id: '抵达', sources: ['event:' + action.id] }
    const [detail] = scriptIndex(view).inspect(beat).evidence
    assert.deepEqual(detail.informedBy, expected)
    assert.deepEqual(detail.considered, relevant ? undefined : ['rumor'])
    const entry = visibleEntries(view, 3, '').find((v) => v.event.id === action.id)
    assert.deepEqual(entry.event.informedBy, expected)
    const panel = storylines.panels.find((p) => p.id === 'storylines')
    const row = panel.rows(view).find((r) => r.event === action.id)
    assert.equal(row.detail.includes('关联故事线 · 岸边'), relevant)
    p.actions[0].messages[0].memory.note = '陈曾误了船期'
    const diff = compare(view, evaluate(p))
    assert.deepEqual(
      diff.events.map((v) => v.id),
      ['rumor']
    )
    for (const side of [diff.impact.before, diff.impact.after])
      assert.equal(side.affected.includes(action.id), relevant)
    assert.deepEqual(action.informedBy, ['rumor'])
  }
})

test('a rejected cheaper alternative can inform a choice without being an explicit reply', () => {
  const p = port()
  p.rules[1].sets = { 门: true }
  const view = evaluate({ ...p, horizon: 3 })
  assert.equal(view.events.at(-1).decision.rule, 'unlock')
  assert.deepEqual(eventEvidence(view).get('rumor').uses[0].keys, ['信任'])
  const row = offstageScan(evaluate(p), view, defaults).entries.find(
    (e) => e.kind === 'mail' && e.source === 'rumor'
  )
  assert.equal(row.state, 'acted')
  assert.equal(query(view, { type: 'signal' }).results[0].state, 'acted')
  p.actions = []
  assert.equal(evaluate({ ...p, horizon: 3 }).events.at(-1).decision.rule, 'sail')
})

test('a planned action uses the relevant fields, not an entire shared receipt or writer', () => {
  const p = port()
  p.actions[0].sets = { 钥匙: true, 涨潮: true }
  p.actions[0].messages[0].believes = { 钥匙: true, 涨潮: true }
  p.rules[0].needs = { 钥匙: true }
  const view = evaluate({ ...p, horizon: 3 })
  const uses = eventEvidence(view).get('rumor').uses
  assert.deepEqual(
    uses.map((u) => [u.via, u.keys]),
    [
      ['cause', ['钥匙']],
      ['observation', ['钥匙']]
    ]
  )
})

test('reviewing a disallowed alternative does not credit it if it could never win', () => {
  const p = port()
  p.rules[1].sets = { 门: true }
  p.rules[1].cost = 7
  const v = evaluate({ ...p, horizon: 3 })
  assert.deepEqual(eventEvidence(v).get('rumor').uses, [])
  assert.equal(query(v, { type: 'signal' }).results[0].state, 'open')
})

test('one source can carry a superseded field and a different field still used by a later plan', () => {
  const p = port()
  p.domains.涨潮.push(false)
  p.actions[0].sets = { 钥匙: true, 涨潮: true }
  p.actions[0].messages[0].believes = { 钥匙: true, 涨潮: false }
  p.actions.push({ id: 'tide', at: 2, messages: [{ to: '吴', via: '看潮', believes: { 涨潮: true } }] })
  p.goals[0].at = 3
  p.rules[0].needs = { 钥匙: true, 涨潮: true }
  const v = evaluate({ ...p, horizon: 4 })
  const evidence = eventEvidence(v)
  assert.deepEqual(evidence.get('rumor').uses.find((u) => u.via === 'observation').keys, ['钥匙'])
  assert.deepEqual(evidence.get('tide').uses[0].keys, ['涨潮'])
})

test('the selected route and a cheaper rejected route both retain evidence on a dynamic drive', () => {
  const p = port()
  p.goals = []
  p.rules[1].sets = { 门: true }
  p.actions[0].messages[0].believes = { 涨潮: true, 钥匙: true }
  p.extensions = {
    agency: {
      version: '1',
      data: {
        profiles: [{ id: '吴', values: { 巡夜: 10 }, fears: {}, limits: [] }],
        drives: [
          {
            id: '巡',
            actor: '吴',
            at: 2,
            until: 3,
            when: { 涨潮: true },
            target: { 门: true },
            benefits: ['巡夜'],
            risks: []
          }
        ]
      }
    }
  }
  const v = evaluate({ ...p, horizon: 6 })
  assert.equal(query(v, { type: 'drive' }).results[0].state, 'satisfied')
  const uses = eventEvidence(v).get('rumor').uses
  assert.deepEqual(uses[0].keys.sort(), ['信任', '涨潮'])
  const entry = offstageScan(evaluate({ ...p, horizon: 2 }), v, defaults).entries.find(
    (r) => r.kind === 'drive'
  )
  assert.equal(entry.lastAttempt, 'success')
  assert.equal(entry.goalState, 'satisfied')
})

function attitudes() {
  const p = fixture('pei')
  p.actions[0].messages = [
    {
      to: 'pei',
      via: '回忆',
      memory: { note: '先前的约定', attitude: { person: 'lan', aspects: { 亲近: 90 } } }
    },
    {
      to: 'lan',
      via: '回忆',
      memory: { note: '另一人所知', attitude: { person: 'pei', aspects: { 怀疑: 99 } } }
    },
    { to: 'pei', via: '将来', delay: 3, memory: { note: '明晚才到' } }
  ]
  p.extensions = {
    agency: {
      version: '1',
      data: {
        drives: [],
        profiles: [
          { id: 'pei', values: { 忠诚: 90 }, fears: { 失约: 30 }, limits: ['背约'] },
          { id: 'lan', values: { 他人隐情: 44 }, fears: {}, limits: [] }
        ]
      }
    }
  }
  return p
}

test('a decision sees only its own delivered attitudes and preferences, and binds exactly that version', async () => {
  const p = attitudes()
  const head = evaluate(p)
  const run = await roleChoices(
    head,
    head,
    evaluate({ ...p, horizon: 3 }),
    defaults,
    50,
    undefined,
    async (q) => {
      const data = JSON.parse(q.input)
      assert.deepEqual(data.relations, [{ person: 'lan', aspect: '亲近', value: 90, at: 0 }])
      assert.deepEqual(data.priorities, { values: { 忠诚: 90 }, fears: { 失约: 30 }, limits: ['背约'] })
      assert.doesNotMatch(q.input, /他人隐情|另一人所知|明晚才到|怀疑|私密|幕后/)
      return { choice: 1 }
    }
  )
  const { project } = run.view
  assert.equal(project.goals[0].trigger.exact.contextVersion, 2)
  assert.equal(run.log.rows[0].contextVersion, 2)
  assert.deepEqual(replyProblems(run.view), [])
  project.extensions.agency.data.profiles[1].values.他人隐情 = 10
  assert.deepEqual(replyProblems(evaluate(project)), [])
  project.actions[0].messages[0].memory.attitude.aspects.亲近 = -90
  assert.equal(replyProblems(evaluate(project)).length, 1)
  project.actions[0].messages[0].memory.attitude.aspects.亲近 = 90
  project.extensions.agency.data.profiles[0].values.忠诚 = 1
  assert.equal(replyProblems(evaluate(project)).length, 1)
})

test('a recorded pre-upgrade choice and its author log still validate with the original projection', () => {
  const p = evaluate(attitudes()).project
  const source = 'private-origin'
  const d = { actor: 'pei', via, at: 2, delivered: 2, source, index: 0 }
  const note = p.actions[1].messages[0].memory.note
  const prior = {
    name: '收信人0',
    at: 2,
    letter: { via, delivered: 2, note, reported: { 票: '有' } },
    beliefs: { 票: '有' },
    memories: [
      { at: 0, via: '回忆', note: '先前的约定' },
      { at: 2, via, note }
    ],
    trust: []
  }
  const id = 'reply-' + digest(['pei', source, 0, 2]).slice(0, 24)
  const exact = {
    source,
    index: 0,
    delivered: 2,
    rule: 'rule-pei',
    proof: digest([1, 'pei', source, 0, 2, prior, p.rules[0]])
  }
  const legacy = { id, actor: 'pei', at: 2, until: 2, target: p.rules[0].sets, trigger: { via, exact } }
  const view = evaluate({ ...p, horizon: 3, goals: [legacy] })
  assert.deepEqual(replyProblems(view), [])
  const log = {
    more: false,
    rows: [{ ...d, basis: digest(prior), state: 'selected', rule: 'rule-pei', goal: id }]
  }
  const page = offstageScan(evaluate(p), view, defaults, log)
  assert.equal(page.counts.decisions.selected, 1)
  assert.equal(page.counts.decisions.invalidated, 0)
  exact.contextVersion = 2
  assert.equal(replyProblems(evaluate({ ...p, horizon: 3, goals: [legacy] })).length, 1)
})

test('a long letter can still use the original projection without truncating or exposing the rest', async () => {
  const p = attitudes()
  p.actions[1].messages[0].memory.note = '信'.repeat(2210)
  const { calls, view } = await edit(p, [3])
  assert.equal(calls, 1)
  assert.equal(view.project.goals[0].trigger.exact.contextVersion, undefined)
  assert.deepEqual(replyProblems(view), [])
})

test('the recorded menu keeps its original order and binds only the visible part of a rejected rule', async () => {
  const p = fixture('pei')
  p.rules.push({ ...p.rules[0], id: 'another', offer: { via, label: '转寄' }, sets: { 窗口: '转寄' } })
  const head = evaluate(p)
  const round = await roleChoices(
    head,
    head,
    evaluate({ ...p, horizon: 3 }),
    defaults,
    50,
    undefined,
    async (q) => {
      const { menu } = JSON.parse(q.input)
      assert.deepEqual(
        menu.map((m) => m.label),
        ['请柜台留件', '转寄']
      )
      assert.doesNotMatch(q.input, /rule-pei|another|不公开/)
      return { choice: 1 }
    }
  )
  const book = round.view.project
  assert.deepEqual(book.goals[0].trigger.exact.choices, ['rule-pei', 'another'])
  assert.deepEqual(round.log.rows[0].choices, ['rule-pei', 'another'])
  book.rules[1].fragment.detail = '作者后来补的私密解释'
  assert.deepEqual(replyProblems(evaluate(book)), [])
  book.rules[1].offer.label = '交给巡捕'
  const edited = evaluate(book)
  assert.equal(replyProblems(edited).length, 1)
  assert.equal(offstageScan(head, edited, defaults, round.log).counts.decisions.invalidated, 1)
})

test('unasked choices retain a bounded reason, distinct from refusal, review or waiting', async () => {
  async function trial(book, slots = 50, prior) {
    const head = evaluate(book)
    const result = await roleChoices(
      head,
      head,
      evaluate({ ...book, horizon: 3 }),
      defaults,
      slots,
      prior,
      async () => ({ choice: 0 })
    )
    assert.equal(result.operations.length, 0)
    return result.log
  }
  const a = await trial(fixture('pei', 'wu', 'lu'))
  assert.deepEqual(a.limits, ['step'])
  assert.equal(a.rows.length, 2)
  assert.deepEqual((await trial(fixture('pei'), 0)).limits, ['operations'])
  const prior = {
    rows: Array.from({ length: 6 }, (_, i) => ({ ...a.rows[0], actor: 'prior' + i })),
    more: false
  }
  assert.deepEqual((await trial(fixture('pei'), 50, prior)).limits, ['draft'])
  assert.equal(prior.limits, undefined)
  const p = fixture('pei')
  p.actions[1].messages[0].memory.note = '信'.repeat(4000)
  assert.deepEqual(await trial(p), { rows: [], more: true, limits: ['input'] })
  p.rules = Array.from({ length: 7 }, (_, i) => ({ ...p.rules[0], id: 'r' + i }))
  assert.deepEqual(await trial(p), { rows: [], more: true, limits: ['menu'] })
  const book = fixture('pei')
  book.goals = Array.from({ length: replyLimit }, (_, i) => ({
    id: 'old' + i,
    actor: 'other',
    at: 0,
    until: 0,
    target: { 票: '有' },
    paused: true,
    trigger: { via, exact: { index: 0, source: 'old', delivered: 0, rule: 'old', proof: '1'.repeat(64) } }
  }))
  assert.deepEqual(await trial(book), { rows: [], more: true, limits: ['receipts'] })
})

test('ordinary goals and historical one-tick receipts have independent limits', async () => {
  const p = fixture('pei')
  p.goals = Array.from({ length: 100 }, (_, i) => ({
    id: 'past-' + i,
    actor: 'someone',
    at: 0,
    until: 0,
    target: { 票: '有' }
  }))
  const { calls, view } = await edit(p, [3])
  assert.equal(calls, 1)
  assert.equal(view.project.goals.length, 101)
  assert.equal(view.events.find((e) => e.id === 'pick').status, 'failed')
  assert.throws(() => evaluate({ ...p, goals: [...p.goals, { ...p.goals[0], id: 'extra' }] }), /普通目标/)
  const item = view.project.goals.at(-1)
  const rows = Array.from({ length: replyLimit }, (_, i) => ({ ...item, id: 'exact-' + i }))
  assert.ok(schema.safeParse({ ...p, goals: rows }).success)
  assert.equal(schema.safeParse({ ...p, goals: [...rows, item] }).success, false)
})

test('the receipt index handles delayed matches, same-channel noise, failure effects and cursor recovery', () => {
  const p = port()
  p.goals[0].trigger = { via, believes: { 钥匙: true } }
  p.goals[0].until = 9
  p.actions[0].messages.push({ to: '吴', via, delay: 6, believes: { 钥匙: true } })
  p.actions.push({
    id: 'try',
    at: 2,
    actor: 'boy',
    needs: { 船: true },
    onFailure: { messages: [{ to: '吴', via, delay: 2, believes: { 钥匙: true } }] }
  })
  const unknown = advance(p, 10)
  assert.equal(unknown.events.find((e) => e.goal === 'open').at, 7)
  assert.ok(unknown.waiting.some((action) => action.id === 'try'))
  p.domains.船.push(false)
  p.actions[0].sets = { 船: false }
  const full = advance(p, 10)
  assert.equal(full.events.find((e) => e.goal === 'open').at, 4)
  for (const boundary of [0, 1, 2, 3, 4, 7])
    assert.deepEqual(advance(p, 10, { from: advance(p, boundary) }), full)
})
