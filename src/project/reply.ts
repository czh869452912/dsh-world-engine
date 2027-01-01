import { mind } from '../engine/index.js'
import { agencyData } from '../plugins/agency.js'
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
type ContextVersion = 1 | 2

// These are the recipient's own structured preferences, not the character
// dossier, faction orders or anyone else's assessment of the recipient.
function priorities(p: Project, actor: string) {
  if (!p.extensions?.agency || actor.startsWith('faction:')) return
  const profile = agencyData(p).profiles.find((row) => row.id === actor)
  if (!profile) return
  const strongest = (items: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(items)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    )
  return {
    values: strongest(profile.values),
    fears: strongest(profile.fears),
    limits: profile.limits.slice(0, 4)
  }
}

// A role gets a letter, a little of its own recollection, and the offer labels.
// The original event, author-facing fragment and machine effects stay here.
export function replyContext(v: View, d: Delivery, version: ContextVersion = 2) {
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
  const basic = {
    name: person.name,
    at: d.at,
    letter: {
      via: m.via,
      delivered: d.delivered,
      ...(version === 2 && m.citation && { citation: m.citation }),
      ...(m.memory && { note: m.memory.note }),
      ...(m.believes && { reported: m.believes }),
      ...(m.fragment && { title: m.fragment.title, text: m.fragment.detail })
    },
    beliefs: Object.fromEntries(Object.entries(known.beliefs).slice(-16)),
    memories: known.memories.slice(-3).map(({ at, via, note }) => ({ at, via, note })),
    trust: known.trust.slice(-4)
  }
  if (version === 1) return basic
  // Only identifiers already present in delivered memories are available.
  // Looking up a dossier by a private alias could reveal an unknown name.
  const subject = m.memory?.attitude?.person ?? m.memory?.trust?.person
  const relations = known.relations
    ?.slice()
    .sort((a, b) => Number(b.person === subject) - Number(a.person === subject) || b.at - a.at)
    .slice(0, 4)
  const values = priorities(v.project, d.actor)
  return {
    ...basic,
    ...(relations?.length && { relations }),
    ...(values && { priorities: values })
  }
}

export function replyMenu(choices: Action[]) {
  return choices.map(({ offer }, i) => ({ choice: i + 1, label: offer!.label, aim: offer!.aim }))
}

// Bind the ordered alternatives the role actually saw. Unshown rules and
// hidden effects of an unselected option never enter the role's input.
export function replyBasis(context: unknown, choices?: Action[]) {
  return digest(choices ? [context, replyMenu(choices)] : context)
}

export function recordedChoices(p: Project, d: Delivery, choices?: string[]) {
  if (!choices) return
  const rules = new Map(p.rules.map((r) => [r.id, r]))
  return choices.flatMap((id) => {
    const r = rules.get(id)
    return r?.actor === d.actor && r.offer?.via === d.via ? [r] : []
  })
}

export function replyGoal(
  d: Delivery,
  rule: Action,
  context: NonNullable<ReturnType<typeof replyContext>>,
  version: ContextVersion = 2,
  choices?: Action[]
): Reply {
  const ids = choices?.map((r) => r.id)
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
        ...(ids && { choices: ids }),
        ...(version === 2 && { contextVersion: version }),
        proof: digest([
          version,
          d.actor,
          d.source,
          d.index,
          d.delivered,
          context,
          rule,
          ...(choices ? [ids, replyMenu(choices)] : [])
        ])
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
    const version = exact.contextVersion ?? 1
    const context = replyContext(v, d, version)
    const rule = v.project.rules.find(
      (r) => r.id === exact.rule && r.actor === g.actor && r.offer?.via === d.via
    )
    const choices = recordedChoices(v.project, d, exact.choices)
    const expected = context && rule && replyGoal(d, rule, context, version, choices)
    const attempt = v.events.find((e) => e.goal === g.id && e.at === g.at && e.actor === g.actor)
    if (
      expected &&
      expected.id === g.id &&
      (!exact.choices || (exact.choices.includes(exact.rule) && exact.choices.length === choices?.length)) &&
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
