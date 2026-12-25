import { nodeFor } from '../knowledge/neighborhood.js'
import type { Entry, Target, neighborhood } from '../knowledge/neighborhood.js'

export type SpacePoint = { x: number; y: number; z: number }
export function orbit(angle: number, r: number, y: number): SpacePoint {
  return { x: r * Math.cos(angle), y, z: r * Math.sin(angle) }
}

// Positive depth points toward the observer. Keep the camera outside all orbits.
export function projector(yaw: number, pitch: number, radius: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.cos(pitch),
    v = Math.sin(pitch)
  return ({ x, y, z }: SpacePoint) => {
    const along = z * c + x * s
    const depth = along * u - y * v
    const scale = 4 / (4 - depth)
    return { x: (x * c - z * s) * radius * scale, y: (y * u + along * v) * radius * scale, depth, scale }
  }
}
export interface Star {
  target: Target
  title: string
  point: SpacePoint
  band: number
}
export interface Arc {
  from: Star
  to: Star
  kind: 'cause' | 'message' | 'person' | 'place' | 'relation' | 'entity'
}

// Indices depend only on first appearance, so replay adds to an existing sky.
export function constellation(entries: Entry[], graph: ReturnType<typeof neighborhood>, selected: Target) {
  const tracks = new Map<string, number>()
  const stars: Star[] = []
  const events = new Map<Entry, Star>(),
    ids = new Map<string, Star>()
  const people = new Map<string, Star>(),
    sites = new Map<string, Star>(),
    entities = new Map<string, Star>()
  const nodes = { person: people, place: sites, entity: entities }
  const arcs: Arc[] = []
  const step = 2.399963229728653
  const used = new Map<number, number>()
  for (const entry of entries) {
    if (!tracks.has(entry.track)) tracks.set(entry.track, tracks.size)
    const band = tracks.get(entry.track)! % 6
    const i = used.get(band) ?? 0
    used.set(band, i + 1)
    const shell = bands[band]
    const star: Star = {
      target: { kind: 'event', entry },
      title: entry.name,
      band,
      point: orbit(0.42 + band * 1.97 + i * step, shell.r, shell.y)
    }
    stars.push(star)
    events.set(entry, star)
    if (entry.event) ids.set(entry.event.id, star)
  }
  for (const [kind, refs, dest] of [
    ['person', graph.people, people],
    ['place', graph.sites, sites],
    ['entity', graph.entities, entities]
  ] as const) {
    for (const name of refs.keys()) {
      const band = kind === 'person' ? 6 : kind === 'place' ? 7 : 8
      const { r, y } = bands[band]
      const star: Star = {
        target: { kind, name },
        title: graph.title({ kind, name }),
        band,
        point: orbit(step * dest.size + (band === 6 ? -0.32 : 0.85), r, y)
      }
      stars.push(star)
      dest.set(name, star)
    }
  }
  const active =
    selected.kind === 'event' ? events.get(selected.entry) : nodes[selected.kind].get(selected.name)
  function link(from: Star | undefined, to: Star | undefined, kind: Arc['kind']) {
    if (from && to && from !== to) arcs.push({ from, to, kind })
  }
  const node = (ref: string) => {
    const { kind, name } = nodeFor(ref)
    return nodes[kind].get(name)
  }
  for (const [entry, star] of events) {
    for (const id of entry.event?.causes ?? []) link(ids.get(id), star, 'cause')
    for (const id of entry.event?.informedBy ?? []) link(ids.get(id), star, 'message')
    for (const tie of entry.scene?.ties ?? []) link(node(tie.from), node(tie.to), 'relation')
    for (const place of entry.scene?.credits ?? [])
      if (place.ref.startsWith('location:')) link(star, node(place.ref), 'place')
    if (!entry.scene && entry.relation)
      link(people.get(entry.relation[0]), people.get(entry.relation[1]), 'relation')
  }
  for (const [name, refs] of graph.people)
    for (const e of refs) link(people.get(name), events.get(e), 'person')
  for (const [name, refs] of graph.entities)
    for (const e of refs) link(entities.get(name), events.get(e), 'entity')
  for (const [name, site] of graph.here) link(people.get(name), sites.get(site), 'place')
  // Bound rendering cost while retaining the active neighborhood and recent records.
  const adjacent = arcs.filter((a) => a.from === active || a.to === active)
  const visible = new Set<Star>()
  if (active) visible.add(active)
  for (const a of adjacent.slice(-32)) {
    visible.add(a.from)
    visible.add(a.to)
  }
  for (const list of [people, sites, entities]) for (const s of [...list.values()].slice(-12)) visible.add(s)
  for (let i = stars.length - 1; i >= 0 && visible.size < 96; i--) visible.add(stars[i])
  const links = arcs.filter((a) => visible.has(a.from) && visible.has(a.to))
  return {
    active,
    stars: [...visible],
    total: stars.length,
    arcs: [
      ...new Set([
        ...links.slice(-160),
        ...adjacent.filter((a) => visible.has(a.from) && visible.has(a.to)).slice(-32)
      ])
    ],
    tracks
  }
}
export const bands = [
  { r: 0.79, y: 0.02 },
  { r: 0.97, y: -0.09 },
  { r: 0.57, y: 0.14 },
  { r: 0.72, y: -0.22 },
  { r: 0.92, y: 0.18 },
  { r: 0.51, y: -0.04 },
  { r: 0.63, y: -0.36 },
  { r: 0.79, y: 0.37 },
  { r: 0.5, y: 0.29 }
]
