import type { network } from './network.js'

type Network = ReturnType<typeof network>
type Assignment = Network['assignments'][number]
export type ActiveRow = Network['records'][number] & {
  base?: number
  sum?: number
  score?: number
  verify?: Assignment
}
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
const channelKey = (row: ActiveRow) => JSON.stringify([row.from, row.layer, row.aspect])

// An authored link doesn't move a simulation resource. Flag the exact
// conventions only. "制作", "携带" and other labels have independent meanings.
function mismatch(row: ActiveRow, state: Map<string, Assignment>) {
  if (row.layer !== '关系') return
  const { from, to, label } = row
  if (label === '持有' && to.startsWith('object:') && /^(character|faction):/.test(from)) {
    const held = state.get('持有/' + to.slice(7))
    if (held && held.value !== from.replace(/^character:/, '')) return held
  }
  if (label === '位于' && from.startsWith('character:') && to.startsWith('location:')) {
    const site = state.get('位置/' + from.slice(10))
    if (site && site.value !== to.slice(9)) return site
  }
}

// Shared by the author tools and the interactive diagram. This module has no
// runtime dependencies on the engine, registry, UI or storage.
// Collapse a pair to a single visual edge. Each direction and attitude keeps its own state.
export function frame(map: Network, at: number, mentions = true) {
  const nodes = new Map(map.nodes.filter((n) => n.at <= at).map((n) => [n.ref, n]))
  const state = new Map<string, Assignment>()
  for (const entry of map.assignments ?? []) if (entry.at <= at) state.set(entry.fact, entry)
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
    const channel = channelKey(r)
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
    for (const [index, row] of pair.current.entries()) {
      const verify = mismatch(row, state)
      if (!verify) continue
      const marked = { ...row, verify }
      pair.history[pair.history.lastIndexOf(row)] = marked
      pair.states.set(channelKey(row), marked)
      pair.current[index] = marked
    }
    // A repeated mention or a renamed scene changes evidence, not the relationship.
    pair.signature = JSON.stringify(
      pair.current
        .map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label, r.membership, r.verify?.value]))
        .sort()
    )
    edges.set(pair.key, pair)
  }
  return { nodes, edges, pairs, state }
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
