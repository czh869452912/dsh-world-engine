import { mind } from '../engine/index.js'
import type { View } from '../knowledge/graph.js'
import type { Project } from './model.js'
import { digest } from './digest.js'

export type Delivery = {
  actor: string
  source: string
  via: string
  index: number
  delivered: number
  at: number
}
type Action = Project['rules'][number]
type Reply = Project['goals'][number]

// A role gets a letter, a little of its own recollection, and the offer labels.
// The original event, author-facing fragment and machine effects stay here.
export function replyContext(v: View, d: Delivery) {
  const e = v.events.find((e) => e.id === d.source)
  const m = e?.messages[d.index]
  if (
    !e ||
    !m ||
    m.to !== d.actor ||
    m.via !== d.via ||
    d.at > v.through ||
    e.at + (m.delay ?? 0) !== d.delivered ||
    Math.max(e.at + 1, d.delivered) !== d.at
  )
    return
  const person = v.project.entities?.find((c) => c.kind === 'character' && c.id === d.actor)
  if (!person) return
  // Do not give an actor another character's simultaneous action.
  const { world, branch } = v.project
  const prior = { world, branch, through: d.at, events: v.events.filter((item) => item.at < d.at) }
  const known = mind(prior, d.actor, d.at)
  return {
    name: person.name,
    at: d.at,
    letter: {
      via: m.via,
      delivered: d.delivered,
      ...(m.memory && { note: m.memory.note }),
      ...(m.believes && { reported: m.believes }),
      ...(m.fragment && { title: m.fragment.title, text: m.fragment.detail })
    },
    beliefs: Object.fromEntries(Object.entries(known.beliefs).slice(-16)),
    memories: known.memories.slice(-3).map(({ at, via, note }) => ({ at, via, note })),
    trust: known.trust.slice(-4)
  }
}

export function replyGoal(
  d: Delivery,
  rule: Action,
  context: NonNullable<ReturnType<typeof replyContext>>
): Reply {
  return {
    id: 'reply-' + digest([d.actor, d.source, d.index, d.delivered]).slice(0, 24),
    actor: d.actor,
    at: d.at,
    until: d.at,
    target: rule.sets,
    trigger: {
      via: d.via,
      exact: {
        source: d.source,
        index: d.index,
        delivered: d.delivered,
        rule: rule.id,
        proof: digest([1, d.actor, d.source, d.index, d.delivered, context, rule])
      }
    }
  }
}

// Revising a letter or a selected rule cannot silently repurpose a recorded choice.
// The author can remove the one-tick goal and decide again in the revised story.
export function replyProblems(v: View) {
  const issues: { reason: string; goal: string }[] = []
  for (const g of v.project.goals) {
    const exact = g.trigger?.exact
    if (!exact || g.paused || g.at > v.through) continue
    const { source, index, delivered } = exact
    const d = { actor: g.actor, source, via: g.trigger!.via, index, delivered, at: g.at }
    const context = replyContext(v, d)
    const rule = v.project.rules.find(
      (r) => r.id === exact.rule && r.actor === g.actor && r.offer?.via === d.via
    )
    const expected = context && rule && replyGoal(d, rule, context)
    const attempt = v.events.find((e) => e.goal === g.id && e.at === g.at && e.actor === g.actor)
    if (
      expected &&
      expected.id === g.id &&
      expected.trigger?.exact?.proof === exact.proof &&
      digest(g.target) === digest(expected.target) &&
      attempt?.decision?.rule === exact.rule &&
      attempt.decision.activation?.index === index
    )
      continue
    issues.push({
      goal: g.id,
      reason: '场外回应依据、选项或行动已变。核对后移除该次 goal 或暂停，再决定如何回应 · ' + g.id
    })
  }
  return issues
}
