import { digest } from '../project/digest.js'
import { z } from 'zod'
import { snapshot } from '../engine/index.js'
import type { View } from './graph.js'
import type { FollowView } from '../project/preferences.js'
import { visibleSetting } from '../project/settingGrants.js'
import type { Beat, Unit } from '../project/model.js'
import { actorMemories, continuity, priorPerceptions, sceneFocus } from './viewContext.js'
import type { ScriptIndex } from '../project/script.js'

const request = z
  .object({
    query: z.string().trim().max(80).default(''),
    kind: z.enum(['setting', 'memory', 'perception', 'manuscript', 'scene', 'all']).default('all'),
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
  beat: Beat,
  unit: Unit,
  start: number,
  end: number,
  scene: { text: string; pick?: number; action?: string; step?: number }[] = [],
  manuscript: { at: number; text: string; paragraph: number; part: number }[] = [],
  visible: { text: string; pick: number }[] = []
) {
  const { pov } = unit
  const focus = sceneFocus(beat, unit)
  const entities = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e]))
  const names = new Map<string, string>()
  if (pov) names.set(pov, entities.get('character:' + pov)!.name)
  const granted = (settings.references ?? [])
    .flatMap((g) => {
      if (g.from > start || (g.until !== undefined && g.until < end)) return []
      const entry = visibleSetting(entities.get(g.ref), g)
      if (g.related && (!entry || !focus.priority(g.ref, entry.name))) return []
      if (entry && g.ref.startsWith('character:')) names.set(g.ref.slice('character:'.length), entry.name)
      return entry ? [{ rank: focus.priority(g.ref, entry.name), row: { kind: 'setting', ...entry } }] : []
    })
    .sort((a, b) => b.rank - a.rank)
    .map(({ row }) => row)
  // Pre-scene knowledge includes reports sent earlier arriving just in
  // time. Concurrent outcomes must be explicitly perceived in this scene.
  const log = {
    world: v.project.world,
    branch: v.project.branch,
    events: v.events.filter((e) => e.at < start),
    through: start
  }
  const memories = pov ? actorMemories(log, pov, end, names) : []
  const perceptions = priorPerceptions(index, beat, start, settings)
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
    ...manuscript.map((row) => ({ kind: 'manuscript', ...row })),
    ...scene.map((row) => ({ kind: 'scene', ...row }))
  ]
  const searchable = rows.map((row) => ({
    kind: row.kind,
    row,
    text: JSON.stringify(row).toLowerCase()
  }))
  // A specific scene search may find an already supplied pick. Keep the
  // overflow cursor free of duplicates, and never search raw script text.
  const current = visible.map((v) => ({
    kind: 'scene',
    row: { kind: 'scene', ...v },
    text: JSON.stringify(v).toLowerCase()
  }))
  function lookup(input: unknown) {
    const { query, kind, offset } = request.parse(input)
    const terms = query
      .toLowerCase()
      .split(/[\s，、,；|]+/u)
      .filter(Boolean)
    const available = kind === 'all' ? searchable : searchable.filter((s) => s.kind === kind)
    const corpus =
      kind === 'scene' && (terms.length || !scene.length) ? [...available, ...current] : available
    const matches = corpus.filter((s) => terms.every((t) => s.text.includes(t)))
    const partial = matches.length === 0 && terms.length > 1
    const selected = partial ? corpus.filter((s) => terms.some((t) => s.text.includes(t))) : matches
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
    return {
      results,
      ...(next < selected.length && { nextOffset: next }),
      ...(partial && results.length && { match: '部分关键词匹配，核对原文后再使用。' })
    }
  }
  const context = continuity(granted, memories, perceptions, world, focus.visible)
  const included = new Set(context)
  return {
    scope: digest(rows),
    continuity: context,
    supplied: granted
      .filter((g) => included.has(g))
      .map((g) => [g.name, g.field].filter(Boolean).join(' · ')),
    hints: {
      settings: [...new Set(granted.map((g) => g.name))].slice(0, 12),
      settingFields: granted.length,
      manuscript: manuscript.length,
      worldFacts: world.length,
      known: memories.length,
      perceptions: perceptions.length,
      ...(scene.length && { moreScene: scene.length })
    },
    lookup
  }
}
