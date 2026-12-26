import type { Beat } from './model.js'

// Chronological display order, independent of manuscript order and replay.
export function sceneOrder(beats: Iterable<Beat>, sourceTime: (ref: string) => number) {
  const rows = Array.from(beats, (beat) => ({ beat, at: Math.max(...beat.sources.map(sourceTime)) })).sort(
    (a, b) => a.at - b.at
  )
  // Reorder only slots explicitly numbered within the same act and tick.
  // A separate act, a legacy beat and the simulation keep their order.
  const groups = new Map<string, number[]>()
  for (const [i, { beat, at }] of rows.entries()) {
    const h = beat.history
    if (!h?.act || h.order === undefined) continue
    const key = JSON.stringify([at, h.act])
    const list = groups.get(key) ?? []
    list.push(i)
    groups.set(key, list)
  }
  for (const slots of groups.values()) {
    if (slots.length < 2) continue
    const ordered = slots.map((i) => rows[i]).sort((a, b) => a.beat.history!.order! - b.beat.history!.order!)
    slots.forEach((slot, i) => {
      rows[slot] = ordered[i]
    })
  }
  return rows
}
