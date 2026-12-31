import { drives } from './agency.js'
import { beliefs, received, trustHistory } from './history.js'
import type { Facts, Option, Outcome, Scenario, TrustCheck, TrustGate, Workload } from './model.js'

export interface Rule extends Workload {
  id: string
  actor: string
  needs: Facts
  sets: Facts
  trust?: TrustGate
  cost?: number
  uses?: string[]
  messages?: Option['messages']
  fragment?: Option['fragment']
  onFailure?: Option['onFailure']
}
export interface Goal {
  id: string
  actor: string
  at: number
  until: number
  target: Facts
  priority?: number
  motive?: { id: string; stage: number; thread: string }
  paused?: boolean
  trust?: TrustGate
  withdraw?: { via: string; believes?: Facts }
  trigger?: {
    via: string
    believes?: Facts
    /** A one-tick attempt bound to one addressed report and one rule. */
    exact?: { source: string; index: number; delivered: number; rule: string }
  }
}
export interface Plan {
  previous?: string
  completed?: string
  goal: string
  activation?: { source: string; delivered: number; index?: number }
  trust?: TrustCheck[]
  withdrawal?: { source: string; delivered: number }
  state:
    | 'ready'
    | 'locked'
    | 'suspended'
    | 'withdrawn'
    | 'dormant'
    | 'satisfied'
    | 'waiting'
    | 'expired'
    | 'paused'
    | 'planned'
    | 'limited'
  steps: string[]
}
const matches = (facts: Facts, needs: Facts) =>
  Object.entries(needs).every(([k, v]) => Object.hasOwn(facts, k) && facts[k] === v)
const signature = (state: Facts) =>
  JSON.stringify(Object.entries(state).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))

/** Bounded uniform-cost search over this actor's reports only. Replan after each action. */
export function plan(world: Scenario, events: Outcome[], goal: Goal, at: number): Plan {
  const checks = new Map<string, TrustCheck>()
  let previousStage: string | undefined
  let completed: string | undefined
  let withdrawal: Plan['withdrawal']
  let activation: Plan['activation']
  const result = (state: Plan['state'], steps: string[] = []): Plan => ({
    goal: goal.id,
    state,
    steps,
    ...(previousStage && { previous: previousStage }),
    ...(completed && { completed }),
    ...(checks.size && { trust: [...checks.values()] }),
    ...(withdrawal && { withdrawal }),
    ...(activation && { activation })
  })
  if (goal.motive) {
    const { id, stage } = goal.motive
    const finish = (key: string) =>
      events.find(
        (e) =>
          e.goal === key &&
          e.actor === goal.actor &&
          e.status === 'success' &&
          e.at < at &&
          e.decision?.milestone
      )?.id
    if (stage > 1) {
      const prior = world.goals?.find((g) => g.motive?.id === id && g.motive.stage === stage - 1)
      previousStage = prior && finish(prior.id)
      if (!previousStage) return result(at > goal.until ? 'expired' : 'locked')
    }
    completed = finish(goal.id)
    if (completed) return result('satisfied')
  }
  if (goal.paused) return result('paused')
  if (at < goal.at) return result('waiting')
  // Never learn from a simultaneous action or a report arriving after the deadline.
  const previous = events.filter((e) => e.at < at && e.at <= goal.until)
  const cutoff = Math.min(at, goal.until)
  const reports = received(previous, goal.actor, cutoff)
  const trigger = goal.trigger
  if (trigger) {
    const exact = trigger.exact
    const addressed = exact && previous.find((e) => e.id === exact.source)?.messages[exact.index]
    const receipt = reports.find(
      ({ message, source, delivered }) =>
        (!exact || (source === exact.source && delivered === exact.delivered && message === addressed)) &&
        message.via === trigger.via && matches(message.believes ?? {}, trigger.believes ?? {})
    )
    if (!receipt) return result(at > goal.until ? 'expired' : 'dormant')
    activation = { source: receipt.source, delivered: receipt.delivered, ...(exact && { index: exact.index }) }
  }
  const cancel = goal.withdraw
  if (cancel) {
    const since = Math.max(goal.at, activation?.delivered ?? 0)
    const notice = reports.find(
      ({ delivered, message }) =>
        delivered >= since &&
        message.via === cancel.via &&
        matches(message.believes ?? {}, cancel.believes ?? {})
    )
    if (notice) {
      withdrawal = { source: notice.source, delivered: notice.delivered }
      return result('withdrawn')
    }
  }
  const memory = beliefs(previous, goal.actor, cutoff)
  const initial = Object.fromEntries([...memory].map(([k, v]) => [k, v.value]))
  if (!goal.motive && matches(initial, goal.target)) return result('satisfied')
  if (at > goal.until) return result('expired')
  const opinions = trustHistory(reports)
  function allowed(gate?: TrustGate, rule?: string) {
    if (!gate) return true
    const { score, sources } = opinions.get(gate.person) ?? { score: 0, sources: [] }
    checks.set(rule ?? '', { ...gate, score, sources, ...(rule && { rule }) })
    return score >= gate.min
  }
  if (!allowed(goal.trust)) return result('suspended')
  if (goal.motive && matches(initial, goal.target)) return result('ready')
  const rules = (world.rules ?? [])
    .filter((r) => r.actor === goal.actor && (!trigger?.exact || trigger.exact.rule === r.id))
    .sort((a, b) => (a.id < b.id ? -1 : 1))
  const failed = new Set(
    events
      .filter(
        (e) =>
          e.actor === goal.actor &&
          e.status === 'failed' &&
          e.at < at &&
          e.issues.some((issue) => issue.kind !== 'busy') &&
          e.decision?.beliefs === signature(initial)
      )
      .map((e) => e.decision?.rule)
  )
  const queue = [{ state: initial, elapsed: 0, cost: 0, steps: [] as string[] }]
  const seen = new Map<string, number>()
  let count = 0
  while (queue.length) {
    if (++count > 256) return result('limited')
    queue.sort((a, b) => a.cost - b.cost || a.steps.length - b.steps.length)
    const { state, elapsed, cost, steps } = queue.shift()!
    if (matches(state, goal.target)) return result('planned', steps)
    const key = signature(state)
    if ((seen.get(key) ?? Infinity) <= elapsed || at + elapsed > goal.until) continue
    seen.set(key, elapsed)
    for (const r of rules) {
      if (!matches(state, r.needs) || (!steps.length && failed.has(r.id))) continue
      if (r.interruptWhen && matches(state, r.interruptWhen)) continue
      if (!allowed(r.trust, r.id)) continue
      const finish = elapsed + (r.duration ?? 0)
      if (at + finish > goal.until) continue
      const next = { ...state, ...r.sets }
      let enough = true
      for (const [key, amount] of [...Object.entries(r.consume ?? {}), ...Object.entries(r.produce ?? {})]) {
        const stock = state[key]
        const balance = Number(stock) + (Object.hasOwn(r.produce ?? {}, key) ? amount : -amount)
        if (typeof stock !== 'number' || balance < 0 || !world.domains[key].includes(balance)) {
          enough = false
          break
        }
        next[key] = balance
      }
      if (!enough) continue
      queue.push({ state: next, elapsed: finish + 1, cost: cost + (r.cost ?? 1), steps: [...steps, r.id] })
      if (queue.length > 1024) return result('limited')
    }
  }
  return result('waiting')
}

export function intents(world: Scenario, events: Outcome[], at: number): Option[] {
  const chosen = new Map<string, Option>()
  const dynamic = drives(world, events, at)
  const goals = [...(world.goals ?? []), ...dynamic.goals].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.until - b.until || (a.id < b.id ? -1 : 1)
  )
  for (const goal of goals) {
    const actor = goal.actor
    if (chosen.has(actor)) continue
    const proposal = plan(world, events, goal, at)
    if (proposal.state === 'ready') {
      chosen.set(actor, {
        id: '@plan/' + JSON.stringify([at, actor, goal.id, null]),
        at,
        actor,
        goal: goal.id,
        priority: goal.priority,
        expects: goal.target,
        decision: {
          milestone: true,
          rule: '确认目标',
          steps: [],
          beliefs: signature(goal.target),
          previous: proposal.previous,
          trust: proposal.trust,
          activation: proposal.activation
        },
        fragment: { track: goal.motive!.thread, title: actor + '确认目标已达成', detail: goal.id }
      })
      continue
    }
    if (proposal.state !== 'planned') continue
    const motivation = dynamic.reasons.get(goal.id)
    const pursuit = motivation?.pursuit
    const r = world.rules!.find((rule) => rule.id === proposal.steps[0])!
    const state = Object.fromEntries([...beliefs(events, actor, at)].map(([k, v]) => [k, v.value]))
    chosen.set(actor, {
      id: '@plan/' + JSON.stringify([at, actor, goal.id, r.id]),
      at,
      actor,
      goal: goal.id,
      priority: goal.priority,
      expects: r.needs,
      needs: r.needs,
      sets: r.sets,
      uses: r.uses,
      ...(r.duration && { duration: r.duration }),
      ...(r.consume && { consume: r.consume }),
      ...(r.produce && { produce: r.produce }),
      ...(r.interruptWhen && { interruptWhen: r.interruptWhen }),
      fragment:
        r.fragment ??
        (pursuit
          ? { track: pursuit.thread, title: r.id, detail: goal.id }
          : goal.motive
            ? { track: goal.motive.thread, title: r.id, detail: goal.id }
            : undefined),
      decision: {
        ...(pursuit && {
          previous: pursuit.previous,
          pursuit: {
            thread: pursuit.thread,
            stage: pursuit.stage,
            total: pursuit.total,
            completed: proposal.steps.length === 1,
            ...(pursuit.expected && pursuit.expected !== r.id && { changedFrom: pursuit.expected })
          }
        }),
        ...(goal.motive && proposal.steps.length === 1 && { milestone: true }),
        ...(proposal.previous && { previous: proposal.previous }),
        ...(motivation
          ? { assessment: motivation.assessment, trust: [...motivation.checks, ...(proposal.trust ?? [])] }
          : proposal.trust && { trust: proposal.trust }),
        ...(proposal.activation && { activation: proposal.activation }),
        rule: r.id,
        steps: proposal.steps,
        beliefs: signature(state)
      },
      onFailure: r.onFailure,
      messages: [
        { to: actor, via: '行动结果', believes: r.sets, ...(r.fragment ? { fragment: r.fragment } : {}) },
        ...(r.messages ?? [])
      ]
    })
  }
  return [...chosen.values()]
}
