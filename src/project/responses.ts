import type { evaluate } from './schema.js'

// Explicitly grounded responses are assertions about an action that happened.
// Ordinary (including failed or future) events retain their existing semantics.
export function responseProblems(view: ReturnType<typeof evaluate>) {
  const actions = view.project.actions.filter((a) => a.response && a.at <= view.through)
  if (!actions.length) return []
  const events = new Map(view.events.map((e) => [e.id, e]))
  const waiting = new Map(view.waiting.map((w) => [w.id, w]))
  return actions.flatMap((a) => {
    const event = events.get(a.id)
    if (event?.status === 'success' || (!event && events.has('@start/' + a.id))) return []
    const issues = event?.issues ?? waiting.get(a.id)?.issues ?? []
    return [{ id: a.id, actor: a.actor, source: a.response!.source, issues }]
  })
}
