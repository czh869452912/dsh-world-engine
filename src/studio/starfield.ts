import type { Change } from '../knowledge/motion.js'
import type { Entry } from '../knowledge/neighborhood.js'
type Motion = { time: number; changes: Change[] }
import { bands, orbit, projector, constellation, type Star, type SpacePoint } from './orbits.js'

type Sky = ReturnType<typeof constellation>
export type Lens = { yaw?: number; pitch?: number; scale?: number; x?: number; y?: number }
const tau = Math.PI * 2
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
export function paintSky(
  canvas: HTMLCanvasElement,
  sky: Sky,
  lens: Lens,
  hover?: Star,
  motion?: Motion,
  t = 1
) {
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
  const cx = w * 0.5 + (lens.x ?? 0),
    cy = h * 0.48 + (lens.y ?? 0)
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
  // This renderer serves the bounded Go page. Separate touch targets
  // before drawing both the arcs and the SVG hit regions.
  const occupied: { x: number; y: number }[] = []
  const distance = Math.min(39, Math.max(21, Math.sqrt((w * h) / Math.max(sky.stars.length, 1)) * 0.61))
  for (const p of positions.values()) {
    if (scale > 1.05 && (Math.abs(p.x + cx - w / 2) > w / 2 + 20 || Math.abs(p.y + cy - h / 2) > h / 2 + 20))
      continue
    for (let i = 0; i < 220; i++) {
      const a = i * 2.39996,
        r = i ? distance * 0.47 * Math.sqrt(i) : 0
      const x = Math.min(w - cx - 19, Math.max(19 - cx, p.x + r * Math.cos(a)))
      const y = Math.min(h - cy - 19, Math.max(22 - cy, p.y + r * Math.sin(a)))
      if (occupied.some((o) => Math.hypot(o.x - x, o.y - y) < distance)) continue
      p.x = x
      p.y = y
      occupied.push({ x, y })
      break
    }
  }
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
