import { isMembership, kindOf, relationKind } from './clusters.js'

// Every entity has a single position. A containing frame is a layout choice,
// never a new edge or an implicit fact about a member of an organization.
const HEADER = 36
const STEP = 32
const SECTION = 24
const INSET = 6
const sections = ['member', 'held', 'character', 'location', 'object', 'lore', 'thread', 'related']
export const minFrameScale = 0.78
const regular = { width: 192, gap: 68 }
const tight = { width: 188, gap: 40 }
const narrow = { width: 144, gap: 42 }

// Resolve the number of columns against the actual plotting area. The
// inspector, scrollbars and a resized DSH side panel all consume space.
export function frameViewport(px) {
  const slim = px < 470
  const fit = ({ width, gap }) => Math.max(1, Math.floor((px / minFrameScale - gap) / (width + gap)))
  const preferred = fit(slim ? narrow : regular)
  const maxColumns = slim ? preferred : fit(tight)
  return { maxColumns, preferred, slim, compact: maxColumns <= 2, wide: px >= 1190 }
}
const maxDepth = 2
const order = (a, b) => a.order - b.order
const frameOf = (entry) => ({
  key: entry.ref,
  kind: entry.kind,
  hub: entry,
  order: entry.order,
  members: [],
  subgroups: [],
  affiliated: 0,
  contacts: 0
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
      if (!org) continue
      if (membership) org.affiliated++
      else if (node.kind !== 'faction') org.contacts++
      if (!membership && (strict || node.kind === 'faction')) continue
      const held = edge.current.find((r) => r.layer === '持有' && r.from === other && r.to === ref)
      node.groups.push({ org, edge, membership, held, label: (membership ?? held ?? edge.current[0]).label })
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
    // A shared contact is not assigned to whichever faction has more room.
    if (!n.groups.length || (!n.memberships && n.groups.length > 1)) {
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
  for (const [kind, members] of loose) {
    members.sort(order)
    root.push({ key: kind, kind, members, order: members[0].order, subgroups: [] })
  }
  for (const g of factions.values()) {
    const parts = new Map()
    const ordinary = g.members.filter((n) => !roles.get(n.ref).membership && !roles.get(n.ref).held)
    // A handful of mixed contacts need one caption, not a subframe per item.
    const mixed = ordinary.length <= 6 && new Set(ordinary.map((n) => n.kind)).size > 1
    for (const n of g.members.sort(order)) {
      const role = roles.get(n.ref)
      const kind = role.membership ? 'member' : role.held ? 'held' : mixed ? 'related' : n.kind
      if (!parts.has(kind)) parts.set(kind, [])
      parts.get(kind).push(n)
    }
    // A section is a visual area within the faction, never another entity.
    g.children = sections.flatMap((kind) => {
      const list = parts.get(kind)
      const values = list ? [{ key: JSON.stringify([g.key, kind]), section: true, kind, members: list }] : []
      return kind === 'member' ? [...values, ...g.subgroups] : values
    })
  }
  return { root, roles }
}

// Pack ordered rectangles into rows. Each offers several possible column
// spans. For a fixed row width only the shortest arrangement can help the
// next row. Store back pointers instead of copying the whole layout.
function pack(choices, columns, gap) {
  const best = [{ height: 0 }]
  for (let i = 0; i < choices.length; i++) {
    let row = [{ span: 0, height: 0, items: [] }]
    for (let j = i; j < Math.min(choices.length, i + columns); j++) {
      const next = []
      for (const left of row) {
        if (!left) continue
        for (const item of choices[j]) {
          const span = left.span + item.span
          if (span > columns) break
          const height = Math.max(left.height, item.height)
          if (next[span]?.height <= height) continue
          next[span] = { span, height, items: [...left.items, item] }
        }
      }
      if (!next.length) break
      row = next
      for (const option of row) {
        if (!option) continue
        const height = best[i].height + (i ? gap : 0) + option.height
        const last = best[j + 1]
        if (!last || height < last.height || (height === last.height && option.span > last.row.span))
          best[j + 1] = { height, row: option, prev: best[i] }
      }
    }
  }
  const rows = []
  for (let step = best.at(-1); step.row; step = step.prev) rows.push(step.row)
  return { rows: rows.reverse(), height: best.at(-1).height }
}

function variants(group, limit) {
  const choices = group.children?.map((child) => variants(child, limit))
  const result = []
  const max = choices
    ? Math.max(
        1,
        choices.reduce((n, c) => n + c.at(-1).span, 0)
      )
    : group.members.length
  for (let span = 1; span <= Math.min(max, limit); span++) {
    const body = choices
      ? pack(choices, span, INSET)
      : { height: Math.ceil(group.members.length / span) * STEP }
    const height = (group.section ? SECTION : HEADER + INSET) + body.height
    if (result.at(-1)?.height === height) continue
    result.push({ group, span, height, rows: body.rows })
  }
  return result
}

// Put linked boxes close together without splitting or reordering their
// contents. Limit the search to permutations of equal-width slots.
function orderByLinks(plan, edges) {
  const owners = new Map(),
    slots = []
  function index(group, item) {
    if (group.hub) owners.set(group.key, item)
    for (const n of group.members) owners.set(n.ref, item)
    for (const child of group.subgroups) index(child, item)
  }
  const weights = new Map()
  for (const row of plan.rows) {
    row.items.forEach((item, i) => {
      slots.push({ row, i })
      weights.set(item, new Map())
      index(item.group, item)
    })
  }
  for (const e of edges) {
    const a = owners.get(e.from),
      b = owners.get(e.to)
    if (!a || !b || a === b) continue
    const [from, to] = a.group.order < b.group.order ? [a, b] : [b, a]
    const across = weights.get(from)
    across.set(to, (across.get(to) ?? 0) + (e.hint ? 0.18 : 1))
  }
  const links = [...weights].flatMap(([a, row]) => [...row].map(([b, w]) => [a, b, Math.sqrt(w)]))
  if (!links.length) return
  function cost() {
    let height = plan.gap
    for (const row of plan.rows) {
      row.height = Math.max(...row.items.map((o) => o.height))
      let x = 0
      for (const item of row.items) {
        item.cx = x + (item.span * plan.pitch) / 2
        item.cy = height + item.height / 2
        x += item.span * plan.pitch
      }
      height += row.height + plan.gap
    }
    let score = height * plan.columns * 2
    for (const [a, b, w] of links) score += w * (Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy))
    return score
  }
  const anchor =
    slots.filter(({ row, i }) => row.items[i].group.hub).length === 1 && plan.rows[0].items[0].group.hub
  let best = cost()
  for (let pass = 0; pass < 3; pass++) {
    let changed = false
    for (let i = anchor ? 1 : 0; i < slots.length; i++)
      for (let j = i + 1; j < slots.length; j++) {
        const a = slots[i],
          b = slots[j]
        const left = a.row.items[a.i],
          right = b.row.items[b.i]
        if (left.span !== right.span) continue
        a.row.items[a.i] = right
        b.row.items[b.i] = left
        const score = cost()
        if (score < best - 0.01) {
          changed = true
          best = score
        } else {
          a.row.items[a.i] = left
          b.row.items[b.i] = right
        }
      }
    if (!changed) break
  }
  return new Map(slots.map(({ row, i }, k) => [row.items[i].group, k]))
}

// Keep the same column pitch down through all nested boxes. Vertical
// routing lanes remain clear for all descendants and every external edge.
function grid(root, edges, { compact, wide, slim, preferred, maxColumns }, previous) {
  const old = previous && new Map(previous.map((key, i) => [key, i]))
  const stable = old?.size === root.length && root.every((g) => old.has(g.key))
  const limit = Math.max(1, Math.min(compact || slim ? 2 : 12, maxColumns))
  const plans = root.map((g) => variants(g, limit))
  plans.sort((a, b) => {
    if (stable) return old.get(a[0].group.key) - old.get(b[0].group.key)
    const large = (list) => Number(!!list[0].group.hub && list[0].height > HEADER + 8 * STEP)
    return large(b) - large(a) || b[0].height - a[0].height || order(a[0].group, b[0].group)
  })
  const size = () => {
    const compactFrame = plans.some((p) => p[0].height > HEADER + 16 * STEP)
    const aspect = compact || slim ? 0.82 : wide ? 2.45 : 1.8
    let best
    for (let columns = 1; columns <= limit; columns++) {
      const { width, gap } = slim ? narrow : columns > preferred || compactFrame ? tight : regular
      const pitch = width + gap
      // Two narrow towers may occupy slightly less total space than two
      // broad rows. Prefer a legible shape for each frame in its own right.
      const shapes = plans.map((options) => {
        const fit = options.filter((o) => o.span <= columns)
        const ceiling = Math.max(HEADER + INSET + 12 * STEP, fit.at(-1).height)
        return fit.filter((o) => o.height <= ceiling)
      })
      const { rows, height } = pack(shapes, columns, gap)
      const w = columns * pitch + gap,
        h = height + 2 * gap
      const score = Math.max(w, h * aspect) + Math.min(w, h * aspect) * 0.24
      if (!best || score < best.score) best = { score, w, h, width, gap, pitch, columns, rows }
    }
    return best
  }
  const plan = size()
  if (!stable && plans.length > 3 && plans.length <= 40) {
    const positions = orderByLinks(plan, edges)
    if (positions) {
      // Pack the final order exactly as it will be packed on time replay.
      plans.sort((a, b) => positions.get(a[0].group) - positions.get(b[0].group))
      return size()
    }
  }
  return plan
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
    preferred = maxColumns,
    previous
  } = {}
) {
  const { root, roles } = partition(nodes, edges, byType, strict)
  const {
    width,
    gap,
    pitch,
    columns,
    w,
    h,
    rows: bands
  } = grid(root, edges, { compact, wide, slim, preferred, maxColumns }, previous)
  const positions = new Map(),
    boxes = [],
    rows = [],
    areas = []
  const add = (n, box, col, row, y, header = false) => {
    const role = roles.get(n.ref)
    const start = header ? 9 : 18
    positions.set(n.ref, {
      ref: n.ref,
      name: n.name,
      kind: n.kind,
      order: n.order,
      x: gap + col * pitch + 9 * box.depth + start,
      y,
      w: width - 18 * box.depth - start - 9,
      h: 26,
      header,
      col,
      row,
      box,
      affiliations: n.memberships,
      role: role && {
        parent: role.org.key,
        key: role.edge.key,
        member: !!role.membership,
        label: role.label,
        kind: relationKind(role.edge)
      }
    })
  }
  const place = (item, col, y, depth, row, parent) => {
    const { group, span, height } = item
    const bounds = {
      key: group.key,
      kind: group.kind,
      x: gap + col * pitch + 9 * depth,
      y,
      w: span * pitch - gap - 18 * depth,
      h: height,
      span,
      col,
      count: group.members.length
    }
    let box = parent
    if (group.section) areas.push({ ...bounds, box })
    else {
      box = {
        ...bounds,
        depth,
        row,
        root: parent?.root ?? group.key,
        cell: width - 18 * depth,
        ref: group.hub?.ref,
        affiliated: group.affiliated,
        contacts: group.contacts
      }
      boxes.push(box)
      if (group.hub) add(group.hub, box, col, row, y + 5, true)
    }
    let top = y + (group.section ? SECTION : HEADER)
    if (item.rows) {
      for (const band of item.rows) {
        let cursor = col
        for (const child of band.items) {
          place(child, cursor, top, depth + Number(!child.group.section), row, box)
          cursor += child.span
        }
        top += band.height + INSET
      }
    } else {
      let offset = 0
      for (let i = 0; i < span; i++) {
        const n = Math.ceil((group.members.length - offset) / (span - i))
        for (let j = 0; j < n; j++) add(group.members[offset++], box, col + i, row, top + j * STEP + 3)
      }
    }
  }
  let top = gap
  for (const band of bands) {
    let col = 0
    for (const item of band.items) {
      place(item, col, top, 0, rows.length)
      col += item.span
    }
    rows.push({ top, bottom: top + band.height })
    top += band.height + gap
  }
  return {
    nodes: positions,
    boxes,
    areas,
    rows,
    columns,
    order: boxes.filter((b) => !b.depth).map((b) => b.key),
    w,
    h,
    gap,
    pitch
  }
}
