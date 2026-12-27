import { short } from '../src/client/networkMarks.js'
import { nodeName, press, svg } from './diagram.js'

// A landscape plot keeps the two banks used by the Web observatory.
// In portrait, causes and actors sit above, consequences below. Captions
// come from the selected version's neighborhood, never from proximity.
export function observation(model, width) {
  const hub = model.nodes[model.hub]
  const sides = [[], []]
  const seen = new Set([hub.i])
  function add(i, caption, side) {
    if (seen.has(i)) return
    seen.add(i)
    sides[side].push({ n: model.nodes[i], caption })
  }
  for (const row of hub.nearby || []) add(...row)
  for (const edge of model.edges) {
    if (edge.a !== hub && edge.b !== hub) continue
    const outgoing = edge.a === hub
    const other = outgoing ? edge.b : edge.a
    const item = edge.current[0]
    const common = {
      cause: outgoing ? '直接影响' : '前因',
      observation: outgoing ? '知情行动' : '消息来源',
      acted: outgoing ? '参与行动' : '行动者',
      informs: outgoing ? '已收信' : '消息来源',
      thread: outgoing ? '所属线' : '相关事件'
    }
    add(other.i, Object.hasOwn(common, item.layer) ? common[item.layer] : item.label, Number(outgoing))
  }
  const portrait = width < 610
  const count = Math.min(4, Math.max(sides[0].length, sides[1].length))
  const w = portrait ? 354 : 706
  const h = portrait ? (count > 2 ? 404 : 328) : 324
  const cards = []
  const nodes = new Map()
  function place(n, caption, x, y, w, h) {
    const item = { n, caption, x, y, w, h }
    nodes.set(n.ref, { x: x - w / 2, y: y - h / 2, w, h })
    cards.push(item)
  }
  place(
    hub,
    hub.kind === 'event' ? 'T' + hub.at + ' / ' + (hub.track || hub.type) : hub.type,
    w / 2,
    h / 2,
    portrait ? 180 : 202,
    70
  )
  for (const [side, list] of sides.entries()) {
    const shown = list.slice(0, 4)
    for (let i = 0; i < shown.length; i++) {
      const { n, caption } = shown[i]
      const half = (i < 2 && shown.length > 1) || (i >= 2 && shown.length === 4)
      const x = portrait ? (half ? (i % 2 ? w - 88 : 88) : w / 2) : side ? w - 112 : 112
      const offset = 40 + Math.floor(i / 2) * 64
      const y = portrait ? (side ? h - offset : offset) : h / 2 + (i - (shown.length - 1) / 2) * 74
      place(n, caption + ' · ' + (n.kind === 'event' ? 'T' + n.at : n.type), x, y, portrait ? 158 : 198, 54)
      if (portrait && i < 2 && shown.length > 2) cards.at(-1).bypass = shown.length
    }
  }
  return { view: 'dial', cards, portrait, field: { w, h, nodes }, total: seen.size - 1 }
}

const tone = (n) =>
  n.kind === 'character' ? 'var(--mark)' : n.kind === 'location' ? 'var(--gold)' : 'var(--accent)'
const translate = (x, y) => 'translate(' + x + ' ' + y + ')'

export function renderObservation(scene, layout, selected) {
  const { cards, portrait } = layout
  const center = cards[0]
  const paths = svg('g', { 'pointer-events': 'none' })
  const targets = svg('g')
  for (const card of cards) {
    const { n, x, y, w, h, caption } = card
    const primary = card === center
    const line = primary ? 'var(--accent)' : tone(n)
    if (!primary) {
      const mid = portrait ? (y + center.y) / 2 : (x + center.x) / 2
      let d =
        'M' +
        center.x +
        ' ' +
        center.y +
        'C' +
        (portrait ? center.x + ' ' + mid + ' ' + x + ' ' + mid : mid + ' ' + center.y + ' ' + mid + ' ' + y) +
        ' ' +
        x +
        ' ' +
        y
      if (card.bypass) {
        const dir = Math.sign(center.y - y)
        const rail =
          card.bypass === 3 ? x + Math.sign(x - center.x) * 14 : center.x + Math.sign(x - center.x) * 4
        const turn = y + dir * 32
        d =
          'M' +
          center.x +
          ' ' +
          center.y +
          ' Q' +
          rail +
          ' ' +
          center.y +
          ' ' +
          rail +
          ' ' +
          (y + dir * 95) +
          ' V' +
          turn +
          ' H' +
          x +
          ' V' +
          y
      }
      paths.append(
        svg('path', {
          d,
          fill: 'none',
          stroke: line,
          'stroke-width': 1.5,
          'stroke-dasharray': n.kind === 'character' ? '6 4' : n.kind === 'location' ? '2 4' : null
        })
      )
    }
    const group = svg('g', {
      ...press(nodeName(n), selected === n.i),
      'data-node': n.i,
      'data-part': primary ? 'hub' : 'satellite',
      transform: translate(x, y)
    })
    group.append(
      svg('title', {}, caption + ' · ' + n.name),
      svg('rect', {
        class: 'badge',
        x: -w / 2,
        y: -h / 2,
        width: w,
        height: h,
        fill: 'var(--card)',
        stroke: primary || n.mark ? 'var(--accent)' : 'var(--edge)',
        'stroke-width': n.mark ? 2 : 1
      })
    )
    if (!primary) group.append(svg('rect', { x: -w / 2, y: -h / 2, width: 3, height: h, fill: line }))
    const left = primary ? 0 : 11 - w / 2
    const anchor = primary ? 'middle' : 'start'
    group.append(
      svg(
        'text',
        {
          x: left,
          y: primary ? -9 : -5,
          fill: line,
          'font-size': 12,
          'text-anchor': anchor,
          'font-family': 'var(--mono)'
        },
        short(caption, primary ? 13 : 11)
      ),
      svg(
        'text',
        {
          x: left,
          y: 16,
          fill: 'var(--ink)',
          'font-size': primary ? 16 : 14,
          'font-weight': primary ? 700 : 620,
          'text-anchor': anchor
        },
        short(n.name, Math.floor((w - 20) / (primary ? 16 : 14)))
      )
    )
    if (n.mark) {
      group.append(
        svg('rect', { x: w / 2 - 40, y: -h / 2 - 9, width: 44, height: 18, fill: 'var(--accent)' }),
        svg(
          'text',
          {
            x: w / 2 - 18,
            y: -h / 2 + 4,
            'text-anchor': 'middle',
            fill: 'var(--active-ink)',
            'font-size': 11
          },
          short(n.mark, 3)
        )
      )
    }
    targets.append(group)
  }
  scene.replaceChildren(paths, targets)
}
