import { isMembership, kindOf } from './clusters.js'

// Every entity has a single position. A containing frame is a layout choice,
// never a new edge or an implicit fact about a member of an organization.
const HEADER = 36
const STEP = 36
export const minFrameScale = 0.78
const metrics = (slim) => ({ width: slim ? 144 : 192, gap: slim ? 42 : 68 })

// Resolve the number of columns against the actual plotting area. The
// inspector, scrollbars and a resized DSH side panel all consume space.
export function frameViewport(px) {
  const slim = px < 470
  const { width, gap } = metrics(slim)
  const maxColumns = Math.max(1, Math.floor((px / minFrameScale - gap) / (width + gap)))
  return { maxColumns, slim, compact: maxColumns <= 2, wide: px >= 1190 }
}
const maxDepth = 2
const order = (a, b) => a.order - b.order
const frameOf = (entry) => ({
  key: entry.ref,
  kind: entry.kind,
  hub: entry,
  order: entry.order,
  members: [],
  subgroups: []
})

function partition(nodes, edges, byType, strict) {
  const entries = new Map(
    nodes.map((node, order) => [
      node.ref,
      {
        ...node,
        order,
        kind: kindOf(node.ref),
        groups: [],
        memberships: 0
      }
    ])
  )
  const roles = new Map()
  const root = []
  const factions = new Map()
  const loose = new Map()
  for (const n of entries.values()) {
    if (n.kind === 'faction' && !byType) factions.set(n.ref, frameOf(n))
  }
  for (const edge of edges) {
    if (edge.hint) continue
    for (const [ref, other] of [
      [edge.from, edge.to],
      [edge.to, edge.from]
    ]) {
      const node = entries.get(ref),
        org = factions.get(other)
      if (!node || entries.get(other)?.kind !== 'faction') continue
      const membership = edge.current.find((r) => r.from === ref && r.to === other && isMembership(r))
      if (membership) node.memberships++
      if (!org || (!membership && (strict || node.kind === 'faction'))) continue
      node.groups.push({ org, edge, membership, label: (membership ?? edge.current[0]).label })
    }
  }
  const addLoose = (n) => {
    if (!loose.has(n.kind)) loose.set(n.kind, [])
    loose.get(n.kind).push(n)
  }

  // Only a unique, non-cyclic parent can nest a faction. Extra levels and
  // ambiguous parents remain fully connected at the top level.
  for (const org of factions.values()) {
    const n = org.hub
    let current = n,
      depth = 0
    while (current.groups.length === 1 && depth <= maxDepth) {
      current = current.groups[0].org.hub
      depth++
    }
    if (!depth || depth > maxDepth) root.push(org)
    else {
      const role = n.groups[0]
      role.org.subgroups.push(org)
      roles.set(n.ref, role)
    }
  }
  const pending = [...entries.values()].filter((n) => !factions.has(n.ref))
  pending.sort(
    (a, b) =>
      Number(!a.memberships) - Number(!b.memberships) || a.groups.length - b.groups.length || order(a, b)
  )
  for (const n of pending) {
    if (!n.groups.length) {
      addLoose(n)
      continue
    }
    // Place unambiguous members first. For equally valid frames, balance
    // their sizes. Multiple memberships still have independent actual edges.
    n.groups.sort(
      (a, b) =>
        Number(!!b.membership) - Number(!!a.membership) ||
        a.org.members.length - b.org.members.length ||
        order(a.org, b.org)
    )
    const role = n.groups[0]
    role.org.members.push(n)
    roles.set(n.ref, role)
  }
  for (const [kind, list] of loose) {
    list.sort(order)
    // Keep type columns at a useful reading height for large casts.
    const parts = Math.ceil(list.length / 8)
    const step = Math.ceil(list.length / parts)
    for (let i = 0; i < list.length; i += step) {
      root.push({
        key: kind + '#' + i,
        kind,
        order: list[i].order,
        members: list.slice(i, i + step),
        offset: i,
        total: list.length,
        subgroups: []
      })
    }
  }
  return { root, roles }
}

function measure(group, owner, root = group) {
  if (group.hub) owner.set(group.hub.ref, root)
  for (const n of group.members) owner.set(n.ref, root)
  group.height = HEADER + group.members.length * STEP + 6
  for (const child of group.subgroups) group.height += measure(child, owner, root) + 6
  return group.height
}

// Minimize the distance between linked frames while keeping rows compact.
// Work on the small, weighted graph of frames rather than the raw graph.
function grid(groups, owners, edges, { compact, wide, gap, pitch, maxColumns }, stable) {
  const weights = new Map(groups.map((g) => [g, new Map()]))
  for (const e of edges) {
    const a = owners.get(e.from),
      b = owners.get(e.to)
    if (!a || !b || a === b) continue
    const [first, last] = a.order < b.order ? [a, b] : [b, a]
    const row = weights.get(first)
    row.set(last, (row.get(last) ?? 0) + (e.hint ? 0.18 : 1))
  }
  groups.sort((a, b) => b.height - a.height || order(a, b))
  const n = groups.length
  const slots = (columns) => {
    let height = gap
    for (let i = 0; i < n; i += columns) {
      height += Math.max(...groups.slice(i, i + columns).map((g) => g.height)) + gap
    }
    const width = columns * pitch + gap
    const aspect = compact ? 0.82 : wide ? 2.45 : 1.8
    return Math.max(width, height * aspect) + Math.min(width, height * aspect) * 0.24
  }
  let columns = 1,
    best = slots(1)
  for (let i = 2; i <= Math.min(n, maxColumns, compact ? 2 : Math.ceil(Math.sqrt(n) * 2)); i++) {
    const s = slots(i)
    if (s < best) {
      columns = i
      best = s
    }
  }
  // A change in label, direction, or time should not reorder the world.
  const old = stable && new Map(stable.map((key, i) => [key, i]))
  if (old?.size === n && groups.every((g) => old.has(g.key))) {
    groups.sort((a, b) => old.get(a.key) - old.get(b.key))
  } else if (n <= 40) {
    const links = [...weights].flatMap(([a, ns]) => [...ns].map(([b, w]) => [a, b, Math.sqrt(w)]))
    const cost = () => {
      let top = 0
      for (let i = 0; i < n; i += columns) {
        const row = groups.slice(i, i + columns)
        const height = Math.max(...row.map((g) => g.height))
        row.forEach((g, j) => {
          g.col = j
          g.cy = top + height / 2
        })
        top += height + gap
      }
      let result = top * columns * 1.5
      for (const [a, b, weight] of links) {
        result += weight * (Math.abs(a.col - b.col) * pitch + Math.abs(a.cy - b.cy))
      }
      return result
    }
    let score = cost()
    for (let pass = 0; pass < 4 && links.length; pass++) {
      let improved = false
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          ;[groups[i], groups[j]] = [groups[j], groups[i]]
          const next = cost()
          if (next < score - 0.01) {
            score = next
            improved = true
          } else [groups[i], groups[j]] = [groups[j], groups[i]]
        }
      if (!improved) break
    }
  }
  return columns
}

export function compoundLayout(
  nodes,
  edges,
  {
    byType = false,
    strict = false,
    compact = false,
    wide = false,
    slim = false,
    maxColumns = Infinity,
    previous
  } = {}
) {
  const { root, roles } = partition(nodes, edges, byType, strict)
  const owners = new Map()
  for (const group of root) measure(group, owners)
  const { width, gap } = metrics(slim)
  const pitch = width + gap
  const columns = grid(
    root,
    owners,
    edges,
    { compact: compact || slim, wide, gap, pitch, maxColumns },
    previous
  )
  const boxes = [],
    positions = new Map(),
    rows = []
  const place = (group, x, y, depth, col, row) => {
    const w = width - 18 * depth
    const id = group.hub?.ref
    const box = {
      key: group.key,
      kind: group.kind,
      ref: id,
      x,
      y,
      w,
      h: group.height,
      depth,
      count: group.members.length + group.subgroups.length,
      offset: group.offset,
      total: group.total
    }
    boxes.push(box)
    const put = (n, top, header) => {
      const role = roles.get(n.ref)
      const left = x + (header ? 9 : 18)
      const right = x + w - 9
      positions.set(n.ref, {
        ref: n.ref,
        name: n.name,
        kind: n.kind,
        order: n.order,
        x: left,
        y: top,
        w: right - left,
        h: header ? 26 : 28,
        header,
        col,
        row,
        box,
        affiliations: n.memberships,
        role: role && {
          parent: role.org.key,
          key: role.edge.key,
          member: !!role.membership,
          label: role.label
        }
      })
    }
    if (group.hub) put(group.hub, y + 5, true)
    let top = y + HEADER
    for (const n of group.members) {
      put(n, top + 4, false)
      top += STEP
    }
    for (const child of group.subgroups) {
      place(child, x + 9, top, depth + 1, col, row)
      top += child.height + 6
    }
  }
  let y = gap
  for (let i = 0; i < root.length; i += columns) {
    const row = root.slice(i, i + columns)
    const height = Math.max(...row.map((g) => g.height))
    const number = rows.length
    rows.push({ top: y, bottom: y + height })
    row.forEach((g, col) => place(g, gap + col * pitch, y + (height - g.height) / 2, 0, col, number))
    y += height + gap
  }
  return {
    nodes: positions,
    boxes,
    rows,
    columns,
    order: root.map((g) => g.key),
    w: columns * pitch + gap,
    h: y,
    gap,
    pitch
  }
}
