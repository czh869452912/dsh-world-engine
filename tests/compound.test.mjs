import assert from 'node:assert/strict'
import test from 'node:test'
import { compoundLayout, frameViewport, minFrameScale } from '../src/client/compound.js'
import { compoundRoutes, routeLabels } from '../src/client/compoundRoutes.js'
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
      const parent = layout.nodes.get(layout.nodes.get(b.ref).role.parent).box
      assert.ok(
        b.x > parent.x && b.y > parent.y && b.x + b.w < parent.x + parent.w && b.y + b.h < parent.y + parent.h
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
      if (byType) assert.ok(layout.boxes.every((b) => b.count <= 8))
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

function verifyWires(layout, edges) {
  const wires = compoundRoutes(layout, edges)
  assert.equal(wires.length, edges.length)
  assert.deepEqual(new Set(wires.map((w) => w.edge.key)), new Set(edges.map((e) => e.key)))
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
      for (const n of layout.nodes.values()) {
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
  const labels = routeLabels(layout, wires)
  assert.ok(labels.size > 0)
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
  assert.ok(wires.some((w) => w.kind === 'other'))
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
