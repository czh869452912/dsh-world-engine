export const pairKey = (a, b) => JSON.stringify(a < b ? [a, b] : [b, a])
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
      pair.current.map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label, r.membership])).sort()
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
// A focused network is a star. Two ordered banks allow much larger labels
// than a ring with dozens of neighbours and keep every spoke in its own lane.
function star(items, center, compact) {
  const w = compact ? 356 : 640
  const sides = items
    .filter((n) => n.ref !== center)
    .sort((a, b) => a.ref.split(':')[0].localeCompare(b.ref.split(':')[0], 'en'))
  const rows = Math.ceil(sides.length / 2)
  const h = rows * (compact ? 48 : 60) + 22
  const nodes = new Map([[center, { ...items.find((n) => n.ref === center), x: w / 2, y: h / 2 }]])
  sides.forEach((n, i) => {
    const left = i < rows
    const y = 11 + (((i % rows) + 0.5) * (h - 22)) / (left ? rows : sides.length - rows)
    nodes.set(n.ref, { ...n, x: left ? 58 : w - 58, y })
  })
  return { nodes, w, h, center, compact }
}

// A force pass is only an approximation. Reserve actual label rectangles
// afterwards, keeping the hub and stable anchors in place first.
function separate(points, center, w, h) {
  const placed = []
  const priority = (p) => (p.ref === center ? 2 : Number(!!p.anchor))
  for (const p of [...points].sort((a, b) => priority(b) - priority(a))) {
    const clear = (x, y) => placed.every((q) => Math.abs(q.x - x) >= 104 || Math.abs(q.y - y) >= 40)
    if (!clear(p.x, p.y)) {
      let distance = Infinity,
        best
      const consider = (x, y) => {
        const d = (x - p.x) ** 2 + (y - p.y) ** 2
        if (d < distance && x >= 54 && x <= w - 54 && y >= 22 && y <= h - 22 && clear(x, y)) {
          best = { x, y }
          distance = d
        }
      }
      for (const q of placed) {
        consider(q.x + 105, p.y)
        consider(q.x - 105, p.y)
        consider(p.x, q.y + 41)
        consider(p.x, q.y - 41)
      }
      if (!best) {
        for (let y = 22; y <= h - 22; y += 41) for (let x = 54; x <= w - 54; x += 105) consider(x, y)
      }
      if (!best) return false
      Object.assign(p, best)
    }
    placed.push(p)
  }
  return true
}

// Swap settled badges, never their IDs. Only edges incident to the swapped
// endpoints change geometry. Score each crossing once and penalize paths
// through another label. Preserve previous positions during live replay.
function untangle(points, links) {
  if (links.length < 2 || links.length > 360 || points.length > 160) return
  const incident = new Map(points.map((p) => [p, []]))
  links.forEach(([a, b], i) => {
    incident.get(a).push(i)
    incident.get(b).push(i)
  })
  const active = points.filter((p) => incident.get(p).length && !p.anchor)
  // Keep a predictable work bound for dense views by sampling pairs evenly.
  const n = active.length,
    m = links.length
  if (n < 2) return
  const stride = Math.max(1, Math.ceil((n * m * (m + points.length) * 8) / 2400000))
  const moved = new Set()
  const cost = (limit = Infinity) => {
    let score = 0
    for (const i of moved) {
      const [a, b, weight] = links[i]
      const dx = b.x - a.x,
        dy = b.y - a.y
      score += (weight * (dx * dx + dy * dy)) / 150000
      const left = Math.min(a.x, b.x) - 50,
        right = Math.max(a.x, b.x) + 50
      const top = Math.min(a.y, b.y) - 18,
        bottom = Math.max(a.y, b.y) + 18
      const pad = Math.abs(dx) * 18 + Math.abs(dy) * 50
      for (const p of points) {
        if (p === a || p === b || p.x < left || p.x > right || p.y < top || p.y > bottom) continue
        if (Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x)) < pad) score += weight * 1.8
      }
      for (let j = 0; j < m; j++) {
        const [c, d, w] = links[j]
        if (c === a || c === b || d === a || d === b || (j < i && moved.has(j))) continue
        if ((dx * (c.y - a.y) - dy * (c.x - a.x)) * (dx * (d.y - a.y) - dy * (d.x - a.x)) >= 0) continue
        const vx = d.x - c.x,
          vy = d.y - c.y
        if ((vx * (a.y - c.y) - vy * (a.x - c.x)) * (vx * (b.y - c.y) - vy * (b.x - c.x)) < 0)
          score += weight * w
      }
      if (score >= limit) break
    }
    return score
  }
  const swap = (a, b) => {
    const x = a.x,
      y = a.y
    a.x = b.x
    a.y = b.y
    b.x = x
    b.y = y
  }
  for (let pass = 0; pass < 5; pass++) {
    let improved = false
    for (let i = 0; i < n; i++) {
      for (let j = i + 1 + ((pass * 7 + i * 3) % stride); j < n; j += stride) {
        const a = active[i],
          b = active[j]
        moved.clear()
        for (const k of incident.get(a)) moved.add(k)
        for (const k of incident.get(b)) moved.add(k)
        const old = cost()
        swap(a, b)
        if (cost(old) < old - 1e-6) improved = true
        else swap(a, b)
      }
    }
    if (stride === 1 && !improved) break
  }
}

// Stable initial positions and collision separation, independent of the animation clock.
export function arrange(items, edges, center, previous, compact = false) {
  const count = items.length
  if (center && count > 7) return star(items, center, compact)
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
  // With the same roster, keep positions exactly while scrubbing through
  // history. This also avoids spending a force pass on a pure label update.
  if (
    !center &&
    previous?.size === count &&
    points.every((p) => p.anchor && p.x >= 48 && p.x <= w - 48 && p.y >= 16 && p.y <= h - 16) &&
    points.every((p, i) =>
      points.slice(i + 1).every((q) => Math.abs(q.x - p.x) >= 96 || Math.abs(q.y - p.y) >= 32)
    )
  )
    return { nodes, w, h }
  const links = edges.map((e) => [nodes.get(e.from), nodes.get(e.to), e.hint ? 0.3 : 1])
  if (center) {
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
  if (!iterations || !separate(points, center, w, h)) {
    const columns = Math.floor(w / 120)
    points.forEach((p, i) => {
      p.x = 60 + (i % columns) * 120
      p.y = 36 + Math.floor(i / columns) * 99
    })
  }
  if (!center) untangle(points, links)
  return { nodes, w, h }
}
