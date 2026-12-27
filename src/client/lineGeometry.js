// Shared by the DSH Web observatory and the offline Go canvas.
export function geometry(lines, width, active, columnStep = 172) {
  const nodes = [],
    index = new Map(),
    tracks = [],
    pairs = new Map(),
    joints = []
  // Collapse the pre-story editions into a setting card. Keep every request as
  // an addressable branch parent and preserve the selected revision for reading.
  let low = 0,
    high = 0,
    depth = 0
  lines.forEach((line, i) => {
    let parents = (line.origin?.parents ?? []).map((k) => index.get(k)).filter(Boolean)
    const lane = !i
      ? 0
      : parents.length > 1
        ? ++high
        : parents[0]?.lane < 0
          ? --low
          : parents[0]?.lane > 0
            ? ++high
            : high >= -low
              ? --low
              : ++high
    const start = line.versions.findIndex((v) => v.events || v.cut)
    const setup = line.versions.slice(0, start < 0 ? line.versions.length : start)
    const representative = setup.find((v) => v.request === active) ?? setup.at(-1)
    const visible = representative ? [representative, ...line.versions.slice(setup.length)] : line.versions
    visible.forEach((v, j) => {
      const col = parents.length ? Math.max(...parents.map((n) => n.col)) + 1 : 0
      const node = {
        ...v,
        line,
        lane,
        col,
        i,
        last: j === visible.length - 1,
        setup: v === representative ? setup.length : 0
      }
      depth = Math.max(depth, col)
      nodes.push(node)
      index.set(v.request, node)
      if (node.setup) for (const entry of setup) index.set(entry.request, node)
      for (const parent of parents) tracks.push({ parent, node })
      if (!j && line.origin?.kind === 'parallel') {
        const key = line.origin.event
        if (pairs.has(key)) joints.push([pairs.get(key), node])
        else pairs.set(key, node)
      }
      parents = [node]
    })
  })
  const w = Math.max(540, width, 230 + depth * columnStep)
  const h = Math.max(lines.length === 1 ? 124 : 292, lines.length * 80 + 48)
  for (const n of nodes) {
    n.x = depth ? 116 + ((w - 255) * n.col) / depth : w * 0.59
    n.y = ((n.lane - low + 0.5) * (h - 40)) / lines.length + 20
  }
  return { w, h, nodes, tracks, joints }
}

export function streamPath(from, to, i) {
  const dx = to.x - from.x
  return (
    'M' +
    from.x +
    ' ' +
    from.y +
    ' C' +
    (from.x + dx * 0.53) +
    ' ' +
    (from.y + i * 5) +
    ' ' +
    (to.x - dx * 0.53) +
    ' ' +
    (to.y - i * 5) +
    ' ' +
    to.x +
    ' ' +
    to.y
  )
}

export function traceTo(tracks, request) {
  const trace = new Set([request])
  for (let i = tracks.length - 1; i >= 0; i--)
    if (trace.has(tracks[i].node.request)) trace.add(tracks[i].parent.request)
  return trace
}
