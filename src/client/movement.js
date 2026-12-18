import { connection } from './clusters.js'

export const sign = { 新增: '+', 移除: '−', 改写: 'Δ' }
export const shortLabel = (s, n) => {
  const chars = Array.from(s || '')
  return chars.length > n ? chars.slice(0, n - 1).join('') + '…' : s
}

// In the baseline view keep the wire id for positioning, but base its
// direction, accessible name and inspection panel on the original records.
export function baselineItem(item) {
  if (item.rows) {
    const rows = item.rows
      .filter((r) => r.before)
      .map(({ key, from, to, layer, before }) => ({ key, from, to, layer, after: before, original: true }))
    if (!rows.length) return null
    return { id: item.id, from: rows[0].from, to: rows[0].to, rows }
  }
  const { id, ref, existed, oldName, name } = item
  return {
    id,
    ref,
    existed,
    name: oldName ?? name,
    change: existed ? '原有' : '尚无',
    detail: !existed ? '此时尚未出现' : item.change === '移除' ? item.detail : item.previous,
    fields: item.fields?.filter((f) => f.before != null).map((f) => ({ key: f.key, after: f.before }))
  }
}

// Search only the projected records for the current diagram. A shared node
// can appear on several pages, so keep its first location.
export function findChanges(pages, query, original = false) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const hits = new Map()
  const match = (fields) => fields.some((s) => s != null && String(s).toLowerCase().includes(needle))
  pages.forEach((p, page) => {
    const remember = (id) => {
      if (!hits.has(id)) hits.set(id, { id, page })
    }
    if (p.points) {
      for (const point of p.points) {
        const { at, title, lane, actor, actorId, scene, detail } = point.scene
        if (match([point.id, 'T' + at, title, lane, actor, actorId, scene, detail])) remember(point.id)
      }
      return
    }
    for (const node of p.nodes.values()) {
      const n = original ? baselineItem(node) : node
      if (original && !n.existed) continue
      if (
        match([n.ref, n.name, n.oldName, n.detail, n.previous]) ||
        n.fields?.some((f) => match([f.key, f.before, f.after]))
      )
        remember(n.ref)
    }
    for (const wire of p.edges) {
      if (
        wire.rows.some((r) =>
          (original ? [r.before] : [r.before, r.after, r.end]).some(
            (s) => s && match([s.layer, s.id, s.label, s.source, s.event, s.detail])
          )
        )
      )
        remember(wire.id)
    }
  })
  return [...hits.values()]
}

// Cross the two views by typed references and explicit scene evidence. Never
// infer links from matching display names, titles or prose.
export function relatedChanges(item, movement) {
  if (item.scene) {
    const scene = item.scene
    const related = []
    const origin = scene.origin && movement.moments.find((m) => m.id === scene.origin)
    if (origin)
      related.push({
        mode: 'story',
        id: origin.id,
        title: '关联场景 · ' + (origin.after ?? origin.before).title
      })
    for (const ref of [scene.actorId && 'character:' + scene.actorId, 'thread:' + scene.laneId]) {
      const node = movement.nodes.find(
        (n) => n.ref === ref && (n.change || movement.links.some((e) => e.from === ref || e.to === ref))
      )
      if (node)
        related.push({
          mode: 'net',
          id: ref,
          title: (ref.startsWith('thread:') ? '故事线 · ' : '人物 · ') + node.name
        })
    }
    return related
  }
  const evidence = new Set(
    item.rows?.flatMap((r) => [r.before?.event, r.after?.event, r.end?.event].filter(Boolean))
  )
  return movement.moments
    .filter((m) => {
      if (evidence.has(m.id)) return true
      const scene = m.after ?? m.before
      return (
        item.ref &&
        (item.ref === 'thread:' + scene.laneId ||
          (scene.actorId && item.ref === 'character:' + scene.actorId))
      )
    })
    .slice(0, 3)
    .map((m) => ({ mode: 'story', id: m.id, title: '剧情 · ' + (m.after ?? m.before).title }))
}
const pairKey = (a, b) => JSON.stringify(a < b ? [a, b] : [b, a])

// Keep both directions and every channel on a single selectable wire. A
// removed endpoint is a real node here, even when absent from the new world.
function pairs(edges) {
  const map = new Map()
  for (const e of edges) {
    const id = pairKey(e.from, e.to)
    const current = map.get(id) ?? { id, from: e.from, to: e.to, rows: [], change: e.change }
    current.rows.push(e)
    if (current.change !== e.change) current.change = '改写'
    map.set(id, current)
  }
  return [...map.values()]
}

export function networkPages(movement, compact) {
  const limit = compact ? 5 : 9
  const pages = []
  const nodes = new Map(movement.nodes.map((n) => [n.ref, { ...n, id: n.ref }]))
  const placed = new Set()
  let page
  const add = (refs, edge) => {
    if (
      !page ||
      page.nodes.size + refs.filter((ref) => !page.nodes.has(ref)).length > limit ||
      (edge && page.edges.length >= (compact ? 6 : 12))
    ) {
      page = { nodes: new Map(), edges: [] }
      pages.push(page)
    }
    for (const ref of refs) {
      placed.add(ref)
      page.nodes.set(ref, nodes.get(ref))
    }
    if (edge) page.edges.push(edge)
  }
  for (const edge of pairs(movement.links)) add([edge.from, edge.to], edge)
  for (const n of nodes.values()) if (n.change && !placed.has(n.ref)) add([n.ref])
  const context = pairs(movement.context)
  for (const p of pages) {
    for (const edge of context) {
      if (!p.nodes.has(edge.from) && !p.nodes.has(edge.to)) continue
      const matching = p.edges.find((e) => e.id === edge.id)
      if (matching) {
        matching.rows.push(...edge.rows)
        continue
      }
      if (p.nodes.size >= limit && !(p.nodes.has(edge.from) && p.nodes.has(edge.to))) continue
      p.nodes.set(edge.from, nodes.get(edge.from))
      p.nodes.set(edge.to, nodes.get(edge.to))
      p.edges.push(edge)
    }
  }
  return pages
}

function slots(count, wired, compact) {
  if (count === 1) return [[0.5, 0.5]]
  if (count === 2)
    return [
      [0.21, 0.5],
      [0.79, 0.5]
    ]
  if (!wired) {
    const cols = compact ? 2 : 3,
      rows = Math.ceil(count / cols)
    return Array.from({ length: count }, (_, i) => {
      const row = Math.floor(i / cols)
      const width = Math.min(count - row * cols, cols)
      return [((i % cols) + 0.5) / width, (row + 0.5) / rows]
    })
  }
  if (count === 3)
    return [
      [0.5, 0.24],
      [0.18, 0.77],
      [0.82, 0.77]
    ]
  if (count === 4)
    return [
      [0.5, 0.5],
      [0.18, 0.2],
      [0.82, 0.2],
      [0.5, 0.88]
    ]
  return [
    [0.5, 0.5],
    [0.17, 0.18],
    [0.83, 0.82],
    [0.83, 0.18],
    [0.17, 0.82],
    [0.5, 0.14],
    [0.5, 0.86],
    [0.14, 0.5],
    [0.86, 0.5]
  ]
}

// Fixed slots keep labels readable in a sidebar. Try swapping peripherals to
// keep related nodes close without placing a wire through a third card.
export function fieldLayout(page, compact) {
  const w = compact ? 332 : 564
  const count = page.nodes.size
  const h =
    count <= 2
      ? 160
      : !page.edges.length
        ? (compact ? 98 : 91) * Math.ceil(count / (compact ? 2 : 3))
        : count === 3
          ? 216
          : count <= 5
            ? 278
            : 316
  const nodes = new Map()
  const degree = new Map([...page.nodes.keys()].map((k) => [k, 0]))
  for (const e of page.edges)
    for (const k of [e.from, e.to]) degree.set(k, degree.get(k) + (e.change ? 2 : 1))
  const points = slots(count, page.edges.length > 0, compact)
    .slice(0, count)
    .map(([x, y]) => ({ x: x * w, y: y * h }))
  const order = [...page.nodes.keys()].sort((a, b) => degree.get(b) - degree.get(a))
  const cost = () => {
    let total = 0
    const index = new Map(order.map((k, i) => [k, points[i]]))
    for (const e of page.edges) {
      const u = index.get(e.from),
        v = index.get(e.to)
      const dx = v.x - u.x,
        dy = v.y - u.y
      total += Math.hypot(dx, dy)
      for (const p of points) {
        if (p === u || p === v) continue
        const t = Math.max(0, Math.min(1, ((p.x - u.x) * dx + (p.y - u.y) * dy) / (dx * dx + dy * dy)))
        if (Math.abs(p.x - u.x - t * dx) < 57 && Math.abs(p.y - u.y - t * dy) < 27) total += 600
      }
    }
    return total
  }
  let distance = cost()
  for (let i = 1; i < count; i++)
    for (let j = i + 1; j < count; j++) {
      const swap = () => {
        ;[points[i], points[j]] = [points[j], points[i]]
      }
      swap()
      const next = cost()
      if (next < distance) distance = next
      else swap()
    }
  order.forEach((ref, i) => nodes.set(ref, { ...page.nodes.get(ref), ...points[i] }))
  const field = { w, h, nodes }
  const labels = []
  const wires = page.edges.map((e) => {
    const a = nodes.get(e.from),
      b = nodes.get(e.to)
    const route = connection(field, a, b)
    const { x, y } = route
    const clear =
      [...nodes.values()].every((n) => Math.abs(n.x - x) > 85 || Math.abs(n.y - y) > 32) &&
      labels.every((l) => Math.abs(l.x - x) > 65 || Math.abs(l.y - y) > 22)
    if (clear && e.change) labels.push(route)
    return { ...e, ...route, clear, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI }
  })
  return { ...field, wires }
}

export function scenePages(movement, compact) {
  const pages = []
  const limit = compact ? 3 : 5
  // Put simultaneous outcomes in one column. Only a second event on the
  // same lane needs an additional slot. Keep complete ticks together when possible.
  const groups = []
  for (const m of movement.moments) {
    const scene = m.after ?? m.before
    if (scene.at !== groups.at(-1)?.at) groups.push({ at: scene.at, columns: [], counts: new Map() })
    const group = groups.at(-1)
    const offset = group.counts.get(scene.laneId) ?? 0
    group.counts.set(scene.laneId, offset + 1)
    ;(group.columns[offset] ??= []).push({ ...m, scene })
  }
  let columns = [],
    rows = new Map()
  function flush() {
    if (!columns.length) return
    const lanes = [...rows.values()].sort((a, b) => Number(a.hidden) - Number(b.hidden))
    const w = compact ? 332 : 564,
      step = (w - 86) / columns.length
    const h = 62 + 80 * lanes.length
    const ticks = columns.map((items, i) => ({
      x: 84 + step * (i + 0.5),
      at: items[0].scene.at,
      together: items.length > 1
    }))
    const points = columns.flatMap((items, i) =>
      items.map((m) => ({
        ...m,
        x: ticks[i].x,
        y: 68 + lanes.findIndex((l) => l.laneId === m.scene.laneId) * 80
      }))
    )
    pages.push({ w, h, lanes, points, ticks, step })
    columns = []
    rows = new Map()
  }
  for (const group of groups) {
    if (columns.length + group.columns.length > limit) flush()
    for (const column of group.columns) {
      const items = column.sort((a, b) => Number(a.scene.hidden) - Number(b.scene.hidden))
      if (columns.length >= limit) flush()
      let placed = false
      for (const item of items) {
        const id = item.scene.laneId
        if (!rows.has(id) && rows.size >= 4) {
          flush()
          placed = false
        }
        rows.set(id, item.scene)
        if (!placed) {
          columns.push([])
          placed = true
        }
        columns.at(-1).push(item)
      }
    }
  }
  flush()
  return pages
}
