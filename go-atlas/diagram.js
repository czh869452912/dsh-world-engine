import { arrange } from '../src/client/network.js'
import { groupLayout, neighborhoods, relationKind } from '../src/client/clusters.js'
import { compoundLayout, frameViewport } from '../src/client/compound.js'
import { compoundRoutes, routeLabels } from '../src/client/compoundRoutes.js'
import { wireLabels, wireRoutes } from '../src/client/freeRoutes.js'
import { symbols, tones, short } from '../src/client/networkMarks.js'
import { areaLabels, titleOf, toneOf, ink } from '../src/client/wireLegend.js'

export const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
export const svg = (name, attrs = {}, text) => {
  const out = document.createElementNS('http://www.w3.org/2000/svg', name)
  for (const [key, value] of Object.entries(attrs)) if (value != null) out.setAttribute(key, value)
  if (text != null) out.textContent = text
  return out
}
const move = (x, y) => 'translate(' + x + ' ' + y + ')'
const glyphs = { ...symbols, event: '◆', record: '■' }
const colors = { ...tones, event: 'accent', record: 'blue' }
export const glyph = (n) => glyphs[n.kind] || '■'
export const color = (n) => ink(colors[n.kind] || 'mute')
export const nodeName = (n) => [n.name, n.type, n.mark].filter(Boolean).join('，')
// Keep the identifying noun in e.g. 持有 · 海图 and 持有 · 快艇.
// The full, unabridged title is always used by the inspector and screen reader.
export function condensed(text, limit) {
  const title = text.replace(/\s*([·→])\s*/gu, '$1')
  const letters = Array.from(title)
  if (letters.length <= limit || limit < 4) return short(title, limit)
  const tail = Math.min(4, Math.floor((limit - 1) / 2))
  return letters.slice(0, limit - tail - 1).join('') + '…' + letters.slice(-tail).join('')
}

export function badgeLines(n, capacity) {
  const title = n.name.replace(/\s*([·→])\s*/gu, '$1')
  if ((n.kind !== 'event' && n.kind !== 'record') || Array.from(title).length <= capacity)
    return [condensed(title, capacity)]
  const letters = Array.from(condensed(title, capacity * 2))
  const middle = Math.ceil(letters.length / 2)
  return [letters.slice(0, middle).join(''), letters.slice(middle).join('')]
}
export const press = (label, selected) => ({
  role: 'button',
  tabindex: 0,
  'aria-label': label,
  'aria-pressed': selected
})

// Android WebView can retarget a synthesized touch click after opening
// the inspector resizes the chart. Click coordinates round to whole pixels.
export function repeatsTap(recent, hit, event) {
  if (!recent || event.timeStamp - recent.time >= 350) return false
  if (recent.hit && recent.hit.node === hit.node && recent.hit.wire === hit.wire) return true
  return (
    (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents === true) &&
    Math.abs(event.clientX - recent.x) <= 1 &&
    Math.abs(event.clientY - recent.y) <= 1
  )
}

export const wireName = (edge) => titleOf({ edge, a: edge.a, b: edge.b })

// Give the desktop layout engines synthetic typed references. The actual
// book keys and the evidence index never leave the host.
export function networkModel(data) {
  const entities = data.layer === 'relations' || data.layer === 'groups'
  const nodes = data.nodes.map((node, i) => ({
    ...node,
    i,
    ref: node.kind + ':' + (data.keys?.[i] ?? i)
  }))
  if (data.layer === 'lines') {
    const hub = nodes.find((n) => n.active && !n.context) ?? nodes.find((n) => !n.context)
    return { nodes, edges: [], lines: true, hub: data.ruler?.index ?? hub?.i ?? 0, auto: 'lines' }
  }
  const pairs = new Map()
  data.edges.forEach((record, i) => {
    const { a, b, layer, mark } = record
    const key = Math.min(a, b) + '/' + Math.max(a, b)
    const from = nodes[a].ref,
      to = nodes[b].ref
    if (!pairs.has(key))
      pairs.set(key, {
        key,
        from,
        to,
        a: nodes[a],
        b: nodes[b],
        i,
        mark,
        current: [],
        hint: entities && layer === '提及'
      })
    pairs.get(key).current.push({ ...record, from, to })
  })
  const edges = [...pairs.values()]
  for (const edge of edges) edge.kind = relationKind(edge)
  const dense = nodes.length > 15 || edges.length > 20
  const factions = nodes.some((n) => n.kind === 'faction')
  const events = data.layer === 'events'
  const auto = events
    ? 'dial'
    : entities && (dense || data.layer === 'groups')
      ? factions
        ? 'factions'
        : 'types'
      : 'graph'
  return {
    nodes,
    edges,
    entities,
    events,
    hub: 0,
    dense,
    factions,
    auto,
    query: data.query,
    center: data.focus && nodes[0]?.ref
  }
}

export function layoutMap(model, width, display, previous) {
  const { nodes, edges, center, entities } = model
  const narrow = width < 480
  const view = !center && entities ? (display === 'auto' ? model.auto : display) : 'graph'
  if (view !== 'graph') {
    const field = compoundLayout(nodes, edges, { ...frameViewport(width), byType: view === 'types' })
    return { field, view, wires: compoundRoutes(field, edges), framed: true }
  }
  const sectors = entities && !center && neighborhoods(nodes, edges)
  const field = sectors ? groupLayout(sectors, narrow) : arrange(nodes, edges, center || '', previous, narrow)
  const routes = wireRoutes(field, edges)
  const wires = edges.map((edge) => ({
    edge,
    kind: edge.kind,
    a: field.nodes.get(edge.from),
    b: field.nodes.get(edge.to),
    route: routes.get(edge.key)
  }))
  return { field, view, wires, framed: false }
}

// Use the same visual vocabulary as the workbench. A phone has one
// generous tap target per badge, with secondary actions in the inspector.
function frames(scene, field, nodes) {
  for (const box of field.boxes || []) {
    const { x, y, w, h, ref, count, kind, span } = box
    const tone = ink(tones[kind])
    const group = svg('g', { transform: move(x, y), 'data-box': kind })
    group.append(
      svg('rect', {
        width: w,
        height: h,
        rx: 9,
        fill: ink('card'),
        stroke: tone,
        'stroke-width': ref ? 1.65 : 1,
        'stroke-opacity': ref ? 0.77 : 0.53,
        'stroke-dasharray': ref ? null : '4 3'
      }),
      svg('rect', { width: w, height: h, rx: 9, fill: tone, 'fill-opacity': ref ? 0.042 : 0.023 })
    )
    if (ref) {
      group.append(svg('rect', { x: 1, y: 1, width: w - 2, height: 34, rx: 7, fill: tone, opacity: 0.065 }))
      if (span > 1)
        group.append(
          svg(
            'text',
            {
              x: w - 12,
              y: 23,
              'text-anchor': 'end',
              fill: tone,
              'font-size': 12
            },
            '隶属 ' + box.affiliated + (box.contacts ? '　关联 ' + box.contacts : '')
          )
        )
    } else {
      group.append(
        svg(
          'text',
          { x: 13, y: 23, fill: tone, 'font-size': 14, 'font-weight': 650 },
          nodes.find((n) => n.kind === kind)?.type || ''
        ),
        svg('text', { x: w - 12, y: 23, fill: ink('mute'), 'text-anchor': 'end', 'font-size': 12 }, count)
      )
    }
    scene.append(group)
  }
  for (const { x, y, w, h, kind, count } of field.areas || []) {
    const tone = toneOf(
      { member: 'member', held: 'state', related: 'other', character: 'contact' }[kind] || kind
    )
    const group = svg('g', { transform: move(x, y), 'data-area': kind, fill: tone, 'font-size': 12 })
    group.append(
      svg('rect', {
        x: 9,
        y: 1,
        width: w - 15,
        height: h - 1,
        rx: 6,
        stroke: tone,
        'stroke-opacity': kind === 'member' ? 0.63 : 0.32,
        'fill-opacity': kind === 'member' ? 0.075 : 0.025,
        'stroke-dasharray': kind === 'member' ? null : '3 3'
      }),
      svg('text', { x: 17, y: 17, 'font-weight': 650 }, areaLabels[kind]),
      svg('text', { x: w - 14, y: 17, 'text-anchor': 'end' }, count)
    )
    scene.append(group)
  }
  for (const [i, f] of (field.frames || []).entries()) {
    const w = f.width - 10,
      h = f.height - 10
    const group = svg('g', { transform: move(f.left + 5, f.top + 5) })
    group.append(
      svg('rect', { width: w, height: h, stroke: ink('edge'), fill: ink('wash') }),
      svg('path', {
        d: 'M0 12V0H12M' + (w - 12) + ' ' + h + 'h12v-12',
        stroke: ink('org'),
        fill: 'none',
        'stroke-width': 2
      })
    )
    if (!f.small)
      group.append(
        svg(
          'text',
          {
            x: w / 2,
            y: 20,
            'font-size': 11,
            'font-family': 'var(--mono)',
            'text-anchor': 'middle',
            fill: ink('org')
          },
          'SECTOR / ' + String(i + 1).padStart(2, '0')
        )
      )
    scene.append(group)
  }
}

function badge(n, box, active, lit, dim) {
  const tone = color(n)
  const { w = 96, h = 32, header, role, affiliations } = box
  const x = box.x + (box.w ? w / 2 : 0),
    y = box.y + (box.h ? h / 2 : 0)
  const group = svg('g', {
    'data-node': n.i,
    'data-kind': n.kind,
    ...press(nodeName(n), active),
    transform: move(x, y),
    opacity: dim ? 0.36 : 1
  })
  const hot = !!n.mark
  const width = w < 106 ? 0 : role ? Math.min(47, Math.max(26, 10 + Array.from(role.label).length * 11)) : 0
  const compact = (n.kind === 'event' || n.kind === 'record') && Array.from(n.name).length > 5
  const size = header ? 14 : compact ? 12 : 13
  const capacity = Math.max(2, Math.floor((w - 23 - width) / size))
  const rows = badgeLines(n, capacity)
  group.append(
    svg('title', {}, [nodeName(n), role?.label].filter(Boolean).join(' · ')),
    svg('rect', { x: -w / 2, y: -21, width: w, height: 42, fill: 'transparent' }),
    svg('rect', {
      x: -w / 2,
      y: -h / 2,
      width: w,
      height: h,
      class: 'badge',
      rx: n.kind === 'faction' ? 2 : box.w ? 6 : 9,
      stroke: active ? ink('ink') : hot ? ink('accent') : tone,
      'stroke-opacity': box.w && !hot && !active && !header ? 0.6 : 1,
      'stroke-width': active || hot ? 2 : 1.1,
      fill: active || lit ? ink('focus-fill') : ink('card')
    }),
    svg('text', { x: -w / 2 + 12, y: 4, fill: tone, 'text-anchor': 'middle', 'font-size': 12 }, glyph(n)),
    ...rows.map((name, i) =>
      svg(
        'text',
        {
          x: 7 - width / 2,
          y: size * 0.34 + (rows.length > 1 ? (i - 0.5) * 13 : 0),
          fill: ink('ink'),
          'text-anchor': 'middle',
          'font-weight': 630,
          'font-size': size,
          class: 'nodeLabel'
        },
        name
      )
    )
  )
  if (width) {
    const left = w / 2 - width
    const hue = toneOf(role.kind)
    const tag = affiliations > 1 ? '◆' + affiliations : role.label
    group.append(
      svg('rect', { x: left, y: -10, width: width - 4, height: 20, rx: 3, fill: hue, opacity: 0.11 }),
      svg(
        'text',
        { x: left + width / 2 - 2, y: 4, 'font-size': 11, 'text-anchor': 'middle', fill: hue },
        short(tag, Math.max(1, Math.floor((width - 6) / 11)))
      )
    )
  }
  if (hot) {
    const x = w / 2 - 4,
      y = -h / 2 + 2
    const mark = svg('g', { transform: move(x, y), 'data-change': n.mark })
    mark.append(
      svg('circle', { r: 6, fill: ink(n.mark === '新增' ? 'mark' : 'accent'), stroke: ink('card') }),
      svg('path', {
        d: n.mark === '新增' ? 'M-3 0H3M0 -3V3' : 'M-2.2 2.2L2.2 -2.2',
        stroke: ink('card'),
        'stroke-width': 1.5
      })
    )
    group.append(mark)
  }
  return group
}

function arrow([x, y], [other], fill) {
  const len = Math.sign(other - x) * Math.min(6, Math.abs(x - other))
  return svg('path', { d: 'M' + x + ' ' + y + 'l' + len + ' -3.2v6.4Z', fill })
}

export function renderMap(scene, model, layout, selected, picked, accent) {
  const { field, wires, framed } = layout
  const matches = wires.filter(({ edge }) =>
    picked
      ? edge === picked
      : selected >= 0
        ? edge.a.i === selected || edge.b.i === selected
        : accent && edge.kind === accent
  )
  const bright = new Set(matches)
  const lit = new Set(matches.flatMap(({ edge }) => [edge.a.i, edge.b.i]))
  if (selected >= 0) lit.add(selected)
  const labels = framed
    ? routeLabels(field, bright.size ? matches : wires, !!bright.size)
    : wireLabels(field, bright.size ? matches : wires, !!bright.size)
  const back = svg('g', { 'pointer-events': 'none' })
  frames(back, field, model.nodes)
  const lines = svg('g'),
    tags = svg('g'),
    cards = svg('g')
  for (const wire of [...wires].sort((a, b) => Number(bright.has(a)) - Number(bright.has(b)))) {
    const { edge, route, points, back, forward } = wire
    const active = bright.has(wire)
    const dim = lit.size && !active
    const tone = edge.mark
      ? ink('accent')
      : edge.hint
        ? ink('rule')
        : framed || model.dense
          ? toneOf(edge.kind)
          : ink('mark')
    const path = framed ? wire.d : route.path
    const group = svg('g', {
      'data-wire': edge.i,
      'data-kind': edge.kind,
      ...press(wireName(edge), picked === edge),
      opacity: dim ? 0.17 : edge.hint && !active ? 0.64 : 1
    })
    group.append(
      svg('title', {}, wireName(edge)),
      svg('path', { d: path, stroke: 'transparent', 'stroke-width': 22, fill: 'none' }),
      svg('path', {
        d: path,
        fill: 'none',
        stroke: picked === edge ? ink('ink') : tone,
        class: edge.mark ? 'edge amended' : 'edge',
        'stroke-dasharray': edge.hint ? '5 4' : null,
        'stroke-width': active ? 2.9 : edge.mark ? 2.35 : framed || model.dense ? 1.6 : 2
      })
    )
    if (back) group.append(arrow(points[0], points[1], tone))
    if (forward) group.append(arrow(points.at(-1), points.at(-2), tone))
    lines.append(group)
    const label = labels.get(edge.key)
    if (!label) continue
    const len = label.width ? Math.max(1, Math.floor((label.width - 3) / 11)) : 7
    const text = short(edge.current[0].label, len)
    const w = Math.max(30, Math.min(110, Array.from(text).length * 13 + 12))
    const caption = svg('g', { 'data-wire': edge.i, transform: move(label.x, label.y), 'aria-hidden': true })
    caption.append(
      svg('rect', { x: -w / 2, y: -13, width: w, height: 26, fill: 'transparent' }),
      svg(
        'text',
        {
          'text-anchor': 'middle',
          y: 4,
          'font-size': framed ? 11 : 12,
          class: 'edgeLabel',
          fill: framed || model.dense ? tone : ink('ink'),
          'font-weight': active ? 650 : 500
        },
        text
      )
    )
    tags.append(caption)
  }
  for (const n of model.nodes)
    cards.append(
      badge(n, field.nodes.get(n.ref), n.i === selected, !!picked && lit.has(n.i), lit.size && !lit.has(n.i))
    )
  scene.replaceChildren(back, lines, tags, cards)
}
