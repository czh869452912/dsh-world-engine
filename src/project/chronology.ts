import type { View } from '../knowledge/graph.js'
import type { Project } from './model.js'
import { passageTimes } from './chapters.js'

// An author-side hint, not a semantic verdict. Match a substantial literal
// quotation, only for an actor whose own scene predates its delivery.
function excerpts(note: string) {
  const quoted = Array.from(note.matchAll(/[「『“"]([^」』”"\n]{6,180})[」』”"]/gu), (m) => m[1])
  return [...new Set([note, ...quoted])].filter((v) => v.length >= 6 && v.length <= 180)
}
export function chronology(view: View, changed: Set<string>, previous?: Project) {
  const scenes = new Map(view.events.map((e) => [e.id, e]))
  const times = passageTimes(view)
  const planned = new Map(
    view.project.works
      ?.find((w) => w.id === 'main')
      ?.units.flatMap((u) => (u.result?.pages ?? []).map((id) => [id, u] as const))
  )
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
  const groups: { at: number; from: number; to: number; title: string }[] = []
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
    const previous = groups.at(-1)
    if (previous && previous.at === at && previous.to === i) previous.to = i + 1
    else groups.push({ at, from: i + 1, to: i + 1, title: unit?.id ?? e.fragment?.title ?? e.id })
    const actor = unit ? unit.pov : e.actor
    if (!actor || warnings.length >= 8) continue
    for (const [text, delivered] of quotes.get(actor) ?? []) {
      if (delivered <= at || !page.text.includes(text)) continue
      warnings.push({ passage: page.id, position: i + 1, at, delivered })
      break
    }
  }
  return { groups, warnings, scenes: [...linked.values()] }
}
