import { assessAnchors, conditionLabel } from '../project/anchors.js'
import { digest } from '../project/digest.js'
import type { Library } from '../project/store.js'
import { storyChapters } from './atlasIndex.js'
import { storyTracks } from '../project/threads.js'
import { deliveries } from './trajectory.js'
import { eventLabel } from './eventScenes.js'

export type StoryPoint = {
  kind: '事件' | '收信' | '锚点'
  id: string
  title: string
  at: number
  failed?: boolean
}
type Node = {
  index: number
  previous?: number
  at: number
  points: StoryPoint[]
  routes: number[]
  meeting?: { from?: number; source: number; visitor: number; alias?: string; recipient?: string }
}
type Memory = { actor: string; note: string; at: number }
type Member = { node: number; route: number; changed?: boolean; evidence?: string }
type Join = {
  kind: 'result' | 'text'
  title: string
  condition?: string
  members: Member[]
  memories?: { actor: string; quotes: (Memory | undefined)[] }[]
}
type Route = {
  request: string
  steps: number[]
  chapters: { title: string; events: string[] }[]
  through: number
}

// Author projection only. Requests name immutable accepted snapshots, never a
// mutable branch head. A fork with no new story can end at an existing point.
export function storyMap(db: Library, book: string, requests: string[], includeParents = true) {
  const nodes: Node[] = [],
    routes: Route[] = []
  const prefixes = new Map<string, Node>()
  const joins = new Map<string, Join>()
  const notes: Memory[][] = []
  const positions = new Map<string, number>()
  const origins: ReturnType<Library['origin']>[] = []
  const collect = (key: string, init: Omit<Join, 'members'>, member: Member) => {
    const join = joins.get(key) ?? { ...init, members: [] as Member[] }
    if (!join.members.some((m) => m.node === member.node)) join.members.push(member)
    joins.set(key, join)
  }

  // Parents are part of the projection even after their lines advance.
  const wanted = new Set(requests)
  for (const request of wanted) {
    const view = db.ancestor(book, request)
    const origin = db.origin(view.book)
    origins.push(origin)
    if (includeParents) for (const parent of origin?.parents ?? []) wanted.add(parent)
    const route = routes.length
    positions.set(request, route)
    const steps: number[] = []
    routes.push({ request, steps, chapters: storyChapters(view), through: view.through })
    const memories: Memory[] = []
    notes.push(memories)
    const { beats } = storyTracks(view)
    const times = new Map<number, { points: StoryPoint[]; identity: unknown[]; outcomes: number[] }>()
    const moment = (at: number) => {
      let t = times.get(at)
      if (!t) times.set(at, (t = { points: [], identity: [], outcomes: [] }))
      return t
    }
    for (const e of view.events) {
      const t = moment(e.at)
      t.points.push({
        id: e.id,
        kind: '事件',
        at: e.at,
        title: beats.get(e.id)?.[0]?.title ?? eventLabel(e),
        ...(e.status !== 'success' && { failed: true })
      })
      t.identity.push(e)
    }
    for (const { source, i, at, message } of deliveries(view)) {
      if (message.memory?.note) memories.push({ actor: message.to, at, note: message.memory.note })
      if (!message.delay) continue
      const t = moment(at)
      t.points.push({ id: source + '#' + i, kind: '收信', at, title: message.via + '送达' })
      t.identity.push([source, i, message])
    }
    memories.sort((a, b) => a.at - b.at)
    const anchors = assessAnchors(view)
    anchors.forEach((a, i) => {
      if (a.state !== 'met') return
      const at = a.when ?? a.end
      const t = moment(at)
      t.points.push({ kind: '锚点', id: a.id, title: a.title, at })
      t.identity.push([view.project.storyAnchors![i], a.evidence])
      t.outcomes.push(i)
    })
    // Identical events after a divergence must never splice histories together.
    // Group simultaneous events into one stop, without inferring causal links.
    for (const [at, t] of [...times].sort(([a], [b]) => a - b)) {
      const previous = steps.at(-1)
      const key = digest([previous, at, t.identity])
      let node = prefixes.get(key)
      if (!node) {
        node = { index: nodes.length, previous, at, points: t.points, routes: [] }
        nodes.push(node)
        prefixes.set(key, node)
      }
      steps.push(node.index)
      node.routes.push(route)
      for (const i of t.outcomes) {
        const a = anchors[i],
          definition = view.project.storyAnchors![i]
        collect(
          'result:' + digest([at, definition]),
          {
            kind: 'result',
            title: a.title,
            condition: conditionLabel(definition)
          },
          { node: node.index, route, evidence: a.evidence }
        )
      }
      if (
        origin?.kind === 'parallel' &&
        t.points.some((p) => p.kind === '事件' && p.id === origin.event && !p.failed)
      ) {
        const page = view.project.passages.find((p) => p.event === origin.event)
        collect(
          'text:' + origin.event,
          { kind: 'text', title: page?.chapter ?? '共同章节' },
          { node: node.index, route, changed: !page || page.text !== origin.note }
        )
      }
    }
  }
  for (const [route, r] of routes.entries()) {
    const origin = origins[route]
    if (origin?.kind !== 'meeting') continue
    const step = r.steps.find((i) =>
      nodes[i].points.some((p) => p.kind === '事件' && !p.failed && p.id === origin.event)
    )
    if (step == null) continue
    const [source, visitor] = origin.parents.map((id) => positions.get(id)!)
    if (source === undefined || visitor === undefined) continue
    const transfer = origin.transfer as { alias?: string; recipient?: string } | undefined
    nodes[step].meeting = {
      source,
      visitor,
      from: routes[visitor].steps.at(-1),
      alias: transfer?.alias,
      recipient: transfer?.recipient
    }
  }
  const links = [...joins.values()].filter((j) => j.members.length > 1)
  for (const join of links) {
    if (join.kind !== 'result') continue
    const histories = join.members.map((m) => notes[m.route].filter((n) => n.at <= nodes[m.node].at))
    const actors = new Set(histories.flatMap((list) => list.map((n) => n.actor)))
    join.memories = []
    for (const actor of actors) {
      const lists = histories.map((list) => list.filter((n) => n.actor === actor))
      // Skip any identical opening memories and show the first divergence.
      const n = Math.max(...lists.map((list) => list.length))
      for (let i = 0; i < n; i++) {
        const quotes = lists.map((list) => list[i])
        if (quotes.every((q) => q?.at === quotes[0]?.at && q?.note === quotes[0]?.note)) continue
        join.memories.push({ actor, quotes })
        break
      }
    }
  }
  return { routes, nodes, joins: links }
}
