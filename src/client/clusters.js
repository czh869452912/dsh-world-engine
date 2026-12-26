export const kindOf = (ref) => ref.slice(0, ref.indexOf(':'))
export const isMembership = (row) =>
  row?.layer === '任职' || (row?.layer === '关系' && row.membership === true)
export function relationKind(edge) {
  if (edge.hint) return 'hint'
  if (edge.current.some(isMembership)) return 'member'
  // One colour per pair. Only the replayed state may be presented as an
  // actual holding or position. A free-text relation never changes it.
  if (edge.current.some((r) => r.layer === '位置' || r.layer === '持有')) return 'state'
  const a = kindOf(edge.from),
    b = kindOf(edge.to)
  if (a === b && a === 'character') return 'people'
  if (a === b && a === 'faction') return 'groups'
  if ((a === 'faction' && b === 'character') || (a === 'character' && b === 'faction')) return 'contact'
  for (const kind of ['thread', 'lore', 'object', 'location']) if (a === kind || b === kind) return kind
  return 'other'
}
const rank = (a, b) => b.confirmed - a.confirmed || b.links.length - a.links.length || a.order - b.order

// One index entry per entity. Each faction gets a pointer to a shared character,
// never a copy of the dossier. Do not infer a job from a contact or a mention.
export function overviewIndex(nodes, edges) {
  const index = new Map(
    nodes.map((node, order) => [
      node.ref,
      { ...node, order, kind: kindOf(node.ref), links: [], confirmed: 0, groups: new Map() }
    ])
  )
  for (const edge of edges) {
    const a = index.get(edge.from),
      b = index.get(edge.to)
    if (!a || !b) continue
    const affiliation = edge.current.find(isMembership)
    for (const [entry, other] of [
      [a, b],
      [b, a]
    ]) {
      const link = { other, edge, affiliation, row: affiliation ?? edge.current[0] }
      entry.links.push(link)
      if (!edge.hint) {
        entry.confirmed++
        if (other.kind === 'faction') entry.groups.set(other.ref, link)
      }
    }
  }
  const list = [...index.values()].sort(rank)
  for (const n of list)
    n.links.sort(
      (a, b) =>
        Number(a.edge.hint) - Number(b.edge.hint) ||
        Number(!!b.affiliation) - Number(!!a.affiliation) ||
        b.other.groups.size - a.other.groups.size ||
        rank(a.other, b.other)
    )
  const factions = list.filter((n) => n.kind === 'faction')
  const people = list
    .filter((n) => n.kind === 'character')
    .sort((a, b) => b.groups.size - a.groups.size || rank(a, b))
  const shared = people.filter((n) => n.groups.size > 1)
  const multiple = shared.filter(
    (n) => n.links.filter((l) => l.affiliation && l.other.kind === 'faction').length > 1
  )
  return { list, factions, people, shared, multiple }
}

// The raw link view can place a shared character in only one location.
export function neighborhoods(nodes, edges) {
  const factions = new Map(
    nodes.filter((n) => n.ref.startsWith('faction:')).map((n) => [n.ref, { hub: n, near: [] }])
  )
  if (factions.size < 2 || nodes.length < 10) return null
  const links = new Map()
  for (const { from, to } of edges) {
    if (factions.has(from) === factions.has(to)) continue
    const [hub, person] = factions.has(from) ? [from, to] : [to, from]
    if (!person.startsWith('character:')) continue
    if (links.has(person)) links.set(person, null)
    else links.set(person, hub)
  }
  for (const n of nodes) factions.get(links.get(n.ref))?.near.push(n)
  const regions = [...factions.values()].filter((g) => g.near.length >= 1)
  if (regions.length < 2) return null
  const grouped = new Set(regions.flatMap((g) => [g.hub, ...g.near]))
  if (grouped.size < nodes.length * 0.35) return null
  return { regions, other: nodes.filter((n) => !grouped.has(n)) }
}

export function groupLayout({ regions, other }, compact = false) {
  const width = compact ? 378 : 454
  const large = regions.filter((g) => g.near.length > 1)
  const pairs = regions.filter((g) => g.near.length === 1)
  const columns = compact ? 1 : Math.max(2, Math.ceil(Math.sqrt(Math.max(large.length, pairs.length / 4))))
  const nodes = new Map(),
    frames = []
  const put = (n, x, y, cluster) => nodes.set(n.ref, { ...n, x, y, cluster })
  const w = columns * width
  let h = 0
  for (let i = 0; i < large.length; i += columns) {
    const row = large.slice(i, i + columns)
    const height = Math.max(150, ...row.map((g) => Math.ceil(g.near.length / 2) * 44 + 24))
    const size = w / row.length
    row.forEach(({ hub, near }, j) => {
      const left = j * size
      frames.push({ left, top: h, width: size, height, hub: hub.ref })
      put(hub, left + size / 2, h + height / 2, hub.ref)
      near.forEach((n, k) => {
        const col = k % 2
        const length = Math.ceil((near.length - col) / 2)
        const y = h + 12 + ((Math.floor(k / 2) + 0.5) * (height - 24)) / length
        put(n, left + (col ? size - 68 : 68), y, hub.ref)
      })
    })
    h += height
  }
  // Small factions share a row. Giving a single contact a whole sector
  // would squeeze all labels as soon as a book has many organizations.
  const slots = Math.floor(w / 248)
  for (let i = 0; i < pairs.length; i += slots) {
    const row = pairs.slice(i, i + slots)
    const width = w / row.length
    row.forEach(({ hub, near }, j) => {
      const left = j * width
      frames.push({ left, top: h, width, height: 64, hub: hub.ref, small: true })
      put(hub, left + width / 2 - Math.min(89, width / 2 - 61), h + 32, hub.ref)
      put(near[0], left + width / 2 + Math.min(89, width / 2 - 61), h + 32, hub.ref)
    })
    h += 64
  }
  const count = Math.max(1, Math.floor((w - 20) / 112))
  for (let i = 0; i < other.length; i += count) {
    const row = other.slice(i, i + count)
    row.forEach((n, j) => put(n, ((j + 0.5) * w) / row.length, h + 45))
    h += 90
  }
  return { nodes, w, h, frames }
}

// Pick the smallest clear curve in a free layout. Keep the grid router below
// for large sector layouts, where the hubs and aisles are already known.
function detour(field, a, b) {
  const vx = b.x - a.x,
    vy = b.y - a.y
  const length = Math.hypot(vx, vy)
  if (length < 90 || field.nodes.size > 100) return [0, 0]
  const steps = Math.ceil(length / 14)
  const obstacles = [...field.nodes.values()].filter((n) => n !== a && n !== b)
  let best = Infinity,
    result = [0, 0]
  for (const bend of [0, 36, -36, 65, -65, 92, -92]) {
    const dx = (-vy * bend) / length,
      dy = (vx * bend) / length
    let score = 0
    for (let i = 1; i < steps; i++) {
      const t = i / steps,
        control = 4 * t * (1 - t)
      const x = a.x + t * vx + control * dx,
        y = a.y + t * vy + control * dy
      if (x < 6 || y < 6 || x > field.w - 6 || y > field.h - 6) {
        score = Infinity
        break
      }
      if (obstacles.some((n) => Math.abs(n.x - x) < 54 && Math.abs(n.y - y) < 22)) score++
      if (score >= best) break
    }
    if (score < best) {
      best = score
      result = [dx, dy]
    }
    if (!score) break
  }
  return result
}

// In a grid, a straight line through another badge can imply a false link.
// Bow the line away from the center of its sector and label the curve itself.
export function connection(field, a, b) {
  if (field.center) {
    const hub = field.nodes.get(field.center)
    const leaf = a === hub ? b : a
    const dir = Math.sign(leaf.x - hub.x)
    const start = hub.x + dir * 48,
      end = leaf.x - dir * 48
    const turn = start + (end - start) * (field.compact ? 0.5 : 0.32)
    return {
      path:
        'M' +
        start +
        ' ' +
        hub.y +
        'C' +
        turn +
        ' ' +
        hub.y +
        ' ' +
        turn +
        ' ' +
        leaf.y +
        ' ' +
        end +
        ' ' +
        leaf.y,
      x: end - dir * 43,
      y: leaf.y
    }
  }
  const start = 'M' + a.x + ' ' + a.y
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2
  const end = b.x + ' ' + b.y
  const hub = field.nodes.get(a.cluster)
  let dx = 0,
    dy = 0
  if (!field.frames) {
    ;[dx, dy] = detour(field, a, b)
  } else if (a.y === b.y && a.x !== b.x) {
    const crosses = [...field.nodes.values()].some((n) => n.y === a.y && (n.x - a.x) * (n.x - b.x) < 0)
    if (crosses) dy = hub ? -38 : a.x < b.x ? 34 : -34
  } else if (a.x === b.x && hub && a.cluster === b.cluster && Math.abs(b.y - a.y) > 66) {
    dx = hub.x > a.x ? 65 : -65
  }
  if (!dx && !dy) return { path: start + 'L' + end, x, y }
  return { path: start + 'Q' + (x + 2 * dx) + ' ' + (y + 2 * dy) + ' ' + end, x: x + dx, y: y + dy }
}
