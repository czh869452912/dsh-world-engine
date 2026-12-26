import type { View } from '../knowledge/graph.js'
import type { Project, Unit, Beat } from './model.js'
import { dialogueCoverage } from './history.js'
import { passageTimes } from './chapters.js'

// An author-side hint, not a semantic verdict. Match a substantial literal
// quotation, only for an actor whose own scene predates its delivery.
function excerpts(note: string) {
  const quoted = Array.from(note.matchAll(/[「『“"]([^」』”"\n]{6,180})[」』”"]/gu), (m) => m[1])
  return [...new Set([note, ...quoted])].filter((v) => v.length >= 6 && v.length <= 180)
}
type Run = {
  checkDialogue?: { beat: string; count: number }
  first: string
  at: number
  from: number
  to: number
  title: string
  sourceAt?: number
}

export function unitTitle(u: Unit, beats: Map<string, Beat>) {
  return u.beats.map((id) => beats.get(id)?.title || id).join('、')
}

// Page numbers belong to this immutable revision, never to a unit's local
// citation rows or its creation id. An older plan need not have stored at.
function pageIndex(view: View) {
  const events = new Map(view.events.map((e) => [e.id, e]))
  const beats = new Map(view.project.beats?.map((b) => [b.id, b]))
  const times = passageTimes(view)
  const units = new Map(
    view.project.works
      ?.find((w) => w.id === 'main')
      ?.units.flatMap((u) => (u.result?.pages ?? []).map((id) => [id, u] as const))
  )
  return { events, beats, times, units }
}

function runs(view: View, index: ReturnType<typeof pageIndex>, changed?: Set<string>) {
  const groups: Run[] = []
  let last: Unit | undefined
  let event: string | undefined
  for (const [i, page] of view.project.passages.entries()) {
    if (changed && !changed.has(page.id)) continue
    const e = index.events.get(page.event)
    const at = index.times.get(page.id)
    if (!e || at === undefined) continue
    const unit = index.units.get(page.id)
    const prev = groups.at(-1)
    if (
      prev &&
      prev.to === i &&
      last === unit &&
      event === e.id &&
      prev.at === at &&
      page.chapter === view.project.passages[i - 1].chapter
    ) {
      prev.to++
      continue
    }
    const title = unit ? unitTitle(unit, index.beats) : e.fragment?.title || e.id
    const beat = unit?.pov && unit.beats.length === 1 ? index.beats.get(unit.beats[0]) : undefined
    const check =
      beat && unit?.pov && unit.result?.evidence
        ? dialogueCoverage(beat, unit.pov, unit.result.evidence.picks)
        : undefined
    groups.push({
      first: page.id,
      at,
      from: i + 1,
      to: i + 1,
      title,
      ...(check?.needsReview && beat && { checkDialogue: { beat: beat.id, count: check.other } }),
      ...(e.at !== at && { sourceAt: e.at })
    })
    last = unit
    event = e.id
  }
  return groups
}

// Author workspace only. A bare passage ledger has no script scene headings.
export function manuscriptScenes(view: View) {
  if (!view.project.works?.some((w) => w.id === 'main' && w.units.length)) return []
  return runs(view, pageIndex(view))
}

// Verify the complete retained subsequence against the accepted baseline,
// not the last rejected submission. Never claim preservation for a mixture
// of insertions, moves, revisions, relinks or removals.
function insertionSummary(view: View, baseline: Project, index: ReturnType<typeof pageIndex>) {
  const old = baseline.passages
  const pages = view.project.passages
  if (!old.length || pages.length <= old.length) return
  let kept = 0,
    inserted = 0,
    gaps = 0
  const anchors: {
    from: number
    to: number
    was: number
    now: number
    passage: string
    at?: number
    title?: string
  }[] = []
  for (const [i, page] of pages.entries()) {
    const prior = old[kept]
    if (!prior) break
    if (prior.id !== page.id) continue
    if (JSON.stringify(prior) !== JSON.stringify(page)) return
    if (i > kept + inserted) {
      gaps++
      if (anchors.length < 4) {
        const unit = index.units.get(page.id)
        anchors.push({
          from: kept + inserted + 1,
          to: i,
          was: kept + 1,
          now: i + 1,
          passage: page.id,
          at: index.times.get(page.id),
          title: unit ? unitTitle(unit, index.beats) : index.events.get(page.event)?.fragment?.title
        })
      }
      inserted = i - kept
    }
    kept++
  }
  if (kept !== old.length || !inserted) return
  return { retained: kept, inserted, appended: pages.length - kept - inserted, gaps, anchors }
}

export function chronology(view: View, changed: Set<string>, baseline?: Project, previous = baseline) {
  const index = pageIndex(view)
  const { events: scenes, times, units: planned } = index
  const groups = runs(view, index, changed)
  const insertion = baseline && insertionSummary(view, baseline, index)
  const oldPages = new Map(previous?.passages.map((page) => [page.id, page]))
  const oldDetails = new Map(previous?.actions.map((a) => [a.id, a.fragment?.detail]))
  const linked = new Map<string, { event: string; at: number; detail: string; check?: number }>()
  const quotes = new Map<string, Map<string, number>>()
  for (const e of view.events)
    for (const m of e.messages) {
      if (!m.memory?.note) continue
      const lines = quotes.get(m.to) ?? new Map<string, number>()
      for (const text of excerpts(m.memory.note))
        lines.set(text, Math.min(lines.get(text) ?? Infinity, e.at + (m.delay ?? 0)))
      quotes.set(m.to, lines)
    }
  const warnings: { passage: string; position: number; at: number; delivered: number }[] = []
  for (const [i, page] of view.project.passages.entries()) {
    if (!changed.has(page.id)) continue
    const e = scenes.get(page.event)
    const at = times.get(page.id)
    if (!e || at === undefined) continue
    const unit = planned.get(page.id)
    if (!unit && e.fragment?.detail && e.fragment.detail !== '创作场景') {
      const scene = linked.get(e.id) ?? { event: e.id, at: e.at, detail: e.fragment.detail }
      const old = oldPages.get(page.id)
      if (old?.event === e.id && old.text !== page.text && oldDetails.get(e.id) === scene.detail)
        scene.check ??= i + 1
      linked.set(e.id, scene)
    }
    const actor = unit ? unit.pov : e.actor
    if (!actor || warnings.length >= 8) continue
    for (const [text, delivered] of quotes.get(actor) ?? []) {
      if (delivered <= at || !page.text.includes(text)) continue
      warnings.push({ passage: page.id, position: i + 1, at, delivered })
      break
    }
  }
  return { groups, ...(insertion && { insertion }), warnings, scenes: [...linked.values()] }
}
