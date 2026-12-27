import { bands, orbit } from '../src/studio/orbits.ts'
import { paintSky } from '../src/studio/starfield.ts'
import { condensed, nodeName, press, svg } from './diagram.js'

// Adapt only the current page to the workbench renderer. Events share the
// orbit of their story thread; the actual links still come from this frame.
export function skyFor(model) {
  const story = new Map()
  const stars = []
  const positions = new Map()
  const counts = new Map()
  const step = 2.399963229728653
  for (const e of model.edges)
    for (const row of e.current) if (row.layer === 'thread') story.set(row.a, row.b)
  for (const n of model.nodes) {
    const kind =
      n.kind === 'character'
        ? 'person'
        : n.kind === 'location'
          ? 'place'
          : n.kind === 'event'
            ? 'event'
            : 'entity'
    const track = n.track ?? story.get(n.i) ?? -1
    if (kind === 'event' && !positions.has(track)) positions.set(track, positions.size % 6)
    const band = kind === 'event' ? positions.get(track) : kind === 'person' ? 6 : kind === 'place' ? 7 : 8
    const i = counts.get(band) || 0
    counts.set(band, i + 1)
    const { r, y } = bands[band]
    const angle = (kind === 'event' ? 0.42 + band * 1.97 : band === 6 ? -0.32 : 0.85) + step * i
    stars.push({ node: n, target: { kind }, point: orbit(angle, r, y), band })
  }
  const arcs = model.edges.map(({ a, b, current, hint }) => {
    const causal = current.some((e) => e.layer === 'cause' || e.layer === 'causes')
    const message = current.some((e) => e.layer === 'observation' || e.layer === 'informs')
    return {
      from: stars[a.i],
      to: stars[b.i],
      kind: causal ? 'cause' : message ? 'message' : model.entities && !hint ? 'relation' : 'entity'
    }
  })
  return { stars, arcs }
}

const overlaps = (a, b) =>
  a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2
const cache = new WeakMap()

export function paintConstellation(canvas, scene, model, lens, selected, picked) {
  if (!cache.has(model)) cache.set(model, skyFor(model))
  const sky = cache.get(model)
  sky.active = sky.stars[selected] ?? sky.stars[picked?.a.i] ?? sky.stars[model.hub]
  const { positions, cx, cy, w, h, colors, hot, active } = paintSky(canvas, sky, lens)
  const order = sky.stars.slice().sort((a, b) => positions.get(b).depth - positions.get(a).depth)
  const nearby = new Set()
  for (const e of sky.arcs) {
    if (e.from === active) nearby.add(e.to)
    if (e.to === active) nearby.add(e.from)
  }
  order.sort(
    (a, b) => Number(b === active) - Number(a === active) || Number(nearby.has(b)) - Number(nearby.has(a))
  )
  const boxes = [
    { x: w - 140, y: 0, w: 140, h: 24 },
    ...order.map((s) => {
      const p = positions.get(s)
      return { x: cx + p.x - 8, y: cy + p.y - 8, w: 16, h: 16 }
    })
  ]
  const groups = []
  let count = 0
  for (const s of order) {
    const p = positions.get(s),
      x = cx + p.x,
      y = cy + p.y,
      n = s.node
    const tone = s === active ? hot : colors[s.band]
    const group = svg('g', {
      ...press(nodeName(n), n.i === selected),
      'data-node': n.i,
      transform: 'translate(' + x + ' ' + y + ')',
      fill: tone
    })
    group.append(svg('title', {}, nodeName(n)), svg('circle', { r: 19, fill: 'transparent' }))
    if (n.mark)
      group.append(svg('circle', { cx: 7, cy: -7, r: 4.2, fill: 'var(--accent)', stroke: 'var(--card)' }))
    groups.push(group)
    if (count >= (w < 480 ? 8 : 14)) continue
    const clock = n.kind === 'event' ? 'T' + n.at + ' · ' : ''
    const side = x < cx ? -1 : 1
    const choices = new Set([condensed(n.name, w < 480 ? 9 : 12), condensed(n.name, 6), condensed(n.name, 4)])
    tryLabel: for (const name of choices) {
      const title = clock + name
      const width =
        12 +
        Array.from(title).reduce(
          (a, c) => a + (c === ' ' ? 3.5 : c === '·' ? 5 : c.charCodeAt(0) < 128 ? 7.4 : 12.5),
          0
        )
      for (const [dx, dy] of [
        [side, -1],
        [side, 1],
        [-side, -1],
        [-side, 1],
        [0, -1],
        [0, 1]
      ]) {
        const left = x + (dx === 0 ? -width / 2 : dx < 0 ? -width - 10 : 10)
        const top = y + (dy < 0 ? -26 : 5) + (dx === 0 ? dy * 10 : 0)
        const box = { x: left, y: top, w: width, h: 22 }
        if (
          left < 3 ||
          top < 3 ||
          left + width > w - 3 ||
          top + 22 > h - 3 ||
          boxes.some((b) => overlaps(box, b))
        )
          continue
        const label = svg('g', {
          transform: 'translate(' + (left - x) + ' ' + (top - y) + ')',
          class: 'skyLabel'
        })
        label.append(
          svg('rect', { width, height: 22, fill: 'var(--card)', opacity: 0.95 }),
          svg('rect', { width: 2, height: 22 }),
          svg('text', { x: 6, y: 15, 'font-size': 12 }, title)
        )
        group.append(label)
        boxes.push(box)
        count++
        break tryLabel
      }
    }
  }
  scene.replaceChildren(...groups.reverse())
}
