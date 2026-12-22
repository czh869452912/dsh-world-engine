import type { View } from '../knowledge/graph.js'
import type { Registry } from '../services/registry.js'
import { scriptIndex } from '../project/script.js'
import { describeChange } from '../project/evidence.js'
import { writingBrief } from '../project/works.js'
import { changes } from '../project/changes.js'

// Keep complete IDs and whole rows. A long batch must not displace the next scene.
export const productionLimit = 6144

export function productionSummary(before: View, after: View, registry: Registry) {
  const beats = changes(before.project.beats ?? [], after.project.beats ?? [])
  const works = changes(before.project.works ?? [], after.project.works ?? [])
  if (!beats.length && !works.length) return
  const index = scriptIndex(after)
  const scenes = works.flatMap((w) =>
    changes(w.before?.units ?? [], w.after?.units ?? []).flatMap(({ after: u }) =>
      u
        ? [
            {
              work: w.id,
              unit: u.id,
              ready: !!u.result,
              notes: u.result?.notes?.slice(0, 2).map((note) => note.slice(0, 120)),
              style: u.result?.styleVersion
            }
          ]
        : []
    )
  )
  const todo = scenes.filter((s) => !s.ready)
  function nextScene() {
    if (!todo.length) return
    const { work, unit } = todo[0]
    try {
      const brief = writingBrief(after, registry, work, unit, index)
      return { work, unit, ...(JSON.stringify(brief).length <= 2300 && { brief }) }
    } catch (err) {
      return { work, unit, reason: (err as Error).message.slice(0, 240) }
    }
  }
  const next = nextScene()
  let budget = productionLimit - 280 - JSON.stringify(next ?? null).length
  function fit<T>(rows: T[], max: number) {
    const result: T[] = []
    let available = Math.min(budget, max)
    for (const row of rows) {
      const size = JSON.stringify(row).length + 1
      if (size > available) continue
      result.push(row)
      budget -= size
      available -= size
    }
    return result
  }
  const units = fit(scenes.slice(0, 8), 1350)
  const namedWorks = fit(
    works.slice(0, 6).map((w) => ({
      id: w.id,
      title: w.after?.title ?? w.before?.title,
      module: w.after?.module,
      style: w.after?.style?.version,
      ...(w.before &&
        w.after &&
        JSON.stringify(w.before.units.map((u) => u.id)) !==
          JSON.stringify(w.after.units.map((u) => u.id)) && {
          order: w.after.units.slice(0, 6).map((u) => u.id)
        })
    })),
    950
  )
  const nodes = fit(
    beats.slice(0, 6).map(({ id, after: b }) => {
      if (!b) return { id, state: '已移除' }
      const { state, evidence } = index.inspect(b)
      return {
        id,
        title: b.title,
        state,
        stakes: b.stakes.slice(0, 100),
        sources: evidence.slice(0, 3).map((e) => ({
          id: e.id,
          at: e.at,
          status: e.status,
          effect: e.changes.length ? describeChange(e.changes[0]) : undefined,
          delivered: e.delivered.length ? e.delivered.slice(0, 2) : undefined,
          usedBy: e.uses[0]?.id,
          issue: e.issues[0]?.key
        }))
      }
    }),
    budget
  )
  return {
    totalBeats: beats.length,
    beats: nodes,
    works: namedWorks,
    units,
    ...(nodes.length < beats.length || namedWorks.length < works.length || units.length < scenes.length
      ? {
          omitted: {
            beats: beats.length - nodes.length,
            works: works.length - namedWorks.length,
            units: scenes.length - units.length
          }
        }
      : {}),
    remaining: todo.length,
    next
  }
}
