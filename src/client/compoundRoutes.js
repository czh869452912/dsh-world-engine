import { relationKind } from './clusters.js'

const mid = (n) => n.y + n.h / 2
const span = (a, b) => [Math.min(a, b), Math.max(a, b)]
const limit = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

// Routes only travel vertically between columns or horizontally between rows.
// Give parallel runs different tracks before reusing any occupied interval.
function tracks(field) {
  const used = new Map()
  const capacity = Math.floor((field.gap / 2 - 7) / 3)
  return (axis, index, a, b) => {
    const key = axis + index
    if (!used.has(key))
      used.set(
        key,
        Array.from({ length: capacity * 2 + 1 }, () => [])
      )
    const lanes = used.get(key)
    const center =
      axis === 'v' ? field.gap / 2 + index * field.pitch : (field.rows[index]?.top ?? field.h) - field.gap / 2
    const [start, end] = span(a, b)
    let best
    for (let i = 0; i < lanes.length; i++) {
      const offset = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 3
      let score = Math.abs(offset) * 0.5
      for (const [lo, hi] of lanes[i]) {
        const overlap = Math.min(hi, end) - Math.max(lo, start)
        if (overlap >= -12) score += 18 + Math.max(0, overlap)
      }
      if (!best || score < best.score)
        best = { pos: center + offset, score, save: () => lanes[i].push([start, end]) }
      if (!score) break
    }
    return best
  }
}

function corners(points) {
  const result = []
  for (const p of points) {
    const last = result.at(-1),
      prev = result.at(-2)
    if (last && last[0] === p[0] && last[1] === p[1]) continue
    if (prev && [0, 1].some((i) => prev[i] === last[i] && last[i] === p[i])) result.pop()
    result.push(p)
  }
  return result
}

export function curve(points) {
  const pair = (p) => p.join(' ')
  let d = 'M' + pair(points[0])
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      prev = points[i - 1],
      next = points[i + 1]
    const length = (q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1])
    const radius = Math.min(6, length(prev) / 2, length(next) / 2)
    const toward = (q) => pair(p.map((v, j) => v + Math.sign(q[j] - v) * radius))
    d += 'L' + toward(prev) + 'Q' + pair(p) + ' ' + toward(next)
  }
  return d + 'L' + pair(points.at(-1))
}

function laneFor(a, b, track) {
  if (a.col === b.col) {
    const left = track('v', a.col, mid(a), mid(b))
    const right = track('v', a.col + 1, mid(a), mid(b))
    // Prefer the open side of the frame, away from its internal branches.
    return [right.score <= left.score ? right : left]
  }
  const first = a.col + Number(a.col < b.col),
    last = b.col + Number(b.col < a.col)
  if (first === last) return [track('v', first, mid(a), mid(b))]
  const [lo, hi] = span(a.row, b.row)
  let best
  // In a long diagram, limit the search to exits near either endpoint.
  for (const index of new Set(lo === hi ? [lo, lo + 1] : [lo + 1, hi, Math.ceil((lo + hi) / 2)])) {
    const across = track('h', index, a.x + a.w / 2, b.x + b.w / 2)
    const start = track('v', first, mid(a), across.pos),
      end = track('v', last, mid(b), across.pos)
    const score =
      Math.abs(across.pos - mid(a)) +
      Math.abs(across.pos - mid(b)) +
      (start.score + across.score + end.score) * 3
    if (!best || score < best.score) best = { score, runs: [start, across, end] }
  }
  return best.runs
}

// An optional overview for very dense faction maps. Never defer a link
// to a faction, a change under review, a state assignment or a user hint.
// Geometry and all indexes still use the complete set of edges.
export function deferredSettings(wires, changed, size) {
  const deferred = new Set()
  if (!wires.some((w) => w.a.kind === 'faction' || w.b.kind === 'faction')) return deferred
  for (const w of wires) {
    if (w.a.kind === 'faction' || w.b.kind === 'faction' || changed.has(w.edge.key)) continue
    if (['thread', 'lore', 'object', 'location'].includes(w.kind)) deferred.add(w)
  }
  if (deferred.size <= Math.max(80, size)) deferred.clear()
  return deferred
}

export function compoundRoutes(field, edges) {
  const track = tracks(field),
    sockets = new Map()
  const port = (n, x, y, local) => {
    const left = x < n.x
    const p = { x: left ? n.x : n.x + n.w, y: mid(n), target: y }
    if (!local) {
      if (!sockets.has(n)) sockets.set(n, [[], []])
      sockets.get(n)[Number(left)].push(p)
    }
    return p
  }
  const wires = []
  for (const edge of edges) {
    const a = field.nodes.get(edge.from),
      b = field.nodes.get(edge.to)
    if (!a || !b) continue
    const parent = a.role?.key === edge.key ? b : b.role?.key === edge.key ? a : null
    const kind = relationKind(edge)
    const distance = Math.abs(a.x - b.x) + Math.abs(mid(a) - mid(b))
    wires.push({ edge, a, b, kind, parent, distance })
  }
  // Mentions must never take a clean lane away from a confirmed link.
  wires.sort((a, b) => Number(a.edge.hint) - Number(b.edge.hint) || a.distance - b.distance)
  for (const wire of wires) {
    const { a, b, parent } = wire
    // The header owns a clear horizontal strip. All the members of a
    // column share its left rail, including nested faction headers.
    const child = parent === a ? b : a
    const runs = parent
      ? [{ pos: parent.box.x + 4 + (child.col - parent.col) * field.pitch }]
      : laneFor(a, b, track)
    for (const run of runs) run.save?.()
    wire.runs = runs.map((r) => r.pos)
    const y = wire.runs[1]
    wire.start = port(a, runs[0].pos, y ?? mid(b), parent)
    wire.end = port(b, runs.at(-1).pos, y ?? mid(a), parent)
  }
  for (const sides of sockets.values())
    for (const ports of sides) {
      ports.sort((a, b) => a.target - b.target)
      const step = Math.min(6, 16 / Math.max(1, ports.length - 1))
      ports.forEach((p, i) => {
        p.y += Math.round((i - (ports.length - 1) / 2) * step * 10) / 10
      })
    }
  return wires.map(({ edge, a, b, parent, kind, start, end, runs }) => {
    const [x, y, u] = runs
    const points = corners([
      [start.x, start.y],
      [x, start.y],
      ...(u == null
        ? []
        : [
            [x, y],
            [u, y]
          ]),
      [u ?? x, end.y],
      [end.x, end.y]
    ])
    return {
      edge,
      a,
      b,
      kind,
      internal: !!parent,
      points,
      d: curve(points),
      back: !edge.hint && edge.current.some((r) => r.to === a.ref),
      forward: !edge.hint && edge.current.some((r) => r.to === b.ref)
    }
  })
}

// Choose legible, horizontal labels directly on an available segment. A label
// must not cover a frame, an endpoint or another caption. Suppress captions
// before ever suppressing the links they describe.
export function routeLabels(field, wires, emphasis = false, reserved = []) {
  const labels = new Map()
  // Costs only increase. Stop checking a candidate once it cannot be shown.
  const maxPenalty = emphasis ? Infinity : 5
  const runs = wires
    .filter((w) => !w.internal)
    .map((w) => {
      const pieces = []
      w.points.slice(1).forEach(([x, y], i) => {
        const [px, py] = w.points[i],
          horizontal = py === y
        const [x0, x1] = span(x, px),
          [y0, y1] = span(y, py)
        pieces.push({ horizontal, x0, x1, y0, y1 })
      })
      return { w, pieces }
    })
  const touches = (a, b, pad = 0) =>
    a.x0 <= b.x1 + pad && a.x1 >= b.x0 - pad && a.y0 <= b.y1 + pad && a.y1 >= b.y0 - pad
  const blocks = field.boxes
    .filter((b) => !b.depth)
    .map((b) => ({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h }))
  blocks.push(...reserved)
  for (const { w, pieces } of runs) {
    if (w.edge.hint && !emphasis) continue
    const label = w.edge.current[0].label
    const count = Array.from(label).length
    const width = 12 + Math.min(count, emphasis ? 7 : 5) * 11
    let best
    for (const s of pieces) {
      const horizontal = s.horizontal
      const len = horizontal ? s.x1 - s.x0 : s.y1 - s.y0
      for (const t of [0.5, 0.26, 0.74]) {
        if (len < (horizontal ? width + 10 : 23)) break
        let x = s.x0 + (s.x1 - s.x0) * t,
          y = s.y0 + (s.y1 - s.y0) * t
        const size = horizontal ? Math.min(width, len - 10) : Math.min(width, field.gap - 8)
        if (horizontal) x = limit(x, s.x0 + size / 2 + 5, s.x1 - size / 2 - 5)
        else {
          const center = field.gap / 2 + Math.round((x - field.gap / 2) / field.pitch) * field.pitch
          x = limit(x, center - field.gap / 2 + size / 2 + 3, center + field.gap / 2 - size / 2 - 3)
          y = limit(y, s.y0 + 11, s.y1 - 11)
        }
        const rect = { x0: x - size / 2, y0: y - 9, x1: x + size / 2, y1: y + 9 }
        if (blocks.some((b) => touches(rect, b, 2))) continue
        let penalty = (horizontal ? 0 : 1) + Math.abs(t - 0.5) * 2 + (width - size) * 0.05
        for (const line of runs) {
          if (line.w !== w && line.pieces.some((p) => touches(rect, p))) penalty += 2
          if (penalty > maxPenalty || penalty >= (best?.penalty ?? Infinity)) break
        }
        if (!best || penalty < best.penalty) best = { x, y, width: size, penalty, rect }
        if (penalty === 0) break
      }
      if (best?.penalty === 0) break
    }
    if (!best || best.penalty > maxPenalty) continue
    labels.set(w.edge.key, best)
    blocks.push(best.rect)
  }
  return labels
}
