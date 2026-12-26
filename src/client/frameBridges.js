import { curve, deferredSettings } from './compoundRoutes.js'

// Summaries connect the boundaries of containers, not their headers. They
// never enter the relation index, change membership or create a new edge.
function crossGroups(field, deferred) {
  const boxes = new Map(field.boxes.filter((b) => !b.depth).map((b) => [b.key, b]))
  const groups = new Map()
  for (const wire of deferred) {
    const a = boxes.get(wire.a.box.root)
    const b = boxes.get(wire.b.box.root)
    if (a === b) continue
    const swap = a.row > b.row || (a.row === b.row && a.x > b.x)
    const [start, end] = swap ? [b, a] : [a, b]
    const key = JSON.stringify([a.key, b.key].sort())
    if (!groups.has(key)) groups.set(key, { key, start, end, wires: [], forward: 0, back: 0, both: 0 })
    const group = groups.get(key)
    group.wires.push(wire)
    if (wire.forward && wire.back) group.both++
    else if (swap ? wire.back : wire.forward) group.forward++
    else group.back++
  }
  return [...groups.values()].sort(
    (a, b) => b.wires.length - a.wires.length || a.start.y - b.start.y || a.start.x - b.start.x
  )
}

const right = (box) => box.x + box.w
const bottom = (box) => box.y + box.h
const fractions = [0.5, 0.28, 0.72]
const rect = (x, y, u, v) => ({
  x0: Math.min(x, u),
  x1: Math.max(x, u),
  y0: Math.min(y, v),
  y1: Math.max(y, v)
})
const overlaps = (a, b, gap) =>
  a.x0 < b.x1 + gap && a.x1 > b.x0 - gap && a.y0 < b.y1 + gap && a.y1 > b.y0 - gap

// Use a straight shared gap where possible. For separated rows or columns
// take the clear gutter above/below the band or outside the entire grid.
function* paths(field, a, b) {
  const g = field.gap / 2
  const top = (box) => field.rows[box.row].top - g
  const foot = (box) => field.rows[box.row].bottom + g
  const lo = Math.max(a.x, b.x),
    hi = Math.min(right(a), right(b))
  for (const f of fractions) {
    if (a.row === b.row) {
      const y = a.y + Math.min(a.h, b.h) * f
      yield [
        [right(a), y],
        [b.x, y]
      ]
    } else if (hi > lo) {
      const x = lo + (hi - lo) * f
      yield [
        [x, bottom(a)],
        [x, b.y]
      ]
    }
  }
  const lanes = g < 30 ? [0, 7, -7] : [0, 8, -8, 16, -16]
  for (const f of fractions) {
    const x = a.x + a.w * f
    const u = b.x + b.w * (1 - f)
    for (const offset of lanes) {
      if (a.row === b.row) {
        yield [
          [x, a.y],
          [x, top(a) + offset],
          [u, top(a) + offset],
          [u, b.y]
        ]
        yield [
          [x, bottom(a)],
          [x, foot(a) + offset],
          [u, foot(a) + offset],
          [u, bottom(b)]
        ]
      } else {
        if (b.row === a.row + 1 && Math.abs(x - u) > 20)
          yield [
            [x, bottom(a)],
            [x, foot(a) + offset],
            [u, foot(a) + offset],
            [u, b.y]
          ]
        for (const side of [g, field.w - g]) {
          const ax = side === g ? a.x : right(a)
          const bx = side === g ? b.x : right(b)
          const ay = a.y + a.h * f,
            by = b.y + b.h * (1 - f)
          yield [
            [ax, ay],
            [side + offset, ay],
            [side + offset, by],
            [bx, by]
          ]
          if (b.row > a.row + 1)
            yield [
              [x, bottom(a)],
              [x, foot(a) + offset],
              [side + offset, foot(a) + offset],
              [side + offset, top(b) + offset],
              [u, top(b) + offset],
              [u, b.y]
            ]
        }
      }
    }
  }
}

function route(field, group, boxes, occupied, runs) {
  const text = String(group.wires.length)
  const width = Math.min(32, Math.max(22, text.length * 8 + 8))
  let best
  for (const points of paths(field, group.start, group.end)) {
    const parts = points.slice(1).map(([x, y], i) => rect(...points[i], x, y))
    let cost = parts.length * 35
    for (const s of parts) {
      if (boxes.some((box) => overlaps(s, box, 0)) || occupied.some((box) => overlaps(s, box, 3))) {
        cost = Infinity
        break
      }
      cost += s.x1 - s.x0 + s.y1 - s.y0
      for (const lane of runs) {
        if (overlaps(lane, s, 5)) {
          const parallel = (lane.x0 === lane.x1) === (s.x0 === s.x1)
          cost += parallel ? 250 : 20
        }
      }
    }
    if (!Number.isFinite(cost) || cost >= (best?.cost ?? Infinity)) continue
    for (const s of parts) {
      const horizontal = s.y0 === s.y1
      const length = s.x1 - s.x0 + s.y1 - s.y0
      // Leave room for an arrow at each end of a short inter-box gap.
      const upright = !horizontal && parts.length === 1
      const w = horizontal ? Math.min(width, length - 16) : width + (upright ? 16 : 0)
      if (length < 36 || w < 22) continue
      for (const f of [0.5, 0.28, 0.72, 0.14, 0.86]) {
        const x = s.x0 + (s.x1 - s.x0) * f,
          y = s.y0 + (s.y1 - s.y0) * f
        const space = Math.min(f, 1 - f) * length
        if (space < (horizontal ? w / 2 : 10) + 8) continue
        const bounds = rect(x - w / 2, y - 10, x + w / 2, y + 10)
        if (occupied.some((box) => overlaps(bounds, box, 5)) || boxes.some((box) => overlaps(bounds, box, 2)))
          continue
        if (
          bounds.x0 < 2 ||
          bounds.y0 < 2 ||
          bounds.x1 > field.w - 2 ||
          bounds.y1 > field.h - 2 ||
          runs.some((p) => overlaps(p, bounds, 3))
        )
          continue
        const score = cost + Math.abs(f - 0.5) * 18 + Math.max(0, width - w) * 2
        if (!best || score < best.cost)
          best = { cost: score, points, parts, badge: { x, y, w, upright, bounds } }
      }
    }
    if (parts.length === 1 && best?.cost === cost) break
  }
  return best
}

export function frameOverview(field, wires, changed) {
  const deferred = deferredSettings(wires, changed, field.nodes.size)
  const bridges = []
  const badges = [],
    runs = []
  if (deferred.size) {
    const boxes = field.boxes.filter((b) => !b.depth).map((b) => rect(b.x, b.y, right(b), bottom(b)))
    for (const group of crossGroups(field, deferred)) {
      const path = group.wires.length > 3 && route(field, group, boxes, badges, runs)
      if (!path) {
        // Keep short groups as real edges. A crowded gutter must not make a
        // whole connection between two frames silently disappear either.
        for (const wire of group.wires) deferred.delete(wire)
        continue
      }
      // In the detail list, keep contacts of the same source together.
      const source = !group.forward && !group.both ? group.end : group.start
      const first = (w) => (w.a.box.root === source.key ? w.a.order : w.b.order)
      group.wires.sort((a, b) => first(a) - first(b) || a.a.order + a.b.order - b.a.order - b.b.order)
      badges.push(path.badge.bounds)
      runs.push(...path.parts)
      bridges.push({ ...group, points: path.points, d: curve(path.points), badge: path.badge })
    }
  }
  return { deferred, bridges, reserved: [...badges, ...runs] }
}
