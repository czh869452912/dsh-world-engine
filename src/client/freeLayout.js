// A deterministic layout for the free diagram. Distances come from the
// actual network. Closeness on screen never creates a membership or a fact.
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const gapX = 116,
  gapY = 55
const distance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

// Shortest-path stress keeps dense neighborhoods together and gives long
// chains room to unwind. Single mentions are weaker than confirmed links.
function distances(points, links) {
  const count = points.length
  const d = points.map((_, i) => {
    const row = new Float64Array(count).fill(Infinity)
    row[i] = 0
    return row
  })
  for (const { a, b, weight } of links) d[a.i][b.i] = d[b.i][a.i] = weight < 1 ? 1.45 : 1
  for (let k = 0; k < count; k++) {
    const row = d[k]
    for (const from of d) {
      const via = from[k]
      if (via === Infinity) continue
      for (let j = 0; j < count; j++) if (from[j] > via + row[j]) from[j] = via + row[j]
    }
  }
  // A pair in different components attracts far less than neighbors.
  // This keeps islands apart without asserting links between them.
  let apart = 3
  for (const row of d) for (const value of row) if (value < Infinity) apart = Math.max(apart, value + 1.5)
  for (const row of d) for (let j = 0; j < count; j++) if (row[j] === Infinity) row[j] = apart
  return d
}

function embed(points, lengths, seed) {
  // Different fixed starts avoid committing to the first local minimum.
  const angle = [2.4, 1.72, 3.87, 0.53, 5.37][seed]
  for (const p of points) {
    const r = Math.sqrt(p.i + 1) * 0.55
    p.x = Math.cos((p.i + 1) * angle) * r
    p.y = Math.sin((p.i + 1) * angle) * r
  }
  for (let pass = 0; pass < 38; pass++) {
    for (const a of points) {
      let x = 0,
        y = 0,
        sum = 0
      const row = lengths[a.i]
      for (const b of points) {
        if (a === b) continue
        const d = row[b.i]
        const weight = 1 / (d * d)
        const dx = a.x - b.x,
          dy = a.y - b.y
        const k = d / Math.max(0.0001, Math.sqrt(dx * dx + dy * dy))
        x += weight * (b.x + dx * k)
        y += weight * (b.y + dy * k)
        sum += weight
      }
      a.x = x / sum
      a.y = y / sum
    }
  }
}

// Use the long axis of the embedding along the roomier dimension. On a
// phone fewer badges fit across, even if the viewport is nearly square.
function fit(points, w, h, compact, seed) {
  const mean = (key) => points.reduce((s, p) => s + p[key], 0) / points.length
  const x = mean('x'),
    y = mean('y')
  let xx = 0,
    yy = 0,
    xy = 0
  for (const p of points) {
    p.x -= x
    p.y -= y
    xx += p.x * p.x
    yy += p.y * p.y
    xy += p.x * p.y
  }
  const rotation =
    -Math.atan2(2 * xy, xx - yy) / 2 + (compact ? Math.PI / 2 : 0) + [0, 0.24, -0.5, 0, 0.68][seed]
  const cos = Math.cos(rotation),
    sin = Math.sin(rotation)
  for (const p of points) {
    const x = p.x * cos - p.y * sin
    p.y = p.x * sin + p.y * cos
    p.x = x
  }
  for (const [key, size, pad] of [
    ['x', w, 65],
    ['y', h, 32]
  ]) {
    const values = points.map((p) => p[key])
    const min = Math.min(...values),
      span = Math.max(...values) - min
    for (const p of points) p[key] = pad + (size - 2 * pad) * (span < 1e-6 ? 0.5 : (p[key] - min) / span)
  }
}

// Separate rectangular badges and leave corridors for links. A crowded
// node settles before a leaf. Empty grid slots are a bounded fallback.
function separate(order, w, h) {
  const done = []
  const clear = (x, y) =>
    done.every((q) => Math.abs(q.x - x) >= gapX - 0.01 || Math.abs(q.y - y) >= gapY - 0.01)
  for (const p of order) {
    if (!clear(p.x, p.y)) {
      let best = Infinity,
        next
      const offer = (x, y) => {
        if (x < 63 || x > w - 63 || y < 30 || y > h - 30) return
        const cost = (x - p.x) ** 2 + ((y - p.y) * 1.3) ** 2
        if (cost < best && clear(x, y)) {
          best = cost
          next = { x, y }
        }
      }
      for (const q of done) {
        offer(q.x + gapX, p.y)
        offer(q.x - gapX, p.y)
        offer(p.x, q.y + gapY)
        offer(p.x, q.y - gapY)
      }
      if (!next) for (let y = 30; y <= h - 30; y += gapY) for (let x = 63; x <= w - 63; x += gapX) offer(x, y)
      if (!next) return false
      p.x = next.x
      p.y = next.y
    }
    done.push(p)
  }
  return true
}

// For a vertex move only its incident edges and its own box can alter
// the cost. Count a crossing once. Penalize spokes at almost equal angles
// so a hub's routes leave the badge in distinguishable directions.
function score(links, points, cutoff = Infinity) {
  let value = 0
  for (const link of links) {
    const { a, b, weight } = link
    const dx = b.x - a.x,
      dy = b.y - a.y
    const length2 = dx * dx + dy * dy
    value += (weight * length2) / 145000
    const left = Math.min(a.x, b.x),
      right = Math.max(a.x, b.x)
    const top = Math.min(a.y, b.y),
      bottom = Math.max(a.y, b.y)
    const pad = Math.abs(dx) * 23 + Math.abs(dy) * 55
    for (const p of points) {
      if (p === a || p === b || p.x < left - 55 || p.x > right + 55 || p.y < top - 23 || p.y > bottom + 23)
        continue
      const det = Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x))
      if (det < pad) value += weight * (0.9 + 1.2 * (1 - det / pad))
    }
    for (const other of link.others) {
      if (other.moving && other.i < link.i) continue
      const c = other.a,
        d = other.b
      if (
        (c.x < left && d.x < left) ||
        (c.x > right && d.x > right) ||
        (c.y < top && d.y < top) ||
        (c.y > bottom && d.y > bottom)
      )
        continue
      if ((dx * (c.y - a.y) - dy * (c.x - a.x)) * (dx * (d.y - a.y) - dy * (d.x - a.x)) >= 0) continue
      const vx = d.x - c.x,
        vy = d.y - c.y
      if ((vx * (a.y - c.y) - vy * (a.x - c.x)) * (vx * (b.y - c.y) - vy * (b.x - c.x)) < 0)
        value += weight * other.weight * 3.65
    }
    for (const other of link.adjacent) {
      if (other.moving && other.i < link.i) continue
      const shared = other.a === a || other.b === a ? a : b
      const tip = other.a === shared ? other.b : other.a
      const sx = tip.x - shared.x,
        sy = tip.y - shared.y
      const dot = (dx * sx + dy * sy) * (shared === a ? 1 : -1)
      if (dot > 0) {
        const cosine2 = (dot * dot) / (length2 * (sx * sx + sy * sy))
        if (cosine2 > 0.92) value += weight * other.weight * (cosine2 - 0.92) * 16
      }
    }
    if (value > cutoff) return value
  }
  return value
}

// Moving a box into the path of an unchanged link is also a collision.
function obstacle(p, links) {
  let value = 0
  for (const { a, b, weight } of links) {
    if (
      p === a ||
      p === b ||
      p.x < Math.min(a.x, b.x) - 55 ||
      p.x > Math.max(a.x, b.x) + 55 ||
      p.y < Math.min(a.y, b.y) - 23 ||
      p.y > Math.max(a.y, b.y) + 23
    )
      continue
    const dx = b.x - a.x,
      dy = b.y - a.y
    const pad = Math.abs(dx) * 23 + Math.abs(dy) * 55
    const det = Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x))
    if (det < pad) value += weight * (0.9 + 1.2 * (1 - det / pad))
  }
  return value
}
function refine(order, links, w, h) {
  const swap = (a, b) => {
    const x = a.x,
      y = a.y
    a.x = b.x
    a.y = b.y
    b.x = x
    b.y = y
  }
  const mark = (rows, on) => {
    for (const l of rows) l.moving = on
  }
  const rounds =
    links.length < 125 ? [1.4, 1.25, 1, 0.85, 0.65, 0.5, 0.4, 0.28, 0.15, 0.1, 0.05] : [1, 0.6, 0.3, 0.12]
  for (let pass = 0; pass < rounds.length; pass++) {
    const step = rounds[pass]
    for (const p of order) {
      if (pass < 4 && links.length <= 185) {
        const nearby = order.filter((q) => p.i < q.i && (pass === 0 || distance(p, q) < 73000))
        for (const q of nearby) {
          const changed = p.links.concat(q.links.filter((l) => l.a !== p && l.b !== p))
          mark(changed, true)
          const before = score(changed, order)
          swap(p, q)
          if (score(changed, order, before) >= before - 1e-6) swap(p, q)
          mark(changed, false)
        }
      }
      mark(p.links, true)
      const px = p.x,
        py = p.y
      let best = score(p.links, order) + obstacle(p, links)
      let x = px,
        y = py
      const offer = (u, v) => {
        p.x = clamp(u, 63, w - 63)
        p.y = clamp(v, 30, h - 30)
        if (
          order.some((q) => p !== q && Math.abs(p.x - q.x) < gapX - 0.01 && Math.abs(p.y - q.y) < gapY - 0.01)
        )
          return
        const cost = score(p.links, order, best) + obstacle(p, links)
        if (cost < best - 1e-6) {
          best = cost
          x = p.x
          y = p.y
        }
      }
      let cx = 0,
        cy = 0
      for (const l of p.links) {
        const q = l.a === p ? l.b : l.a
        cx += q.x
        cy += q.y
      }
      if (p.links.length) offer(cx / p.links.length, cy / p.links.length)
      for (let j = 0; j < 14; j++) {
        const t = ((j + 0.4 * (pass % 2)) * Math.PI) / 7
        offer(px + step * 135 * Math.cos(t), py + step * 92 * Math.sin(t))
      }
      p.x = x
      p.y = y
      mark(p.links, false)
    }
  }
}

export function layoutSize(n, compact) {
  const aspect = compact ? 0.8 : 1.76
  return {
    w: Math.max(350, Math.round(Math.sqrt(n * 17600 * aspect))),
    h: Math.max(240, Math.round(Math.sqrt((n * 17600) / aspect)))
  }
}

export function solveLayout(items, edges, compact = false) {
  const n = items.length
  const { w, h } = layoutSize(n, compact)
  const points = items.map(({ ref }, i) => ({ ref, i, x: 0, y: 0, links: [] }))
  const byRef = new Map(points.map((p) => [p.ref, p]))
  const links = edges.map(({ from, to, hint }, i) => {
    const a = byRef.get(from),
      b = byRef.get(to)
    const link = { a, b, i, weight: hint ? 0.52 : 1, others: [], adjacent: [], moving: true }
    a.links.push(link)
    b.links.push(link)
    return link
  })
  for (const l of links)
    for (const o of links)
      if (o !== l) {
        if (o.a === l.a || o.b === l.a || o.a === l.b || o.b === l.b) l.adjacent.push(o)
        else l.others.push(o)
      }
  const order = [...points].sort((a, b) => b.links.length - a.links.length)
  const lengths = distances(points, links)
  const candidates = []
  for (let seed = 0; seed < (n < 64 ? 5 : 3); seed++) {
    embed(points, lengths, seed)
    fit(points, w, h, compact, seed)
    if (!separate(order, w, h)) continue
    candidates.push({ cost: score(links, points), positions: points.map(({ x, y }) => ({ x, y })) })
  }
  const runs = n <= 48 && links.length <= 110 ? 2 : 1
  let best = Infinity,
    coords
  for (const candidate of candidates.sort((a, b) => a.cost - b.cost).slice(0, runs)) {
    for (const p of points) Object.assign(p, candidate.positions[p.i])
    for (const l of links) l.moving = false
    refine(order, links, w, h)
    for (const l of links) l.moving = true
    const cost = score(links, points)
    if (cost < best) {
      best = cost
      coords = points.map(({ x, y }) => ({ x, y }))
    }
  }
  if (!coords) return null
  for (const p of points) Object.assign(p, coords[p.i])
  return {
    w,
    h,
    nodes: new Map(items.map((item, i) => [item.ref, { ...item, x: points[i].x, y: points[i].y }]))
  }
}
