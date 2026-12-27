import { geometry, streamPath, traceTo } from '../src/client/lineGeometry.js'
import { short } from '../src/client/networkMarks.js'
import { press, svg } from './diagram.js'

const amber = 'var(--accent)',
  ice = 'var(--mark)',
  joint = 'var(--org)'
export const versionName = (n) => n.name + ' v' + n.revision + ' · T' + n.at

// Build contiguous runs. A gap in a filtered page must never invent a
// direct transition, or pair a later revision with a simultaneous chapter.
export function lineage(model, width, selected) {
  const lines = []
  let previous
  for (const n of model.nodes) {
    if (!previous || previous.line !== n.line || previous.revision + 1 !== n.revision) {
      lines.push({
        name: n.name,
        origin: {
          parents: n.parents,
          kind: n.revision === 1 ? n.origin : undefined,
          event: n.joint ?? n.ref
        },
        versions: []
      })
    }
    lines.at(-1).versions.push({ ...n, request: n.i, time: n.at })
    previous = n
  }
  const active = selected >= 0 ? selected : model.hub
  const map = geometry(lines, width, active)
  const trace = traceTo(map.tracks, active)
  const nodes = new Map()
  for (const n of map.nodes) {
    nodes.set(n.ref, { x: n.x - (n.setup ? 70 : 24), y: n.y - 30, w: 144, h: 60 })
  }
  // Fit the named points, trimming only the blank ends of the Web stage.
  // Small families can then stay visible even with the inspector open.
  const left = Math.min(...map.nodes.map((n) => n.x - (n.setup ? 72 : 30)))
  const right = Math.max(
    ...map.nodes.map((n) => n.x + (n.setup ? 72 : Array.from(n.name).length > 6 ? 130 : 99))
  )
  const top = Math.min(...map.nodes.map((n) => n.y - 34))
  const bottom = Math.max(...map.nodes.map((n) => n.y + 34))
  const bounds = {
    w: right - left,
    h: bottom - top,
    x: (map.w - right - left) / 2,
    y: (map.h - bottom - top) / 2
  }
  return { ...map, view: 'lines', active, trace, bounds, field: { w: map.w, h: map.h, nodes } }
}

function stream(from, to, tone, lit = false) {
  const g = svg('g', { stroke: tone, fill: 'none', 'stroke-linecap': 'round' })
  const path = (i, thickness, attrs = {}) =>
    g.append(svg('path', { d: streamPath(from, to, i), 'stroke-width': thickness, ...attrs }))
  if (lit) path(0, 6, { class: 'dwLightTrail', 'stroke-dasharray': '1 80', stroke: 'var(--flare)' })
  path(0, 11, { opacity: 0.065 })
  for (const i of [-4, -2, 2, 4]) path(i, 0.7, { opacity: 0.36 })
  path(0, 2.4, { 'data-rail': lit ? tone : undefined })
  path(0, 1.3, { class: 'dwMoving', stroke: 'var(--ink)', 'stroke-dasharray': '11 145' })
  return g
}

function point(n, tone, selected) {
  const g = svg('g', {
    class: 'dwPoint',
    transform: 'translate(' + n.x + ' ' + n.y + ')',
    'data-node': n.request,
    ...press(versionName(n) + (n.setup ? ' · 初始设定' : ''), selected)
  })
  const text = (x, y, size, fill, label, attrs = {}) =>
    g.append(svg('text', { x, y, 'font-size': size, fill, ...attrs }, label))
  if (n.setup) {
    g.append(
      svg('rect', {
        x: -69,
        y: -30,
        width: 138,
        height: 60,
        rx: 6,
        fill: 'var(--card)',
        stroke: selected ? amber : 'var(--rule)'
      })
    )
    text(0, -6, 14, tone, short(n.name, 5) + ' · 设定', { 'text-anchor': 'middle' })
    text(0, 15, 12, 'var(--mute)', n.setup + ' 版 · ' + n.entities + ' 项', { 'text-anchor': 'middle' })
    return g
  }
  g.append(svg('rect', { x: -21, y: -32, width: 145, height: 64, fill: 'transparent' }))
  if (selected)
    g.append(
      svg('circle', { r: 27, fill: tone, opacity: 0.11 }),
      svg('circle', { class: 'dwOrbit', r: 22, fill: 'none', stroke: tone, 'stroke-dasharray': '20 5 3 7' })
    )
  g.append(
    svg('circle', {
      class: 'dwPointRing',
      r: selected ? 12 : 8,
      stroke: tone,
      'stroke-width': 1.5,
      fill: 'var(--card)'
    }),
    n.origin === 'meeting' && n.revision === 1
      ? svg('path', { d: 'M0 -6 L6 0 0 6 -6 0 Z', fill: tone })
      : svg('circle', { r: selected ? 6 : 3, fill: tone })
  )
  text(18, -13, 14, selected ? tone : 'var(--ink)', short(n.name, 8), { 'font-weight': 650 })
  text(18, 21, 12, 'var(--mute)', 'v' + n.revision + ' · T' + n.at)
  return g
}

export function renderLineage(scene, layout) {
  const { nodes, tracks, joints, w, active, trace } = layout
  const tint = (n) => (trace.has(n.request) ? amber : n.origin === 'meeting' ? joint : ice)
  const rails = svg('g', { 'pointer-events': 'none' })
  scene.replaceChildren(rails)
  let ticks = ''
  for (let x = 0; x < w; x += 12) ticks += 'M' + x + ' 0v' + (x % 60 ? 3 : 8)
  rails.append(svg('path', { d: ticks, stroke: 'var(--rule)', opacity: 0.4 }))
  for (const n of nodes) {
    if (n.last)
      rails.append(
        svg('path', {
          d: 'M0 ' + n.y + 'H' + w,
          stroke: 'var(--rule)',
          opacity: 0.16,
          'stroke-dasharray': '2 5'
        })
      )
    if (!n.col) {
      if (n.omitted)
        rails.append(svg('path', { d: 'M0 ' + n.y + 'H' + n.x, stroke: tint(n), 'stroke-dasharray': '4 5' }))
      else rails.append(stream({ x: -8, y: n.y }, n, tint(n)))
    }
  }
  for (const { parent, node } of tracks)
    rails.append(stream(parent, node, tint(node), trace.has(node.request)))
  for (const [a, b] of joints)
    rails.append(
      svg('path', {
        d: 'M' + a.x + ' ' + a.y + 'l-36 0V' + b.y + 'H' + b.x,
        fill: 'none',
        stroke: joint,
        'stroke-dasharray': '4 5',
        'data-joint': ''
      })
    )
  for (const n of nodes) {
    if (n.last)
      rails.append(
        stream(n, { x: n.x + 98, y: n.y }, tint(n)),
        svg('path', { d: 'M' + (n.x + 98) + ' ' + n.y + 'l-5 -5m5 5l-5 5', fill: 'none', stroke: tint(n) })
      )
    scene.append(point(n, tint(n), n.request === active))
  }
}
