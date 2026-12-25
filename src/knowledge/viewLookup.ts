import { z } from 'zod'
import { mind, observe, snapshot } from '../engine/index.js'
import type { View } from './graph.js'
import type { FollowView } from '../project/preferences.js'
import { visibleSetting } from '../project/settingGrants.js'
import { sourceId } from '../project/evidence.js'
import { historyLens, historyGaps, stepsOf, stepSource } from '../project/history.js'
import type { ScriptIndex } from '../project/script.js'

const request = z
  .object({
    query: z.string().trim().max(80).default(''),
    kind: z.enum(['setting', 'memory', 'perception', 'scene', 'all']).default('all'),
    offset: z.number().int().nonnegative().max(1000000).default(0)
  })
  .strict()

// Build the entire searchable corpus on the trusted side first. A lookup
// cannot select another perspective, time, version, draft or source. Neither
// search rank nor pagination can reveal that a hidden record even exists.
export function viewLookup(
  v: View,
  index: ScriptIndex,
  settings: FollowView,
  pov: string | undefined,
  start: number,
  end: number,
  scene: { text: string; pick?: number; action?: string; step?: number }[] = []
) {
  const entities = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e]))
  const granted = (settings.references ?? []).flatMap((g) => {
    if (g.from > start || (g.until !== undefined && g.until < end)) return []
    const entry = visibleSetting(entities.get(g.ref), g)
    return entry ? [{ kind: 'setting', ...entry }] : []
  })
  // Pre-scene knowledge includes reports sent earlier arriving just in
  // time. Concurrent outcomes must be explicitly perceived in this scene.
  const log = {
    world: v.project.world,
    branch: v.project.branch,
    events: v.events.filter((e) => e.at < start),
    through: start
  }
  const state = pov && mind(log, pov, start)
  const memories =
    state && pov
      ? [
          ...Object.entries(state.beliefs).map(([key, value]) => ({ kind: 'memory', belief: key, value })),
          ...state.trust.map((trust) => ({ kind: 'memory', trust })),
          ...(state.relations ?? []).map((attitude) => ({ kind: 'memory', attitude })),
          ...observe(log, pov, start)
            .reverse()
            .map((row) => ({ kind: 'memory', report: row }))
        ]
      : []
  const perceptions = (
    pov
      ? start > 0
        ? historyLens(index, pov, start - 1)
        : []
      : [...index.beats.values()]
          .flatMap((b) => {
            if (b.history?.kind !== 'scene' || b.history.stage || historyGaps(b, index).length) return []
            return stepsOf(b).flatMap((s) => {
              const at = index.events.get(sourceId(stepSource(b, s)!))!.at
              if (at >= start) return []
              if (settings.perspective === 'global') return [{ at, text: s.text }]
              return (s.facets ?? [])
                .filter((f) => f.scope === settings.perspective)
                .map((f) => ({ at, text: f.text }))
            })
          })
          .sort((a, b) => a.at - b.at)
  )
    .reverse()
    .map((row) => ({ kind: 'perception', ...row }))
  const world =
    settings.perspective === 'global'
      ? [...snapshot({ ...v, world: log.world, branch: log.branch }, end)].map(([fact, { value }]) => ({
          kind: 'setting',
          fact,
          value,
          at: end
        }))
      : []
  const rows = [
    ...granted,
    ...world,
    ...memories,
    ...perceptions,
    ...scene.map((row) => ({ kind: 'scene', ...row }))
  ]
  const searchable = rows.map((row) => ({
    kind: row.kind,
    row,
    text: JSON.stringify(row).toLocaleLowerCase()
  }))
  function lookup(input: unknown) {
    const { query, kind, offset } = request.parse(input)
    const terms = query.toLocaleLowerCase().split(/\s+/)
    const selected = searchable.filter(
      (s) => (kind === 'all' || kind === s.kind) && terms.every((t) => s.text.includes(t))
    )
    const results = []
    let used = 0
    for (const entry of selected.slice(offset, offset + 8)) {
      if (used + entry.text.length > 4200 && results.length) break
      if (entry.text.length > 4200)
        results.push({ kind: entry.kind, detail: '这条记录太长，不能作为完整依据。' })
      else results.push(entry.row)
      used += entry.text.length
    }
    const next = offset + results.length
    return { results, ...(next < selected.length && { nextOffset: next }) }
  }
  return {
    hints: {
      settings: [...new Set(granted.map((g) => g.name))].slice(0, 12),
      worldFacts: world.length,
      known: memories.length,
      perceptions: perceptions.length,
      ...(scene.length && { moreScene: scene.length })
    },
    lookup
  }
}
