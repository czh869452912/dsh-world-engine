;(() => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const host = window.dshCanvas
  const chart = $('chart')
  const palette = {
    人物: 'accent',
    势力: 'purple',
    地点: 'teal',
    物品: 'gold',
    故事线: 'teal',
    世界观: 'purple',
    事件: 'rust',
    正文: 'teal',
    剧本: 'gold'
  }
  const sources = {
    canon: '正史',
    draft: '在写草稿',
    pending: '最新待审稿',
    picked: '所选稿件',
    follow: '跟随创作'
  }
  const color = (type) => 'var(--' + (Object.hasOwn(palette, type) ? palette[type] : 'muted') + ')'
  const changeColor = (mark) => (mark === '新增' ? 'var(--teal)' : 'var(--rust)')
  const svg = (type, props, content) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', type)
    for (const [key, value] of Object.entries(props)) n.setAttribute(key, String(value))
    if (content != null) n.textContent = content
    return n
  }
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
  const short = (text, max) =>
    Array.from(text).length > max
      ? Array.from(text)
          .slice(0, max - 1)
          .join('') + '…'
      : text
  const point = (e) => ({ x: e.clientX, y: e.clientY })
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  let data = { nodes: [], edges: [] },
    selected = -1,
    positions = [],
    angle = 0.32,
    tilt = 0.2,
    scale = 1,
    shiftX = 0,
    shiftY = 0,
    depth = false
  let hidden = false,
    pending = false,
    queued = false,
    lastError
  const pointers = new Map()
  let origin,
    last,
    spread = 0,
    dragged = false,
    hit = -1
  function inform(message) {
    $('error').textContent = message
    $('error').hidden = false
    clearTimeout(lastError)
    lastError = setTimeout(() => ($('error').hidden = true), 2400)
  }
  async function send(op, extra = {}) {
    if (!host || !data.ticket || pending) return
    pending = true
    try {
      await host.invoke('explore', { op, ticket: data.ticket, ...extra })
    } catch {
      inform('连接未就绪，请稍后重试')
    } finally {
      pending = false
    }
  }
  function reset() {
    scale = 1
    shiftX = 0
    shiftY = 0
    angle = 0.32
    tilt = 0.2
    draw()
  }
  // Deterministic force layout. Optimise in screen space so wide labels and
  // nearby nodes remain selectable on narrow phones. Rotation uses real z.
  function layout() {
    const n = data.nodes.length
    if (!n) {
      positions = []
      return
    }
    const w = Math.max(135, chart.clientWidth - 66),
      h = Math.max(72, chart.clientHeight - 148)
    const ideal = clamp(Math.sqrt((w * h) / n) * 0.9, 47, 145)
    const points = data.nodes.map((node, i) => {
      const t = i * 2.399963229728653
      const r = Math.sqrt((i + 0.1) / n) * 0.44
      return { x: Math.cos(t) * w * r, y: Math.sin(t) * h * r, z: Math.sin(t * 0.81) * Math.min(w, h) * 0.26 }
    })
    for (let step = 0; step < 110; step++) {
      const f = points.map((p) => ({ x: -p.x * 0.021, y: -p.y * 0.021 }))
      const apply = (i, j, weight) => {
        const dx = points[i].x - points[j].x,
          dy = points[i].y - points[j].y
        const d = Math.max(0.1, Math.hypot(dx, dy))
        const push =
          weight === 0
            ? Math.min(32, ((ideal * ideal) / (d * d)) * 9 + Math.max(0, 57 - d) * 0.45)
            : -(d - ideal * 0.83) * 0.09
        const x = (dx * push) / d,
          y = (dy * push) / d
        f[i].x += x
        f[i].y += y
        f[j].x -= x
        f[j].y -= y
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) apply(i, j, 0)
      for (const { a, b } of data.edges) apply(a, b, 1)
      points.forEach((p, i) => {
        const v = (1 - step / 118) * 0.62
        p.x = clamp(p.x + f[i].x * v, -w * 0.47, w * 0.47)
        p.y = clamp(p.y + f[i].y * v, -h * 0.47, h * 0.47)
        if (data.focus && i === 0) p.x = p.y = 0
      })
    }
    if (n === 1) points[0] = { x: 0, y: 0, z: 0 }
    positions = points
  }
  function project(p, w, h, i) {
    const c = Math.cos(angle),
      sn = Math.sin(angle),
      ct = Math.cos(tilt),
      st = Math.sin(tilt)
    const x = depth ? p.x * c - p.z * sn : p.x
    const z = p.z * c + p.x * sn
    const y = depth ? p.y * ct - z * st : p.y
    const dz = depth ? z * ct + p.y * st : 0
    const d = Math.max(w, h) * 1.2
    const k = d / (d - dz)
    return {
      i,
      x: w / 2 + x * scale * k + shiftX,
      y: h / 2 - 6 + y * scale * k + shiftY,
      z: dz,
      k,
      r: (7 + Math.min(6, Math.sqrt(data.nodes[i].degree) * 1.5)) * k
    }
  }
  function draw() {
    if (hidden || queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      if (hidden) return
      const w = chart.clientWidth,
        h = chart.clientHeight
      if (!w || !h) return
      const projected = positions.map((p, i) => project(p, w, h, i))
      // Fit the rotated volume even in portrait. Then relax overlapping
      // markers in the projected plane while preserving their depth order.
      if (depth && scale <= 1) {
        const fit = Math.max(
          1,
          ...projected.map((p) =>
            Math.max(
              Math.abs(p.x - w / 2) / Math.max(1, w / 2 - 27),
              Math.abs(p.y - h / 2) / Math.max(1, h / 2 - 63)
            )
          )
        )
        for (const p of projected) {
          p.x = w / 2 + (p.x - w / 2) / fit
          p.y = h / 2 + (p.y - h / 2) / fit
        }
      }
      if (scale >= 1)
        for (let round = 0; round < 7; round++)
          for (let i = 0; i < projected.length; i++)
            for (let j = 0; j < i; j++) {
              const a = projected[i],
                b = projected[j],
                dx = b.x - a.x,
                dy = b.y - a.y
              const dist = Math.max(0.01, Math.hypot(dx, dy))
              const gap = a.r + b.r + 14 - dist
              if (gap <= 0) continue
              const k = gap / (2 * dist)
              a.x -= dx * k
              a.y -= dy * k
              b.x += dx * k
              b.y += dy * k
            }
      const frag = document.createDocumentFragment()
      const linked = new Set([selected])
      const boxes = projected.map((p) => ({
        x: p.x - p.r - 3,
        y: p.y - p.r - 3,
        w: p.r * 2 + 6,
        h: p.r * 2 + 6
      }))
      const label = (x, y, name, cl, required = false) => {
        const width = Array.from(name).reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 12 : 7), 6)
        const box = { x: x - width / 2, y: y - 11, w: width, h: 16 }
        if (
          !required &&
          (box.x < 0 ||
            box.x + width > w ||
            y < 32 ||
            y > h - 35 ||
            boxes.some(
              (t) => box.x < t.x + t.w && box.x + box.w > t.x && box.y < t.y + t.h && box.y + box.h > t.y
            ))
        )
          return false
        boxes.push(box)
        frag.append(svg('text', { x, y, 'text-anchor': 'middle', class: cl }, name))
        return true
      }
      const captions = []
      const used = new Set()
      for (const { a, b, label: text, mark } of data.edges) {
        const near = a === selected || b === selected
        if (near) {
          linked.add(a)
          linked.add(b)
        }
        const key = [a, b].sort().join('-')
        if (used.has(key)) continue
        used.add(key)
        const p = projected[a],
          q = projected[b]
        const l = Math.hypot(p.x - q.x, p.y - q.y) || 1
        const ux = (q.x - p.x) / l,
          uy = (q.y - p.y) / l
        const x = q.x - ux * (q.r + 5),
          y = q.y - uy * (q.r + 5)
        const group = svg('g', { opacity: selected >= 0 && !near ? 0.22 : 1 })
        group.append(
          svg('path', {
            class: mark ? 'edge amended' : near ? 'edge highlight' : 'edge',
            ...(mark && { style: 'stroke:' + changeColor(mark) }),
            d: 'M' + p.x + ' ' + p.y + ' L' + x + ' ' + y
          })
        )
        if (l > 40)
          group.append(
            svg('path', {
              fill: mark ? changeColor(mark) : near ? 'var(--accent)' : 'var(--muted)',
              opacity: near || mark ? 1 : 0.54,
              d:
                'M' +
                x +
                ' ' +
                y +
                ' l' +
                (-7 * ux + 3 * uy) +
                ' ' +
                (-7 * uy - 3 * ux) +
                ' l' +
                -6 * uy +
                ' ' +
                6 * ux +
                ' Z'
            })
          )
        frag.append(group)
        if (near || data.nodes.length <= 7)
          captions.push([(p.x + q.x) / 2, (p.y + q.y) / 2 - 3, short(text, 7)])
      }
      const ordered = projected.slice().sort((p, q) => p.z - q.z)
      for (const p of ordered) {
        const item = data.nodes[p.i],
          active = selected === p.i
        const shade = color(item.type)
        const group = svg('g', {
          'data-node': p.i,
          role: 'button',
          tabindex: 0,
          'aria-label': [item.name, item.type, item.mark].filter(Boolean).join('，'),
          'aria-pressed': active,
          transform: 'translate(' + p.x + ' ' + p.y + ')',
          opacity: selected >= 0 && !linked.has(p.i) ? 0.38 : clamp(p.k, 0.65, 1)
        })
        group.append(svg('circle', { r: 21, fill: 'transparent' }))
        if (active) group.append(svg('circle', { r: p.r + 8, fill: shade, opacity: 0.18 }))
        group.append(svg('circle', { class: 'halo', r: p.r + 2, stroke: shade }))
        group.append(svg('circle', { r: p.r - 1, fill: shade, opacity: active ? 1 : 0.87 }))
        if (item.mark) {
          const x = p.r * 0.82,
            y = -x
          group.append(
            svg('circle', {
              cx: x,
              cy: y,
              r: 6.2,
              fill: changeColor(item.mark),
              stroke: 'var(--paper)',
              'stroke-width': 1.5
            })
          )
          group.append(
            svg('path', {
              d: 'M' + (x - 2.6) + ' ' + y + 'h5.2' + (item.mark === '新增' ? 'm-2.6 -2.6v5.2' : ''),
              transform: item.mark === '新增' ? '' : 'rotate(-45 ' + x + ' ' + y + ')',
              stroke: 'var(--paper)',
              'stroke-width': 1.6,
              'stroke-linecap': 'round'
            })
          )
        }
        frag.append(group)
      }
      projected.sort(
        (a, b) =>
          Number(b.i === selected) - Number(a.i === selected) ||
          Number(linked.has(b.i)) - Number(linked.has(a.i))
      )
      for (const p of projected) {
        const name = short(data.nodes[p.i].name, projected.length > 14 ? 6 : 10)
        const x = clamp(
          p.x,
          Math.min(62, Array.from(name).length * 6 + 4),
          w - Math.min(62, Array.from(name).length * 6 + 4)
        )
        if (p.x < 0 || p.x > w) continue
        if (
          !label(x, p.y + p.r + 19, name, 'nodeLabel') &&
          !label(x, p.y - p.r - 9, name, 'nodeLabel', p.i === selected)
        ) {
          const shift = Array.from(name).length * 6 + 7 + p.r
          if (!label(p.x + shift, p.y + 4, name, 'nodeLabel')) label(p.x - shift, p.y + 4, name, 'nodeLabel')
        }
      }
      captions.forEach((args) => label(...args, 'edgeLabel'))
      chart.replaceChildren(frag)
    })
  }
  function choose(i) {
    if (!data.nodes[i]) i = -1
    selected = i
    $('detail').hidden = i < 0
    $('guide').hidden = i >= 0
    if (i >= 0) {
      const n = data.nodes[i]
      $('type').textContent = [n.type, n.mark].filter(Boolean).join(' · ')
      $('type').style.setProperty('--swatch', color(n.type))
      $('name').textContent = n.name
      $('summary').textContent = [n.at != null ? 'T' + n.at : '', n.degree + ' 条联系', n.detail]
        .filter(Boolean)
        .join(' · ')
      const contacts = $('contacts')
      contacts.replaceChildren()
      data.edges.forEach((edge) => {
        if (edge.a !== i && edge.b !== i) return
        const target = edge.a === i ? edge.b : edge.a
        const el = document.createElement('button')
        el.textContent =
          (edge.a === i ? '→ ' : '← ') +
          short(data.nodes[target].name, 10) +
          ' · ' +
          short(edge.label, 10) +
          (edge.mark ? ' · ' + edge.mark : '') +
          (edge.at != null ? ' · T' + edge.at : '')
        el.onclick = () => choose(target)
        contacts.append(el)
      })
      contacts.hidden = contacts.childElementCount === 0
      $('open').textContent = data.readOnly ? '只读详情' : '查看详情'
    }
    layout()
    draw()
  }
  function show(frame) {
    const model = frame?.data
    data = { nodes: [], edges: [], ...model }
    const ok = Boolean(model?.nodes?.length)
    $('empty').hidden = ok
    $('empty').textContent =
      data.empty ||
      (!data.ticket
        ? '等待世界创作会话…'
        : data.comparison?.only
          ? '当前范围没有可标出的变化。已移除的记录可在下方核对。'
          : data.layer === 'groups'
            ? '还没有势力或任职记录。'
            : '当前范围没有对象。请切换图层、时刻或关键词。')
    $('book').textContent = data.title || '世界图谱'
    $('version').textContent = data.branch
      ? [data.branch, data.sourceTitle || sources[data.source], '作者视角'].join(' · ')
      : '只读'
    const select = $('source')
    select.replaceChildren(
      ...(data.sources || []).map((s) => new Option(sources[s], s, false, s === data.source))
    )
    select.hidden = (data.sources?.length ?? 0) < 2 && !data.empty
    for (const b of document.querySelectorAll('[data-layer]'))
      b.setAttribute('aria-pressed', b.dataset.layer === data.layer ? 'true' : 'false')
    const key = $('key')
    key.replaceChildren()
    for (const type of [...new Set(data.nodes.map((n) => n.type))].slice(0, 5)) {
      const mark = document.createElement('span')
      mark.style.setProperty('--swatch', color(type))
      mark.textContent = short(type, 5)
      key.append(mark)
    }
    const at = data.at ?? 0
    $('time').max = data.through ?? 0
    $('time').value = at
    $('time').disabled = !data.through
    $('now').textContent = 'T' + at
    $('earlier').disabled = !at
    $('later').disabled = at >= (data.through ?? 0)
    $('term').value = data.query || ''
    const review = data.comparison
    $('review').hidden = !review
    if (review) {
      $('against').textContent =
        '对照' +
        (review.base ? ' v' + review.base : '起点') +
        ' · ' +
        review.count +
        ' 项' +
        (review.removed ? ' · 移除 ' + review.removed : '')
      $('changes').setAttribute('aria-pressed', String(!!review.only))
      $('compare').textContent = data.layer === 'events' ? '剧情演进' : '关系变化'
    }
    $('overview').hidden = !(data.focus || data.query)
    $('prev').hidden = $('next').hidden = !(data.total > data.limit)
    $('prev').disabled = !data.offset
    $('next').disabled = data.offset + data.limit >= data.total
    $('range').textContent = ok
      ? (data.focus ? '邻居 · ' : '') +
        (data.total > data.limit
          ? data.offset + 1 + '–' + Math.min(data.offset + data.limit, data.total) + ' / ' + data.total
          : data.total + (data.query && !data.focus ? ' 项匹配' : ' 个对象')) +
        ' · ' +
        data.edges.length +
        (data.hasMore ? '+' : '') +
        ' 条联系'
      : ''
    choose(data.focus && ok ? 0 : -1)
    reset()
  }
  function target(e) {
    const node = e.target.closest('[data-node]')
    return node ? Number(node.dataset.node) : -1
  }
  chart.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    chart.setPointerCapture(e.pointerId)
    const p = point(e)
    pointers.set(e.pointerId, p)
    if (pointers.size === 1) {
      origin = last = p
      dragged = false
      hit = target(e)
    } else if (pointers.size === 2) {
      spread = distance(...pointers.values())
      dragged = true
    }
  })
  chart.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return
    const p = point(e)
    pointers.set(e.pointerId, p)
    if (pointers.size === 2) {
      const len = distance(...pointers.values())
      scale = clamp((scale * len) / Math.max(1, spread), 0.45, 4)
      spread = len
    } else if (pointers.size === 1) {
      if (distance(origin, p) > 5) dragged = true
      if (!dragged) return
      const dx = p.x - last.x,
        dy = p.y - last.y
      if (depth) {
        angle += dx * 0.011
        tilt = clamp(tilt + dy * 0.012, -1.45, 1.45)
      } else {
        shiftX += dx
        shiftY += dy
      }
    }
    last = p
    draw()
  })
  const release = (e) => {
    if (!pointers.delete(e.pointerId)) return
    if (pointers.size === 1) last = pointers.values().next().value
    if (!pointers.size && !dragged && e.type === 'pointerup') choose(hit)
  }
  chart.addEventListener('pointerup', release)
  chart.addEventListener('pointercancel', release)
  chart.addEventListener('lostpointercapture', release)
  chart.addEventListener('keydown', (e) => {
    if (['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      const i = target(e)
      choose(i)
      requestAnimationFrame(() => chart.querySelector('[data-node="' + i + '"]')?.focus())
    }
  })
  chart.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      scale = clamp(scale * Math.exp(-e.deltaY * 0.002), 0.45, 4)
      draw()
    },
    { passive: false }
  )
  $('mode').onclick = () => {
    depth = !depth
    $('mode').textContent = depth ? '2D' : '3D'
    $('guide').textContent = depth
      ? '拖动旋转图谱，双指缩放，点选节点查看联系'
      : '点选节点查看联系，拖动平移，双指缩放'
    reset()
  }
  $('fit').onclick = reset
  $('close').onclick = () => choose(-1)
  $('focus').onclick = () => send('focus', { index: selected })
  $('open').onclick = () => send('open', { index: selected })
  $('source').onchange = (e) => send('source', { source: e.target.value })
  $('prev').onclick = () => send('prev')
  $('next').onclick = () => send('next')
  $('overview').onclick = () => send('overview')
  $('changes').onclick = () => send('changes')
  $('compare').onclick = () => send('compare')
  $('time').oninput = (e) => ($('now').textContent = 'T' + e.target.value)
  $('time').onchange = (e) => send('time', { at: Number(e.target.value) })
  $('earlier').onclick = () => send('time', { at: data.at - 1 })
  $('later').onclick = () => send('time', { at: data.at + 1 })
  for (const b of document.querySelectorAll('[data-layer]'))
    b.onclick = () => send('layer', { layer: b.dataset.layer })
  $('searchToggle').onclick = () => {
    $('searchbar').hidden = !$('searchbar').hidden
    if (!$('searchbar').hidden) $('term').focus()
  }
  $('search').onclick = () => {
    $('searchbar').hidden = true
    send('search', { query: $('term').value })
  }
  $('term').onkeydown = (e) => {
    if (e.key === 'Enter') $('search').click()
  }
  new ResizeObserver(() => {
    layout()
    draw()
  }).observe(chart)
  if (!host) {
    $('empty').textContent = '请在 DSH Go 的世界创作会话中打开图谱。'
    return
  }
  host.onQuiet(({ hidden: value }) => {
    hidden = value
    if (!hidden) draw()
  })
  host.onInit(show)
  host.onPatch(show)
  host.ready()
})()
