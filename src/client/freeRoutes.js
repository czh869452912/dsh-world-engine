import { connection } from './clusters.js'

const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))

// Test the whole segment against each padded rectangle, including short
// clips through a corner. Sampling points on a Bézier misses those.
function blocked(a, b, boxes, w, h, from = a, to = b) {
  const left = Math.min(a.x, b.x) - w,
    right = Math.max(a.x, b.x) + w,
    top = Math.min(a.y, b.y) - h,
    bottom = Math.max(a.y, b.y) + h
  const pad = Math.abs(b.x - a.x) * h + Math.abs(b.y - a.y) * w
  for (const n of boxes) {
    if (n === from || n === to || n.x <= left || n.x >= right || n.y <= top || n.y >= bottom) continue
    if (Math.abs(side(a, b, n)) < pad) return true
  }
  return false
}

// Each visible corner is a possible bend. The next edge can reuse this
// visibility graph while seeing how many wires already use each corridor.
function visibility(field, boxes) {
  const corners = []
  const adjacent = new Map()
  const near = boxes.length > 80
  const join = (a, b) => {
    if (blocked(a, b, boxes, 51, 19)) return
    const cost = { length: dist(a, b), traffic: 0 }
    adjacent.get(a).push({ point: b, cost })
    adjacent.get(b).push({ point: a, cost })
  }
  for (const node of boxes) {
    adjacent.set(node, [])
    for (const dx of [-55, 55])
      for (const dy of [-23, 23]) {
        const p = { x: node.x + dx, y: node.y + dy, traffic: 0 }
        if (
          p.x < 2 ||
          p.y < 2 ||
          p.x > field.w - 2 ||
          p.y > field.h - 2 ||
          boxes.some((n) => Math.abs(n.x - p.x) < 51 && Math.abs(n.y - p.y) < 19)
        )
          continue
        adjacent.set(p, [])
        for (const q of corners) if (!near || Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 460) join(p, q)
        corners.push(p)
      }
  }
  for (const a of boxes) for (const b of corners) join(a, b)
  return { corners, adjacent, join }
}

function crosses(a, b, previous) {
  let count = 0
  for (const line of previous) {
    const c = line.a,
      d = line.b
    if (
      a === c ||
      a === d ||
      b === c ||
      b === d ||
      (a.x < line.left && b.x < line.left) ||
      (a.x > line.right && b.x > line.right) ||
      (a.y < line.top && b.y < line.top) ||
      (a.y > line.bottom && b.y > line.bottom)
    )
      continue
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) count++
  }
  return count
}

function findPath(graph, a, b, previous, avoid) {
  const { corners, adjacent } = graph
  const queue = []
  for (const p of corners) {
    p.g = Infinity
    p.closed = false
  }
  let best = Infinity,
    finish
  const visit = (p, g) => {
    for (const { point: q, cost } of adjacent.get(p)) {
      if (q.ref ? q !== b : q.closed) continue
      let next = g + cost.length + (q === b ? 0 : 14 + q.traffic * 19) + cost.traffic * 45
      if (next >= best || (q !== b && next >= q.g)) continue
      const bound = q === b ? 0 : dist(q, b)
      if (next + bound >= best) continue
      if (avoid) next += crosses(p, q, previous) * 34
      if (next + bound >= best || (q !== b && next >= q.g)) continue
      if (q === b) {
        best = next
        finish = { via: p, cost }
        continue
      }
      if (q.g === Infinity) queue.push(q)
      q.g = next
      q.bound = next + bound
      q.via = p
      q.cost = cost
    }
  }
  visit(a, 0)
  while (queue.length) {
    let index = 0
    for (let i = 1; i < queue.length; i++) if (queue[i].bound < queue[index].bound) index = i
    const p = queue[index]
    if (p.bound >= best) break
    queue[index] = queue.at(-1)
    queue.pop()
    p.closed = true
    visit(p, p.g)
  }
  if (!finish) return
  const points = [b]
  for (let q = finish; q !== a; q = q.via) {
    q.cost.traffic++
    if (q !== finish) q.traffic++
    points.push(q.via)
  }
  return points.reverse()
}
function sockets(wires, boxes) {
  const sides = new Map()
  for (const { points } of wires) {
    const reserve = (i, j) => {
      const a = points[i],
        b = points[j]
      const dx = b.x - a.x,
        dy = b.y - a.y
      const vertical = Math.abs(dx) > 3 * Math.abs(dy)
      const along = vertical ? 'y' : 'x',
        across = vertical ? 'x' : 'y'
      const sigma = Math.sign(vertical ? dx : dy)
      const start = { x: a.x, y: a.y }
      start[across] += sigma * (vertical ? 48 : 16)
      const order = vertical ? dy / Math.abs(dx) : dx / Math.abs(dy)
      const position = order * (vertical ? 48 : 16)
      start[along] += position
      const side = JSON.stringify([a.ref, across, sigma])
      if (!sides.has(side)) sides.set(side, [])
      sides.get(side).push({ start, vertical, along, order, position, a, b, points, i })
    }
    reserve(0, 1)
    reserve(points.length - 1, points.length - 2)
  }
  for (const side of sides.values()) {
    side.sort((a, b) => a.order - b.order)
    const space = side[0].vertical ? 11 : 41
    const gap = Math.min(8, (space * 2) / Math.max(1, side.length - 1))
    let previous = -space - gap
    for (const [k, entry] of side.entries()) {
      const { start, along, position, a, b, points, i } = entry
      const next = clamp(position, previous + gap, space - gap * (side.length - k - 1))
      const candidate = { ...start, [along]: a[along] + next }
      const other = points[i === 0 ? 1 : i - 1]
      points[i] = blocked(candidate, other, boxes, 49, 17, a, b) ? start : candidate
      previous = next
    }
  }
}

function smooth(points) {
  const pair = (p) => +p.x.toFixed(2) + ' ' + +p.y.toFixed(2)
  let path = 'M' + pair(points[0])
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      prev = points[i - 1],
      next = points[i + 1]
    const turn = (q) => {
      const fraction = Math.min(0.45, 6 / Math.max(1, dist(p, q)))
      return pair({ x: p.x + (q.x - p.x) * fraction, y: p.y + (q.y - p.y) * fraction })
    }
    path += 'L' + turn(prev) + 'Q' + pair(p) + ' ' + turn(next)
  }
  return path + 'L' + pair(points.at(-1))
}

function centerLabel(points) {
  let longest = 0,
    x = 0,
    y = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      length = dist(a, b)
    if (length > longest) {
      x = (a.x + b.x) / 2
      y = (a.y + b.y) / 2
      longest = length
    }
  }
  return { x, y }
}

export function wireRoutes(field, edges) {
  const boxes = [...field.nodes.values()]
  const routes = new Map()
  const route = !field.center && boxes.length >= 8 && boxes.length <= 128 && edges.length <= 420
  const pending = []
  for (const edge of edges) {
    const a = field.nodes.get(edge.from),
      b = field.nodes.get(edge.to)
    if (!route) routes.set(edge.key, connection(field, a, b))
    else pending.push({ edge, a, b, length: dist(a, b) })
  }
  if (!pending.length) return routes
  const graph = visibility(field, boxes)
  const wires = [],
    previous = []
  for (const { edge, a, b } of pending.sort(
    (a, b) => Number(a.edge.hint) - Number(b.edge.hint) || a.length - b.length
  )) {
    graph.join(a, b)
    const points = findPath(graph, a, b, previous, edges.length <= 160)
    if (!points) {
      routes.set(edge.key, connection(field, a, b))
      continue
    }
    wires.push({ edge, points })
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      previous.push({
        a,
        b,
        left: Math.min(a.x, b.x),
        right: Math.max(a.x, b.x),
        top: Math.min(a.y, b.y),
        bottom: Math.max(a.y, b.y)
      })
    }
  }
  sockets(wires, boxes)
  for (const { edge, points } of wires)
    routes.set(edge.key, {
      path: smooth(points),
      points: points.map(({ x, y }) => ({ x, y })),
      ...centerLabel(points)
    })
  return routes
}

// Labels are optional. A name must fit without hiding its endpoints,
// another node, or another caption. Keep the complete text in the legend.
export function wireLabels(field, wires, emphasis = false) {
  const boxes = [...field.nodes.values()]
  const result = new Map()
  const list = wires
    .filter((w) => !w.edge.hint || emphasis)
    .map((w) => {
      const points = w.route.points ?? []
      const candidates = []
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i]
        candidates.push({ a, b, length: dist(a, b) })
      }
      candidates.sort((a, b) => b.length - a.length)
      return { w, candidates, length: candidates[0]?.length ?? 0 }
    })
    .sort((a, b) => b.length - a.length)
  const max = emphasis || field.center ? 20 : 8
  for (const { w, candidates } of list) {
    const name = Array.from(w.edge.current[0].label).slice(0, 7)
    let half = name.length * 6 + 5
    const offer = (x, y) => {
      if (x < half || x > field.w - half || y < 12 || y > field.h - 12) return false
      if (boxes.some((n) => Math.abs(x - n.x) < half + 50 && Math.abs(y - n.y) < 28)) return false
      for (const r of result.values())
        if (Math.abs(x - r.x) < half + r.half + 3 && Math.abs(y - r.y) < 23) return false
      result.set(w.edge.key, { x, y, half })
      return true
    }
    if (!candidates.length && !offer(w.route.x, w.route.y) && !field.center && !field.frames && boxes.length < 8) {
      // A replay preserves existing cards. A short new tie may have space
      // for a number ("信任 15") or a label away from the midpoint. Follow
      // the same quadratic arc as connection(), leaving both ends clear.
      const a = field.nodes.get(w.edge.from)
      const b = field.nodes.get(w.edge.to)
      const dx = w.route.x - (a.x + b.x) / 2
      const dy = w.route.y - (a.y + b.y) / 2
      half = name.reduce((size, c, i) => size + (i === 6 ? 6 : /[0-9]/.test(c) ? 3.8 : c === ' ' ? 2 : 6), 5)
      for (const t of [0.5, 0.4, 0.6, 0.32, 0.68, 0.25, 0.75]) {
        const bow = 4 * t * (1 - t)
        if (offer(a.x * (1 - t) + b.x * t + bow * dx, a.y * (1 - t) + b.y * t + bow * dy)) break
      }
    }
    for (const { a, b } of candidates) {
      if (!emphasis && dist(a, b) < half * 2 + 10) continue
      if ([0.5, 0.34, 0.66, 0.2, 0.8].some((t) => offer(a.x * (1 - t) + b.x * t, a.y * (1 - t) + b.y * t)))
        break
    }
    if (result.size >= max) break
  }
  return result
}
