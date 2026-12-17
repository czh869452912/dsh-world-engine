import { beliefs, snapshot } from '../engine/index.js'
import type { View } from '../knowledge/graph.js'
import type { Project, StoryAnchor } from './model.js'

export type AnchorState = 'dormant' | 'pending' | 'met' | 'violated' | 'unknown'
export function assessAnchors(view: Pick<View, 'project' | 'events' | 'through'>, at = view.through) {
  const list = view.project.storyAnchors ?? []
  if (!list.length) return []
  const log = { ...view, world: view.project.world, branch: view.project.branch }
  const events = view.events.filter((e) => e.at <= at && e.status === 'success')
  const byId = new Map(events.map((e) => [e.id, e]))
  return list.map((anchor) => {
    const { id, title, strength, condition: c, after } = anchor
    const end = c.kind === 'event' ? c.before - 1 : c.at
    const report = (state: AnchorState, evidence?: string, when?: number) => ({
      id,
      title,
      strength,
      state,
      end,
      evidence,
      when,
      blocked: strength === 'locked' && state === 'violated',
      ...(state === 'pending' && { remaining: end - at })
    })
    const trigger = after ? byId.get(after) : undefined
    if (after && !trigger) return report('dormant')
    if (c.kind === 'event') {
      const from = Math.max(c.from, trigger ? trigger.at + 1 : 0)
      const found = events.find(
        (e) =>
          e.at >= from &&
          e.at < c.before &&
          (!c.event || e.id === c.event) &&
          (!c.actor || e.actor === c.actor) &&
          Object.entries(c.sets ?? {}).every(([key, value]) => e.sets[key] === value)
      )
      if (found) return report(c.forbid ? 'violated' : 'met', found.id, found.at)
      return report(at < end ? 'pending' : c.forbid ? 'met' : 'violated')
    }
    if (at < c.at) return report('pending')
    if (trigger && trigger.at >= c.at) return report('unknown')
    const fact = (c.kind === 'fact' ? snapshot(log, c.at) : beliefs(events, c.actor, c.at)).get(c.key)
    return fact ? report(fact.value === c.equals ? 'met' : 'violated', fact.source, c.at) : report('unknown')
  })
}
export function changedLocks(before: Project | undefined, after: Project) {
  const next = new Map(after.storyAnchors?.map((a) => [a.id, a]))
  return (before?.storyAnchors ?? []).filter(
    (a) => a.strength === 'locked' && JSON.stringify(a) !== JSON.stringify(next.get(a.id))
  )
}
export const conditionLabel = (a: StoryAnchor) => {
  const c = a.condition
  const scope = a.after ? '在 ' + a.after + ' 成功后 · ' : ''
  if (c.kind === 'event')
    return (
      scope +
      'T' +
      c.from +
      ' 至 T' +
      (c.before - 1) +
      ' · ' +
      (c.forbid ? '禁止' : '需发生') +
      ' ' +
      [c.actor, c.event, ...Object.entries(c.sets ?? {}).map(([k, v]) => k + '=' + v)]
        .filter(Boolean)
        .join(' · ')
    )
  return scope + 'T' + c.at + ' · ' + (c.kind === 'belief' ? c.actor + ' 相信 ' : '') + c.key + '=' + c.equals
}
