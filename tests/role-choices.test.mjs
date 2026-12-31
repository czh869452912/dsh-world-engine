import assert from 'node:assert/strict'
import test from 'node:test'
import { sixTurns } from '../scripts/measure-continuation.mjs'
import { fixture, letter, offer, via } from './role-fixture.mjs'
import { evaluate } from '../dist/project/schema.js'
import { replyProblems } from '../dist/project/reply.js'
import { applyBatch, validate } from '../dist/application/operations.js'
import { defaults } from '../dist/plugins/index.js'
import { roleChoices } from '../dist/application/roleChoices.js'
import { offstageScan } from '../dist/application/offstage.js'

const run = (p, choose, change = () => {}, limit = 50, log) => {
  const head = evaluate(p)
  const project = structuredClone(p)
  project.horizon = 3
  change(project)
  return roleChoices(head, head, evaluate(project), defaults, limit, log, choose)
}

test('the child gets only the addressed letter, recollection and authorized choices, regardless of hidden reality', async () => {
  const p = fixture('pei')
  p.actions[1].messages.push(
    { to: 'other', via, memory: { note: '别人的回忆' } },
    {
      to: 'pei',
      via,
      delay: 2,
      memory: { note: '将来才知道' }
    }
  )
  p.actions.push({
    id: 'sameTime',
    at: 2,
    messages: [{ to: 'pei', via: '耳语', memory: { note: '同时发生' } }]
  })
  const inputs = []
  const choose = async (q) => {
    inputs.push(q.input)
    assert.match(q.input, /请柜台留件/)
    assert.match(q.input, /核实取件人的身份/)
    assert.match(q.input, /请拦一下取信的人/)
    assert.doesNotMatch(
      q.input,
      /private-origin|别人的回忆|将来才知道|同时发生|不公开|私密|密令|hidden|幕后|rule-pei|窗口/
    )
    return { choice: 1 }
  }
  // A future second letter does not itself open another eligible menu.
  p.actions[1].messages[2].via = '以后'
  const a = await run(p, choose)
  const b = await run(p, choose, (n) => {
    n.actions[0].sets.票 = '无'
  })
  assert.equal(inputs.length, 2)
  assert.equal(inputs[0], inputs[1])
  for (const trial of [a, b]) {
    assert.equal(trial.operations.length, 1)
    assert.equal(trial.log.rows[0].state, 'selected')
    assert.deepEqual(evaluate(trial.view.project), trial.view)
    assert.deepEqual(replyProblems(trial.view), [])
  }
  assert.equal(a.view.events.find((e) => e.decision).status, 'success')
  assert.equal(b.view.events.find((e) => e.decision).status, 'failed')
  assert.equal(a.view.events.find((e) => e.id === 'pick').status, 'failed')
  assert.equal(b.view.events.find((e) => e.id === 'pick').status, 'success')
  assert.equal(p.goals.length, 0)
})

test('duplicate channels use an exact receipt and chosen rule, withdrawing or rewriting it blocks a stale selection', async () => {
  const p = fixture('pei')
  p.actions[1].messages.unshift({ ...letter('pei'), via: '别处' })
  p.actions[1].messages.push(letter('pei'))
  p.rules.push({ ...offer('pei'), id: 'another', offer: { via, label: '等人来查证' } })
  const a = await run(p, async () => ({ choice: 1 }))
  const e = a.view.events.find((e) => e.decision)
  assert.equal(e.decision.rule, 'rule-pei')
  assert.equal(e.decision.activation.index, 1)
  const rows = offstageScan(evaluate(p), a.view, defaults).entries.filter(
    (x) => x.kind === 'mail' && x.via === via
  )
  assert.deepEqual(
    rows.map((x) => x.state),
    ['answered', 'open']
  )
  for (const edit of [
    (n) => {
      n.actions[1].messages[1].via = '别处'
    },
    (n) => {
      n.actions[1].messages[1].memory.note = '改口，别管'
    },
    (n) => {
      n.rules[0].offer.label = '另一种做法'
    },
    (n) => {
      n.rules.shift()
    }
  ]) {
    const project = structuredClone(a.view.project)
    edit(project)
    const changed = evaluate(project)
    assert.equal(validate(changed, []).ok, false)
    assert.match(replyProblems(changed)[0].reason, /回应依据/)
    project.goals[0].paused = true
    assert.deepEqual(replyProblems(evaluate(project)), [])
  }
})

test('simultaneous proposals share the pre-tick state, contend in the engine and replay without a model', async () => {
  const p = fixture('pei', 'wu', 'lu')
  const a = await run(p, async (q) => {
    assert.doesNotMatch(q.input, /行动结果|不公开/)
    return { choice: 1 }
  })
  assert.equal(a.log.rows.length, 2)
  assert.equal(a.log.more, true)
  const outcomes = a.view.events.filter((e) => e.decision)
  assert.deepEqual(
    outcomes.map((e) => e.at),
    [2, 2]
  )
  assert.deepEqual(outcomes.map((e) => e.status).sort(), ['failed', 'success'])
  assert.ok(outcomes.some((e) => e.issues.some((i) => i.kind === 'busy')))
  const replay = applyBatch({ ...p, horizon: 3 }, a.operations, 'replay', defaults)
  assert.deepEqual(replay, a.view)
})

test('no dispatch for draft-only or edited offers, an existing goal, an occupied role, or an exhausted budget', async () => {
  const p = fixture('pei')
  const none = async () => assert.fail('unexpected delegation')
  for (const change of [
    (n) => {
      n.rules[0].offer.label = '改过'
    },
    (n) => {
      n.actions.push({ id: 'job', at: 2, actor: 'pei' })
    },
    (n) => {
      n.goals = [{ id: 'g', actor: 'pei', at: 2, until: 3, target: { 窗口: '留件' } }]
    },
    (n) => {
      n.actions[1].messages[0].delay = 3
    },
    (n) => {
      n.actions[1].messages[0].believes = {}
    }
  ])
    assert.equal((await run(p, none, change)).log.rows.length, 0)
  const empty = fixture('pei')
  empty.rules = []
  assert.equal(
    (
      await run(empty, none, (n) => {
        n.rules = p.rules
      })
    ).operations.length,
    0
  )
  assert.equal((await run(p, none, undefined, 0)).log.more, true)
  const log = {
    more: false,
    rows: Array.from({ length: 6 }, (_, i) => ({ actor: String(i), state: 'wait' }))
  }
  assert.equal((await run(p, none, undefined, 50, log)).log.more, true)
})

test('waiting, asking for review, and malformed answers never become actions or free text in the receipt', async () => {
  const p = fixture('pei')
  for (const [output, state] of [
    [{ choice: 0 }, 'wait'],
    [{ choice: -1 }, 'review'],
    [{ choice: 2 }, 'unavailable'],
    [{ choice: 1, reason: '夹带私密文本' }, 'unavailable'],
    [{ choice: '1' }, 'unavailable'],
    [null, 'unavailable']
  ]) {
    const a = await run(p, async () => output)
    assert.equal(a.operations.length, 0)
    assert.equal(a.log.rows[0].state, state)
    assert.doesNotMatch(JSON.stringify(a), /夹带私密文本/)
  }
})

test('a new letter can trigger a second role, strictly inside the authorized interval', async () => {
  const p = fixture('pei', 'wu')
  p.actions[1].messages.pop()
  p.rules[0].messages = [letter('wu')]
  p.rules[1].sets = { 窗口: '转寄' }
  const hear = []
  const a = await run(p, async ({ at }) => {
    hear.push(at)
    return { choice: 1 }
  })
  assert.deepEqual(hear, [2, 3])
  assert.equal(a.log.rows[1].actor, 'wu')
  assert.equal(a.log.rows[1].source, a.view.events.find((e) => e.actor === 'pei').id)
  p.rules[0].messages[0].delay = 2
  assert.equal((await run(p, async () => ({ choice: 1 }))).log.rows.length, 1)
  p.actions[1].messages = []
  assert.equal((await run(p, async () => assert.fail())).log.rows.length, 0)
})

test('unsupported offer windows and internal result channels are rejected at configuration time', () => {
  for (const change of [
    (r) => {
      r.duration = 2
    },
    (r) => {
      r.offer.via = '行动结果'
    },
    (r) => {
      r.fragment.track = '正文'
    },
    (r) => {
      r.sets = {}
      r.produce = { 票: 1 }
    }
  ]) {
    const p = fixture('pei')
    change(p.rules[0])
    assert.throws(() => evaluate(p), /offer/)
  }
})

test('six ordinary continuations retain the handoff and never depend on a separate request to check the thirteenth letter', async () => {
  const rows = await sixTurns()
  assert.deepEqual(
    rows.map((r) => [r.mode, r.calls, r.handoffs, r.pickup, r.firstImpact]),
    [
      ['description', 0, 5, 'success', null],
      ['disabled', 0, 5, 'success', null],
      ['rules', 0, 5, 'failed', 3],
      ['choose', 1, 5, 'failed', 3],
      ['wait', 1, 5, 'success', null],
      ['withdrawn', 0, 5, 'success', null]
    ]
  )
  assert.deepEqual(
    rows.map((r) => r.decisions),
    [[], [], [[2, 'pei']], [[2, 'pei']], [], []]
  )
})
