import type { Change } from '../knowledge/motion.js'
type Motion = { time: number; changes: Change[] }
import { el, btn, bar, hint } from './ui.js'
import { bands, orbit, projector, constellation, type Star, type SpacePoint } from './orbits.js'
import type { neighborhood, Target, Entry } from '../knowledge/neighborhood.js'

type Sky = ReturnType<typeof constellation>
export type Lens = { yaw?: number; pitch?: number; scale?: number }
const tau = Math.PI * 2
const caption = (s: Star) => (s.target.kind === 'event' ? 'T' + s.target.entry.at + ' · ' + s.title : s.title)
const fallback = [
  '#86c7de',
  '#f5a370',
  '#8adac6',
  '#c3b7fc',
  '#dbc38c',
  '#89acee',
  '#67edd8',
  '#ffca76',
  '#c9a2e5'
]

// A perspective camera projects model coordinates into CSS pixels. The HTML
// targets share these coordinates with the canvas, including after a resize.
export function paintSky(canvas: HTMLCanvasElement, sky: Sky, lens: Lens, hover?: Star, motion?: Motion, t = 1) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const d = Math.min(2, window.devicePixelRatio || 1)
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const { yaw = 0, pitch = 0.44, scale = 1 } = lens
  const radius = Math.min(w * 0.395, h * 0.72) * scale
  const project = projector(yaw, pitch, radius)
  const cx = w * 0.5,
    cy = h * 0.48
  const style = getComputedStyle(canvas)
  const tone = (name: string, original: string) => style.getPropertyValue('--' + name).trim() || original
  const colors = ['blue', 'accent', 'mark', 'org', 'gold', 'rose', 'mark', 'gold', 'org'].map((key, i) =>
    tone(key, fallback[i])
  )
  const hot = tone('light', '#ff955e')
  const lineColor = tone('particle', '#98c2d5')
  const glowColor = tone('mark', '#6eabb9')
  const field = tone('plot', '#143648')
  const active = hover ?? sky.active
  const positions = new Map(sky.stars.map((n) => [n, project(n.point)]))
  ctx.translate(cx, cy)
  function line(points: SpacePoint[], ink: string, weight = 1) {
    ctx.strokeStyle = ink
    ctx.lineWidth = weight
    ctx.beginPath()
    for (const point of points) {
      const p = project(point)
      ctx.lineTo(p.x, p.y)
    }
    ctx.stroke()
  }
  function arc(r: number, y: number, ink: string, start = 0, len = tau, weight = 0.85) {
    const n = Math.ceil(len * 18)
    line(
      Array.from({ length: n + 1 }, (_, j) => orbit(start + (j * len) / n, r, y)),
      ink,
      weight
    )
  }
  function dot(x: number, y: number, r: number, ink: string) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fillStyle = ink
    ctx.fill()
  }
  // Survey grid, segmented azimuth ring and graduation marks.
  for (let i = -14; i <= 14; i++) {
    const v = i / 9
    const color = i === 0 ? lineColor + '36' : lineColor + '0e'
    line(
      [
        { x: v, y: 0.42, z: -1.6 },
        { x: v, y: 0.42, z: 1.6 }
      ],
      color
    )
    line(
      [
        { x: -1.6, y: 0.42, z: v },
        { x: 1.6, y: 0.42, z: v }
      ],
      color
    )
  }
  for (let i = 0; i < 144; i++) {
    const a = (tau * i) / 144
    line([orbit(a, 1.05, 0), orbit(a, i % 12 === 0 ? 1.105 : 1.067, 0)], i % 12 ? lineColor + '60' : hot, 1)
  }
  for (let i = 0; i < 4; i++) arc(1.023, 0, lineColor + '66', (i * tau) / 4, 1.46, 1.5)
  for (const i of new Set(sky.stars.map((n) => n.band))) {
    const { r, y } = bands[i]
    arc(r, y, colors[i] + (i === active?.band ? 'ab' : '52'))
  }
  // A luminous registration sphere at the origin, with parallax in the meridians.
  const core = 0.25 * radius
  const glow = ctx.createRadialGradient(-core * 0.28, -core * 0.34, 0, 0, 0, core * 1.65)
  glow.addColorStop(0, glowColor + '80')
  glow.addColorStop(0.52, field + 'de')
  glow.addColorStop(0.61, glowColor + '55')
  glow.addColorStop(1, field + '00')
  ctx.fillStyle = glow
  ctx.fillRect(-2 * core, -2 * core, 4 * core, 4 * core)
  for (let i = -6; i <= 6; i++) {
    const a = (i * Math.PI) / 14
    arc(0.25 * Math.cos(a), 0.25 * Math.sin(a), lineColor + '4d', 0, tau, 0.65)
    line(
      Array.from({ length: 57 }, (_, j) =>
        orbit(a, 0.25 * Math.cos((tau * j) / 56), 0.25 * Math.sin((tau * j) / 56))
      ),
      lineColor + '4f',
      0.65
    )
  }
  for (let i = 1; i <= 800; i++) {
    const v = 1 - i / 400
    const p = project(orbit(i * 2.39996, 0.251 * Math.sqrt(1 - v * v), 0.251 * v))
    if (p.depth > 0) dot(p.x, p.y, 0.65, lineColor + 'bb')
  }
  arc(0.3, 0, hot, 0, tau, 1.1)
  for (const edge of sky.arcs) {
    const a = positions.get(edge.from)!,
      b = positions.get(edge.to)!
    const selected = edge.from === active || edge.to === active
    const causal = edge.kind === 'cause' || edge.kind === 'message'
    ctx.strokeStyle = selected
      ? causal
        ? hot
        : glowColor
      : edge.kind === 'relation'
        ? glowColor + '80'
        : lineColor + '49'
    ctx.lineWidth = selected ? (causal ? 2 : 1.55) : 0.85
    ctx.setLineDash(edge.kind === 'cause' ? [] : edge.kind === 'message' ? [7, 4] : [2, 3])
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.quadraticCurveTo((a.x + b.x) * 0.53, (a.y + b.y) * 0.5 - radius * 0.075, b.x, b.y)
    ctx.stroke()
  }
  ctx.setLineDash([])
  if (motion) {
    const eventNodes = new Map<Entry, Star>(),
      persons = new Map<string, Star>(),
      places = new Map<string, Star>()
    for (const n of sky.stars) {
      if (n.target.kind === 'event') {
        eventNodes.set(n.target.entry, n)
        if (n.target.entry.at === motion.time) {
          const p = positions.get(n)!
          ctx.strokeStyle = hot
          ctx.lineWidth = 1
          ctx.globalAlpha = 0.9 - 0.55 * t
          ctx.beginPath()
          ctx.arc(p.x, p.y, 8 + t * 13, 0, tau)
          ctx.stroke()
          ctx.globalAlpha = 1
        }
      } else if (n.target.kind !== 'entity')
        (n.target.kind === 'person' ? persons : places).set(n.target.name, n)
    }
    for (const c of motion.changes) {
      const origin = eventNodes.get(c.entry)
      if (c.kind === 'promise' && origin) {
        const p = positions.get(origin)!
        ctx.strokeStyle = colors[4]
        ctx.lineWidth = 2
        ctx.strokeRect(p.x - 10, p.y - 10, 20, 20)
        continue
      }
      const actor = c.actor && persons.get(c.actor),
        site = c.site && places.get(c.site)
      const start = c.kind === 'delivery' ? origin : c.kind === 'departure' ? site : actor
      const end = c.kind === 'arrival' ? site : actor
      if (!start || !end) continue
      const a = positions.get(start)!,
        b = positions.get(end)!
      const ink = c.kind === 'delivery' ? colors[6] : colors[7]
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 42, b.x, b.y)
      ctx.stroke()
      const u = t * t * (3 - 2 * t)
      const x = a.x + (b.x - a.x) * u,
        y = a.y + (b.y - a.y) * u - 84 * u * (1 - u)
      dot(x, y, 8, ink + '48')
      dot(x, y, 4, ink)
    }
  }
  const order = [...sky.stars].sort((a, b) => positions.get(a)!.depth - positions.get(b)!.depth)
  for (const n of order) {
    const { x, y, scale } = positions.get(n)!
    const ink = n === active ? hot : colors[n.band]
    ctx.save()
    ctx.translate(x, y)
    ctx.shadowBlur = n === active ? 15 : 8
    ctx.shadowColor = ink
    if (n === active) {
      ctx.strokeStyle = hot
      ctx.lineWidth = 2
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.arc(0, 0, 13, i * 1.57 + 0.2, i * 1.57 + 1.25)
        ctx.stroke()
      }
    }
    const r = (n === active ? 6 : 4.2) * scale
    if (n.target.kind === 'person') dot(0, 0, r + 1, ink)
    else if (n.target.kind === 'entity') {
      ctx.beginPath()
      ctx.moveTo(0, -r - 2)
      ctx.lineTo(r + 2, r)
      ctx.lineTo(-r - 2, r)
      ctx.closePath()
      ctx.fillStyle = ink
      ctx.fill()
    } else {
      if (n.target.kind === 'event') ctx.rotate(Math.PI / 4)
      ctx.fillStyle = ink
      ctx.fillRect(-r, -r, 2 * r, 2 * r)
    }
    dot(0, 0, 1.6, field)
    ctx.restore()
  }
  return { positions, cx, cy, w, h, hot, active, colors }
}

export function starfield(
  entries: Entry[],
  graph: ReturnType<typeof neighborhood>,
  lens: Lens,
  visit: (t: Target) => void,
  motion?: Motion
) {
  const root = el('div', 'dwSky')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const points = el('div', 'dwSkyPoints')
  const legend = el(
    'div',
    'dwLegend',
    el('span', '', '◆ 事件'),
    el('span', '', '● 人物'),
    el('span', '', '■ 地点'),
    el('span', '', '▲ 档案')
  )
  const bearing = el('div', 'dwBearing')
  const stats = hint('')
  const footer = bar(stats, hint('实线 因果　虚线 消息　点线 关联'))
  root.append(canvas, points, legend, bearing)
  let sky: Sky
  let hover: Star | undefined
  const buttons = new Map<Star, HTMLButtonElement>()
  let frame = 0,
    start = 0
  function redraw() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function render() {
    frame = 0
    if (!root.isConnected || root.hidden || !sky || !root.clientWidth) return
    const t = motion ? Math.min(1, (performance.now() - start) / 570) : 1
    if (t < 1) redraw()
    const { positions, cx, cy, w, h, hot, active, colors } = paintSky(canvas, sky, lens, hover, motion, t)
    bearing.textContent =
      'AZ ' +
      Math.round((360 + ((((lens.yaw ?? 0) * 180) / Math.PI) % 360)) % 360) +
      '°  /  EL ' +
      Math.round(((lens.pitch ?? 0.44) * 180) / Math.PI) +
      '°'
    const boxes = [
      { x: 0, y: 0, w: 190, h: 30 },
      { x: w - 150, y: 0, w: 150, h: 30 }
    ]
    const connected = new Set(
      sky.arcs.flatMap((a) => (a.from === active ? [a.to] : a.to === active ? [a.from] : []))
    )
    const labels = [...sky.stars].sort(
      (a, b) =>
        Number(b === active) - Number(a === active) ||
        Number(connected.has(b)) - Number(connected.has(a)) ||
        b.band - a.band ||
        positions.get(b)!.depth - positions.get(a)!.depth
    )
    for (const n of labels) {
      const b = buttons.get(n)!,
        p = positions.get(n)!
      const x = cx + p.x,
        y = cy + p.y
      b.style.left = x + 'px'
      b.style.top = y + 'px'
      b.style.zIndex = String(n === active ? 100 : 30 + Math.round(p.depth * 15))
      b.style.color = n === active ? hot : colors[n.band]
      const tag = b.firstElementChild as HTMLElement
      tag.hidden = true
      const width = Math.min(
        w * 0.4,
        138,
        Array.from(caption(n)).reduce((v, ch) => v + (ch.charCodeAt(0) < 128 ? 7.5 : 13), 14)
      )
      if (n !== active && boxes.length >= (w < 460 ? 7 : 14)) continue
      const dx = x < cx ? -1 : 1
      for (const [sx, sy] of [
        [dx, -1],
        [dx, 1],
        [-dx, -1],
        [-dx, 1]
      ]) {
        const left = x + (sx < 0 ? -width - 9 : 9),
          top = y + (sy < 0 ? -26 : 5)
        if (left < 3 || top < 4 || left + width > w - 3 || top + 23 > h - 2) continue
        if (
          boxes.some(
            (r) => left + width + 2 > r.x && left < r.x + r.w + 2 && top + 25 > r.y && top < r.y + r.h + 3
          )
        )
          continue
        if (
          labels.some((m) => {
            const q = positions.get(m)!
            return (
              m !== n &&
              cx + q.x > left - 6 &&
              cx + q.x < left + width + 6 &&
              cy + q.y > top - 5 &&
              cy + q.y < top + 27
            )
          })
        )
          continue
        tag.hidden = false
        tag.style.width = width + 'px'
        tag.style.left = 12 + left - x + 'px'
        tag.style.top = 12 + top - y + 'px'
        boxes.push({ x: left, y: top, w: width, h: 22 })
        break
      }
    }
  }
  function show(selected: Target) {
    if (!sky) start = matchMedia('(prefers-reduced-motion: reduce)').matches ? -1000 : performance.now()
    sky = constellation(entries, graph, selected)
    points.replaceChildren()
    buttons.clear()
    hover = undefined
    stats.textContent =
      new Set(entries.flatMap((e) => (e.scene?.moments.length ? e.scene.tracks : [e.track]))).size +
      ' 条故事线 · ' +
      sky.stars.length +
      (sky.total > sky.stars.length ? ' / ' + sky.total : '') +
      ' 个节点'
    for (const n of sky.stars) {
      const b = btn('', () => visit(n.target), 'dwStar')
      b.setAttribute(
        'aria-label',
        '追溯' +
          (n.target.kind === 'person'
            ? '人物'
            : n.target.kind === 'place'
              ? '地点'
              : n.target.kind === 'entity'
                ? '档案'
                : '事件') +
          ' · ' +
          caption(n)
      )
      b.setAttribute('aria-pressed', String(n === sky.active))
      b.title = caption(n)
      b.append(el('span', '', caption(n)))
      b.onfocus = b.onpointerenter = () => {
        hover = n
        redraw()
      }
      b.onblur = b.onpointerleave = () => {
        hover = undefined
        redraw()
      }
      buttons.set(n, b)
      points.append(b)
    }
    redraw()
  }
  const observer = new ResizeObserver(redraw)
  observer.observe(root)
  const theme = new MutationObserver(redraw)
  function attach() {
    const surface = root.closest('.dwTerminal')
    if (surface) theme.observe(surface, { attributes: true, attributeFilter: ['data-mode'] })
  }
  requestAnimationFrame(attach)
  return {
    root,
    footer,
    show,
    redraw,
    dispose: () => {
      observer.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
    }
  }
}
