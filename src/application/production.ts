import type { View } from '../knowledge/graph.js'
import type { Registry } from '../services/registry.js'
import { scriptIndex } from '../project/script.js'
import { storyText, historyState } from '../project/history.js'
import { describeChange } from '../project/evidence.js'
import { writingBrief } from '../project/works.js'
import { assessDelivery } from '../project/delivery.js'
import { productionIssues } from '../project/productionReview.js'
import { changes } from '../project/changes.js'

// Keep complete IDs and whole rows. A long batch must not displace the next scene.
export const productionLimit = 6144

export function productionSummary(
  before: View,
  after: View,
  registry: Registry,
  target: 'tool' | 'card' = 'tool'
) {
  const beats = changes(before.project.beats ?? [], after.project.beats ?? [])
  const works = changes(before.project.works ?? [], after.project.works ?? [])
  const problems = new Map<string, ReturnType<typeof productionIssues>>()
  if (after.project.works?.length) {
    for (const issue of productionIssues(after)) {
      if (!issue.work) continue
      const problemsHere = problems.get(issue.work) ?? []
      problemsHere.push(issue)
      problems.set(issue.work, problemsHere)
    }
    for (const id of problems.keys()) {
      if (!works.some((w) => w.id === id))
        works.push({
          id,
          before: before.project.works?.find((w) => w.id === id),
          after: after.project.works.find((w) => w.id === id)
        })
    }
  }
  if (!beats.length && !works.length) return
  const index = scriptIndex(after)
  const reports = new Map(
    works.flatMap((w) => (w.after ? [[w.id, assessDelivery(w.after, {}, problems.get(w.id))] as const] : []))
  )
  const scenes = works.flatMap((w) =>
    changes(w.before?.units ?? [], w.after?.units ?? []).flatMap(({ after: u }) => {
      if (!u) return []
      const issues = reports.get(w.id)?.byUnit.get(u.id)
      return [
        {
          work: w.id,
          unit: u.id,
          written: !!u.result,
          ready: !issues,
          ...(u.result && issues && { gaps: issues.slice(0, 2) }),
          notes: u.result?.notes?.slice(0, 2).map((note) => note.slice(0, 120)),
          style: u.result?.styleVersion
        }
      ]
    })
  )
  // Changed units are the immediate writing queue. Remaining includes scenes
  // carried forward from the accepted work, even if this step never edited them.
  const changed = scenes.filter((s) => !s.ready)
  const todo = [...reports].flatMap(([work, r]) => r.remaining.map((u) => ({ work, unit: u.id })))
  function nextScene() {
    if (!todo.length) return
    const { work, unit } = changed[0] ?? todo[0]
    try {
      const brief = writingBrief(after, registry, work, unit, index)
      return { work, unit, ...(JSON.stringify(brief).length <= 2300 && { brief }) }
    } catch (err) {
      return { work, unit, reason: (err as Error).message.slice(0, 240) }
    }
  }
  const card = target === 'card'
  const next = card ? undefined : nextScene()
  let budget = card ? 256000 : productionLimit - 365 - JSON.stringify(next ?? null).length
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
      total: reports.get(w.id)?.total,
      written: reports.get(w.id)?.written,
      ready: reports.get(w.id)?.ready,
      ...(w.after?.module === 'storyboard' && {
        seconds: reports.get(w.id)?.seconds,
        shots: w.after.units.reduce((total, u) => total + (u.result?.blocks?.length ?? 0), 0)
      }),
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
  const labels = new Map(
    after.project.entities?.filter((e) => e.kind === 'thread').map((e) => [e.id, e.name])
  )
  const nodes = fit(
    beats.slice(0, card ? 50 : 6).map(({ id, after: b }) => {
      if (!b) return { id, state: '已移除' }
      const { state, evidence } = index.inspect(b)
      return {
        id,
        title: b.title,
        threads: card ? b.threads.map((id) => (id === '正文' ? '明线' : (labels.get(id) ?? id))) : b.threads,
        story: storyText(b).slice(0, card ? 4000 : 150),
        ...(b.history && { history: historyState(b, index) }),
        ...(card && { intent: b.intent, choice: b.choice }),
        state,
        stakes: card ? b.stakes : b.stakes.slice(0, 100),
        sources: evidence.slice(0, card ? evidence.length : 3).map((e) => ({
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
    changedRemaining: changed.length,
    next
  }
}
