import { el, btn, bar, hint, select, row } from './ui.js'
import { type neighborhood, type Target, type Entry } from '../knowledge/neighborhood.js'
import { skyTree, skyPositions, skyLevel, clamp, type Lens, type SkyItem, type Spot } from './skyTree.js'
import { projector, orbit } from './orbits.js'
import type { Change } from '../knowledge/motion.js'

type Graph = ReturnType<typeof neighborhood>
const symbol = (item: SkyItem) =>
  item.children ? '✦' : { person: '●', place: '■', event: '◆', entity: '▲' }[item.target!.kind]
const colors: Record<string, string> = {
  人物: 'mark',
  地点: 'gold',
  事件: 'blue',
  势力: 'rose',
  物品: 'org',
  故事线: 'accent'
}
const ink = (item: SkyItem) => colors[item.layer] ?? 'org'
const label = (item: SkyItem) => item.title + (item.children ? ' · ' + item.count : '')
const describe = (item: SkyItem) =>
  (item.children ? '展开' + item.layer : '追溯' + (item.target?.kind === 'entity' ? '档案' : item.layer)) +
  ' · ' +
  label(item)
const turn = Math.PI * 2
const count = (list: Spot[]) => list.reduce((v, p) => v + p.item.count, 0)

export function worldSky(
  entries: Entry[],
  graph: Graph,
  lens: Lens,
  visit: (t: Target) => void,
  beforeMove: () => void,
  changed: () => void,
  query = '',
  motion?: { time: number; changes: Change[] }
) {
  const tree = skyTree(entries, graph)
  const root = el('div', 'dwSky dwWorldSky')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const points = el('div', 'dwSkyPoints')
  const bearing = el('div', 'dwBearing')
  const legend = el(
    'div',
    'dwLegend',
    ...['◆ 事件', '● 人物', '■ 地点', '▲ 档案'].map((s) => el('span', '', s))
  )
  root.append(canvas, points, legend, bearing)
  const stats = hint('')
  const location = el('span', 'dwScope')
  const footer = bar()
  footer.classList.add('dwSkyNav')
  const buttons = new Map<SkyItem, HTMLButtonElement>()
  let current: SkyItem | undefined,
    hover: SkyItem | undefined,
    frame = 0
  type Arc = 'cause' | 'message' | 'related'
  const adjacencies = new Map<string, Map<string, Arc>>()
  const edge = (from: string, to: string, kind: Arc = 'related') => {
    const list = adjacencies.get(from) ?? new Map<string, Arc>()
    list.set(to, kind)
    adjacencies.set(from, list)
  }
  for (const r of graph.catalog?.ties ?? []) edge(r.from, r.to)
  for (const v of entries) {
    const e = v.event
    if (!e) continue
    const here = 'event:' + e.id
    for (const prev of e.causes) edge('event:' + prev, here, 'cause')
    for (const prev of e.informedBy) edge('event:' + prev, here, 'message')
    for (const c of v.scene?.credits ?? []) edge(here, c.ref)
    if (e.actor) edge(here, 'character:' + e.actor)
    for (const to of v.recipients ?? []) edge(here, 'character:' + to, 'message')
  }
  const promises = new Set(motion?.changes.filter((c) => c.kind === 'promise').map((c) => c.entry))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let started: number | undefined
  let lastFocus: SkyItem | undefined
  const related = new Set<string>()
  function frameScope(next?: SkyItem) {
    lens.scope = next && next !== tree.root ? next.id : undefined
    lens.scale = 1
    lens.x = lens.y = 0
  }
  function home() {
    frameScope()
    lens.yaw = 0
    lens.pitch = 0.24
    lens.layer = undefined
    changed()
    redraw()
  }
  function move(next?: SkyItem) {
    beforeMove()
    frameScope(next)
    changed()
    redraw()
    requestAnimationFrame(() => points.querySelector('button')?.focus({ preventScroll: true }))
  }
  const back = btn('上一级', () => move(skyLevel(tree, lens).parent))
  const reset = btn('全景', () => {
    beforeMove()
    home()
  })
  const flat = btn('', () => {
    lens.flat = !lens.flat
    redraw()
  })
  flat.setAttribute('aria-label', '切换平面与三维')
  const turnMode = btn('', () => {
    lens.rotate = !lens.rotate
    redraw()
  })
  turnMode.setAttribute('aria-label', '切换拖动平移与旋转')
  turnMode.title = '拖动平移或旋转。按住 Shift 临时切换。'
  const selected = btn('定位所选', () => {
    if (!current) return
    beforeMove()
    if (current.layer !== lens.layer) delete lens.layer
    frameScope(current.parent)
    changed()
    redraw()
  })
  const layers = select(
    [['', '全部图层'], ...Array.from(tree.byLayer, ([k, v]) => [k, k + ' · ' + v.length])],
    lens.layer ?? '',
    (value) => {
      beforeMove()
      frameScope()
      lens.layer = value || undefined
      changed()
      redraw()
    }
  )
  layers.setAttribute('aria-label', '星图图层')
  const keys = row(reset, back, selected, turnMode, flat, layers)
  keys.classList.add('dwSkyTools')
  const hints = el('div', 'dwSkyHint')
  root.append(hints)
  const index = el('details', 'dwSkyIndex') as HTMLDetailsElement
  const summary = el('summary')
  const results = el('div', 'dwSkyResults')
  const pager = row()
  index.append(summary, results, pager)
  footer.append(index, row(location, stats), keys)
  const q = query.trim().toLocaleLowerCase()
  const hits = new Set<SkyItem>()
  const matches = (s?: string) => !!s?.toLocaleLowerCase().includes(q)
  const references = new Set<string>()
  if (q)
    for (const m of graph.catalog?.mentions ?? []) {
      const d = graph.records.get(m.ref)
      if (matches(d?.name) || d?.aliases?.some(matches)) references.add('event:' + m.event)
    }
  const found = tree.leaves.filter((item) => {
    if (!q) return true
    const t = item.target!
    const d = graph.records.get(item.id)
    if (matches(item.title) || matches(item.id) || matches(d?.summary) || d?.aliases?.some(matches))
      return true
    if (t.kind !== 'event') return false
    const e = t.entry
    return (
      references.has(item.id) ||
      matches(e.track) ||
      matches(e.text) ||
      matches(e.event?.actor) ||
      e.relation?.some(matches) ||
      e.scene?.credits.some((c) => [c.name, c.role, c.ref].some(matches)) ||
      e.scene?.moments.some((m) => [m.title, m.heading, m.action, m.end].some(matches)) ||
      e.scene?.changes.some((c) => matches(c.text))
    )
  })
  if (q) {
    const score = (s: SkyItem) =>
      s.title.toLocaleLowerCase() === q
        ? 0
        : s.title.toLocaleLowerCase().startsWith(q + ' · ')
          ? 1
          : s.target?.kind !== 'event'
            ? 2
            : matches(s.title)
              ? 3
              : 4
    found.sort((a, b) => score(a) - score(b))
    for (const item of found) for (let it: SkyItem | undefined = item; it; it = it.parent) hits.add(it)
    index.open = true
  }
  function directory(page: number) {
    const size = 10
    summary.textContent = (q ? '定位结果' : '全部对象') + ' · ' + found.length + (q ? '　点击定位' : '')
    const list = found.slice(page * size, page * size + size)
    results.replaceChildren(
      ...list.map((item) => {
        const b = btn((references.has(item.id) ? '文字提及' : item.layer) + ' · ' + item.title, () => {
          visit(item.target!)
          if (!q) index.open = false
        })
        b.title = item.title
        return b
      })
    )
    const prev = btn('上一页', () => directory(page - 1)),
      next = btn('下一页', () => directory(page + 1))
    prev.disabled = page === 0
    next.disabled = (page + 1) * size >= found.length
    pager.replaceChildren(prev, hint(page + 1 + ' / ' + Math.ceil(found.length / size)), next)
    pager.hidden = found.length <= size
    if (!found.length) results.append(hint('当前时刻和视角下没有匹配项。'))
  }
  directory(0)
  const sceneCount = tree.byLayer.get('事件')?.length ?? 0
  const registered = [...graph.records.values()].filter((d) => d.registered).length
  const incidental = tree.root.count - sceneCount - registered
  const pairs = new Set(graph.catalog?.ties.map((r) => JSON.stringify([r.from, r.to].sort()))).size
  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function draw() {
    frame = 0
    const w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h || root.hidden) return
    const { spots, scope, cx, cy, rx, ry } = skyPositions(tree, lens, w, h)
    const level = lens.scale ?? 1
    const places = new Map(spots.map((s) => [s.item.id, s]))
    const focus = hover ?? current
    turnMode.hidden = !!lens.flat
    turnMode.setAttribute('aria-pressed', String(!!lens.rotate))
    turnMode.textContent = lens.rotate ? '拖动旋转' : '拖动平移'
    selected.hidden = !current || places.has(current.id)
    hints.textContent = spots.length === 0 ? '当前镜头内没有对象，点全景复位' : ''
    hints.hidden = spots.length !== 0
    const total =
      lens.layer && scope === tree.root ? (tree.byLayer.get(lens.layer)?.length ?? 0) : scope.count
    const represented = count(spots)
    location.hidden = scope === tree.root && !lens.layer
    location.textContent =
      (scope === tree.root ? (lens.layer ?? scope.title) : scope.title) + ' · ' + total + ' 个对象'
    stats.textContent =
      (scope === tree.root && !lens.layer
        ? graph.catalog
          ? '事件 ' +
            sceneCount +
            '　档案 ' +
            registered +
            (incidental > 0 ? '　未建档 ' + incidental : '') +
            '　关系 ' +
            pairs +
            ' 对'
          : '已知记录 ' + sceneCount
        : '') + (represented !== total ? '　镜头内 ' + represented : '')
    back.hidden = scope === tree.root
    flat.textContent = lens.flat ? '三维' : '平面'
    flat.setAttribute('aria-pressed', String(!!lens.flat))
    layers.value = lens.layer ?? ''
    bearing.textContent = lens.flat
      ? '2D'
      : 'AZ ' +
        Math.round(((lens.yaw ?? 0) * 180) / Math.PI) +
        '°　EL ' +
        Math.round(((lens.pitch ?? 0.24) * 180) / Math.PI) +
        '°'
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const style = getComputedStyle(root)
    const tone = (name: string) => style.getPropertyValue('--' + name).trim() || '#648598'
    ctx.fillStyle = tone('particle')
    for (let i = 0; i < Math.ceil((w * h) / 1350); i++) {
      ctx.globalAlpha = 0.16 + 0.18 * (1 + Math.sin(i * 1234))
      const u = (((i * 0.618034 + 0.34 + (lens.x ?? 0) * 0.06) % 1) + 1) % 1,
        v = (((i * 0.382683 * 3.43 + (lens.y ?? 0) * 0.06) % 1) + 1) % 1
      ctx.fillRect(u * w, v * h, i % 11 ? 1 : 2, i % 11 ? 1 : 2)
    }
    ctx.globalAlpha = 0.32
    ctx.strokeStyle = tone('rule')
    ctx.lineWidth = 0.8
    const proj = projector(lens.flat ? 0 : (lens.yaw ?? 0), lens.flat ? 1.3 : (lens.pitch ?? 0.24), 1)
    for (const r of [0.38, 0.71, 1, 1.25]) {
      ctx.beginPath()
      for (let i = 0; i <= 120; i++) {
        const a = (turn * i) / 120,
          pt = proj(orbit(a, r, 0.04))
        ctx.lineTo(cx + pt.x * rx * level, cy + pt.y * ry * level)
      }
      ctx.stroke()
    }
    const drawArc = (a: Spot, b: Spot, hot: boolean, kind: Arc) => {
      ctx.setLineDash(kind === 'message' ? [6, 4] : kind === 'cause' ? [] : [2, 3])
      ctx.strokeStyle = tone(hot ? 'accent' : ink(a.item))
      ctx.lineWidth = hot ? 1.75 : 0.95
      ctx.globalAlpha = hot ? 0.9 : spots.length > 20 ? 0.17 : 0.35
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.quadraticCurveTo(
        (a.x + b.x) / 2 + (b.y - a.y) * 0.09,
        (a.y + b.y) / 2 + (a.x - b.x) * 0.09,
        b.x,
        b.y
      )
      ctx.stroke()
    }
    for (const a of spots)
      for (const [key, kind] of adjacencies.get(a.item.id) ?? []) {
        const b = places.get(key)
        if (b) drawArc(a, b, focus === a.item || focus === b.item, kind)
      }
    if (focus?.target && places.has(focus.id)) {
      const a = places.get(focus.id)!
      if (lastFocus !== focus) {
        lastFocus = focus
        related.clear()
        for (const l of graph.explore(focus.target)) {
          if (['上一记录', '下一记录'].includes(l.caption)) continue
          related.add(tree.key(l.target))
        }
      }
      for (const b of spots)
        if (
          related.has(b.item.id) &&
          !adjacencies.get(focus.id)?.has(b.item.id) &&
          !adjacencies.get(b.item.id)?.has(focus.id)
        )
          drawArc(a, b, true, 'related')
    }
    ctx.setLineDash([])
    if (motion?.changes.length) {
      const now = performance.now()
      started ??= now
      const progress = reduce ? 1 : Math.min(1, (now - started) / 640)
      let moving = false
      for (const m of motion.changes) {
        if (!m.actor || m.kind === 'promise') continue
        const actor = places.get('character:' + m.actor)
        const site = m.site
          ? places.get('location:' + m.site)
          : places.get(tree.key({ kind: 'event', entry: m.entry }))
        if (!actor || !site) continue
        moving = true
        const [from, to] = m.kind === 'arrival' ? [actor, site] : [site, actor]
        const color = tone(m.kind === 'delivery' ? 'accent' : 'gold')
        ctx.globalAlpha = 0.65
        ctx.strokeStyle = color
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(from.x, from.y)
        ctx.lineTo(to.x, to.y)
        ctx.stroke()
        const k = 0.2 + progress * 0.6
        ctx.fillStyle = color
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.arc(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, 3.6, 0, turn)
        ctx.fill()
      }
      if (moving && progress < 1) redraw()
    }
    const active = new Set<SkyItem>()
    for (let item = current; item; item = item.parent) active.add(item)
    for (const [item, b] of buttons)
      if (!places.has(item.id)) {
        if (item === hover) hover = undefined
        b.remove()
        buttons.delete(item)
      }
    for (const p of spots) {
      const { item, x, y, width, height } = p
      const color = tone(ink(item))
      if (item.children || active.has(item) || hover === item) {
        const r = item.children ? 66 : 46
        const glow = ctx.createRadialGradient(x, y, 2, x, y, r)
        glow.addColorStop(0, color)
        glow.addColorStop(1, 'transparent')
        ctx.fillStyle = glow
        ctx.globalAlpha = 0.24
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
        if (item.children) {
          ctx.fillStyle = color
          ctx.globalAlpha = 0.68
          for (let i = 0; i < Math.min(90, item.count); i++) {
            const a = i * 2.39996,
              d = Math.sqrt((i + 0.1) / Math.min(90, item.count))
            ctx.beginPath()
            ctx.arc(x + Math.cos(a) * d * 60, y + Math.sin(a) * d * 46, i % 4 === 0 ? 1.8 : 1.2, 0, turn)
            ctx.fill()
          }
        }
      }
      let b = buttons.get(item)
      if (!b) {
        b = btn('', () => (item.children ? move(item) : visit(item.target!)), 'dwStar')
        b.setAttribute('aria-label', describe(item))
        b.title = label(item)
        b.append(el('i', '', symbol(item)), el('b', '', item.title))
        if (item.children) b.append(el('small', '', String(item.count)))
        b.style.setProperty('--star', 'var(--' + ink(item) + ')')
        b.onfocus = b.onpointerenter = () => {
          hover = item
          redraw()
        }
        b.onblur = b.onpointerleave = () => {
          if (hover === item) hover = undefined
          redraw()
        }
        buttons.set(item, b)
        points.append(b)
      }
      b.style.left = x + 'px'
      b.style.top = y + 'px'
      b.style.width = width + 'px'
      b.style.height = height + 'px'
      b.dataset.dot = String(width <= 28)
      b.dataset.count = String(item.count)
      b.dataset.hit = String(hits.has(item))
      if (item.target?.kind === 'event') {
        b.dataset.fresh = String(motion?.time === item.target.entry.at)
        b.dataset.promise = String(promises.has(item.target.entry))
      }
      b.style.setProperty('--depth', String(0.9 + p.depth * 0.09))
      b.setAttribute('aria-pressed', String(active.has(item)))
    }
    ctx.globalAlpha = 1
  }
  function show(selected: Target, reveal = false) {
    current = tree.items.get(tree.key(selected))
    if (reveal && current) {
      if (lens.layer !== current.layer) delete lens.layer
      const visible = buttons.has(current)
      if (!visible) frameScope(current.parent)
    }
    redraw()
  }
  function zoom(factor: number, x = 0, y = 0) {
    // x,y are fractions of the viewport relative to its optical center.
    const old = lens.scale ?? 1
    const next = clamp(old * factor, 0.38, 24)
    if (lens.scope && old * factor < 0.65) {
      frameScope(skyLevel(tree, lens).parent)
    } else {
      lens.x = clamp(x + (((lens.x ?? 0) - x) * next) / old, -next * 0.62, next * 0.62)
      lens.y = clamp(y + (((lens.y ?? 0) - y) * next) / old, -next * 0.62, next * 0.62)
      lens.scale = next
    }
    changed()
    redraw()
  }
  function rotate(dx: number, dy: number) {
    const w = root.clientWidth,
      h = root.clientHeight
    const anchor = () => skyPositions(tree, lens, w, h).spots.find((s) => s.item === current)
    const before = current && w && h && (lens.scale ?? 1) > 1.1 ? anchor() : undefined
    lens.yaw = (lens.yaw ?? 0) + dx
    lens.pitch = clamp((lens.pitch ?? 0.24) + dy, -1.35, 1.35)
    if (before && (lens.scale ?? 1) > 1.1) {
      const after = anchor()
      if (after) {
        lens.x = (lens.x ?? 0) + (before.x - after.x) / w
        lens.y = (lens.y ?? 0) + (before.y - after.y) / h
      }
    }
    redraw()
  }
  const observer = new ResizeObserver(redraw)
  observer.observe(root)
  const theme = new MutationObserver(redraw)
  const attach = requestAnimationFrame(() => {
    const surface = root.closest('.dwTerminal')
    if (surface) theme.observe(surface, { attributes: true, attributeFilter: ['data-mode'] })
  })
  return {
    root,
    footer,
    index,
    keys,
    home,
    show,
    redraw,
    rotate,
    zoom,
    dispose: () => {
      cancelAnimationFrame(attach)
      cancelAnimationFrame(frame)
      observer.disconnect()
      theme.disconnect()
    }
  }
}
