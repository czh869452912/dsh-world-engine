import { clip, type Desk } from './ui.js'
import { deliveries } from '../../knowledge/trajectory.js'
import type { View } from '../../knowledge/graph.js'
import { assessAnchors } from '../../project/anchors.js'
import { storyMap } from '../../knowledge/storyMap.js'

const kind = { fork: '分岔', trial: '试演', parallel: '共同章节', meeting: '交汇' }

type Moment = { at: number; events: number; receipts: number; anchors: number }
export type Ruler = { index: number; ticks: Moment[]; offset: number; total: number }
export const rulerSize = 24

// Reveal only topology for the versions already visible on this page. The
// offline document cannot supply its own timestamp or follow hidden parents.
export type StoryTurn = {
  kind: '分歧' | '共同结果' | '共用正文' | '正文已改' | '交汇'
  stops: [number, number][]
}
function storyTurns(s: Desk, indices: number[], refs: string[]) {
  if (!s.book || indices.length < 2) return []
  const { nodes, joins } = storyMap(
    s.db,
    s.book,
    indices.map((i) => refs[i]),
    false
  )
  const turns: StoryTurn[] = []
  const branches = new Map<number, number[]>()
  const stop = (i: number, route = nodes[i].routes[0]): [number, number] => [indices[route], nodes[i].at]
  for (const n of nodes) {
    const key = n.previous ?? -1
    const list = branches.get(key) ?? []
    list.push(n.index)
    branches.set(key, list)
    if (n.meeting) turns.push({ kind: '交汇', stops: [stop(n.index)] })
  }
  for (const list of branches.values()) {
    if (list.length > 1) turns.push({ kind: '分歧', stops: list.map((i) => stop(i)) })
  }
  for (const j of joins)
    turns.push({
      kind: j.kind === 'result' ? '共同结果' : j.members.some((m) => m.changed) ? '正文已改' : '共用正文',
      stops: j.members.map((m) => stop(m.node, m.route))
    })
  return turns.sort((a, b) => a.stops[0][1] - b.stops[0][1])
}

// The lanes are a parent graph. This separate axis follows the actual
// story clock of just one visible edition and carries no manuscript text.
function timeRuler(view: View, index: number, start?: number): Ruler {
  const moments = new Map<number, Moment>()
  function add(at: number, key: Exclude<keyof Moment, 'at'>) {
    if (at < 0 || at > view.through) return
    const m = moments.get(at) ?? { at, events: 0, receipts: 0, anchors: 0 }
    m[key]++
    moments.set(at, m)
  }
  for (const e of view.events) add(e.at, 'events')
  for (const r of deliveries(view)) add(r.at, 'receipts')
  for (const a of assessAnchors(view)) add(a.when ?? a.end, 'anchors')
  const all = [...moments.values()].sort((a, b) => a.at - b.at)
  const last = Math.floor(Math.max(0, all.length - 1) / rulerSize) * rulerSize
  const offset = Math.max(0, Math.min(start ?? 0, last))
  return { index, offset, total: all.length, ticks: all.slice(offset, offset + rulerSize) }
}

// The canvas receives only visible, accepted versions of this family. Branch
// keys, request ids, transfer notes and private draft references stay in DSH.
export function lineageData(
  s: Desk,
  ticket: string,
  limit: number,
  filter: { query?: string; offset?: number; trace?: string; rulerOffset?: number },
  picked?: string
) {
  const lines = s.book ? s.db.lines(s.book) : []
  const all = lines.flatMap((line) =>
    line.versions.map((v, i) => ({
      line,
      v,
      parents: i ? [line.versions[i - 1].request] : (line.origin?.parents ?? [])
    }))
  )
  const active = picked ?? lines.find((line) => line.book === s.book)?.versions.at(-1)?.request
  const query = clip(filter.query?.trim() || '', 60)
  const matches = !query
    ? all
    : all.filter(({ line, v }) =>
        (line.name + ' v' + v.revision + ' ' + v.label).toLowerCase().includes(query.toLowerCase())
      )
  const page = (index: number) => Math.floor(Math.max(0, index) / limit) * limit
  const offset = Math.min(
    page(matches.length - 1),
    filter.offset ?? page(matches.findIndex(({ v }) => v.request === active))
  )
  const slice = matches.slice(offset, offset + limit)
  const pickedIds = new Set(slice.map(({ v }) => v.request))
  // Preserve the entry paths at a page boundary. Never draw an edge to
  // another revision in place of an omitted parent.
  const visible = new Set(pickedIds)
  for (const { parents } of slice) {
    for (const parent of parents) {
      if (visible.size >= limit + 6) break
      visible.add(parent)
    }
  }
  const shown = all.filter(({ v }) => visible.has(v.request))
  const refs = shown.map(({ v }) => v.request)
  const index = new Map(refs.map((ref, i) => [ref, i]))
  const joints = new Map<string, number>()
  const nodes = shown.map(({ line, v, parents }) => {
    const origin = line.origin
    const joint = origin?.kind === 'parallel' ? origin.event : undefined
    if (joint && !joints.has(joint)) joints.set(joint, joints.size)
    const from = [...new Set(parents)].flatMap((ref) => (index.has(ref) ? [index.get(ref)!] : []))
    return {
      kind: 'version',
      name: clip(line.name, 32),
      type: origin ? kind[origin.kind] : '起始线',
      detail: clip(v.label, 44),
      revision: v.revision,
      at: v.time,
      events: v.events,
      cut: v.cut,
      entities: v.entities,
      active: active === v.request,
      context: !pickedIds.has(v.request),
      line: lines.indexOf(line),
      origin: origin?.kind,
      joint: joint ? joints.get(joint) : undefined,
      parents: from,
      omitted: parents.length - from.length
    }
  })
  const traced = filter.trace ? refs.indexOf(filter.trace) : -1
  const cursor = traced >= 0 ? traced : nodes.findIndex((n) => !n.context && n.active)
  const selected = cursor >= 0 ? cursor : nodes.findIndex((n) => !n.context)
  const latestVisible = new Map<number, number>()
  nodes.forEach((n, i) => latestVisible.set(n.line, i))
  if (selected >= 0) latestVisible.set(nodes[selected].line, selected)
  const turns = storyTurns(s, [...latestVisible.values()], refs)
  const ruler =
    selected >= 0 && s.book
      ? timeRuler(
          s.db.ancestor(s.book, refs[selected]),
          selected,
          traced >= 0 ? filter.rulerOffset : undefined
        )
      : undefined
  const data = {
    ticket,
    title: clip(s.title, 32),
    branch: clip(s.branch, 18),
    sourceTitle: '版本谱系',
    layer: 'lines' as const,
    readOnly: true,
    query,
    offset,
    total: matches.length,
    limit,
    lineCount: lines.length,
    turnCount: turns.length,
    turns: turns.slice(0, 24),
    ruler,
    nodes,
    edges: [],
    empty: nodes.length ? undefined : query ? '没有匹配的世界线或版本。' : '采纳首稿后可查看版本谱系。'
  }
  if (Buffer.byteLength(JSON.stringify(data)) > 29500) for (const n of nodes) n.detail = ''
  while (data.turns.length && Buffer.byteLength(JSON.stringify(data)) > 29500) data.turns.pop()
  return { data, refs }
}
