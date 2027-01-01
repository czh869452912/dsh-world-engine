import type { Change } from '../knowledge/motion.js'
import { worldSky } from './worldSky.js'
import { clamp, type Lens } from './skyTree.js'
import type { AtlasIndex } from '../knowledge/atlasIndex.js'
import { el, btn, select, bar, row, hint, title, stack } from './ui.js'
import { neighborhood, nodeRef, type Target, type Entry } from '../knowledge/neighborhood.js'

type Bookmark = {
  target: Exclude<Target, { kind: 'event' }> | { kind: 'event'; index: number }
  sky: boolean
  lens: Lens
}

export interface Camera {
  subject?: Exclude<Target, { kind: 'event' }>
  zoom?: number
  sky?: boolean
  expanded?: boolean
  lens?: Lens
  history?: Bookmark[]
}
const type = (t: Target) =>
  t.kind === 'event'
    ? '事件'
    : t.kind === 'person'
      ? '人物'
      : t.kind === 'place'
        ? '地点'
        : t.name.startsWith('object:')
          ? '物品'
          : t.name.startsWith('faction:')
            ? '势力'
            : '档案'
const button = (text: string, aria: string, run: () => void) => {
  const b = btn(text, run)
  b.setAttribute('aria-label', aria)
  b.title = aria
  return b
}

export function field(
  entries: Entry[],
  camera: Camera,
  locate: (e: Entry) => void,
  profile?: (name: string) => void,
  pin?: (target: Target) => Promise<unknown>,
  motion?: { time: number; changes: Change[] },
  inspect?: (ref: string) => void,
  catalog?: AtlasIndex,
  query = '',
  jump?: (id: string) => void
) {
  const graph = neighborhood(entries, catalog)
  const label = graph.title
  const root = el('div', 'dwField')
  const stage = el('div', 'dwViewport')
  stage.tabIndex = 0
  stage.setAttribute('aria-label', '世界关联画布')
  const plane = el('div', 'dwPlane')
  const ring = el('div', 'dwDial')
  const tools = row()
  const controls = bar(el('strong', '', '世界观测'), tools)
  const readout = el('div', 'dwMapReading')
  readout.setAttribute('aria-live', 'polite')
  const footer = bar()
  const subject = stack()
  const tray = el('div', 'dwOrbitDock')
  const center = el('div', 'dwHub')
  center.tabIndex = -1
  plane.append(ring)
  stage.append(plane)
  root.append(controls, readout, stage, footer)
  let current: Target | undefined
  let anchor: Entry | undefined
  let page = 0
  const history = (camera.history ??= [])
  let x = 0,
    y = 0
  let zoom = camera.zoom ?? 1
  const lens = (camera.lens ??= {})
  function remember() {
    if (!current) return
    history.push({
      target: current.kind === 'event' ? { kind: 'event', index: entries.indexOf(current.entry) } : current,
      sky: !!camera.sky,
      lens: { ...lens }
    })
    if (history.length > 30) history.shift()
    back.disabled = false
  }
  const sky = worldSky(entries, graph, lens, (t) => visit(t, true, true), remember, transform, query, motion)
  const mode = button('', '切换星图与局部关联', () => {
    camera.sky = !camera.sky
    if (current) draw(current, page)
  })
  controls.insertBefore(mode, tools)
  stage.append(sky.root)
  root.insertBefore(sky.footer, readout)
  const expand = button('⛶', '展开星图画布', () => {
    camera.expanded = !camera.expanded
    resize()
    root.scrollIntoView({ block: 'start', inline: 'nearest' })
  })
  function resize() {
    const widened = !!camera.expanded
    root.dataset.expanded = String(widened)
    expand.textContent = widened ? '收起' : '⛶'
    expand.title = widened ? '收起星图画布' : '展开星图画布'
    expand.setAttribute('aria-label', expand.title)
    expand.setAttribute('aria-pressed', String(widened))
  }
  sky.keys.append(expand)
  resize()
  const scale = button('100%', '重置视野', () => {
    if (camera.sky) {
      sky.home()
      return
    }
    zoom = 1
    x = y = 0
    transform()
  })
  function transform() {
    if (camera.sky) {
      scale.textContent = Math.round((lens.scale ?? 1) * 100) + '%'
      sky.redraw()
      return
    }
    const w = stage.clientWidth || 600,
      h = stage.clientHeight || 290
    x = Math.max(-w * zoom * 0.45, Math.min(w * zoom * 0.45, x))
    y = Math.max(-h * zoom * 0.43, Math.min(h * zoom * 0.43, y))
    plane.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')'
    scale.textContent = Math.round(zoom * 100) + '%'
    camera.zoom = zoom
  }
  function change(d: number) {
    if (camera.sky) {
      sky.zoom(d > 0 ? 1.28 : 1 / 1.28)
      return
    }
    zoom = Math.max(0.65, Math.min(1.75, zoom + d))
    transform()
  }
  let drag: { id: number; x: number; y: number } | undefined
  const touches = new Map<number, { x: number; y: number }>()
  const pinch = () => {
    const [a, b] = touches.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y) }
  }
  const pan = (dx: number, dy: number) => {
    const bound = 0.62 * (lens.scale ?? 1)
    lens.x = clamp((lens.x ?? 0) + dx / stage.clientWidth, -bound, bound)
    lens.y = clamp((lens.y ?? 0) + dy / stage.clientHeight, -bound, bound)
    sky.redraw()
  }
  const zoomAt = (amount: number, clientX: number, clientY: number) => {
    const r = stage.getBoundingClientRect()
    sky.zoom(amount, (clientX - r.left) / r.width - 0.5, (clientY - r.top - 12) / r.height - 0.5)
  }
  stage.addEventListener(
    'wheel',
    (e) => {
      if (!camera.sky || !e.deltaY) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1
      zoomAt(Math.exp(-Math.max(-180, Math.min(180, e.deltaY * unit)) * 0.0028), e.clientX, e.clientY)
    },
    { passive: false }
  )
  stage.onpointerdown = (e) => {
    if (camera.sky && e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size === 2) {
        drag = undefined
        for (const id of touches.keys()) stage.setPointerCapture(id)
        return
      }
    }
    if (e.button || (e.target as Element).closest('button')) return
    drag = { id: e.pointerId, x: e.clientX - (camera.sky ? 0 : x), y: e.clientY - (camera.sky ? 0 : y) }
    stage.setPointerCapture(e.pointerId)
  }
  stage.onpointermove = (e) => {
    if (touches.has(e.pointerId)) {
      const before = touches.size === 2 ? pinch() : null
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (before) {
        const now = pinch()
        if (before.d && now.d) zoomAt(now.d / before.d, before.x, before.y)
        pan(now.x - before.x, now.y - before.y)
        return
      }
    }
    if (drag?.id !== e.pointerId) return
    if (camera.sky) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (e.shiftKey !== !!lens.rotate && !lens.flat) sky.rotate(dx * 0.009, dy * 0.008)
      else pan(dx, dy)
      drag.x = e.clientX
      drag.y = e.clientY
      return
    }
    x = e.clientX - drag.x
    y = e.clientY - drag.y
    transform()
  }
  stage.onpointerup =
    stage.onpointercancel =
    stage.onlostpointercapture =
      (e) => {
        touches.delete(e.pointerId)
        if (drag?.id === e.pointerId) drag = undefined
      }
  stage.onkeydown = (e) => {
    if (e.target !== stage) return
    if (camera.sky && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      if (e.shiftKey || lens.flat)
        pan(
          e.key === 'ArrowLeft' ? 28 : e.key === 'ArrowRight' ? -28 : 0,
          e.key === 'ArrowUp' ? 28 : e.key === 'ArrowDown' ? -28 : 0
        )
      else
        sky.rotate(
          e.key === 'ArrowLeft' ? -0.18 : e.key === 'ArrowRight' ? 0.18 : 0,
          e.key === 'ArrowUp' ? -0.12 : e.key === 'ArrowDown' ? 0.12 : 0
        )
      e.preventDefault()
      return
    }
    if (e.key === 'ArrowLeft') x += 28
    else if (e.key === 'ArrowRight') x -= 28
    else if (e.key === 'ArrowUp') y += 28
    else if (e.key === 'ArrowDown') y -= 28
    else if (e.key === '+') change(0.15)
    else if (e.key === '-') change(-0.15)
    else if (e.key === '0' || e.key === 'Home') scale.click()
    else return
    transform()
    e.preventDefault()
  }
  const options: Target[] = [
    ...Array.from(graph.people.keys(), (name) => ({ kind: 'person' as const, name })),
    ...Array.from(graph.sites.keys(), (name) => ({ kind: 'place' as const, name })),
    ...Array.from(graph.entities.keys(), (name) => ({ kind: 'entity' as const, name }))
  ]
  const picker = select(
    [['', '所选事件'], ...options.map((n, i) => [String(i), type(n) + ' · ' + label(n)])],
    '',
    (v) => {
      if (v === '') {
        if (anchor) visit({ kind: 'event', entry: anchor })
      } else visit(options[Number(v)])
    }
  )
  picker.setAttribute('aria-label', '聚焦人物或地点')
  const back = button('↶', '返回上一节点', () => {
    const mark = history.pop()
    if (!mark) return
    for (const key of Object.keys(lens) as (keyof Lens)[]) delete lens[key]
    Object.assign(lens, mark.lens)
    const t = mark.target
    if (t.kind !== 'event') visit(t, false, mark.sky)
    else if (entries[t.index]) visit({ kind: 'event', entry: entries[t.index] }, false, mark.sky)
  })
  tools.append(back)
  if (options.length) tools.append(picker)
  tools.append(
    button('−', '缩小画布', () => change(-0.15)),
    scale,
    button('+', '放大画布', () => change(0.15))
  )
  function visit(t: Target, push = true, global = !!camera.sky) {
    if (push) remember()
    camera.sky = global
    if (global && push) sky.show(t, true)
    if (t.kind === 'event') locate(t.entry)
    else draw(t)
    if (global)
      requestAnimationFrame(() =>
        root.querySelector<HTMLButtonElement>('.dwStar[aria-pressed=true]')?.focus({ preventScroll: true })
      )
    else center.focus({ preventScroll: true })
  }
  function draw(t: Target, next = 0) {
    current = t
    const global = !!camera.sky
    mode.textContent = global ? '局部关联' : '三维星图'
    mode.setAttribute('aria-pressed', String(global))
    plane.hidden = footer.hidden = global
    sky.root.hidden = !global
    sky.footer.hidden = !global && !query
    sky.footer.classList.toggle('dwLocalResults', !global)
    sky.index.hidden = !global && !query
    if (global) sky.show(t)
    camera.subject = t.kind === 'event' ? undefined : t
    page = next
    back.disabled = !history.length
    picker.value = String(
      options.findIndex((o) => t.kind !== 'event' && o.kind === t.kind && o.name === t.name)
    ).replace(/^-1$/, '')
    x = y = 0
    transform()
    const links = graph.explore(t)
    // Keep an explanation above the canvas on small surfaces where the
    // full inspector would otherwise start below the fold.
    const last = links.find((l) => l.target.kind === 'event')?.target
    const context = t.kind === 'event' ? t.entry : last?.kind === 'event' ? last.entry : undefined
    const line = t.kind === 'event' ? 'T' + t.entry.at + ' · ' + t.entry.name : type(t) + ' · ' + label(t)
    const transition = context?.scene?.changes.find((c) => c.at === context.at)?.text
    const dossier = t.kind !== 'event' ? graph.records.get(nodeRef(t.kind, t.name)) : undefined
    const excerpt =
      t.kind === 'event'
        ? context?.text
        : dossier?.summary || (context && 'T' + context.at + ' · ' + context.name + '　' + context.text)
    const heading = button('', '查看所选节点详情', () => {
      const panel = t.kind === 'event' ? tray.nextElementSibling : tray
      if (panel instanceof HTMLElement) {
        panel.tabIndex = -1
        panel.focus({ preventScroll: true })
        panel.scrollIntoView({ block: 'start', inline: 'nearest' })
      }
    })
    heading.append(el('b', '', line), el('span', '', '详情 ↓'))
    readout.replaceChildren(heading)
    if (excerpt) readout.append(el('p', '', excerpt))
    if (transition && transition !== excerpt) readout.append(el('small', '', transition))
    const columns = [links.filter((l) => l.side === 0), links.filter((l) => l.side === 1)]
    const pages = Math.max(1, ...columns.map((l) => Math.ceil(l.length / 4)))
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 1000 300')
    svg.setAttribute('preserveAspectRatio', 'none')
    svg.setAttribute('aria-hidden', 'true')
    plane.replaceChildren(ring, svg, center)
    const meta =
      t.kind === 'event'
        ? 'T' + t.entry.at + ' / ' + t.entry.track
        : t.kind === 'person'
          ? (graph.here.get(t.name) ?? '人物')
          : type(t)
    center.replaceChildren(el('small', '', meta), el('b', '', label(t)))
    center.title = label(t)
    center.setAttribute('aria-live', 'polite')
    const counts = columns.map((l) => l.slice(page * 4, page * 4 + 4))
    counts.forEach((items, i) =>
      items.forEach(({ target, caption }, j) => {
        const py = 150 + (j - (items.length - 1) / 2) * 68
        const edge = document.createElementNS(svg.namespaceURI, 'path')
        edge.setAttribute(
          'd',
          i ? 'M 500 150 C 635 150 620 ' + py + ' 760 ' + py : 'M 500 150 C 365 150 380 ' + py + ' 240 ' + py
        )
        edge.setAttribute('vector-effect', 'non-scaling-stroke')
        edge.setAttribute('class', target.kind)
        svg.append(edge)
        const text = caption + ' · ' + (target.kind === 'event' ? 'T' + target.entry.at : type(target))
        const node = button('', text + ' · ' + label(target), () => visit(target))
        node.className = 'dwSatellite ' + target.kind
        node.style.top = py / 3 + '%'
        node.style.left = i ? '83%' : '17%'
        node.append(el('small', '', text), el('b', '', label(target)))
        plane.append(node)
      })
    )
    subject.replaceChildren()
    tray.hidden = t.kind === 'event'
    if (t.kind !== 'event') {
      subject.append(hint(type(t)), title(label(t)))
      const ref = nodeRef(t.kind, t.name)
      if (dossier?.summary) subject.append(el('p', 'prose', dossier.summary))
      if (dossier?.aliases?.length) subject.append(hint('别名 · ' + dossier.aliases.join('、')))
      if (tray.parentElement) tray.parentElement.scrollTop = 0
      if (t.kind === 'person') {
        const site = graph.here.get(t.name)
        if (site) subject.append(hint('当前状态 · ' + label({ kind: 'place', name: site })))
        if (profile) subject.append(btn('查看' + label(t) + '的资料', () => profile(t.name)))
      } else if (inspect)
        subject.append(btn('打开档案 ↗', () => inspect(t.kind === 'place' ? 'location:' + t.name : t.name)))
      const related = links.filter((l) => l.target.kind !== 'event')
      if (related.length) {
        subject.append(hint('关联对象 · ' + related.length))
        for (const l of related)
          subject.append(btn(l.caption + ' · ' + label(l.target), () => visit(l.target)))
      }
      const notes = catalog?.notes.filter((m) => t.kind === 'person' && m.actor === t.name) ?? []
      if (notes.length) {
        subject.append(hint('已收到的记忆 · ' + notes.length))
        for (const m of notes.slice(-4).reverse())
          subject.append(el('p', 'prose', 'T' + m.at + '　' + m.note))
      }
      const mentions = catalog?.mentions.filter((m) => m.ref === ref) ?? []
      if (mentions.length) {
        const list = el('details', '', el('summary', '', '文字提及 · ' + mentions.length))
        list.setAttribute('open', '')
        for (const m of mentions) {
          const entry = graph.byId.get(m.event)
          if (m.passage && jump) list.append(btn(m.source + ' · ' + m.quote, () => jump(m.passage!)))
          else if (entry) list.append(btn(m.source + ' · ' + m.quote, () => visit({ kind: 'event', entry })))
        }
        subject.append(list)
      }
      const refs = graph.namesByKind[t.kind].get(t.name)
      if (refs?.size) subject.append(hint('近期记录'))
      for (const v of [...(refs ?? [])].reverse().slice(0, 5))
        subject.append(btn('T' + v.at + ' · ' + v.name, () => visit({ kind: 'event', entry: v })))
    }
    const summary = links.length + ' 项关联'
    footer.replaceChildren(hint(summary), hint('拖动画布 · 点击节点追溯'))
    if (pages > 1) {
      const prev = button('‹', '上一组关联', () => draw(t, page - 1))
      const after = button('›', '下一组关联', () => draw(t, page + 1))
      prev.disabled = !page
      after.disabled = page + 1 === pages
      footer.replaceChildren(hint(summary), row(prev, page + 1 + ' / ' + pages, after))
    }
  }
  function show(v?: Entry, restore = false, reveal = false) {
    if (v && camera.sky && reveal) {
      remember()
      sky.show({ kind: 'event', entry: v }, true)
    }
    anchor = v
    const saved = camera.subject
    if (restore && saved && graph.namesByKind[saved.kind]?.has(saved.name)) draw(saved)
    else if (v) draw({ kind: 'event', entry: v })
    else if (options[0]) draw(options[0])
    else if (entries[0]) draw({ kind: 'event', entry: entries[0] })
  }
  if (pin) {
    const action = btn('引用到对话', () => current && pin(current), 'dwAssign')
    controls.append(action)
  }
  if (motion?.changes.length) {
    const strip = el('div', 'dwChanges')
    strip.setAttribute('aria-label', '本刻动向与伏笔')
    strip.append(el('small', '', 'T' + motion.time))
    for (const c of motion.changes) {
      const b = btn(c.text, () => visit({ kind: 'event', entry: c.entry }), c.kind)
      b.title = c.text + ' · 查看依据'
      strip.append(b)
    }
    root.append(strip)
  }
  tray.append(subject)
  return { root, show, tray, dispose: sky.dispose }
}
