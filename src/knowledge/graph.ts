import type { evaluate } from '../project/schema.js'
import { defaults } from '../plugins/index.js'
export type View = ReturnType<typeof evaluate>
export type Node = {
  ref: string
  type: string
  title: string
  summary: string
  state?: string
  at?: number
  data: unknown
}
export type Edge = { from: string; to: string; kind: string; source?: string }

// Author projection only. The registry is derived, never a second source of canon.
export function graph(view: View, at = view.through, registry = defaults) {
  if (!Number.isSafeInteger(at) || at < 0 || at > view.through) throw Error('Outside simulated time')
  const pending: Edge[] = []
  const nodes = new Map<string, Node>(),
    links = new Map<string, Edge[]>()
  const implicit = new Set<string>()
  function add(
    type: string,
    id: string,
    title = id,
    data?: unknown,
    summary = '',
    time?: number,
    state?: string
  ) {
    const ref = type + ':' + id
    // A profile can emit a placeholder before the owning domain supplies
    // the actual name, aliases and identity. Keep the first real definition.
    if (!nodes.has(ref) || (implicit.has(ref) && data !== undefined)) {
      nodes.set(ref, { ref, type, title, summary, at: time, state, data: data === undefined ? {} : data })
      if (data === undefined) implicit.add(ref)
      else implicit.delete(ref)
    }
    return ref
  }
  function edge(from: string, to: string, kind: string, source?: string) {
    pending.push({ from, to, kind, source })
  }
  for (const d of registry.forView(view,at)) d.graph?.(view, at, { add, edge })
  for (const e of pending) {
    if (!nodes.has(e.from) || !nodes.has(e.to)) continue
    for (const key of new Set([e.from, e.to])) {
      if (!links.has(key)) links.set(key, [])
      links.get(key)!.push(e)
    }
  }
  return { nodes, links, at }
}
export type Graph = ReturnType<typeof graph>
