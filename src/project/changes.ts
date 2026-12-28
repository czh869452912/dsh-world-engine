import { trustHistory } from '../engine/index.js'
import { revisionImpact } from './impact.js'
import { moves, productionChanges } from './productionChanges.js'
import type { evaluate } from './schema.js'

type Snapshot = ReturnType<typeof evaluate>

export function impactSummary(impact: ReturnType<typeof revisionImpact>) {
  const scan = (side: typeof impact.before) => ({
    count: side.affected.length,
    events: side.affected.slice(0, 16),
    paths: side.paths.slice(0, 12),
    passages: side.passages.slice(0, 12).map((p) => p.passage),
    beats: side.beats?.slice(0, 12),
    units: side.units?.slice(0, 12).map(({ work, unit }) => ({ work, unit })),
    promises: side.promises.slice(0, 8).map((p) => p.question),
    assets: side.assets.slice(0, 8).map((a) => a.name)
  })
  return { before: scan(impact.before), after: scan(impact.after) }
}

// Persisted outcomes are JSON. Missing optional fields and undefined compare equal.
export function changes<T extends { id: string }>(before: T[], after: T[]) {
  const old = new Map(before.map((item) => [item.id, item]))
  const result: { id: string; before?: T; after?: T }[] = []
  for (const item of after) {
    const prior = old.get(item.id)
    old.delete(item.id)
    if (JSON.stringify(prior) !== JSON.stringify(item))
      result.push({ id: item.id, before: prior, after: item })
  }
  for (const item of old.values()) result.push({ id: item.id, before: item })
  return result
}

// Compare at each version's time. An old message can arrive without a new event.
export function trustReports(view: Snapshot) {
  type Report = Parameters<typeof trustHistory>[0][number]
  const byActor = new Map<string, Report[]>()
  for (const e of view.events)
    for (const message of e.messages) {
      const delivered = e.at + (message.delay ?? 0)
      if (!message.memory?.trust || delivered > view.through) continue
      const list = byActor.get(message.to) ?? []
      list.push({ delivered, source: e.id, message })
      byActor.set(message.to, list)
    }
  for (const list of byActor.values()) list.sort((a, b) => a.delivered - b.delivered)
  return byActor
}
function opinions(view: Snapshot) {
  return [...trustReports(view)].flatMap(([actor, list]) =>
    [...trustHistory(list)].map(([person, { score }]) => ({
      id: JSON.stringify([actor, person]),
      actor,
      person,
      score
    }))
  )
}
export function compare(before: Snapshot, after: Snapshot) {
  const events = changes(before.events, after.events)
  const sceneIndex = (view: Snapshot) =>
    new Map(view.events.map((e) => [e.id, { at: e.at, title: e.fragment?.title ?? e.id }]))
  const prior = sceneIndex(before),
    current = sceneIndex(after)
  const passages = changes(before.project.passages, after.project.passages).map((c) => ({
    ...c,
    ...(c.before &&
      c.after &&
      c.before.event !== c.after.event && {
        relink: { before: prior.get(c.before.event), after: current.get(c.after.event) }
      })
  }))
  // A newly scheduled action can be outside the simulated window. It must
  // never be counted as an outcome, nor should we advance past it implicitly.
  const planned = changes(before.project.actions, after.project.actions)
    .flatMap(({ after: action }) =>
      action && action.at > after.through
        ? [{ id: action.id, at: action.at, title: action.fragment?.title || action.id, actor: action.actor }]
        : []
    )
    .sort((a, b) => a.at - b.at)
  return {
    trust: changes(opinions(before), opinions(after)),
    production: productionChanges(before.project, after.project),
    passageOrder: [...moves(before.project.passages, after.project.passages)].map(([id, move]) => ({
      id,
      ...move
    })),
    impact: revisionImpact(before, after, events, passages),
    from: before.through,
    to: after.through,
    planned,
    events,
    waiting: changes(before.waiting, after.waiting),
    passages,
    fields: [...new Set([...Object.keys(before.project), ...Object.keys(after.project)])].filter((k) => {
      const key = k as keyof Snapshot['project']
      return JSON.stringify(before.project[key]) !== JSON.stringify(after.project[key])
    }),
    promises: after.review.promises,
    stale: after.review.stale
  }
}
