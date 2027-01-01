import { occupations, plan } from '../engine/index.js'
import type { View } from '../knowledge/graph.js'
import { digest } from '../project/digest.js'
import { replyContext, replyGoal, replyProblems } from '../project/reply.js'
import { draftRoleLimit, type RoleLog } from '../project/roleLog.js'
import { scenario } from '../project/schema.js'
import type { Command, Registry } from '../services/registry.js'
import { arrivals, foreground, replies } from './offstage.js'
import { applyBatch } from './operations.js'

export type Question = { at: number; input: string; count: number }
export type Choose = (question: Question) => Promise<unknown>

// No prose, state changes or identifiers supplied by the model pass this boundary.
export function selection(value: unknown, count: number) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    !Object.hasOwn(value, 'choice') ||
    Object.keys(value).length !== 1
  )
    return
  const { choice } = value as { choice: unknown }
  if (typeof choice === 'number' && Number.isInteger(choice) && choice >= -1 && choice <= count) return choice
}

function nextQuestion(head: View, previous: View, v: View, registry: Registry, log: RoleLog) {
  // An offer must already have been accepted by the author on this line.
  const accepted = new Map(head.project.rules.filter((r) => r.offer).map((r) => [r.id, digest(r)]))
  const rules = v.project.rules.filter((r) => r.offer && accepted.get(r.id) === digest(r))
  if (!rules.length) return
  const main = foreground(v)
  const answered = replies(v)
  const world = scenario(v.project, registry)
  const people = new Map(
    head.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name])
  )
  for (const d of arrivals(previous, v)) {
    const { actor, at, via } = d
    if (at > v.through || d.source.length > 1200 || main.slots.get(at)?.has(actor) || answered(d)) continue
    if (log.rows.some((r) => r.actor === actor && r.at === at)) continue
    const offered = rules.filter((r) => r.actor === actor && r.offer!.via === via)
    if (!offered.length || offered.length > 6) continue
    // Give scheduled and rule-driven work precedence, including deliberate pauses.
    if (
      v.events.some((e) => e.at === at && e.actor === actor) ||
      occupations(v.events, at).some((e) => e.actor === actor) ||
      world.goals.some((g) => g.actor === actor && g.at <= at && at <= g.until) ||
      world.actions.some((a) => a.actor === actor && a.at <= at && at <= (a.until ?? a.at))
    )
      continue
    const context = replyContext(v, d)
    if (!context || context.name !== people.get(actor)) continue
    // Filter only on the recipient's own reports. Actual hidden conditions
    // may still make the selected attempt fail in the engine.
    const choices = offered.flatMap((r) => {
      const item = replyGoal(d, r, context)
      if (world.goals.some((g) => g.id === item.id)) return []
      const p = plan(world, v.events, item, at)
      if (p.state !== 'planned' || p.steps.length !== 1 || p.steps[0] !== r.id) return []
      const { label, aim } = r.offer!
      return [{ label, aim, item }]
    })
    if (!choices.length) continue
    const menu = choices.map(({ label, aim }, i) => ({ choice: i + 1, label, aim }))
    const input = JSON.stringify({ ...context, menu })
    if (input.length > 4800) continue
    return { d, basis: digest(context), choices, question: { at, input, count: choices.length } }
  }
}

// Work on ephemeral candidates. Re-scan after each choice: it can remove a
// later invitation or cause a new one before the original stopping point.
export async function roleChoices(
  head: View,
  previous: View,
  initial: View,
  registry: Registry,
  slots: number,
  prior: RoleLog | undefined,
  choose: Choose
) {
  const log: RoleLog = { rows: [...(prior?.rows ?? [])], more: !!prior?.more }
  const operations: Command[] = []
  const budget = Math.min(2, draftRoleLimit - log.rows.length, slots, 100 - initial.project.goals.length)
  let view = initial
  for (let i = 0; ; i++) {
    const next = nextQuestion(head, previous, view, registry, log)
    if (!next) break
    if (i >= budget) {
      log.more = true
      break
    }
    const { question, choices, d, basis } = next
    const selected = selection(await choose(question), choices.length)
    if (selected === undefined || selected <= 0) {
      log.rows.push({
        ...d,
        basis,
        state: selected === 0 ? 'wait' : selected === -1 ? 'review' : 'unavailable'
      })
      continue
    }
    const item = choices[selected - 1].item
    const op = { op: 'goal.put', item }
    try {
      const trial = applyBatch(view.project, [op], 'reply', registry)
      if (!replyProblems(trial).length) {
        operations.push(op)
        view = trial
        log.rows.push({ ...d, basis, state: 'selected', rule: item.trigger!.exact!.rule, goal: item.id })
        continue
      }
    } catch {
      // A conflict is visible to the author. Never forward an exception or
      // a raw subagent response into the manuscript or the parent prompt.
    }
    log.rows.push({ ...d, basis, state: 'conflict' })
  }
  return { operations, log, view }
}
