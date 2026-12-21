import type { network } from './network.js'

type Network = ReturnType<typeof network>
export type ActiveRow = Network['records'][number] & { base?: number; sum?: number; score?: number }
export type FramePair = {
  key: string
  from: string
  to: string
  history: ActiveRow[]
  states: Map<string, ActiveRow>
  hint: boolean
  current: ActiveRow[]
  signature: string
}

export const pairKey = (a: string, b: string) => JSON.stringify(a < b ? [a, b] : [b, a])

// Shared by the author tools and the interactive diagram. This module has no
// runtime dependencies on the engine, registry, UI or storage.
// Collapse a pair to a single visual edge. Each direction and attitude keeps its own state.
export function frame(map: Network, at: number, mentions = true) {
  const nodes = new Map(map.nodes.filter((n) => n.at <= at).map((n) => [n.ref, n]))
  const pairs = new Map<string, FramePair>()
  for (const r of map.records) {
    if (r.at > at) break
    if (!mentions && r.layer === '提及') continue
    const key = pairKey(r.from, r.to)
    const pair: FramePair = pairs.get(key) ?? {
      key,
      from: r.from,
      to: r.to,
      history: [],
      states: new Map(),
      hint: false,
      current: [],
      signature: ''
    }
    pairs.set(key, pair)
    const channel = JSON.stringify([r.from, r.layer, r.aspect])
    const last = pair.states.get(channel)
    let row: ActiveRow = r
    if (r.layer === '信任') {
      const same = last?.at === r.at
      const base = same ? last.base! : (last?.score ?? 0)
      const sum = (r.delta ?? 0) + (same ? last.sum! : 0)
      const score = Math.max(-100, Math.min(100, base + sum))
      row = { ...r, base, sum, score, label: '信任 ' + score }
    }
    pair.history.push(row)
    if (r.ended || r.conflict) pair.states.delete(channel)
    else pair.states.set(channel, row)
  }
  const edges = new Map<string, FramePair>()
  for (const pair of pairs.values()) {
    const active = [...pair.states.values()].filter((r) => r.layer !== '提及')
    if (!active.length && pair.history.some((r) => r.layer !== '提及')) continue
    pair.hint = !active.length
    pair.current = active.length ? active : [pair.history.at(-1)!]
    // A repeated mention or a renamed scene changes evidence, not the relationship.
    pair.signature = JSON.stringify(
      pair.current.map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label, r.membership])).sort()
    )
    edges.set(pair.key, pair)
  }
  return { nodes, edges, pairs }
}

// Use a frame with mentions enabled. One pair has at most one open
// suggestion, regardless of how many times the names appeared together.
export function connectionIndex({ nodes, edges }: ReturnType<typeof frame>) {
  const linked = new Set<string>()
  const hints = new Map<string, FramePair[]>()
  let suggested = 0
  for (const edge of edges.values()) {
    if (edge.hint) suggested++
    for (const ref of [edge.from, edge.to]) {
      if (!edge.hint) linked.add(ref)
      else {
        const list = hints.get(ref) ?? []
        list.push(edge)
        hints.set(ref, list)
      }
    }
  }
  const independent = [...nodes.values()]
    .filter((n) => n.registered && !linked.has(n.ref))
    .sort((a, b) => (hints.get(b.ref)?.length ?? 0) - (hints.get(a.ref)?.length ?? 0))
  return { independent, hints, suggested }
}
