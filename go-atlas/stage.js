import { clamp, svg, layoutMap, renderMap, repeatsTap } from './diagram.js'
import { paintConstellation } from './stars.js'
import { observation, renderObservation } from './observatory.js'
import { lineage, renderLineage } from './lineage.js'
import { makeOverview } from './overview.js'
import { vertical, scrollSteps } from './vertical.js'

const point = (e) => ({ x: e.clientX, y: e.clientY })
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const target = (e) => {
  const el = e.target.closest('[data-node],[data-wire]')
  if (!el) return null
  return el.hasAttribute('data-wire') ? { wire: Number(el.dataset.wire) } : { node: Number(el.dataset.node) }
}

// The same viewport handles all diagrams. Panning changes one transform,
// never the layout, and a two-finger gesture keeps the touched point fixed.
export function makeStage($, visit) {
  const chart = $('chart')
  const table = makeOverview($, visit)
  const canvas = $('stars')
  const scene = svg('g')
  chart.append(scene)
  const pointers = new Map()
  let model,
    layout,
    display = 'auto',
    depth = false,
    quiet = false
  let selected = -1,
    picked,
    accent,
    fit = 1,
    scale = 1,
    yaw = 0,
    pitch = 0.44,
    x = 0,
    y = 0
  let tabular = false,
    auto = true,
    fitAll = false,
    actualSize = false,
    pending,
    dirty = false,
    reveal = false,
    width = 0,
    height = 0
  let origin,
    last,
    hit,
    dragged = false
  const sync = vertical($('pan'), (direction) => {
    if (tabular) return scroll(direction)
    move(0, -direction * (depth ? 28 : Math.max(65, height * 0.62)))
  })
  const scroll = scrollSteps($('directory'), sync, '表格', () => tabular)
  const focusTarget = (node) => {
    const item = node.closest?.('[data-node],[data-wire]')
    if (item) return target({ target: item })
  }
  const restore = (prev) => {
    if (prev)
      scene
        .querySelector(
          prev.wire != null
            ? '[role=button][data-wire="' + prev.wire + '"]'
            : '[data-node="' + prev.node + '"]'
        )
        ?.focus({ preventScroll: true })
  }
  function build(same = false) {
    if (!model?.nodes.length || tabular) return
    if (display === 'dial' || display === 'lines') {
      layout = model.lines ? lineage(model, width, selected) : observation(model, width)
      dirty = true
      return
    }
    const anchors =
      same && layout?.view === 'graph' && !layout.field.frames
        ? new Map(
            [...layout.field.nodes].map(([key, p]) => [
              key,
              { x: p.x / layout.field.w, y: p.y / layout.field.h }
            ])
          )
        : undefined
    layout = layoutMap(model, width, display, anchors)
    dirty = true
  }
  function resize() {
    const w = chart.clientWidth,
      h = chart.clientHeight
    const changed = width !== w
    width = w
    height = h
    if (changed && !depth) build()
    if (auto) reset(fitAll, actualSize)
    reveal = true
    schedule()
  }
  function reset(entire = false, actual = false) {
    auto = true
    fitAll = entire
    actualSize = actual
    x = y = yaw = 0
    pitch = height > width * 0.94 ? 0.83 : 0.44
    const b = !depth && layout?.bounds
    const field = b || layout?.field
    fit = !depth && field ? Math.min((width - 8) / field.w, (height - 8) / field.h, b ? 1 : 1.65) : 1
    scale = depth || actual ? 1 : entire ? fit : Math.max(b ? 0.8 : display === 'dial' ? 0.75 : 0.9, fit)
    if (b) {
      x = b.x * scale
      y = b.y * scale
    } else if (!depth && !entire && layout?.framed && field.h * scale > height) {
      // Start with the first faction headings in view. An explicit fit
      // still shows the full book and a search still reveals its match.
      y = (field.h * scale - height) / 2
    }
    reveal = !entire
    schedule()
  }
  function schedule() {
    if (!quiet && !pending) pending = requestAnimationFrame(draw)
  }
  function draw() {
    pending = 0
    if (!model?.nodes.length || !height || !width || quiet || tabular) return
    const before = focusTarget(document.activeElement)
    if (depth) {
      const lens = { yaw, pitch, scale, x, y }
      paintConstellation(canvas, scene, model, lens, selected, picked)
      sync(pitch < 1.52, pitch > -1.52, '', true)
      $('bearing').textContent =
        'AZ ' +
        Math.round((360 + (((yaw * 180) / Math.PI) % 360)) % 360) +
        '° / EL ' +
        Math.round((pitch * 180) / Math.PI) +
        '°'
      restore(before)
    } else {
      const { field } = layout
      if (dirty) {
        if (model.lines) renderLineage(scene, layout)
        else if (display === 'dial') renderObservation(scene, layout, selected)
        else renderMap(scene, model, layout, selected, picked, accent)
        dirty = false
        restore(before)
      }
      const boundX = Math.max(0, (field.w * scale - width) / 2 + 12)
      const boundY = Math.max(0, (field.h * scale - height) / 2 + 12)
      const index = model.lines ? layout.active : display === 'dial' ? model.hub : Math.max(0, selected)
      const n = field.nodes.get(model.nodes[index]?.ref)
      if (n && reveal && (selected >= 0 || (auto && (model.query || model.lines)))) {
        const cx = (n.x + (n.w || 0) / 2 - field.w / 2) * scale
        const cy = (n.y + (n.h || 0) / 2 - field.h / 2) * scale
        const dx = Math.max(0, width / 2 - ((n.w || 96) * scale) / 2 - 8)
        const dy = Math.max(0, height / 2 - 26 * scale)
        if (model.lines) {
          if (layout.bounds.w * scale > width) x = -cx
          if (layout.bounds.h * scale > height) y = -cy
        } else {
          x = clamp(cx + x, -dx, dx) - cx
          y = clamp(cy + y, -dy, dy) - cy
        }
      }
      x = clamp(x, -boundX, boundX)
      y = clamp(y, -boundY, boundY)
      const tall = (layout.bounds || field).h * scale > height + 1
      // The extra 12px at either end is drag padding, not another row.
      sync(tall && y + 12 < boundY, tall && y - 12 > -boundY)
      if (display === 'dial') {
        const dial = $('dial')
        dial.style.width = (layout.portrait ? 183 : 247) * scale + 'px'
        dial.style.left = width / 2 + x + 'px'
        dial.style.top = height / 2 + y + 'px'
      }
      scene.setAttribute(
        'transform',
        'translate(' +
          (width / 2 + x) +
          ' ' +
          (height / 2 + y) +
          ') scale(' +
          scale +
          ') translate(' +
          -field.w / 2 +
          ' ' +
          -field.h / 2 +
          ')'
      )
    }
    reveal = false
    $('fit').textContent = auto ? '适配' : Math.round(scale * 100) + '%'
    $('minus').disabled = scale <= minScale()
    $('plus').disabled = scale >= maxScale()
  }
  const minScale = () => (depth ? 0.4 : Math.min(fit, 0.7))
  const maxScale = () => (depth ? 8 : 3.4)
  function zoom(factor, from, to = from) {
    const next = clamp(scale * factor, minScale(), maxScale())
    {
      const box = chart.getBoundingClientRect()
      const mx = (from?.x ?? box.left + width / 2) - box.left - width / 2
      const cy = height * (depth ? 0.48 : 0.5)
      const my = (from?.y ?? box.top + cy) - box.top - cy
      x = mx + ((x - mx) * next) / scale + (to ? to.x - from.x : 0)
      y = my + ((y - my) * next) / scale + (to ? to.y - from.y : 0)
    }
    auto = false
    scale = next
    schedule()
  }
  function move(dx, dy) {
    auto = false
    if (depth) {
      yaw += dx * 0.012
      pitch = clamp(pitch + dy * 0.012, -1.52, 1.52)
    } else {
      x += dx
      y += dy
    }
    schedule()
  }
  chart.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    chart.setPointerCapture(e.pointerId)
    const p = point(e)
    pointers.set(e.pointerId, p)
    if (pointers.size === 1) {
      origin = last = p
      dragged = false
      hit = target(e)
    } else dragged = true
  })
  chart.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return
    const p = point(e),
      prior = [...pointers.values()]
    pointers.set(e.pointerId, p)
    if (pointers.size === 2) {
      const next = [...pointers.values()]
      zoom(distance(...next) / Math.max(1, distance(...prior)), middle(...prior), middle(...next))
    } else if (pointers.size === 1) {
      if (distance(origin, p) > 6) dragged = true
      if (!dragged) return
      if (depth && e.shiftKey) {
        x += p.x - last.x
        y += p.y - last.y
        auto = false
        schedule()
      } else move(p.x - last.x, p.y - last.y)
    }
    last = p
  })
  const release = (e) => {
    if (!pointers.delete(e.pointerId)) return
    if (e.type !== 'pointerup' || distance(origin, point(e)) > 8) dragged = true
    if (pointers.size === 1) last = pointers.values().next().value
    if (!pointers.size && !dragged && e.type === 'pointerup') {
      recent = { hit, time: e.timeStamp, ...point(e) }
      visit(hit)
    }
  }
  let recent
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    chart.addEventListener(type, release)
  chart.addEventListener('click', (e) => {
    // Android accessibility can synthesize a zero-count click after a
    // pointer tap. Keep stand-alone accessible clicks, never double-open.
    const item = target(e)
    if (e.detail !== 0 || !item || repeatsTap(recent, item, e)) return
    visit(item)
  })
  chart.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') visit(target(e))
    else if (e.key === 'Escape') visit(null)
    else if (e.key === '0') reset()
    else if (e.key === '+' || e.key === '=') zoom(1.25)
    else if (e.key === '-') zoom(0.8)
    else if (e.key === 'ArrowRight') move(-35, 0)
    else if (e.key === 'ArrowLeft') move(35, 0)
    else if (e.key === 'ArrowDown') move(0, -35)
    else if (e.key === 'ArrowUp') move(0, 35)
    else return
    e.preventDefault()
  })
  chart.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.002), point(e))
    },
    { passive: false }
  )
  $('plus').onclick = () => zoom(1.25)
  $('minus').onclick = () => zoom(0.8)
  $('fit').onclick = () => reset(true)
  new ResizeObserver(resize).observe(chart)
  return {
    show(next, style, sky, preserve) {
      pointers.clear()
      const continuing = preserve && depth === sky && display === style
      depth = sky
      display = style
      model = next
      tabular = table.show(model, depth ? 'sky' : display, continuing)
      chart.toggleAttribute('hidden', tabular)
      width = chart.clientWidth
      height = chart.clientHeight
      canvas.hidden = $('bearing').hidden = !sky || !model.nodes.length
      $('dial').hidden = sky || display !== 'dial' || !model.nodes.length
      if (tabular || !model.nodes.length) {
        sync(false, false)
        scene.replaceChildren()
        layout = null
      } else if (depth) {
        scene.removeAttribute('transform')
      } else build(continuing)
      $('stage').dataset.view = depth ? 'sky' : tabular ? display : layout?.view || 'graph'
      if (tabular) return
      if (!continuing || auto) reset(continuing && fitAll, continuing && actualSize)
      schedule()
    },
    select(node, edge, kind) {
      selected = node
      picked = edge
      accent = kind
      if (tabular) return table.select(selected, picked)
      if (model.lines && layout?.active !== (selected >= 0 ? selected : model.hub)) build()
      dirty = reveal = true
      schedule()
    },
    // "定位" restores the original size, even if showing the vertical
    // controls resizes the stage above the phone's detail sheet.
    locate: () => reset(false, true),
    fit: () => reset(true),
    quiet(value) {
      quiet = value
      if (quiet) pointers.clear()
      else schedule()
    },
    refresh: schedule
  }
}
