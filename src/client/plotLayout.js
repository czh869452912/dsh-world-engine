// Order is the story clock, not the revision number. This is a prefix tree
// with extra, typed links. Result and prose links must never affect tracing.
export function plotLayout({ nodes, routes, joins }) {
  const children = nodes.map(() => [])
  const roots = []
  for (const n of nodes) (n.previous == null ? roots : children[n.previous]).push(n.index)
  const protectedNodes = new Set()
  if (roots.length > 1) for (const i of roots) protectedNodes.add(i)
  for (const j of joins) for (const m of j.members) protectedNodes.add(m.node)
  for (const n of nodes) {
    if (n.meeting) {
      protectedNodes.add(n.index)
      protectedNodes.add(n.meeting.from)
    }
    if (children[n.index].length > 1) {
      protectedNodes.add(n.index)
      children[n.index].forEach((i) => protectedNodes.add(i))
    }
    if (n.points.some((p) => p.kind !== '事件' || p.failed)) protectedNodes.add(n.index)
  }
  // Retellings still appear in the jump menu. Match the sky by putting the
  // original event in the first chapter in which the text mentions it.
  const chapter = routes.map((r) => {
    const first = new Map()
    r.chapters.forEach((c, i) => {
      for (const id of c.events) if (!first.has(id)) first.set(id, i)
    })
    return first
  })
  const cards = [],
    byNode = []
  // Condense uninterrupted runs only. Keep the underlying points available
  // for direct jumps, including a route that stops halfway through a run.
  for (const node of nodes) {
    if (byNode[node.index]) continue
    const rid = node.routes[0]
    const section = (n) => chapter[rid].get(n.points[0].id)
    const run = [node]
    if (!protectedNodes.has(node.index)) {
      let at = node
      while (children[at.index].length === 1 && run.length < 12) {
        const next = nodes[children[at.index][0]]
        if (protectedNodes.has(next.index)) break
        if (section(next) !== section(node) && (nodes.length > 16 || routes.length === 1)) break
        run.push(next)
        at = next
      }
    }
    const items = run.length >= 3 ? run : [node]
    const parent = byNode[node.previous]
    const card = {
      index: cards.length,
      items,
      node,
      parent,
      children: [],
      joins: [],
      section:
        items.length > 1 && items.every((n) => section(n) === section(node))
          ? routes[rid].chapters[section(node)]?.title
          : null
    }
    cards.push(card)
    parent?.children.push(card)
    items.forEach((n) => {
      byNode[n.index] = card
    })
  }
  const links = joins.map((j) => {
    const members = j.members.map((m) => byNode[m.node])
    members.forEach((c) => c.joins.push(j))
    return { ...j, cards: members }
  })
  const edges = []
  for (const card of cards) {
    if (card.parent) edges.push({ from: card.parent, to: card })
    const visitor = byNode[card.node.meeting?.from]
    if (visitor && visitor !== card && visitor !== card.parent) {
      edges.push({ from: visitor, to: card, meeting: true })
      card.visitor = visitor
    }
  }
  let count = 0
  const pending = roots.map((i) => byNode[i]).reverse()
  const order = []
  while (pending.length) {
    const card = pending.pop()
    order.push(card)
    if (!card.children.length) card.row = count++
    else for (let i = card.children.length - 1; i >= 0; i--) pending.push(card.children[i])
  }
  for (const c of order.reverse()) {
    if (c.children.length) c.row = (c.children[0].row + c.children.at(-1).row) / 2
  }
  // Align equal-time outcomes in a column. Visiting lines can run on a
  // different clock, so give a real meeting room after both parent stops.
  const columns = new Map()
  const cohorts = new Map()
  for (const c of cards) {
    const start = c.node.at
    if (!cohorts.has(start)) cohorts.set(start, [])
    cohorts.get(start).push(c)
  }
  for (const [at, group] of [...cohorts].sort(([a], [b]) => a - b)) {
    let col = 0
    for (const c of group) col = Math.max(col, (c.parent?.col ?? -1) + 1)
    columns.set(at, col)
    for (const c of group) c.col = col
  }
  for (const c of cards) {
    c.col = Math.max(columns.get(c.node.at), (c.parent?.col ?? -1) + 1, (c.visitor?.col ?? -1) + 1)
    if (c.visitor && Math.abs(c.row - c.visitor.row) === 1 && !c.visitor.children.length)
      c.row = (c.row + c.visitor.row) / 2
    c.x = 78 + c.col * 158
    c.y = 62 + c.row * 126
  }
  // The first decision can precede every shared event. Do not invent a
  // common event or parent in that case, offer the separate openings.
  const forks = [roots.map((i) => byNode[i]), ...cards.map((c) => c.children)]
    .filter((list) => list.length > 1)
    .map((list) => [...list].sort((a, b) => a.node.at - b.node.at))
    .sort((a, b) => a[0].node.at - b[0].node.at)
  return {
    cards,
    forks,
    links,
    edges,
    byNode,
    roots,
    width: Math.max(1, ...cards.map((c) => c.col + 1)) * 158,
    height: Math.max(1, count) * 126
  }
}
