import { inspectWork, trustHistory } from '../engine/index.js'
import { trustReports } from './changes.js'
import type { evaluate } from './schema.js'

type Snapshot = ReturnType<typeof evaluate>

// Compare messages by recipient, person and source, including corrections to old events.
function opinions(view?: Snapshot) {
  const result = new Map<
    string,
    { actor: string; person: string; score: number; receipts: Map<string, { at: number; delta: number }[]> }
  >()
  if (!view) return result
  for (const [actor, list] of trustReports(view)) {
    const key = (person: string) => JSON.stringify([actor, person])
    for (const [person, { score }] of trustHistory(list)) {
      result.set(key(person), { actor, person, score, receipts: new Map() })
    }
    for (const { message, source, delivered } of list) {
      const { person, delta } = message.memory!.trust!
      const records = result.get(key(person))!.receipts
      if (!records.has(source)) records.set(source, [])
      records.get(source)!.push({ at: delivered, delta })
    }
  }
  return result
}

export function authorPulse(head: Snapshot, previous?: Snapshot) {
  const before = opinions(previous),
    after = opinions(head)
  const trust = [...new Set([...after.keys(), ...before.keys()])]
    .flatMap((key) => {
      const prior = before.get(key),
        now = after.get(key)
      const from = prior?.score ?? 0,
        to = now?.score ?? 0
      if (from === to) return []
      const { actor, person } = (now ?? prior)!
      const sources = [...(now?.receipts ?? [])]
        .filter(([event, records]) => JSON.stringify(records) !== JSON.stringify(prior?.receipts.get(event)))
        .map(([event, records]) => ({ event, at: records.at(-1)!.at }))
        .sort((a, b) => b.at - a.at)
      return [{ actor, person, from, to, sources }]
    })
    .sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from))
  const { project: p } = head
  const { checks, review } = inspectWork({ ...p, id: p.world }, { ...head, world: p.world, branch: p.branch })
  const clues = checks.map((check, i) => {
    const { state, overdue } = review.promises[i]
    const q = p.promises[check.index]
    const missing = check.evidence.filter((n) => n === 0).length
    const remaining = Math.max(0, q.earliest - review.cut)
    const next = state === '已埋设' && missing === 0 && remaining === 1
    const priority = state === '待复核' ? 0 : overdue ? 1 : state === '可回收' ? 2 : next ? 3 : 4
    return { ...check, missing, remaining, next, priority }
  })
  const old = new Map(previous?.events.map((e) => [e.id, e]))
  const changed = previous
    ? head.events.filter((e) => JSON.stringify(old.get(e.id)) !== JSON.stringify(e)).map((e) => e.id)
    : []
  return { trust, clues, changed }
}
