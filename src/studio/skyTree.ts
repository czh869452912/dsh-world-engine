import { nodeRef, type Entry, type Target, type neighborhood } from '../knowledge/neighborhood.js'
import { projector } from './orbits.js'

type Graph = ReturnType<typeof neighborhood>
export type SkyItem = {
  id: string
  title: string
  layer: string
  count: number
  target?: Target
  children?: SkyItem[]
  parent?: SkyItem
}
export type Lens = {
  yaw?: number
  pitch?: number
  scale?: number
  x?: number
  y?: number
  scope?: string
  flat?: boolean
  rotate?: boolean
  layer?: string
}
export function layerOf(t: Target) {
  if (t.kind === 'event') return '事件'
  if (t.kind === 'person') return '人物'
  if (t.kind === 'place') return '地点'
  const prefix = t.name.split(':')[0]
  return (
    ({ object: '物品', faction: '势力', thread: '故事线', lore: '设定' } as Record<string, string>)[prefix] ??
    '档案'
  )
}

function batches<T>(values: T[], size: number) {
  const array: T[][] = []
  for (let i = 0; i < values.length; i += size) array.push(values.slice(i, i + size))
  return array
}

// Identity is the approved reference or the ordinal in the already disclosed
// observations. Each leaf belongs to exactly one parent at any given scale.
export function skyTree(entries: Entry[], graph: Graph) {
  const items = new Map<string, SkyItem>()
  const index = new Map(entries.map((e, i) => [e, String(i)]))
  const key = (t: Target) =>
    t.kind === 'event' ? 'event:' + (t.entry.event?.id ?? index.get(t.entry)) : nodeRef(t.kind, t.name)
  const leaves: SkyItem[] = []
  const byLayer = new Map<string, SkyItem[]>()
  const leaf = (t: Target): SkyItem => {
    const title = t.kind === 'event' ? 'T' + t.entry.at + ' · ' + t.entry.name : graph.title(t)
    const layer = layerOf(t)
    const item = { id: key(t), count: 1, target: t, title, layer }
    items.set(item.id, item)
    leaves.push(item)
    const list = byLayer.get(layer) ?? []
    list.push(item)
    byLayer.set(layer, list)
    return item
  }
  const group = (title: string, children: SkyItem[], layer = children[0]?.layer ?? '') => {
    const count = children.reduce((n, c) => n + c.count, 0)
    const item: SkyItem = { id: 'group:' + items.size, title, layer, count, children }
    for (const c of children) c.parent = item
    items.set(item.id, item)
    return item
  }
  const events = entries.map((entry) => leaf({ kind: 'event', entry }))
  for (const kind of ['person', 'place', 'entity'] as const)
    for (const name of graph.namesByKind[kind].keys()) leaf({ kind, name })
  const overview: SkyItem[] = []
  const interval = (list: SkyItem[]) => {
    const time = (s: SkyItem, last = false) =>
      s.title
        .split(' · ')[0]
        .split(' – ')
        .at(last ? -1 : 0)!
    return time(list[0]) + ' – ' + time(list.at(-1)!, true)
  }
  const shrink = (children: SkyItem[], size: number, step: number, range: (list: SkyItem[]) => string) => {
    let level = children
    while (level.length > size) level = batches(level, step).map((b) => group(range(b), b))
    return level
  }
  if (leaves.length <= 22) overview.push(...leaves)
  else {
    const unused = new Set(events)
    const sections: SkyItem[] = []
    for (const c of graph.catalog?.chapters ?? []) {
      const members: SkyItem[] = []
      for (const id of c.events) {
        const item = items.get('event:' + id)
        if (item && unused.delete(item)) members.push(item)
      }
      if (!members.length) continue
      const pages = members.length > 16 ? batches(members, 10).map((b) => group(interval(b), b)) : members
      sections.push(group(c.title, shrink(pages, 12, 6, interval)))
    }
    const chapters = shrink(sections, 8, 4, (b) => {
      const first = b[0].title.split(' – ')[0],
        last = b.at(-1)!.title.split(' – ').at(-1)
      return b.length === 1 ? first : first + ' – ' + last
    })
    overview.push(...chapters)
    const others = [...unused]
    const blocks = others.length <= 6 ? others : batches(others, 10).map((b) => group(interval(b), b))
    overview.push(...shrink(blocks, sections.length ? 4 : 8, 4, interval))
    for (const [layer, grouped] of byLayer) {
      if (layer === '事件') continue
      const compact = shrink(
        grouped,
        14,
        10,
        (b) => b[0].title.split(' – ')[0] + ' – ' + b.at(-1)!.title.split(' – ').at(-1)
      )
      if (grouped.length === 1 || (grouped.length <= 5 && overview.length + grouped.length <= 14))
        overview.push(...compact)
      else overview.push(group(layer, compact, layer))
    }
  }
  const root = group('全景', overview, '全部')
  return { items, root, key, leaves, byLayer }
}

export type SkyTree = ReturnType<typeof skyTree>
export type Spot = { item: SkyItem; x: number; y: number; depth: number; width: number; height: number }

export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export function skyLevel(tree: SkyTree, lens: Lens) {
  const scope = lens.scope && tree.items.get(lens.scope)
  return scope && scope.children ? scope : tree.root
}

export function skyPositions(tree: SkyTree, lens: Lens, w: number, h: number) {
  const scope = skyLevel(tree, lens)
  const scale = lens.scale ?? 1
  const rx = Math.max(12, (w - 112) * 0.5),
    ry = Math.max(12, (h - 102) * 0.49)
  const project = projector(lens.flat ? 0 : (lens.yaw ?? 0), lens.flat ? 0 : (lens.pitch ?? 0.24), 1)
  const spots: Spot[] = []
  const top = 36
  const cx = w / 2 + (lens.x ?? 0) * w,
    cy = h / 2 + 12 + (lens.y ?? 0) * h
  // Place one level on a shallow 3D spiral. As the viewport approaches a
  // group, reveal its members in its own space without resampling the world.
  const visit = (group: SkyItem, x: number, y: number, r: number) => {
    const list = group.children!
    for (let i = 0; i < list.length; i++) {
      const item = list[i]
      if (lens.layer && item.layer !== lens.layer) continue
      const theta = i * 2.39996323 - 0.75
      const d = list.length === 1 ? 0 : Math.sqrt((i + 0.32) / list.length)
      const p = project({
        x: Math.cos(theta) * d,
        y: Math.sin(theta) * d,
        z: lens.flat ? 0 : 0.36 * Math.sin(i * 1.83 + 0.45)
      })
      const a = x + p.x * rx * r,
        b = y + p.y * ry * r
      if (item.children && r >= 2.45) {
        if (
          a + rx * r * 0.55 < -80 ||
          a - rx * r * 0.55 > w + 80 ||
          b + ry * r * 0.55 < -60 ||
          b - ry * r * 0.55 > h + 60
        )
          continue
        visit(item, a, b, r * 0.38)
        continue
      }
      if (a < -40 || a > w + 40 || b < top - 40 || b > h + 40) continue
      const label = item.title + (item.children ? ' · ' + item.count : '')
      const width = Math.min(
        w - 8,
        item.children ? 160 : 144,
        Math.max(62, 28 + Array.from(label).reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 12.5 : 7.4), 0))
      )
      spots.push({ item, x: a, y: b, depth: p.depth, width, height: 30 })
    }
  }
  visit(scope, cx, cy, scale)
  // Resolve button rectangles, not just text. Sorting by depth makes the
  // result independent of hover, selection, keyboard focus and search.
  const result: Spot[] = []
  for (const p of spots.sort((a, b) => b.depth - a.depth)) {
    const fit = (width: number, height: number, limit: number) => {
      for (let j = 0; j < limit; j++) {
        const r = j ? 9 * Math.sqrt(j) : 0
        const a = j * 2.39996323
        const x = clamp(p.x + r * Math.cos(a), width / 2 + 3, w - width / 2 - 3)
        const y = clamp(p.y + r * Math.sin(a), top + height / 2, h - height / 2 - 5)
        if (
          result.some(
            (q) =>
              Math.abs(q.x - x) < (q.width + width) / 2 + 3 && Math.abs(q.y - y) < (q.height + height) / 2 + 4
          )
        )
          continue
        result.push({ ...p, x, y, width, height })
        return true
      }
      return false
    }
    if (fit(p.width, 30, 150)) continue
    if (p.width > 88 && fit(86, 30, 150)) continue
    if (fit(28, 28, 220)) continue
  }
  // Long labels near a pole can fill a phone screen even for a small
  // world. Repack the whole visible set before giving up a single target.
  // Match each projected position to its nearest free cell. The key and
  // label remain the same and this fallback also ignores current focus.
  if (result.length !== spots.length) {
    const rows = Math.floor((h - top - 4) / 34)
    const cols = Math.ceil(spots.length / Math.max(1, rows))
    const cellWidth = (w - 6) / cols
    if (rows > 0 && cellWidth >= 31) {
      const cellHeight = (h - top - 4) / rows
      const cells = Array.from({ length: rows * cols }, (_, i) => ({
        x: 3 + cellWidth * (0.5 + (i % cols)),
        y: top + cellHeight * (0.5 + Math.floor(i / cols))
      }))
      result.length = 0
      for (const p of spots) {
        let index = 0,
          best = Infinity
        cells.forEach(({ x, y }, i) => {
          const d = (x - p.x) ** 2 + (y - p.y) ** 2
          if (d < best) {
            index = i
            best = d
          }
        })
        const [cell] = cells.splice(index, 1)
        const width = Math.min(p.width, cellWidth - 3)
        result.push({ ...p, ...cell, width: width < 56 ? 28 : width })
      }
    }
  }
  return { spots: result, scope, cx, cy, rx, ry }
}
