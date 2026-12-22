// Inspect the actual SVG paths, not just the chord between the two centers.
// Approximate curves with short segments and count each pair of wires once.
function segments(d) {
  const tokens = d.match(/[MLQC]|-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)
  const result = []
  let i = 0,
    a
  const read = () => ({ x: +tokens[i++], y: +tokens[i++] })
  while (i < tokens.length) {
    const command = tokens[i++]
    const b = read()
    if (command === 'M') a = b
    else if (command === 'L') {
      result.push([a, b])
      a = b
    } else {
      const c = read(),
        end = command === 'C' ? read() : c
      let last = a
      const steps = Math.max(
        5,
        Math.ceil(
          (Math.hypot(b.x - a.x, b.y - a.y) +
            Math.hypot(c.x - b.x, c.y - b.y) +
            Math.hypot(end.x - c.x, end.y - c.y)) /
            9
        )
      )
      for (let j = 1; j <= steps; j++) {
        const u = j / steps,
          v = 1 - u
        const point = (k) =>
          command === 'C'
            ? v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * u * u * v * c[k] + u ** 3 * end[k]
            : v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]
        const current = { x: point('x'), y: point('y') }
        result.push([last, current])
        last = current
      }
      a = end
    }
  }
  return result
}
const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
function intersects([a, b], [c, d]) {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0
}
function through([a, b], n) {
  const left = n.x - 48,
    top = n.y - 16,
    right = n.x + 48,
    bottom = n.y + 16
  return (
    Math.min(a.x, b.x) < right &&
    Math.max(a.x, b.x) > left &&
    Math.min(a.y, b.y) < bottom &&
    Math.max(a.y, b.y) > top &&
    Math.abs(side(a, b, n)) < 16 * Math.abs(a.x - b.x) + 48 * Math.abs(a.y - b.y)
  )
}
export function measure(field, edges, routes) {
  const points = [...field.nodes.values()]
  let crossings = 0,
    pierced = 0,
    overlap = 0,
    length = 0,
    bends = 0
  const wires = []
  for (const [i, a] of points.entries())
    for (const b of points.slice(i + 1)) if (Math.abs(a.x - b.x) < 96 && Math.abs(a.y - b.y) < 32) overlap++
  for (const edge of edges) {
    const d = routes.get(edge.key).path
    bends += d.includes('Q') || d.includes('C') ? 1 : 0
    const line = segments(d)
    const endpoints = new Set([edge.from, edge.to])
    for (const [a, b] of line) length += Math.hypot(a.x - b.x, a.y - b.y)
    for (const [ref, p] of field.nodes)
      if (!endpoints.has(ref) && line.some((seg) => through(seg, p))) pierced++
    for (const other of wires) {
      if (endpoints.has(other.edge.from) || endpoints.has(other.edge.to)) continue
      if (line.some((seg) => other.line.some((s) => intersects(seg, s)))) crossings++
    }
    wires.push({ line, edge })
  }
  return { crossings, pierced, overlap, length: Math.round(length), bends }
}

export function sampleGraph(n = 35, type = 'loop') {
  const nodes = Array.from({ length: n }, (_, i) => ({
    ref: (i % 4 === 1 ? 'faction:' : 'character:') + i,
    name: '甲' + i
  }))
  const edges = [],
    seen = new Set()
  function add(a, b, hint = false) {
    if (a === b) return
    const key = [a, b].sort((a, b) => a - b).join(':')
    if (seen.has(key)) return
    seen.add(key)
    const from = nodes[a].ref,
      to = nodes[b].ref
    edges.push({ key, from, to, hint, current: [{ from, to, label: '同行', layer: hint ? '提及' : '关系' }] })
  }
  for (let i = 0; i < n; i++) {
    if (type === 'loop') {
      add(i, (i + 1) % n)
      add(i, (i + 2) % n)
      if (i % 7 === 0) add(i, (i + 4) % n)
    } else if (type === 'hubs') {
      add(i, i % 4)
      if (i % 3) add(i, 0)
      if (i % 2) add(i, 1)
      if (i % 3 === 0) add(i, (i + 3) % n)
      if (i % 5 === 0) add(i, (i + 5) % n)
    } else if (type === 'islands') {
      if (i % 9) add(i, i - 1)
      if (i % 9 > 1) add(i, i - (i % 9))
    } else if (type === 'tree') {
      if (i) add(Math.floor((i - 1) / 3), i)
    } else if (type === 'star') add(0, i)
    else {
      add(i, (i + 1) % n)
      add(i, (i + 7) % n, true)
      add(i, (i * 7 + 12) % n, true)
    }
  }
  return { nodes, edges }
}
