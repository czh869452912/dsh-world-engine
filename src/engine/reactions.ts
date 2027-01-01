import { reportBeliefs, trustHistory, type Reports } from './history.js'
import { tick, type Issue, type Option, type Outcome, type Message, type Reaction } from './model.js'

export function checkReaction(a: Option, byId: Map<string, Option>) {
  const r = a.reaction
  if (!r) return
  if (!a.actor || !r.key || !r.via || a.until === undefined || a.messages || a.sets || a.onFailure)
    throw Error('Invalid reaction ' + a.id)
  if (r.kind === 'forward') {
    tick(r.delay)
    if (
      !r.channel ||
      !r.to.length ||
      r.to.some((to) => !to || to === a.actor) ||
      new Set(r.to).size !== r.to.length ||
      (r.trust && (!r.trust.person || !Number.isInteger(r.trust.min) || Math.abs(r.trust.min) > 100))
    )
      throw Error('Invalid recipients or trust ' + a.id)
  } else {
    const ref = byId.get(r.source)?.reaction
    if (
      ref?.kind !== 'forward' ||
      !ref.to.includes(a.actor) ||
      ref.key !== r.key ||
      r.via === ref.channel ||
      ![r.reward, r.penalty].every((n) => Number.isInteger(n) && n > 0 && n <= 100)
    )
      throw Error('Invalid verification ' + a.id)
  }
}

// Both execution and the author's receipt index need the same tie break for
// reports delivered together. The caller supplies only pre-decision mail.
export function reactionReports<T extends Reports[number]>(r: Reaction, reports: T[]) {
  const current = reportBeliefs(reports).get(r.key)
  if (!current) return
  const keyed = reports.filter((t) => Object.hasOwn(t.message.believes ?? {}, r.key))
  const prior = r.kind === 'verify' ? keyed.find((t) => t.source === r.source) : undefined
  // A recipient can compare only public labels. A hidden forwarding tree is
  // useful to the author, never an input to this decision.
  const distinct = r.kind === 'verify' && r.distinctCitations
  const evidence = keyed.find(
    (t) =>
      t.delivered === keyed.at(-1)?.delivered &&
      t.message.via === r.via &&
      t.message.believes![r.key] === current.value &&
      (!distinct ||
        (prior?.message.citation && t.message.citation && prior.message.citation !== t.message.citation))
  )
  return { current, evidence, prior, distinct }
}

// A reaction can read delivered reports only. No objective world snapshot enters this function.
export function react(
  a: Option,
  events: Outcome[],
  reports: Reports
): { messages: Message[]; sources: string[]; issue?: Issue } {
  const r = a.reaction!,
    actor = a.actor!
  const wait = (key: string): ReturnType<typeof react> => ({
    messages: [],
    sources: [],
    issue: { kind: 'belief', key }
  })
  const selection = reactionReports(r, reports)
  if (!selection) return wait(r.key)
  const { current, evidence, prior, distinct } = selection
  if (!evidence) return wait(distinct ? '不同署名/' + r.via : r.via)
  if (r.kind === 'forward') {
    const sources = [evidence.source]
    if (r.trust) {
      const trust = trustHistory(reports).get(r.trust.person)
      if ((trust?.score ?? 0) < r.trust.min) return wait('trust/' + r.trust.person)
      sources.push(...(trust?.sources ?? []))
    }
    return {
      sources,
      messages: r.to.map((to) => ({
        to,
        via: r.channel,
        delay: r.delay,
        ...(r.cite && evidence.message.citation && { citation: evidence.message.citation }),
        believes: { [r.key]: current.value }
      }))
    }
  }
  const person = events.find((e) => e.id === r.source)?.actor
  if (!prior || !person || prior.delivered >= evidence.delivered) return wait(r.source)
  const agrees = prior.message.believes![r.key] === current.value
  const memory = {
    note: r.key + (agrees ? '与先前传言吻合' : '与先前传言矛盾'),
    trust: { person, delta: agrees ? r.reward : -r.penalty }
  }
  return { sources: [r.source, evidence.source], messages: [{ to: actor, via: '核对消息', memory }] }
}
