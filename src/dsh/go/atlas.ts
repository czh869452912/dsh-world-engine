import { randomUUID } from 'node:crypto'
import { graph } from '../../knowledge/graph.js'
import { network } from '../../knowledge/network.js'
import { frame as relationshipFrame } from '../../knowledge/frame.js'
import { isEntityKind, templates } from '../../project/dossier.js'
import { candidate } from '../../application/tasks.js'
import type { Library } from '../../project/store.js'
import { reference } from './reader.js'
import {
  button,
  buttons,
  caption,
  clip,
  field,
  form,
  frame,
  heading,
  integer,
  note,
  pages,
  prose,
  row,
  type Desk,
  type Screen,
  type Page,
  type Flow,
  type Effect
} from './ui.js'
import { desk } from './desk.js'

const layers = { relations: '关系', groups: '势力', events: '事件', all: '全部' }
type Layer = keyof typeof layers
type Filter = { layer?: Layer; at?: number; query?: string; ref?: string; offset?: number }
export type AtlasPage = { kind: 'atlas' } & Filter
export type AtlasCommand = { op: 'atlas'; step: 'filter' | 'canvas'; layer?: Layer; through?: number }
type Person = { ref: string; title: string; type: string; detail: string; at?: number }
type Link = { from: string; to: string; label: string; at?: number; detail?: string; event?: string }
const kind = (type: string) =>
  isEntityKind(type)
    ? templates[type].title
    : (
        {
          event: '事件',
          memory: '记忆',
          trust: '信任',
          profile: '偏好',
          drive: '动机',
          motive: '长期动机',
          domain: '属性',
          attitude: '感受',
          opportunity: '暗线',
          routine: '日程',
          gap: '认知差异',
          occupation: '占用',
          asset: '素材',
          dispatch: '内报',
          chapter: '章节',
          beat: '剧本',
          passage: '正文',
          fact: '事实',
          promise: '伏笔',
          signal: '消息',
          journey: '旅程',
          goal: '目标',
          deal: '交易',
          holding: '持有',
          relation: '联系',
          work: '作品',
          rule: '规则',
          action: '行动',
          anchor: '锚点',
          unit: '场次'
        } as Record<string, string>
      )[type] || type
const labels: Record<string, string> = {
  cause: '因果',
  parallel: '同期',
  observation: '观察',
  writes: '改变',
  occupied: '占用',
  start: '开始',
  blocks: '阻碍',
  acted: '行动',
  causes: '因果',
  after: '前置',
  informs: '传递消息',
  scene: '来源',
  shows: '呈现',
  introduces: '引入',
  reveals: '揭示',
  mentions: '提及',
  involves: '涉及',
  thread: '所属线',
  sets: '改变',
  believes: '认知',
  uses: '取材',
  origin: '来源',
  related: '关联',
  requires: '需要'
}
function project(s: Desk, view: Parameters<typeof graph>[0], filter: Filter) {
  const at = Math.min(filter.at ?? view.through, view.through)
  const layer = filter.layer ?? 'relations'
  const query = filter.query?.toLowerCase()
  let nodes: Person[], edges: Link[]
  if (layer === 'relations' || layer === 'groups') {
    const info = network(view, false)
    const active = [...relationshipFrame(info, at, false).edges.values()]
      .flatMap((pair) => pair.current)
      .filter(
        (r) =>
          layer === 'relations' ||
          r.membership ||
          r.layer === '任职' ||
          r.from.startsWith('faction:') ||
          r.to.startsWith('faction:')
      )
    const parties = new Set(active.flatMap((r) => [r.from, r.to]))
    nodes = info.nodes
      .filter(
        (n) => n.at <= at && (layer === 'relations' || n.ref.startsWith('faction:') || parties.has(n.ref))
      )
      .map((n) => ({
        ref: n.ref,
        type: n.ref.split(':')[0],
        title: n.name,
        detail: n.summary || n.aliases?.join('、') || '',
        at: n.at
      }))
    edges = active.map((r) => ({
      from: r.from,
      to: r.to,
      label: (r.label || r.layer) + (r.verify ? ' · 待核对' : ''),
      at: r.at,
      event: r.event,
      detail: r.detail || r.layer
    }))
  } else {
    const g = graph(view, at, s.db.registry)
    const eventNames = new Map(
      view.events
        .filter((e) => e.at <= at && !e.fragment?.title)
        .map((e) => {
          const holding = Object.keys(e.sets).find((key) => key.startsWith('持有/'))
          return ['event:' + e.id, e.decision?.rule || (holding ? '持有 · ' + holding.slice(3) : undefined)]
        })
    )
    const all = new Set([...g.links.values()].flat())
    edges = [...all]
      .filter((e) => layer === 'all' || e.from.startsWith('event:') || e.to.startsWith('event:'))
      .map((e) => ({ from: e.from, to: e.to, label: labels[e.kind] || e.kind }))
    const linked = new Set(edges.flatMap((e) => [e.to, e.from]))
    nodes = [...g.nodes.values()]
      .filter((n) => layer === 'all' || n.type === 'event' || (linked.has(n.ref) && isEntityKind(n.type)))
      .map((n) => ({
        ref: n.ref,
        title: eventNames.get(n.ref) ?? n.title,
        type: n.type,
        at: n.at,
        detail:
          n.summary ||
          (n.state &&
            (
              {
                success: '成功',
                expired: '已过期',
                failed: '受阻',
                busy: '占用中',
                open: '未解决'
              } as Record<string, string>
            )[n.state]) ||
          n.state ||
          ''
      }))
  }
  const index = new Map(nodes.map((n) => [n.ref, n]))
  const degree = new Map<string, number>()
  edges = edges.filter((e) => index.has(e.from) && index.has(e.to) && e.from !== e.to)
  for (const e of edges) for (const id of [e.from, e.to]) degree.set(id, (degree.get(id) ?? 0) + 1)
  const rank = (n: Person) => degree.get(n.ref) ?? 0
  const selected = filter.ref && index.get(filter.ref)
  const matches = (n: Person) =>
    !query || [n.title, n.ref, n.detail, kind(n.type)].some((t) => t.toLowerCase().includes(query))
  const rows = nodes
    .filter(matches)
    .sort((a, b) =>
      layer === 'events'
        ? Number(b.type === 'event') - Number(a.type === 'event') || (b.at ?? 0) - (a.at ?? 0)
        : rank(b) - rank(a)
    )
  const contacts = (ref: string) => edges.filter((e) => e.from === ref || e.to === ref).reverse()
  return { at, layer, rows, index, edges, rank, contacts, selected }
}

export function atlasView(s: Screen, page: Extract<Page, { kind: 'atlas' }>) {
  const view = s.db.head(s.book)
  if (!view) return frame(s, '世界图谱', note('采纳首稿后可查看正史图谱。'))
  const { at, layer, rows, contacts, index, rank, selected: n } = project(s, view, page)
  const info = '正史 v' + s.base + '　T' + at + ' / ' + view.through + '　作者视角'
  const canvas =
    s.features.includes('canvas') &&
    buttons(button('打开交互图谱', s.action({ op: 'atlas', step: 'canvas' })))
  if (n) {
    const latest = at === view.through
    const related = contacts(n.ref)
    return frame(
      s,
      n.title,
      caption(kind(n.type) + ' · ' + info),
      ...prose(s, page, n.detail || '尚无简介'),
      buttons(
        button(
          '引用到对话',
          reference(s, { refs: [n.ref], at }, '请先用 world_read 按指定时刻核对这个对象。')
        ),
        n.type === 'event' &&
          button(
            '定位此事件',
            s.goto({
              kind: 'lens',
              step: 'selection',
              focus: { kind: 'event', key: n.ref.slice(6), viewer: '', time: at, base: s.base }
            })
          ),
        latest &&
          (isEntityKind(n.type)
            ? button('打开档案', s.goto({ kind: 'people', ref: n.ref }))
            : n.type === 'event' && button('查看事件', s.goto({ kind: 'events', event: n.ref.slice(6) })))
      ),
      heading('联系 · ' + related.length),
      ...pages(
        s,
        page,
        related,
        (e) => {
          const out = e.from === n.ref
          const other = index.get(out ? e.to : e.from)!
          return row(
            (out ? '→ ' : '← ') + other.title,
            [e.label, e.detail, e.at != null && 'T' + e.at].filter(Boolean).join(' · '),
            s.goto({ ...page, ref: other.ref, offset: 0, part: 0 }),
            'fork'
          )
        },
        '这一层暂时没有其他联系。',
        5
      )
    )
  }
  const change = (layer: Layer) => s.goto({ kind: 'atlas', at, layer })
  return frame(
    s,
    '世界图谱',
    caption(info),
    canvas,
    buttons(button('人物关系', change('relations')), button('势力与任职', change('groups'))),
    buttons(button('事件与因果', change('events')), button('全部资料', change('all'))),
    form(
      s.action({ op: 'atlas', step: 'filter', layer, through: view.through }),
      '按时刻查找',
      field(s.path('query'), '名称、类别或关键词', 60, false, '全部对象'),
      field(s.path('at'), '截至时刻', 7, false, String(view.through))
    ),
    heading(layers[layer] + ' · ' + rows.length + ' 项' + (page.query ? '　' + page.query : '')),
    ...pages(
      s,
      page,
      rows,
      (n) =>
        row(
          n.title,
          kind(n.type) + ' · ' + (n.detail || '暂无简介'),
          s.goto({ ...page, ref: n.ref, offset: 0 }),
          'bookmark',
          rank(n) + ' 条联系'
        ),
      '暂无匹配对象，可尝试切换图层。'
    )
  )
}
export function atlasAction(f: Flow, cmd: AtlasCommand): Effect {
  if (cmd.step === 'canvas') return { open: 'canvas:world-atlas' }
  return f.go({
    kind: 'atlas',
    layer: cmd.layer,
    query: f.read('query', 60),
    at: integer(f.read('at', 7), 0, cmd.through!, cmd.through!)
  })
}
type Source = 'canon' | 'pending' | 'draft'
type Options = Filter & { source?: Source }
function resolveSource(s: Desk, source: Source = 'canon') {
  if (source === 'pending') {
    const p = s.pending.find((p) => p.base === s.base)
    if (!p) return
    const entry = s.db.read(p.request)
    if (entry.book === s.book && entry.status === 'pending') return entry
  } else if (source === 'draft') {
    if (s.draft && !s.draft.proposal) return candidate(s.db, s.book, s.draft.task, s.draft.step)
  } else return s.db.head(s.book)
}
const limit = 22
export function atlasData(s: Desk, filter: Options = {}) {
  const source = filter.source ?? 'canon'
  const view = resolveSource(s, source)
  const ticket = randomUUID()
  const sources: Source[] = []
  if (s.base) sources.push('canon')
  if (s.pending.some((p) => p.base === s.base)) sources.push('pending')
  if (s.draft && !s.draft.proposal) sources.push('draft')
  if (!view)
    return {
      data: { ticket, sources, source, empty: '当前版本不可用，请选择其他稿件。' },
      refs: [] as string[]
    }
  const { at, layer, rows, index, edges, rank, contacts, selected } = project(s, view, filter)
  const focus = selected || undefined
  const near = focus
    ? new Set(
        contacts(focus.ref)
          .flatMap((e) => [e.from, e.to])
          .filter((ref) => ref !== focus.ref)
      )
    : null
  const candidates = near ? Array.from(near, (ref) => index.get(ref)!) : rows
  const offset = Math.max(
    0,
    Math.min(filter.offset ?? 0, Math.floor(Math.max(0, candidates.length - 1) / limit) * limit)
  )
  const slice = candidates.slice(offset, offset + limit)
  const shown = new Set(focus ? [focus, ...slice] : slice)
  // Keep neighbours beside the matching names when filtering or paging.
  for (const n of slice) {
    if (shown.size >= limit + 6) break
    for (const e of contacts(n.ref)) {
      if (shown.size >= limit + 6) break
      shown.add(index.get(n.ref === e.from ? e.to : e.from)!)
    }
  }
  const refs = Array.from(shown, (n) => n.ref)
  const indices = new Map(refs.map((r, i) => [r, i]))
  const nodes = Array.from(shown, (n) => ({
    name: clip(n.title, 42),
    type: clip(kind(n.type), 10),
    detail: clip(n.detail, 86),
    at: n.at,
    degree: rank(n)
  }))
  const links = edges.filter((e) => indices.has(e.from) && indices.has(e.to)).reverse()
  const linksSeen = new Set<string>()
  const paths: { a: number; b: number; label: string; at?: number }[] = []
  for (const e of links) {
    const a = indices.get(e.from)!,
      b = indices.get(e.to)!
    const key = a + '-' + b + '-' + e.label
    if (linksSeen.has(key)) continue
    linksSeen.add(key)
    paths.push({ a, b, label: clip(e.label, 24), at: e.at })
    if (paths.length >= 70) break
  }
  const data = {
    ticket,
    title: clip(s.title, 32),
    branch: clip(s.branch, 18),
    base: s.base,
    source,
    sources,
    layer,
    at,
    through: view.through,
    query: clip(filter.query || '', 60),
    offset,
    total: candidates.length,
    limit,
    focus: !!focus,
    nodes,
    edges: paths,
    hasMore: links.length > paths.length
  }
  // Bound the actual serialized model even if names contain escaped control characters.
  if (Buffer.byteLength(JSON.stringify(data)) > 29500) for (const n of nodes) n.detail = ''
  while (paths.length && Buffer.byteLength(JSON.stringify(data)) > 29500) {
    paths.pop()
    data.hasMore = true
  }
  return { data, refs }
}

// Each subscriber owns only a bounded slice. Never accept an object key,
// request ID, draft or book from the offline document.
export class AtlasFeed {
  private id?: string
  private stamp = ''
  private tick = ''
  private ticket = ''
  private refs: string[] = []
  private options: Options = {}
  private through = 0
  constructor(private emit: (data: object | null) => void) {}
  clear() {
    this.id = undefined
    this.stamp = this.tick = this.ticket = ''
    this.refs = []
    this.options = {}
    this.emit({ empty: '请在「世界创作」主会话中打开图谱。' })
  }
  private version(s: Desk) {
    return JSON.stringify([s.book, s.base, s.title, s.branch, s.pending[0]?.request, s.draft])
  }
  private render(s: Desk) {
    const { data, refs } = atlasData(s, this.options)
    this.ticket = data.ticket
    this.refs = refs
    this.through = 'through' in data ? (data.through ?? 0) : 0
    this.emit(data)
  }
  update(id: string | undefined, db: Library) {
    const tick = id ? id + ':' + db.changeToken() : 'inactive'
    if (this.tick === tick) return
    if (!id) {
      this.clear()
      this.tick = tick
      return
    }
    const s = desk(db, id)
    const stamp = this.version(s)
    if (id !== this.id || stamp !== this.stamp) {
      this.id = id
      this.stamp = stamp
      this.options = { source: s.base ? 'canon' : s.pending.length ? 'pending' : 'draft' }
      this.render(s)
    }
    this.tick = tick
  }
  handle(s: Desk, value: Record<string, unknown>): Page | Effect | undefined {
    if (
      !this.ticket ||
      value.ticket !== this.ticket ||
      this.id !== s.session ||
      this.stamp !== this.version(s)
    )
      return
    const reset = () => {
      this.options.offset = 0
      delete this.options.ref
    }
    const { op, index, layer, query, at, source } = value
    if (op === 'layer' && typeof layer === 'string' && Object.hasOwn(layers, layer)) {
      reset()
      this.options.layer = layer as Layer
      delete this.options.query
    } else if (
      op === 'time' &&
      typeof at === 'number' &&
      Number.isSafeInteger(at) &&
      at >= 0 &&
      at <= this.through
    ) {
      reset()
      this.options.at = at
    } else if (op === 'source' && (source === 'canon' || source === 'pending' || source === 'draft')) {
      this.options = { source }
    } else if (op === 'search' && typeof query === 'string' && query.length <= 120) {
      reset()
      this.options.query = clip(query.trim(), 60)
    } else if (op === 'next' || op === 'prev') {
      this.options.offset = Math.max(0, (this.options.offset ?? 0) + (op === 'next' ? limit : -limit))
    } else if (op === 'overview') {
      reset()
      delete this.options.query
    } else if (
      (op === 'open' || op === 'focus') &&
      typeof index === 'number' &&
      Number.isSafeInteger(index) &&
      this.refs[index]
    ) {
      const ref = this.refs[index]
      if (op === 'open') {
        if (this.options.source !== 'canon') return { toast: '草稿图谱仅供预览' }
        return { kind: 'atlas', layer: this.options.layer, ref, at: this.options.at }
      }
      reset()
      this.options.ref = ref
    } else return { toast: '请重新选择图中对象' }
    this.render(s)
    return {}
  }
}
