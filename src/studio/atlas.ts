import { changesAt } from '../knowledge/motion.js'
import { playback } from './playback.js'
import { field, type Camera } from './field.js'
import { bar, btn, details, el, hint, panel, pill, row, select, stack, title } from './ui.js'
import { snapshot, beliefs, mind, observe, impact, goalProgress } from '../engine/index.js'
import type { evaluate } from '../project/schema.js'
import type { Entry } from '../knowledge/neighborhood.js'
import { sceneConsequences } from '../knowledge/eventScenes.js'
import { visibleEntries } from '../knowledge/selection.js'
import { atlasIndex } from '../knowledge/atlasIndex.js'
import { network as authorNetwork } from '../knowledge/network.js'

// Browsers may leave a partially visible button behind the pinned story lane.
// Move only this table, by the minimum distance needed to reveal its focus ring.
function revealMoment(button: HTMLButtonElement) {
  const clip = button.closest<HTMLElement>('.scroll')
  const label = button.closest('tr')?.firstElementChild
  if (!clip || !label) return
  const start = label.getBoundingClientRect().right + 4
  const end = clip.getBoundingClientRect().left + clip.clientLeft + clip.clientWidth - 4
  const rect = button.getBoundingClientRect()
  if (rect.left < start || rect.width > end - start) clip.scrollLeft += rect.left - start
  else if (rect.right > end) clip.scrollLeft += rect.right - end
}

function network(
  people: string[],
  entries: Entry[],
  focus: string,
  choose: (name: string) => void,
  display: (name: string) => string
) {
  const wrap = stack()
  const all = entries.filter((e) => e.relation && (!focus || e.relation.slice(0, 2).includes(focus)))
  const neighbors = new Set(all.flatMap((e) => e.relation!.slice(0, 2)))
  const group = focus ? [focus, ...people.filter((n) => neighbors.has(n) && n !== focus)] : people
  const names = group.slice(0, 12)
  const pairs = new Map<string, Entry[]>()
  for (const e of all) {
    const [source, target] = e.relation!
    if (!names.includes(source) || !names.includes(target) || source === target) continue
    const key = JSON.stringify([source, target])
    if (!pairs.has(key)) pairs.set(key, [])
    pairs.get(key)!.push(e)
  }
  wrap.append(
    hint(
      group.length +
        ' 人 · ' +
        all.length +
        ' 条记录　' +
        (focus ? '再次点击选中人物取消聚焦' : '点击人物聚焦关联事件')
    )
  )
  if (group.length > 12) wrap.append(hint('图中显示前 12 人。下方列表保留全部关系，可选择人物聚焦。'))
  const small = names.length <= 2
  const w = small ? 420 : Math.max(540, names.length * 84),
    h = small || (focus && names.length === 3) ? 108 : Math.max(242, w * 0.49)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-label', '人物关系，箭头从发起人指向对象，下方有逐项文字记录')
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  svg.style.minWidth = Math.round(w * 0.8) + 'px'
  svg.style.maxWidth = Math.round(w * 1.15) + 'px'
  svg.style.width = '100%'
  svg.style.fontSize = '14px'
  svg.style.display = 'block'
  svg.style.margin = 'auto'
  function shape(tag: string, attrs: Record<string, number | string>, text = '') {
    const element = document.createElementNS(svg.namespaceURI, tag)
    for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, String(v))
    element.textContent = text
    svg.append(element)
    return element
  }
  const pos = new Map(
    names.map((name, i) => {
      const angle = (2 * Math.PI * (focus ? i - 1 : i)) / Math.max(1, names.length - (focus ? 1 : 0))
      const center = (!small && name === focus) || names.length === 1
      if (small && names.length === 2) return [name, [i === 0 ? 76 : w - 76, h / 2]]
      return [
        name,
        [
          w / 2 + (center ? 0 : Math.cos(angle) * (w / 2 - 84)),
          h / 2 + (center ? 0 : Math.sin(angle) * (h / 2 - 48))
        ]
      ]
    })
  )
  const short = (s: string, n: number) =>
    Array.from(s).length > n
      ? Array.from(s)
          .slice(0, n - 1)
          .join('') + '…'
      : s
  const labels: (() => void)[] = []
  const occupied = [...pos.values()].map(([x, y]) => ({ x, y, width: 128, height: 42 }))
  for (const group of pairs.values()) {
    const [a, b, k] = group.at(-1)!.relation!
    const [x, y] = pos.get(a)!,
      [u, v] = pos.get(b)!
    const theta = Math.atan2(v - y, u - x)
    const bend = pairs.has(JSON.stringify([b, a])) ? 32 : 0
    const dx = -Math.sin(theta) * bend,
      dy = Math.cos(theta) * bend
    const mx = (x + u) / 2,
      my = (y + v) / 2
    const path = shape('path', {
      d: `M ${x} ${y} Q ${mx + dx * 2} ${my + dy * 2} ${u} ${v}`,
      stroke: 'var(--rule,#87a69b)',
      fill: 'none',
      'stroke-width': group.length === 1 ? 1.6 : 3
    })
    const note = document.createElementNS(svg.namespaceURI, 'title')
    note.textContent = a + ' → ' + b + ' · ' + k + ' · ' + group.length + ' 条'
    path.append(note)
    const point = (t: number) => ({
      x: x + (u - x) * t + 4 * t * (1 - t) * dx,
      y: y + (v - y) * t + 4 * t * (1 - t) * dy
    })
    const tip = point(0.73)
    const angle = (Math.atan2(v - y - 1.84 * dy, u - x - 1.84 * dx) * 180) / Math.PI
    shape('path', {
      d: 'M -5 -4 L 5 0 L -5 4 Z',
      fill: 'var(--mark,#38857b)',
      transform: `translate(${tip.x} ${tip.y}) rotate(${angle})`
    })
    const label = short(k, 6) + (group.length > 1 ? ' ×' + group.length : '')
    const width = 14 + Array.from(label).length * 14
    const spot = [0.5, 0.35, 0.61]
      .map(point)
      .find(
        (p) =>
          !occupied.some(
            (box) =>
              Math.abs(box.x - p.x) < (width + box.width) / 2 + 3 &&
              Math.abs(box.y - p.y) < box.height / 2 + 14
          )
      )
    if (!spot) continue
    occupied.push({ ...spot, width, height: 24 })
    labels.push(() => {
      shape('rect', {
        x: spot.x - width / 2,
        y: spot.y - 12,
        width,
        height: 24,
        rx: 12,
        fill: 'var(--focus-fill,#e3efe7)'
      })
      shape('text', { x: spot.x, y: spot.y + 5, 'text-anchor': 'middle', fill: 'var(--ink,#15574e)' }, label)
    })
  }
  for (const draw of labels) draw()
  for (const [name, [x, y]] of pos) {
    const label = short(display(name), 7)
    const width = Math.max(68, Array.from(label).length * 15 + 20)
    const box = shape('rect', {
      cursor: 'pointer',
      x: x - width / 2,
      y: y - 20,
      width,
      height: 40,
      rx: 18,
      fill: name === focus ? 'var(--accent,#975a25)' : 'var(--mark,#225753)'
    })
    const n = shape(
      'text',
      { x, y: y + 5, 'text-anchor': 'middle', fill: 'white', role: 'button', tabindex: 0, cursor: 'pointer' },
      label
    )
    n.setAttribute('aria-label', display(name))
    n.setAttribute('aria-pressed', String(name === focus))
    const pick = () => choose(name === focus ? '' : name)
    n.addEventListener('click', pick)
    box.addEventListener('click', pick)
    n.addEventListener('keydown', (e) => {
      if (['Enter', ' '].includes((e as KeyboardEvent).key)) {
        e.preventDefault()
        pick()
      }
    })
  }
  const scroll = el('div', 'scroll')
  scroll.append(svg)
  wrap.append(scroll)
  return wrap
}

export type View = {
  pinNode?: (value: {
    kind: 'person' | 'event' | 'place' | 'entity'
    key: string
    viewer: string
    time: number
  }) => Promise<unknown>
  camera?: Camera
  dispose?: () => void
  time?: number
  viewer?: string
  inspectPerson?: (name: string) => void
  inspectEvent?: (id: string) => void
  inspectRef?: (ref: string) => void
  openScene?: (id: string) => void
  openLine?: (id: string, at: number) => void
  focus?: string
  filter?: string
  key?: string
  offset?: number
  size?: number
  order?: boolean
  back?: { key?: string; filter: string; offset: number }
}
export function atlas(sim: ReturnType<typeof evaluate>, jump: (passage: string) => void, view: View = {}) {
  const p = sim.project,
    log = { ...sim, world: p.world, branch: p.branch }
  let time = Math.min(view.time ?? p.horizon, p.horizon),
    viewer = view.viewer ?? '',
    focus = view.focus ?? '',
    filter = view.filter ?? '',
    active: Entry | undefined
  const root = stack()
  function filterMenu(label: string, options: string[][], value: string, change: (next: string) => void) {
    const control = select(options, value, (next) => {
      const focused = document.activeElement === control
      change(next)
      // The lower panels are rebuilt on selection. Keep the keyboard on the same filter.
      if (focused && !control.isConnected) {
        const nextControl = root.querySelector<HTMLSelectElement>('select[aria-label="' + label + '"]')
        nextControl?.focus({ preventScroll: true })
      }
    })
    control.setAttribute('aria-label', label)
    return control
  }
  const dossiers = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
  const display = (id: string) => dossiers.get('character:' + id) ?? id
  const actors = [
    ...new Set(
      [
        ...sim.events.flatMap((e) => [
          e.actor,
          ...e.messages.map((m) => m.to),
          ...(e.fragment?.relation?.slice(0, 2) ?? [])
        ]),
        ...p.goals.map((g) => g.actor),
        ...(p.entities ?? []).filter((e) => e.kind === 'character').map((e) => e.id)
      ].filter((a): a is string => !!a)
    )
  ]
  const range = document.createElement('input')
  range.type = 'range'
  range.min = '0'
  range.max = String(p.horizon)
  range.value = String(time)
  range.setAttribute('aria-label', '世界时间')
  const stamp = pill('')
  const search = document.createElement('input')
  search.value = filter
  search.placeholder = '搜索事件、人物、场地、道具…'
  const content = stack()
  const replay = view.camera
    ? playback(
        range,
        () =>
          viewer
            ? observe(log, viewer, p.horizon).map((o) => o.at)
            : log.events.flatMap((e) => [e.at, ...e.messages.map((m) => e.at + (m.delay ?? 0))]),
        (at) => {
          time = at
          reset(true)
        }
      )
    : undefined
  let release: (() => void) | undefined
  let author: ReturnType<typeof authorNetwork> | undefined
  let projection:
    | { time: number; viewer: string; data: Entry[]; catalog: ReturnType<typeof atlasIndex> }
    | undefined
  if (view.camera)
    view.dispose = () => {
      replay?.pause()
      release?.()
    }
  const reset = (keepFocus = false) => {
    active = undefined
    view.key = undefined
    view.back = undefined
    view.offset = 0
    if (view.camera) {
      delete view.camera.history
      delete view.camera.lens
    }
    if (!keepFocus) {
      focus = ''
      if (view.camera) delete view.camera.subject
    }
    render()
  }
  range.oninput = () => {
    time = Number(range.value)
    replay?.pause()
    reset(true)
  }
  search.oninput = () => {
    replay?.pause()
    filter = search.value
    view.offset = 0
    view.back = undefined
    render()
  }
  root.append(
    bar(
      row(title('世界时间'), stamp, range, ...(replay ? [replay.controls] : [])),
      row(
        search,
        filterMenu(
          '观察视角',
          [['', '作者全知'], ...actors.map((a) => [a, display(a) + ' 所知'])],
          viewer,
          (v) => {
            replay?.pause()
            viewer = v
            filter = search.value = ''
            view.order = false
            reset()
          }
        )
      )
    ),
    content
  )
  if (replay) {
    content.addEventListener('pointerdown', replay.pause, true)
    content.addEventListener('keydown', replay.pause, true)
  }
  search.setAttribute('aria-label', '筛选事件')
  function render() {
    Object.assign(view, { time, viewer, focus, filter })
    const keyOf = (v: Entry) => v.event?.id ?? JSON.stringify([v.name, v.at, v.track, v.text])
    stamp.textContent = 'T' + time
    if (!projection || projection.time !== time || projection.viewer !== viewer) {
      const data = visibleEntries(sim, time, viewer)
      const catalog =
        view.camera && !viewer
          ? atlasIndex(sim, time, viewer, (author ??= authorNetwork(sim, false)))
          : undefined
      projection = { time, viewer, data, catalog }
    }
    const { data, catalog } = projection
    const shown = data.filter(
      (e) =>
        !filter ||
        [
          e.name,
          e.track,
          e.text,
          e.event?.actor,
          ...(e.relation ?? []),
          ...(e.scene?.credits.flatMap((c) => [c.name, c.ref, c.role]) ?? []),
          ...(e.scene?.moments.flatMap((m) => [m.title, m.action, m.heading, m.end]) ?? []),
          ...(e.scene?.changes.map((d) => d.text) ?? [])
        ].some((v) => v?.toLocaleLowerCase().includes(filter.toLocaleLowerCase()))
    )
    const allTimes = [...new Set(shown.map((e) => e.at))]
    const size = view.size ?? 12
    const offset = (view.offset = Math.min(
      view.offset ?? 0,
      Math.max(0, Math.floor((allTimes.length - 1) / size) * size)
    ))
    const end = allTimes.length - offset
    const moments = allTimes.slice(Math.max(0, end - size), end)
    const pageTo = (n: number) => {
      view.offset = n
      view.key = undefined
      render()
    }
    function locate(target: Entry, fromMap = false) {
      if (view.camera) delete view.camera.subject
      if (!buttons.has(target)) {
        view.back = { key: view.key, offset, filter }
        filter = search.value = ''
        const ts = [...new Set(data.map((e) => e.at))]
        view.offset = Math.floor((ts.length - 1 - ts.indexOf(target.at)) / size) * size
        view.key = keyOf(target)
        render()
      } else inspect(target)
      if (fromMap) {
        content.querySelector('.dwField')?.scrollIntoView({ block: 'nearest' })
        return
      }
      const targetButton = content.querySelector<HTMLButtonElement>('table button.active')
      if (targetButton) {
        targetButton.scrollIntoView({ block: 'nearest', inline: 'center' })
        revealMoment(targetButton)
      }
    }
    const recent = shown.filter((e) => moments.includes(e.at))
    const lanes = [...new Set(recent.map((e) => e.track))]
    const cells = new Map<string, Entry[]>()
    for (const entry of recent) {
      const key = entry.at + '/' + entry.track
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(entry)
    }
    const ties = shown.flatMap((entry) => {
      if (!entry.scene) return entry.relation ? [entry] : []
      return entry.scene.ties.flatMap((t) =>
        t.from.startsWith('character:') && t.to.startsWith('character:')
          ? [
              {
                ...entry,
                relation: [t.from.slice(10), t.to.slice(10), (t.ended ? '解除 · ' : '') + t.label] as [
                  string,
                  string,
                  string
                ]
              }
            ]
          : []
      )
    })
    const people = [
      ...new Set(
        shown.flatMap((e) =>
          [
            ...(e.relation?.slice(0, 2) ?? []),
            e.event?.actor,
            ...(e.scene?.credits.filter((c) => c.ref.startsWith('character:')).map((c) => c.ref.slice(10)) ??
              [])
          ].filter((s): s is string => !!s)
        )
      )
    ]
    const table = el('table'),
      body = el('tbody')
    table.setAttribute('aria-label', '多线进程')
    table.addEventListener('focusin', ({ target }) => {
      if (target instanceof HTMLButtonElement && target.matches(':focus-visible')) revealMoment(target)
    })
    table.append(
      el('thead', '', el('tr', '', el('th', '', '故事线'), ...moments.map((t) => el('th', '', 'T' + t)))),
      body
    )
    const side = panel()
    release?.()
    const scene =
      view.camera && (data.length || catalog?.dossiers.length)
        ? field(
            data,
            view.camera,
            (e) => locate(e, true),
            viewer ? undefined : view.inspectPerson,
            view.pinNode
              ? (t) =>
                  view.pinNode!({
                    viewer,
                    time,
                    kind: t.kind,
                    key: t.kind === 'event' ? (t.entry.event?.id ?? String(data.indexOf(t.entry))) : t.name
                  })
              : undefined,
            {
              time,
              changes: changesAt(sim, data, time, viewer).filter((c) => !filter || shown.includes(c.entry))
            },
            viewer ? undefined : view.inspectRef,
            catalog,
            filter,
            viewer ? undefined : jump
          )
        : undefined
    release = scene?.dispose
    function inspect(v: Entry, restore = false, reveal = false) {
      scene?.show(v, restore, reveal)
      if (side.parentElement?.classList.contains('dwInspector')) side.parentElement.scrollTop = 0
      active = v
      view.key = keyOf(v)
      for (const b of table.querySelectorAll('button')) b.classList.remove('active')
      const node = buttons.get(v)
      node?.classList.add('active')
      table.querySelector('.currentLane')?.classList.remove('currentLane')
      node?.closest('tr')?.classList.add('currentLane')
      side.replaceChildren(hint('T' + v.at + '　/　' + v.track), title(v.name), el('p', 'prose', v.text))
      const e = v.event
      if (!e) return
      const info = v.scene
      if (info) {
        const first = info.moments[0]
        const links = row()
        links.classList.add('dwAtlasLinks')
        if (view.openLine) links.append(btn('世界线定位 ↗', () => view.openLine!(e.id, e.at)))
        if (view.openScene && first) links.append(btn('阅读剧本 ↗', () => view.openScene!(first.beat)))
        const when = hint('T' + v.at + '　/　' + v.track + (info.actor ? '　·　' + info.actor : ''))
        const name = title(v.name)
        side.replaceChildren(when, name)
        side.setAttribute('aria-label', '所选事件')
        if (first?.heading && first.heading !== v.name) side.append(hint(first.heading))
        if (links.childElementCount) side.append(links)
        if (v.text) side.append(el('p', 'prose', v.text))
        if (first?.end) side.append(el('p', 'dwEventEnding', first.end))
        for (const m of info.moments.slice(1)) {
          const more = el(
            'details',
            'dwOtherScene',
            el('summary', '', '同一事件 · ' + m.title),
            el('p', 'prose', m.action ?? '')
          )
          if (view.openScene) more.append(btn('阅读这场 ↗', () => view.openScene!(m.beat)))
          side.append(more)
        }
        if (info.credits.length) {
          const list = el('div', 'dwCredits')
          for (const c of info.credits) {
            const who = c.name + ' · ' + c.role
            list.append(
              view.inspectRef && dossiers.has(c.ref)
                ? btn(who, () => view.inspectRef!(c.ref))
                : el('span', '', who)
            )
          }
          side.append(list)
        }
        const consequences = sceneConsequences(info, time)
        if (consequences.length) {
          const changes = el('div', 'dwEventChanges', el('b', '', '实际变化与消息'))
          for (const item of consequences.slice(0, 6)) changes.append(el('p', '', item))
          if (consequences.length > 6)
            changes.append(hint('另有 ' + (consequences.length - 6) + ' 项，见事件记录'))
          side.append(changes)
        } else if (first) side.append(hint('已记录现场，未登记状态变化或消息送达。'))
      }
      side.append(
        row(
          pill(
            e.status === 'success' ? '成功' : e.status === 'failed' ? '受阻' : '过期',
            e.status !== 'success'
          ),
          ...(view.inspectEvent ? [btn('查看事件资料', () => view.inspectEvent!(e.id))] : [])
        )
      )
      if (e.decision) side.append(hint('计划　' + e.decision.steps.join(' → ')))
      for (const issue of e.issues)
        side.append(
          el(
            'p',
            'notice',
            [
              issue.key,
              issue.expected !== undefined ? '需要 ' + issue.expected : '',
              issue.actual !== undefined ? '实际 ' + issue.actual : '',
              issue.kind,
              issue.source
            ].join(' ')
          )
        )
      if (!info) for (const [k, value] of Object.entries(e.sets)) side.append(bar(k, pill(String(value))))
      function refs(label: string, ids: string[]) {
        if (!ids.length) return
        const links = row(hint(label))
        for (const id of ids) {
          const target = data.find((item) => item.event?.id === id)
          if (target)
            links.append(
              btn(target.name, () => {
                locate(target)
              })
            )
        }
        side.append(links)
      }
      refs('前因', e.causes)
      refs('消息来源', e.informedBy)
      const events = data.flatMap((item) => (item.event ? [item.event] : []))
      refs('影响', impact({ ...log, events }, [e.id]).affected.slice(1))
      const refsInText = p.passages.filter((t) => t.event === e.id)
      for (const t of refsInText)
        side.append(
          btn(
            refsInText.length === 1
              ? '查看原文'
              : '第 ' + (p.passages.indexOf(t) + 1) + ' 段 · ' + t.text.slice(0, 20),
            () => jump(t.id)
          )
        )
      side.append(details('事件记录', e))
    }
    const buttons = new Map<Entry, HTMLButtonElement>()
    for (const lane of lanes) {
      const marker = el('span', 'laneDot')
      marker.style.background = [
        'var(--mark,#30897b)',
        'var(--blue,#607abc)',
        'var(--gold,#bd783f)',
        'var(--org,#995e9e)',
        'var(--accent,#758348)',
        'var(--rose,#ae5963)'
      ][body.children.length % 6]
      const tr = el('tr', '', el('td', '', marker, lane))
      for (const at of moments) {
        const cell = el('td')
        for (const item of cells.get(at + '/' + lane) ?? []) {
          const b = btn(
            item.name,
            () => {
              inspect(item, false, true)
              scene?.root.scrollIntoView({ block: 'nearest' })
            },
            item.event?.status ?? ''
          )
          buttons.set(item, b)
          cell.append(b)
        }
        tr.append(cell)
      }
      body.append(tr)
    }
    const selected = (filter ? data : recent).find((v) => keyOf(v) === view.key) ?? recent.at(-1)
    if (selected) inspect(selected, true)
    else {
      scene?.show(undefined, true)
      side.append(
        hint(filter ? '没有匹配事件，可在星图中查找档案。' : '当前范围暂无记录。试试推进时间或添加事件。')
      )
    }
    const facts = viewer ? beliefs(log.events, viewer, time) : snapshot(log, time)
    if (!people.includes(focus)) focus = ''
    view.focus = focus
    function selectPerson(n: string) {
      focus = n
      if (view.camera) view.camera.subject = n ? { kind: 'person', name: n } : undefined
      render()
    }
    const relations = panel(
      bar(
        title('事件中的人物互动'),
        filterMenu(
          '筛选互动人物',
          [['', '全部人物'], ...people.map((n) => [n, viewer ? n : display(n)])],
          focus,
          selectPerson
        )
      )
    )
    if (!viewer && focus && view.inspectPerson)
      relations.append(btn('查看' + display(focus) + '的资料', () => view.inspectPerson!(focus)))
    if (ties.length) {
      relations.append(network(people, ties, focus, selectPerson, viewer ? (name) => name : display))
      const records = stack()
      records.classList.add('relationshipHistory')
      for (const v of ties.filter((v) => v.relation && (!focus || v.relation.slice(0, 2).includes(focus)))) {
        const [a, b, k] = v.relation!
        records.append(
          bar(
            viewer ? a + ' → ' + b : display(a) + ' → ' + display(b),
            pill(k),
            btn('T' + v.at + ' · ' + v.name, () => {
              locate(shown.find((s) => s.event && s.event === v.event) ?? v)
              side.scrollIntoView({ block: 'nearest' })
            })
          )
        )
      }
      if (records.childElementCount) relations.append(records)
    } else
      relations.append(
        hint(
          '此范围没有事件绑定的人物关系变化。在场与对话可在事件详情中查看。' +
            (view.inspectPerson ? '查看设定与势力请切换到「关系」。' : '')
        )
      )
    const state = panel(
      title(viewer ? '人物认知' : '世界事实'),
      ...[...facts].map(([k, v]) => bar(k, pill(String(v.value))))
    )
    if (viewer) {
      const view = mind(log, viewer, time)
      for (const t of view.trust) state.append(bar('对' + t.person + '的信任', pill(String(t.score))))
      for (const m of view.memories.slice().reverse()) state.append(hint('T' + m.at + ' · ' + m.note))
    }
    if (!viewer)
      for (const g of p.goals) {
        const next = goalProgress(p, log.events, g, time)
        const status = {
          locked: '等待前一阶段',
          ready: '待确认达成',
          suspended: '信任不足，暂缓',
          withdrawn: '已撤销',
          dormant: '等待消息',
          planned: '有可行计划',
          expired: '已过期',
          satisfied: '自认达成',
          paused: '已暂停',
          waiting: '等待条件',
          limited: '搜索达到上限'
        }[next.state]
        const item = stack(
          bar(g.actor + ' · ' + g.id, pill(status)),
          hint(
            'T' +
              g.at +
              ' – T' +
              g.until +
              '　目标 ' +
              Object.entries(g.target)
                .map(([k, v]) => k + ' = ' + v)
                .join('，')
          )
        )
        if (g.trigger)
          item.append(
            hint(
              '触发渠道　' +
                g.trigger.via +
                (next.activation ? ' · T' + next.activation.delivered + ' 收到' : '')
            )
          )
        for (const c of next.trust ?? [])
          item.append(
            hint((c.rule ?? '目标') + ' · 对' + c.person + '的信任 ' + c.score + '，要求至少 ' + c.min)
          )
        if (next.withdrawal)
          item.append(hint('T' + next.withdrawal.delivered + ' 收到撤销消息 · ' + g.withdraw?.via))
        if (next.steps.length) item.append(hint('可能行动　' + next.steps.join(' → ')))
        if (next.state === 'waiting') {
          const memory = beliefs(log.events, g.actor, time)
          if (time + 1 < g.at) item.append(hint('尚未开始'))
          else
            for (const r of p.rules.filter((r) => r.actor === g.actor)) {
              const missing = Object.entries(r.needs)
                .filter(([k, v]) => memory.get(k)?.value !== v)
                .map(([k, v]) => k + ' 需要 ' + v + '，所知 ' + (memory.get(k)?.value ?? '未知'))
              if (missing.length) item.append(hint(r.id + ' · ' + missing.join(' / ')))
            }
        }
        state.append(item)
      }
    const order = stack()
    if (!viewer && view.order) {
      const byId = new Map(shown.map((v) => [v.event?.id, v]))
      const inText = new Set(p.passages.map((t) => t.event))
      p.passages.forEach((t, i) => {
        const v = byId.get(t.event)
        if (v && moments.includes(v.at))
          order.append(
            bar(
              btn((t.chapter ?? '正文') + ' · 第 ' + (i + 1) + ' 段', () => jump(t.id)),
              btn('T' + v.at + ' · ' + v.name, () => inspect(v, false, true))
            )
          )
      })
      const off = recent.filter((v) => !inText.has(v.event!.id))
      if (off.length)
        order.append(
          hint('尚未入稿'),
          ...off.map((v) => btn('T' + v.at + ' · ' + v.name, () => inspect(v, false, true)))
        )
    }
    const sheet = panel(
      bar(title('多线进程'), hint(lanes.length + ' 条线 · ' + recent.length + ' 项')),
      row(
        ...(!viewer
          ? [
              btn(view.order ? '回到时间线' : '按段序查看', () => {
                view.order = !view.order
                render()
              })
            ]
          : []),
        filterMenu(
          '每页时刻数',
          [6, 12, 24].map((n) => [String(n), n + ' 个时刻']),
          String(size),
          (v) => {
            view.size = Number(v)
            pageTo(0)
          }
        ),
        ...(end > size ? [btn('更早', () => pageTo(offset + size))] : []),
        ...(offset ? [btn('更晚', () => pageTo(Math.max(0, offset - size)))] : []),
        ...(view.back
          ? [
              btn('返回追溯起点', () => {
                const b = view.back!
                filter = search.value = b.filter
                view.offset = b.offset
                view.key = b.key
                view.back = undefined
                render()
              })
            ]
          : [])
      ),
      hint('仅列有记录的时刻　' + (moments.length ? 'T' + moments[0] + ' – T' + moments.at(-1) : '')),
      !viewer && view.order ? el('div', 'scroll', order) : el('div', 'scroll', table)
    )
    const primary = scene
      ? el('div', 'cols dwMapGrid', scene.root, el('div', 'dwInspector', scene.tray, side))
      : el('div', 'cols', sheet, side)
    content.replaceChildren(primary, ...(scene ? [sheet] : []), el('div', 'cols', relations, state))
  }
  render()
  return root
}
