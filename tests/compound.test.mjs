import assert from 'node:assert/strict'
import test from 'node:test'
import { compoundLayout, frameViewport, minFrameScale } from '../src/client/compound.js'
import { compoundRoutes, routeLabels, deferredSettings } from '../src/client/compoundRoutes.js'
import { frameOverview } from '../src/client/frameBridges.js'
import { frame } from '../src/client/network.js'

const build = (refs, rows) => {
  const f = frame(
    {
      nodes: refs.map((ref) => ({ ref, name: '同名', at: 0 })),
      records: rows.map(([from, to, label, layer = '关系', membership = false]) => ({
        at: 1,
        from,
        to,
        layer,
        label,
        membership
      }))
    },
    1
  )
  return [[...f.nodes.values()], [...f.edges.values()]]
}

const [a, b, c, d] = Array.from({ length: 4 }, (_, i) => 'faction:' + i)
const p = 'character:p',
  q = 'character:q',
  x = 'object:x',
  y = 'lore:y'
const small = build(
  [a, b, c, d, p, q, x, y],
  [
    [p, a, '使者', '任职'],
    [p, b, '顾问', '关系', true],
    [p, c, '谈判'],
    [q, a, '谈判'],
    [x, b, '传闻', '提及'],
    [p, q, '对手'],
    [b, a, '合作'],
    [c, b, '分部', '关系', true],
    [d, c, '支队', '关系', true],
    [y, x, '约束']
  ]
)

function verifyBoxes(layout, nodes) {
  assert.equal(layout.nodes.size, nodes.length)
  assert.equal(new Set(layout.boxes.map((b) => b.key)).size, layout.boxes.length)
  const entities = [...layout.nodes.values()]
  const frames = layout.boxes.filter((b) => b.ref)
  assert.equal(new Set(frames.map((b) => b.ref)).size, frames.length)
  for (const area of layout.areas) {
    const box = area.box
    assert.ok(area.y > box.y && area.y + area.h < box.y + box.h)
    assert.ok(area.x >= box.x && area.x + area.w <= box.x + box.w)
    const inside = entities.filter(
      (n) =>
        n.box === box &&
        !n.header &&
        n.x >= area.x &&
        n.x + n.w <= area.x + area.w &&
        n.y >= area.y + 24 &&
        n.y + n.h <= area.y + area.h
    )
    assert.equal(inside.length, area.count)
    for (const n of inside) {
      assert.equal(n.role.parent, box.ref)
      assert.equal(n.role.member, area.kind === 'member')
      if (!n.role.member && area.kind !== 'related')
        assert.equal(n.kind, area.kind === 'held' ? 'object' : area.kind)
    }
    for (const other of layout.areas)
      if (area !== other && other.box === box)
        assert.ok(
          area.x + area.w <= other.x ||
            other.x + other.w <= area.x ||
            area.y + area.h <= other.y ||
            other.y + other.h <= area.y
        )
  }
  for (const { ref } of nodes) {
    const n = layout.nodes.get(ref)
    assert.ok(n.x >= n.box.x && n.y >= n.box.y)
    assert.ok(n.x + n.w <= n.box.x + n.box.w && n.y + n.h <= n.box.y + n.box.h)
    for (const m of layout.nodes.values()) {
      if (n !== m) assert.ok(n.x + n.w <= m.x || m.x + m.w <= n.x || n.y + n.h <= m.y || m.y + m.h <= n.y)
    }
  }
  for (const b of layout.boxes) {
    assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= layout.w && b.y + b.h <= layout.h)
    if (b.depth) {
      const ref = layout.nodes.get(b.ref).role.parent
      assert.ok(
        layout.boxes.some(
          (parent) =>
            parent.ref === ref &&
            parent.depth === b.depth - 1 &&
            b.x > parent.x &&
            b.y > parent.y &&
            b.x + b.w < parent.x + parent.w &&
            b.y + b.h < parent.y + parent.h
        )
      )
    }
  }
}

test('the faction layout places each entity once, marks explicit memberships, and never groups on mentions', () => {
  const l = compoundLayout(...small)
  verifyBoxes(l, small[0])
  assert.equal(l.nodes.get(p).affiliations, 2)
  assert.equal(l.nodes.get(p).role.member, true)
  assert.equal(l.nodes.get(q).role.member, false)
  assert.equal(l.nodes.get(q).box.ref, a)
  assert.equal(l.nodes.get(x).role, undefined)
  assert.equal(l.nodes.get(c).box.depth, 1)
  assert.equal(l.nodes.get(d).box.depth, 2)
  const strict = compoundLayout(...small, { strict: true })
  assert.equal(strict.nodes.get(q).role, undefined)
  assert.equal(strict.nodes.get(p).role.member, true)
  const typed = compoundLayout(...small, { byType: true })
  verifyBoxes(typed, small[0])
  assert.ok([...typed.nodes.values()].every((n) => n.kind === n.box.kind && !n.role))
  assert.equal(typed.nodes.get(p).affiliations, 2)
})

test('overlapping, cyclic and excessively deep faction trees keep all their endpoints', () => {
  for (const rows of [
    [
      [a, b],
      [b, c],
      [c, a]
    ],
    [
      [a, b],
      [a, c]
    ],
    [
      [a, b],
      [b, c],
      [c, d]
    ]
  ]) {
    const data = build(
      [a, b, c, d],
      rows.map(([from, to]) => [from, to, '分部', '关系', true])
    )
    const l = compoundLayout(...data)
    verifyBoxes(l, data[0])
    assert.equal(l.nodes.get(a).box.depth, 0)
    assert.equal(l.boxes.length, 4)
  }
  assert.equal(compoundLayout([], []).nodes.size, 0)
})

function crowded() {
  const refs = []
  const rows = []
  for (let i = 0; i < 96; i++) {
    const org = 'faction:' + (i % 16)
    const kind = ['character', 'character', 'character', 'lore', 'object', 'location', 'thread'][i % 7]
    const id = kind + ':' + i
    if (i < 16) refs.push(org)
    refs.push(id)
    rows.push([id, org, '联系', '关系', i % 7 === 0])
    if (i > 0) rows.push([id, refs[i - 1], '合作'], [id, 'faction:' + ((i + 1) % 16), '提及', '提及'])
  }
  return build(refs, rows)
}

test('balanced grids preserve the frame order across snapshots and keep compact and type layouts legible', () => {
  const data = crowded()
  for (const compact of [false, true])
    for (const byType of [false, true]) {
      const layout = compoundLayout(...data, { compact, byType })
      verifyBoxes(layout, data[0])
      if (compact) assert.ok(layout.columns <= 2)
      if (byType) {
        assert.equal(layout.boxes.length, new Set(data[0].map((n) => n.ref.split(':')[0])).size)
        assert.ok(layout.boxes.some((b) => b.span > 1))
        assert.equal(layout.areas.length, 0)
      }
      assert.deepEqual(compoundLayout(...data, { byType, compact, previous: layout.order }), layout)
      const frozen = [...layout.order].reverse()
      assert.deepEqual(compoundLayout(...data, { byType, compact, previous: frozen }).order, frozen)
      assert.deepEqual(compoundLayout(...data, { byType, compact }), layout)
    }
})

test('automatic columns fit the actual panel, including intermediate widths and the side inspector', () => {
  const data = crowded()
  for (const width of [
    239, 286, 323, 333, 460, 469, 470, 540, 635, 660, 664, 790, 815, 960, 1084, 1190, 1269, 1370, 1520
  ]) {
    const size = frameViewport(width)
    const l = compoundLayout(...data, size)
    assert.ok(l.w * minFrameScale <= width, 'chart spills out of ' + width)
    if (width === 664) assert.equal(l.columns, 3)
  }
})

function verifyWires(layout, edges, expectLabels = true) {
  const wires = compoundRoutes(layout, edges)
  assert.equal(wires.length, edges.length)
  assert.deepEqual(new Set(wires.map((w) => w.edge.key)), new Set(edges.map((e) => e.key)))
  const titles = layout.areas.map((a) => ({ ref: 'section ' + a.key, x: a.x + 15, y: a.y + 3, w: 65, h: 16 }))
  for (const b of layout.boxes.filter((b) => b.ref && b.span > 1))
    titles.push({ ref: 'counts ' + b.key, x: b.x + b.w - b.cell + 8, y: b.y + 5, w: b.cell - 18, h: 24 })
  const obstacles = [...layout.nodes.values(), ...titles]
  for (const w of wires) {
    assert.ok(w.d.startsWith('M') && !w.d.includes('NaN'))
    for (const [n, [x, y]] of [
      [w.a, w.points[0]],
      [w.b, w.points.at(-1)]
    ]) {
      assert.ok(x === n.x || x === n.x + n.w)
      assert.ok(y > n.y && y < n.y + n.h)
    }
    w.points.slice(1).forEach(([x, y], i) => {
      const [px, py] = w.points[i]
      assert.ok(x === px || y === py)
      assert.ok(x >= 0 && y >= 0 && x <= layout.w && y <= layout.h)
      for (const n of obstacles) {
        assert.ok(
          Math.min(px, x) >= n.x + n.w ||
            Math.max(px, x) <= n.x ||
            Math.min(py, y) >= n.y + n.h ||
            Math.max(py, y) <= n.y,
          'a run crosses ' + n.ref
        )
      }
    })
  }
  let labels = routeLabels(layout, wires)
  if (expectLabels && !labels.size) {
    // Dense columns may have no clear lanes until a relationship is emphasized.
    labels = routeLabels(layout, wires, true)
    assert.ok(labels.size > 0)
  }
  const rects = layout.boxes.map((b) => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h }))
  for (const { rect: r } of labels.values()) {
    assert.ok(rects.every((b) => r.x0 > b.x1 || r.x1 < b.x0 || r.y1 < b.y0 || r.y0 > b.y1))
    rects.push(r)
  }
  return wires
}

test('routing keeps mixed links, both directions and internal links on the same diagram', () => {
  const data = build(
    small[0].map((n) => n.ref),
    [
      [q, p, '伙伴'],
      [p, q, '暗中调查'],
      [a, b, '合作'],
      [p, a, '议员', '任职'],
      [q, a, '议员', '任职'],
      [p, b, '观察员', '任职'],
      [q, x, '持有'],
      [x, y, '提及', '提及']
    ]
  )
  const wires = verifyWires(compoundLayout(...data), data[1])
  assert.equal(wires.filter((w) => w.internal).length, 2)
  assert.equal(wires.filter((w) => w.kind === 'member').length, 3)
  const people = wires.find((w) => w.kind === 'people')
  assert.ok(people.back && people.forward && !people.internal)
  assert.ok(wires.some((w) => w.kind === 'hint' && !w.back && !w.forward))
  assert.ok(wires.some((w) => w.kind === 'groups'))
  assert.ok(wires.some((w) => w.kind === 'object'))
  const reversed = { ...data[1][0], current: [data[1][0].current[1]] }
  const [route] = compoundRoutes(compoundLayout(...data), [reversed])
  assert.ok(route.back && !route.forward)
})

test('orthogonal runs and their labels avoid unrelated badges in dense, nested and narrow diagrams', () => {
  for (const data of [small, crowded()])
    for (const opts of [
      {},
      { compact: true },
      { slim: true },
      { slim: true, byType: true },
      { wide: true },
      { strict: true },
      { byType: true },
      { byType: true, compact: true }
    ]) {
      const l = compoundLayout(...data, opts)
      verifyWires(l, data[1])
    }
})

test('a single faction has one outline and typed areas, even with many contacts', () => {
  for (const size of [0, 1, 8, 9, 17, 42, 83]) {
    const contacts = Array.from(
      { length: size },
      (_, i) => ['object', 'location', 'character', 'lore'][i % 4] + ':' + i
    )
    const data = build(
      [a, ...contacts],
      contacts.map((id, i) => (i % 2 ? [id, a, '借阅'] : [a, id, '登记']))
    )
    const l = compoundLayout(...data, frameViewport(1373))
    const boxes = l.boxes.filter((b) => b.ref === a)
    verifyBoxes(l, data[0])
    assert.equal(boxes.length, 1)
    assert.equal(new Set(l.order).size, l.order.length)
    assert.equal([...l.nodes.values()].filter((n) => n.header).length, 1)
    assert.equal(l.areas.length, Math.min(size, 4))
    assert.equal(
      l.areas.reduce((sum, b) => sum + b.count, 0),
      size
    )
    assert.equal(boxes[0].affiliated, 0)
    assert.equal(boxes[0].contacts, size)
    assert.ok(contacts.every((id) => l.nodes.get(id).role.member === false && l.nodes.get(id).box.ref === a))
    const wires = verifyWires(l, data[1], false)
    assert.ok(wires.every((w) => w.internal && w.forward !== w.back && w.kind !== 'member'))
    if (size > 8) {
      assert.ok(boxes[0].span > 1)
      const strict = compoundLayout(...data, { strict: true })
      assert.equal(strict.boxes.filter((b) => b.ref === a).length, 1)
      assert.ok(contacts.every((id) => !strict.nodes.get(id).role))
      verifyWires(strict, data[1], false)
    }
  }
})

test('dense factions reflow to the available width without dropping any edges or reordering on replay', () => {
  const people = Array.from({ length: 42 }, (_, i) => 'character:p' + i)
  const objects = Array.from({ length: 46 }, (_, i) => 'object:o' + i)
  const lore = Array.from({ length: 15 }, (_, i) => 'lore:l' + i)
  const data = build(
    [a, ...people, ...objects, ...lore],
    [
      ...people.map((id, i) => [id, a, '往来', '关系', i % 3 === 0]),
      ...objects.flatMap((id, i) => [
        [id, people[i % people.length], '登记'],
        [id, lore[i % lore.length], '受约束'],
        [id, people[(i + 5) % people.length], '转交']
      ]),
      ...lore.flatMap((id, i) => people.slice(i, i + 8).map((person) => [person, id, '得知']))
    ]
  )
  const [nodes, edges] = data
  assert.equal(edges.length, 300)
  for (const width of [239, 332, 468, 470, 613, 780, 985, 1100, 1373, 1520]) {
    const opts = frameViewport(width)
    const l = compoundLayout(...data, opts)
    verifyBoxes(l, nodes)
    assert.ok(l.w * minFrameScale <= width)
    assert.equal(l.boxes.length, 3)
    assert.deepEqual(
      l.areas.map((b) => b.kind),
      ['member', 'character']
    )
    assert.equal(l.boxes[0].affiliated, 14)
    assert.equal(l.boxes[0].contacts, 28)
    if (width === 332) assert.equal(l.boxes[0].span, 2)
    assert.equal(l.order[0], a)
    if (width === 1373) {
      assert.equal(l.rows.length, 2)
      assert.ok(l.h * minFrameScale <= 637)
    }
    const grouped = [...l.nodes.values()].filter((n) => n.role)
    assert.equal(grouped.length, 42)
    assert.ok(grouped.slice(0, 14).every((n) => n.role.member))
    const wires = verifyWires(l, edges, false)
    assert.equal(wires.filter((w) => w.internal).length, 42)
    assert.equal(wires.filter((w) => w.kind === 'member').length, 14)
    const held = wires.find((w) => w.kind === 'object')
    const deferred = deferredSettings(wires, new Map([[held.edge.key, '变更']]), nodes.length)
    const overview = verifyOverview(l, wires, new Map([[held.edge.key, '变更']]))
    assert.equal(overview.bridges.length, 3)
    assert.deepEqual(
      overview.bridges.map((g) => g.wires.length),
      [120, 91, 46]
    )
    assert.equal(deferred.size, 257)
    assert.ok(!deferred.has(held))
    assert.ok([...deferred].every((w) => !w.internal && (w.kind === 'lore' || w.kind === 'object')))
    assert.deepEqual(
      compoundLayout(nodes, edges.slice().reverse(), { ...opts, previous: l.order }).order,
      l.order
    )
  }
})

test('a large nested department remains a single box with its own header and shared rails', () => {
  const crew = Array.from({ length: 85 }, (_, i) => 'character:crew' + i)
  const data = build(
    [a, b, c, d, ...crew],
    [
      [b, a, '站', '关系', true],
      [c, b, '队', '关系', true],
      [d, a, '站', '关系', true],
      ...crew.map((id, i) => [id, i < 11 ? a : i < 22 ? b : i < 75 ? c : d, '任职', '任职']),
      [crew[0], d, '顾问', '关系', true],
      [crew[55], crew[18], '伙伴'],
      [crew[75], c, '查访']
    ]
  )
  for (const width of [239, 332, 613, 850, 1373]) {
    const l = compoundLayout(...data, frameViewport(width))
    verifyBoxes(l, data[0])
    assert.equal(l.nodes.get(crew[0]).affiliations, 2)
    assert.equal(l.nodes.get(c).box.depth, 2)
    assert.equal(new Set(l.boxes.map((box) => box.key)).size, l.boxes.length)
    assert.equal(l.boxes.length, 4)
    const wires = verifyWires(l, data[1], false)
    const department = l.nodes.get(c).box
    assert.equal(department.count, 53)
    const branches = wires.filter((w) => w.internal && w.a.box === department && w.b.box === department)
    assert.equal(branches.length, 53)
    if (width >= 332) {
      assert.ok(department.span > 1)
      const sameColumn = branches.filter((w) => (w.a.ref === c ? w.b : w.a).col === department.col + 1)
      assert.ok(sameColumn.length > 1)
      const rail = (w) => (w.a.ref === c ? w.points : w.points.slice().reverse())[1]
      for (const w of sameColumn) assert.deepEqual(rail(w), rail(sameColumn[0]))
    }
  }
})

test('ambiguity, sole holdings and separate semantic layers do not imply membership', () => {
  const site = 'location:dock',
    line = 'thread:arc',
    z = 'object:note'
  const extras = ['object:1', 'object:2', 'object:3']
  const data = build(
    [a, b, c, p, q, x, y, z, site, line, ...extras],
    [
      ...extras.map((id) => [a, id, '鉴定']),
      [p, a, '学员', '关系', true],
      [q, a, '交易'],
      [b, q, '交易'],
      [c, a, '下属', '关系', true],
      [a, x, '保管'],
      [a, z, '持有', '持有'],
      [site, a, '所在'],
      [a, y, '记录'],
      [line, a, '调查'],
      [p, site, '位于', '位置'],
      [y, x, '适用'],
      [p, x, '持有'],
      [q, x, '提及', '提及']
    ]
  )
  const l = compoundLayout(...data, frameViewport(1373))
  verifyBoxes(l, data[0])
  assert.equal(l.nodes.get(q).role, undefined)
  assert.equal(l.nodes.get(q).box.ref, undefined)
  assert.equal(l.nodes.get(c).box.depth, 1)
  assert.equal(l.boxes.find((t) => t.ref === a).affiliated, 2)
  assert.deepEqual(
    l.areas.map((t) => t.kind),
    ['member', 'held', 'location', 'object', 'lore', 'thread']
  )
  const wires = verifyWires(l, data[1], false)
  assert.equal(wires.filter((t) => t.kind === 'state').length, 2)
  assert.equal(wires.filter((t) => t.kind === 'member').length, 2)
  assert.equal(wires.filter((t) => t.kind === 'lore').length, 2)
  assert.equal(wires.filter((t) => t.kind === 'object').length, 5)
  assert.equal(wires.filter((t) => t.kind === 'thread').length, 1)
  assert.equal(wires.filter((t) => t.kind === 'location').length, 1)
  assert.equal(wires.filter((t) => t.kind === 'hint').length, 1)
  assert.equal(wires.filter((t) => t.kind === 'contact').length, 2)
  const strict = compoundLayout(...data, { strict: true })
  verifyBoxes(strict, data[0])
  assert.ok(strict.areas.every((t) => t.kind === 'member'))
  assert.equal(strict.nodes.get(z).role, undefined)
  verifyWires(strict, data[1], false)
})

function verifyOverview(layout, wires, changed = new Map()) {
  const out = frameOverview(layout, wires, changed)
  const cross = (w) => w.a.box.root !== w.b.box.root
  const represented = out.bridges.flatMap((b) => b.wires)
  assert.equal(
    new Set(represented).size,
    represented.length,
    'each summarized pair belongs to just one group'
  )
  assert.deepEqual(new Set(represented), new Set([...out.deferred].filter(cross)))
  for (const w of out.deferred) {
    assert.ok(!w.edge.hint && !changed.has(w.edge.key))
    assert.ok(!['state', 'member', 'groups', 'contact', 'people'].includes(w.kind))
  }
  const boxes = layout.boxes.filter((b) => !b.depth)
  const blocked = (r) => boxes.some((b) => r.x0 < b.x + b.w && r.x1 > b.x && r.y0 < b.y + b.h && r.y1 > b.y)
  const badges = []
  for (const bridge of out.bridges) {
    const { start, end, points, badge } = bridge
    assert.equal(start.depth, 0)
    assert.equal(end.depth, 0)
    assert.notEqual(start, end)
    assert.equal(bridge.forward + bridge.back + bridge.both, bridge.wires.length)
    assert.ok(!blocked(badge.bounds))
    assert.ok(
      badge.bounds.x0 >= 0 &&
        badge.bounds.x1 <= layout.w &&
        badge.bounds.y0 >= 0 &&
        badge.bounds.y1 <= layout.h
    )
    for (const r of badges)
      assert.ok(
        r.x0 > badge.bounds.x1 || r.x1 < badge.bounds.x0 || r.y0 > badge.bounds.y1 || r.y1 < badge.bounds.y0
      )
    for (const other of out.bridges) {
      if (other === bridge) continue
      const r = badge.bounds
      other.points.slice(1).forEach(([x, y], i) => {
        const [u, v] = other.points[i]
        assert.ok(
          Math.min(x, u) >= r.x1 || Math.max(x, u) <= r.x0 || Math.min(y, v) >= r.y1 || Math.max(y, v) <= r.y0
        )
      })
    }
    badges.push(badge.bounds)
    for (const [b, [x, y]] of [
      [start, points[0]],
      [end, points.at(-1)]
    ]) {
      assert.ok(
        x === b.x || x === b.x + b.w
          ? y >= b.y && y <= b.y + b.h
          : (y === b.y || y === b.y + b.h) && x >= b.x && x <= b.x + b.w
      )
    }
    for (const [i, [x, y]] of points.slice(1).entries()) {
      const [u, v] = points[i]
      assert.ok(x === u || y === v)
      assert.ok(x >= 0 && y >= 0 && x <= layout.w && y <= layout.h)
      assert.ok(!blocked({ x0: Math.min(x, u), x1: Math.max(x, u), y0: Math.min(y, v), y1: Math.max(y, v) }))
    }
  }
  return out
}

test('outer-frame bridges count both directions once per pair, including nested departments', () => {
  const crew = Array.from({ length: 10 }, (_, i) => 'character:crew' + i)
  const items = Array.from({ length: 12 }, (_, i) => 'object:gear' + i)
  const data = build(
    [a, b, c, y, ...crew, ...items],
    [
      [b, a, '直属', '关系', true],
      [c, b, '分部', '关系', true],
      ...crew.map((id) => [id, c, '任职', '任职']),
      ...crew.flatMap((id, i) => items.map((it) => (i < 7 ? [id, it, '申领'] : [it, id, '送交']))),
      [items[0], crew[1], '交还'],
      [crew[0], items[0], '持有', '持有'],
      [y, crew[1], '例外'],
      [y, crew[2], '例外'],
      [y, crew[3], '例外'],
      [y, crew[4], '待核', '提及'],
      [items[0], items[3], '适配']
    ]
  )
  for (const width of [239, 332, 613, 984, 1373]) {
    const layout = compoundLayout(...data, frameViewport(width))
    const wires = compoundRoutes(layout, data[1])
    const changed = new Map([
      [wires.find((w) => w.a.ref === crew[2] && w.b.ref === items[0]).edge.key, '变更']
    ])
    const { bridges, deferred } = verifyOverview(layout, wires, changed)
    assert.equal(bridges.length, 1)
    assert.equal(bridges[0].wires.length, 118)
    assert.equal(bridges[0].both, 1)
    const { start, end, forward, back } = bridges[0]
    assert.deepEqual(new Set([start.key, end.key]), new Set([a, 'object']))
    assert.equal(start.key === a ? forward : back, 81)
    assert.equal(start.key === a ? back : forward, 36)
    assert.equal(deferred.size, 119, 'one internal setting pair stays on demand')
    assert.ok(wires.filter((w) => w.a.ref === y || w.b.ref === y).every((w) => !deferred.has(w)))
    assert.equal(layout.nodes.get(crew[5]).box.depth, 2)
  }
})

test('small maps stay literal, even when the same two frames have many contacts', () => {
  const people = Array.from({ length: 8 }, (_, i) => 'character:crew' + i)
  const rules = Array.from({ length: 10 }, (_, i) => 'lore:rule' + i)
  const data = build(
    [a, ...people, ...rules],
    [...people.map((p) => [p, a, '成员', '任职']), ...people.flatMap((p) => rules.map((r) => [r, p, '限制']))]
  )
  const field = compoundLayout(...data)
  const result = verifyOverview(field, compoundRoutes(field, data[1]))
  assert.equal(result.deferred.size, 0)
  assert.equal(result.bridges.length, 0)
})
