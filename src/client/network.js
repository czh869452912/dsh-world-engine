const pairKey = (a, b) => JSON.stringify(a < b ? [a, b] : [b, a])
// A correction is inserted after the chosen action, including within a single tick.
export function relationAt(map, events, from, to, event) {
  const index = event ? events.findIndex((e) => e.id === event) : -1
  const included = new Set(events.slice(0, index + 1).map((e) => e.id))
  let result
  for (const r of map.records) {
    if (r.layer !== '关系' || r.from !== from || r.to !== to || (r.event && !included.has(r.event))) continue
    result = r.ended ? undefined : r
  }
  return result
}
// Collapse a pair to a single visual edge. Each direction and attitude keeps its own state.
export function frame(map, at, mentions = true) {
  const nodes = new Map(map.nodes.filter((n) => n.at <= at).map((n) => [n.ref, n]))
  const pairs = new Map()
  for (const r of map.records) {
    if (r.at > at) break
    if (!mentions && r.layer === '提及') continue
    const key = pairKey(r.from, r.to)
    const pair = pairs.get(key) ?? { key, from: r.from, to: r.to, history: [], states: new Map() }
    pairs.set(key, pair)
    const channel = JSON.stringify([r.from, r.layer, r.aspect])
    const last = pair.states.get(channel)
    let row = r
    if (r.layer === '信任') {
      const same = last?.at === r.at
      const base = same ? last.base : (last?.score ?? 0)
      const sum = r.delta + (same ? last.sum : 0)
      const score = Math.max(-100, Math.min(100, base + sum))
      row = { ...r, base, sum, score, label: '信任 ' + score }
    }
    pair.history.push(row)
    if (r.ended || r.conflict) pair.states.delete(channel)
    else pair.states.set(channel, row)
  }
  const edges = new Map()
  for (const pair of pairs.values()) {
    const active = [...pair.states.values()].filter((r) => r.layer !== '提及')
    if (!active.length && pair.history.some((r) => r.layer !== '提及')) continue
    pair.hint = !active.length
    pair.current = active.length ? active : [pair.history.at(-1)]
    // A repeated mention or a renamed scene changes evidence, not the relationship.
    pair.signature = JSON.stringify(
      pair.current.map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label])).sort()
    )
    edges.set(pair.key, pair)
  }
  return { nodes, edges, pairs }
}
export function networkDiff(now, before) {
  const added = new Set(),
    touched = new Set(),
    changed = new Map(),
    removed = [],
    missing = []
  if (before) {
    for (const [key, node] of now.nodes) {
      const prior = before.nodes.get(key)
      if (!prior) added.add(key)
      else if (
        prior.name !== node.name ||
        prior.summary !== node.summary ||
        JSON.stringify(prior.profile) !== JSON.stringify(node.profile) ||
        JSON.stringify(prior.aliases) !== JSON.stringify(node.aliases)
      )
        touched.add(key)
    }
    for (const [key, node] of before.nodes) if (!now.nodes.has(key)) missing.push(node)
    for (const [key, e] of before.edges)
      if (!now.edges.has(key)) {
        removed.push(e)
        touched.add(e.from)
        touched.add(e.to)
      }
    for (const [key, e] of now.edges) {
      const old = before.edges.get(key)
      if (old?.signature === e.signature) continue
      changed.set(key, old ? '变更' : '新增')
      touched.add(e.from)
      touched.add(e.to)
    }
  }
  return { added, touched, changed, removed, missing }
}
// Stable initial positions and collision separation, independent of the animation clock.
export function arrange(items, edges, center, previous, compact = false) {
  const count = items.length
  const cols = Math.ceil(Math.sqrt(count * (compact ? 0.72 : 1.6)))
  const w = Math.max(compact ? 312 : 580, cols * 120)
  const h = Math.max(count <= 5 ? 248 : 352, Math.ceil(count / (w / 120)) * 99)
  const cx = w / 2,
    cy = h / 2
  const points = items.map((n, i) => {
    const anchor = previous?.get(n.ref)
    const rad = Math.sqrt((i + 0.5) / count) * 0.88
    return {
      ...n,
      x: anchor ? anchor.x * w : cx + Math.cos(i * 2.4) * rad * cx,
      y: anchor ? anchor.y * h : cy + Math.sin(i * 2.4) * rad * cy,
      anchor
    }
  })
  const nodes = new Map(points.map((n) => [n.ref, n]))
  const links = edges.map((e) => [nodes.get(e.from), nodes.get(e.to), e.hint ? 0.3 : 1])
  if (center && count <= 12) {
    const ring = points.filter((n) => n.ref !== center)
    for (const [i, n] of ring.entries()) {
      const angle = (i * 2 * Math.PI) / ring.length
      n.x = cx + (cx - 64) * Math.cos(angle)
      n.y = cy + (cy - 37) * Math.sin(angle)
    }
  }
  const iterations = count > 250 ? 0 : 90
  for (let pass = 0; pass < iterations; pass++) {
    const heat = 1 - pass / iterations
    for (const p of points) {
      p.x += (cx - p.x) * 0.009 * heat
      p.y += (cy - p.y) * 0.009 * heat
      if (p.anchor) {
        p.x += (p.anchor.x * w - p.x) * 0.18 * heat
        p.y += (p.anchor.y * h - p.y) * 0.18 * heat
      }
    }
    for (const [a, b, weight] of links) {
      const dx = b.x - a.x,
        dy = b.y - a.y
      const force = 0.065 * weight * heat * (1 - 146 / Math.max(1, Math.hypot(dx, dy)))
      a.x += dx * force
      a.y += dy * force
      b.x -= dx * force
      b.y -= dy * force
    }
    for (let i = 0; i < count; i++) {
      const a = points[i]
      for (let j = i + 1; j < count; j++) {
        const b = points[j]
        const dx = a.x - b.x || 0.01,
          dy = a.y - b.y || 0.01
        const d = Math.sqrt(dx * dx + dy * dy * 2.7)
        const shift = Math.max((110 - d) / 2, Math.min(6, (39000 / (d * d)) * heat)) / d
        a.x += dx * shift
        b.x -= dx * shift
        a.y += dy * shift
        b.y -= dy * shift
      }
    }
    for (const p of points) {
      p.x = p.ref === center ? cx : Math.max(60, Math.min(w - 60, p.x))
      p.y = p.ref === center ? cy : Math.max(28, Math.min(h - 28, p.y))
    }
  }
  if (!iterations)
    points.forEach((p, i) => {
      p.x = 60 + (i % (w / 120)) * 120
      p.y = 36 + Math.floor(i / (w / 120)) * 99
    })
  return { nodes, w, h }
}
