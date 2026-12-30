import {
  frame as atTime,
  networkDiff,
  overviewIndex,
  connectionIndex,
  kindOf,
  isMembership,
  type ActiveRow,
  type FramePair
} from '../../knowledge/frame.js'
import { network } from '../../knowledge/network.js'
import { isEntityKind, templates } from '../../project/dossier.js'
import { atlasSnapshot, type AtlasPage, type AtlasPin } from './atlas.js'
import {
  button,
  buttons,
  routes,
  disclosure,
  clip,
  caption,
  field,
  form,
  frame,
  heading,
  integer,
  list,
  note,
  pages,
  prose,
  row,
  type Page,
  type Flow,
  type Screen
} from './ui.js'

const modes = {
  home: '关系核对',
  changes: '关系变化',
  active: '生效关系',
  ended: '已结束关系',
  overview: '分层总览',
  independent: '独立档案',
  hints: '核实提及',
  matrix: '势力交叉表',
  shared: '跨势力人物',
  multiple: '多重归属'
}
type Mode = keyof typeof modes
type Scope = {
  origin?: AtlasPage['origin']
  at?: number
  pin?: AtlasPin
  since?: number
  query?: string
  mode?: Mode
}
export type ConnectionsPage = {
  kind: 'connections'
  ref?: string
  pair?: string
  record?: number
  passage?: true
  old?: boolean
} & Scope
export type ConnectionsCommand = { op: 'connections'; scope: Scope; through: number }
type LinkFrame = ReturnType<typeof atTime>
type Person = ReturnType<typeof network>['nodes'][number]
const category = (ref: string) => {
  const type = kindOf(ref)
  return isEntityKind(type) ? templates[type].title : type
}
const details = (n?: Person) =>
  n
    ? [
        n.name,
        n.aliases?.length && '又名　' + n.aliases.join('、'),
        n.summary,
        ...Object.entries(n.profile ?? {}).map(([k, v]) => k + '　' + v)
      ]
        .filter(Boolean)
        .join('\n')
    : '无此对象'
const tag = (r: ActiveRow) =>
  [r.label, isMembership(r) && '隶属', r.ended && '结束', r.conflict && '同刻冲突', r.verify && '待核对']
    .filter(Boolean)
    .join(' · ')

export function connectionsView(s: Screen, p: Extract<Page, ConnectionsPage>) {
  const source = atlasSnapshot(s, p.origin)
  if (!source) return frame(s, '关系核对', note('这一版已不可用，请重新选择。'))
  const { view, base, book } = source
  const mode = p.mode ?? 'home'
  const at = p.at ?? view.through
  const map = network(view, true)
  const now = atTime(map, at)
  const scope: Scope = { origin: p.origin, at: p.at, pin: p.pin, since: p.since, query: p.query, mode }
  const go = (args: Partial<ConnectionsPage>) => s.goto({ kind: 'connections', ...scope, ...args })
  const link = (mode: Mode) => button(modes[mode], go({ mode }))
  const info = caption(source.title + ' · T' + at + ' · 作者视角')
  const query = p.query?.toLowerCase()
  const matches = (n: Person | undefined) =>
    !!n &&
    (!query ||
      [n.name, n.ref, category(n.ref), ...(n.aliases ?? [])].some((t) => t.toLowerCase().includes(query)))
  const filter = disclosure(
    s,
    p.query ? '筛选 · ' + clip(p.query, 12) : '筛选关系与时刻',
    form(
      s.action({ op: 'connections', scope, through: view.through }),
      '筛选关系',
      field(s.path('query'), '名称、别名、类别或编号', 60, false, '所有对象', p.query),
      field(s.path('at'), '截至时刻', 7, false, String(view.through), p.at?.toString()),
      ...(mode === 'home' || mode === 'changes'
        ? [
            field(
              s.path('since'),
              '对照时刻',
              7,
              false,
              p.pin ? '留空沿用固定对照' : '留空对照原版本',
              p.since?.toString()
            )
          ]
        : [])
    )
  )
  const baseline = p.origin && 'source' in p.origin ? base : base - 1
  let before: LinkFrame | undefined
  let prior = ''
  if (mode === 'changes') {
    if (p.since !== undefined) {
      before = atTime(map, p.since, false)
      prior = '本稿 T' + p.since
    } else if (p.pin) {
      const fixed = atlasSnapshot(s, p.pin.origin)
      if (!fixed) return frame(s, modes[mode], note('固定对照的稿件已更新，请返回图谱重新选择。'))
      before = atTime(network(fixed.view, false), p.pin.at, false)
      prior = fixed.title + ' · T' + p.pin.at
    } else if (baseline > 0 || (baseline === 0 && s.db.startingPoint(book))) {
      const v = s.db.baseline({ book, base: baseline })
      const time = p.at === undefined ? v.through : Math.min(at, v.through)
      before = atTime(network(v, false), time, false)
      prior = (baseline ? '正史 v' + baseline : '首稿起点') + ' · T' + time
    }
  }
  const title = (ref: string, old = false) =>
    (old ? before : now)?.nodes.get(ref)?.name ??
    now.nodes.get(ref)?.name ??
    before?.nodes.get(ref)?.name ??
    ref
  const label = (pair: FramePair) => title(pair.from) + ' · ' + title(pair.to)
  const relation = (r: ActiveRow, old = false) =>
    title(r.from, old) + ' → ' + title(r.to, old) + '　' + tag(r)
  const pairRow = (pair: FramePair, mark?: string) =>
    row(
      label(pair),
      pair.current.map((r) => tag(r)).join(' / ') || '已结束',
      go({ pair: pair.key }),
      'fork',
      mark
    )
  const hit = (pair: FramePair) =>
    [pair.from, pair.to].some((ref) => matches(now.nodes.get(ref)) || matches(before?.nodes.get(ref)))
  if (p.pair) {
    const pair = p.pair
    const current = now.pairs.get(pair),
      previous = before?.pairs.get(pair)
    const focus = current ?? previous
    if (!focus) return frame(s, '关系沿革', note('记录已更新。'))
    const history = (p.old ? previous : current)?.history.slice().reverse() ?? []
    const status = (pair?: FramePair, old = false) =>
      pair?.current.map((r) => relation(r, old)).join('\n') || '无生效关系'
    const item = p.record !== undefined && history[p.record]
    if (item) {
      const passage =
        !p.old && item.passage ? view.project.passages.findIndex((x) => x.id === item.passage) : -1
      if (p.passage && passage >= 0)
        return frame(
          s,
          '原文第 ' + (passage + 1) + ' 段',
          info,
          ...prose(s, p, view.project.passages[passage].text)
        )
      const hint =
        !p.old &&
        !p.origin &&
        at === view.through &&
        item.layer === '提及' &&
        current?.hint &&
        now.nodes.get(item.from)?.registered &&
        now.nodes.get(item.to)?.registered
      return frame(
        s,
        '关系依据',
        info,
        caption((p.old ? prior + ' · ' : '') + item.layer + ' · T' + item.at),
        item.layer === '提及' && note('同句出现或资料提及仅供核实。'),
        ...prose(
          s,
          p,
          [
            relation(item, p.old),
            item.source,
            item.detail,
            item.verify && '实际记录　' + item.verify.fact + ' = ' + item.verify.value,
            item.event && '事件　' + item.event
          ]
            .filter(Boolean)
            .join('\n')
        ),
        !!hint &&
          buttons(
            button(
              '整理为关系',
              s.goto({
                kind: 'relations',
                step: 'basis',
                from: item.from,
                to: item.to,
                hint: { source: item.source, detail: item.detail, event: item.event }
              })
            )
          ),
        !p.old &&
          !!(item.event || passage >= 0) &&
          routes(
            s,
            'origin',
            '来源',
            !!item.event &&
              button(
                '来源事件',
                s.goto({ kind: 'atlas', layer: 'events', origin: p.origin, ref: 'event:' + item.event, at })
              ),
            passage >= 0 &&
              button(
                '查看原文',
                p.origin || at < view.through
                  ? s.goto({ ...p, passage: true, part: 0 })
                  : s.goto({ kind: 'reader', section: 'main', item: passage })
              )
          )
      )
    }
    const linkNode = (ref: string) =>
      button(
        Array.from(title(ref).trim() || category(ref))
          .slice(0, 8)
          .join(''),
        go({ ref })
      )
    return frame(
      s,
      '关系沿革',
      info,
      heading(label(focus)),
      ...prose(
        s,
        p,
        [
          before ? prior + '\n' + status(previous, true) + '\n\n' : '',
          'T' + at + '\n' + status(current)
        ].join('')
      ),
      buttons(linkNode(focus.from), linkNode(focus.to)),
      !!before && buttons(button(p.old ? '本稿依据' : '对照稿依据', go({ pair, old: !p.old }))),
      heading((p.old ? '对照稿' : '本稿') + ' · 依据与历史'),
      ...pages(
        s,
        p,
        history,
        (r, record) =>
          row(tag(r), r.layer + ' · ' + r.source, go({ pair, record, old: p.old }), 'history', 'T' + r.at),
        '这份稿件没有相关记录。',
        5
      )
    )
  }

  const index = connectionIndex(now)
  const edges = [...now.edges.values()]
  const active = edges.filter((e) => !e.hint)
  const ended = [...now.pairs.values()].filter((e) => !e.current.length)
  const groups = overviewIndex([...now.nodes.values()], edges)
  const matrix = ['matrix', 'multiple', 'shared'].includes(mode)
  if (p.ref) {
    const ref = p.ref
    const person = groups.list.find((n) => n.ref === ref)
    const old = before?.nodes.get(ref)
    const links = person?.links.filter((l) => !matrix || (!l.edge.hint && l.other.kind === 'faction')) ?? []
    const profile =
      mode === 'changes'
        ? prior + '\n' + details(old) + '\n\nT' + at + '\n' + details(person)
        : details(person)
    return frame(
      s,
      title(ref),
      info,
      ...prose(s, p, profile),
      !!person &&
        routes(
          s,
          'node',
          '查看对象',
          button('在图谱查看', s.goto({ kind: 'atlas', ref, origin: p.origin, at })),
          !p.origin &&
            (at === view.through || !!view.project.stateBindings?.some((b) => b.ref === ref)) &&
            button('打开档案', s.goto({ kind: 'people', ref, at }))
        ),
      heading(matrix ? '关联势力' : '当前联系'),
      ...pages(
        s,
        p,
        links,
        (l) =>
          row(
            l.other.name,
            l.edge.current.map((r) => tag(r)).join(' / '),
            go({ pair: l.edge.key }),
            'fork',
            l.affiliation ? '隶属' : l.edge.hint ? '待核实' : '往来'
          ),
        '当前范围暂无其他联系。',
        6
      )
    )
  }
  if (mode === 'home') {
    const entry = (mode: Mode, n: number, hint: string) =>
      row(modes[mode], hint, go({ mode }), 'fork', String(n))
    return frame(
      s,
      modes[mode],
      info,
      routes(s, 'connections', '关系视图', link('changes'), link('overview')),
      list([
        entry('active', active.length, '任职、信任、态度、位置与持有等'),
        entry('ended', ended.length, '查阅历史依据'),
        entry('matrix', groups.people.length, '按人物核对隶属与往来'),
        entry('independent', index.independent.length, '尚无实线的档案'),
        entry('hints', index.suggested, '由名称或别名触发的线索')
      ]),
      caption('数量按所选时刻统计，关键词用于筛选各列表。'),
      filter
    )
  }
  if (mode === 'changes') {
    if (!before)
      return frame(
        s,
        modes[mode],
        info,
        note('这是开篇版本。填写对照时刻，可查看本版两个时刻的变化。'),
        filter
      )
    // Hints are not facts. Never report a mere mention as a relationship gain or loss.
    const diff = networkDiff({ ...now, edges: new Map(active.map((e) => [e.key, e])) }, before)
    const rows = [
      ...active
        .filter((e) => diff.changed.has(e.key) && hit(e))
        .map((e) => () => pairRow(e, diff.changed.get(e.key))),
      ...diff.removed.filter(hit).map((e) => () => pairRow(e, '已解除'))
    ]
    const refs = new Set([...diff.added, ...diff.missing.map((x) => x.ref), ...diff.edited])
    for (const ref of refs) {
      const n = now.nodes.get(ref),
        old = before.nodes.get(ref)
      if ((matches(n) || matches(old)) && details(n) !== details(old))
        rows.push(() =>
          row(
            title(ref),
            category(ref),
            go({ ref }),
            'document',
            !n ? '已移除' : !old ? '新对象' : '资料变更'
          )
        )
    }
    return frame(
      s,
      modes[mode],
      info,
      caption('对照 ' + prior + ' · 仅统计正式联系和资料'),
      ...pages(s, p, rows, (render) => render(), '这段范围没有匹配的变化。'),
      filter
    )
  }
  if (mode === 'active' || mode === 'ended' || mode === 'hints') {
    const rows = mode === 'active' ? active : mode === 'ended' ? ended : edges.filter((e) => e.hint)
    return frame(
      s,
      modes[mode],
      info,
      mode === 'hints' && note('名称或别名在资料及原文中共同出现，仅作查证线索。'),
      ...pages(s, p, rows.filter(hit), (e) => pairRow(e), '暂无匹配记录。'),
      filter
    )
  }
  const members = new Map(groups.list.map((n) => [n.ref, n]))
  const people =
    mode === 'shared'
      ? groups.shared
      : mode === 'multiple'
        ? groups.multiple
        : mode === 'matrix'
          ? groups.people
          : mode === 'independent'
            ? index.independent
            : groups.list
  const groupTitle = (n: (typeof groups.people)[number]) =>
    Array.from(
      n.groups.values(),
      (l) => (l.affiliation ? '◆ ' : '● ') + l.other.name + ' · ' + l.row.label
    ).join('　') || '无关联势力'
  return frame(
    s,
    modes[mode],
    info,
    matrix && caption('◆ 任职或隶属　● 其他往来　点人物核对依据'),
    matrix && routes(s, 'matrix', '势力视图', link('matrix'), link('shared'), link('multiple')),
    ...pages(
      s,
      p,
      people.filter(
        (person) =>
          matches(person) ||
          (matrix && [...members.get(person.ref)!.groups.values()].some((tie) => matches(tie.other)))
      ),
      (person) => {
        const item = members.get(person.ref)!
        return row(
          person.name,
          matrix
            ? groupTitle(item)
            : category(person.ref) + ' · ' + (person.summary || person.aliases?.join('、') || person.ref),
          go({ ref: person.ref }),
          'team',
          mode === 'independent'
            ? (index.hints.get(item.ref)?.length ?? 0) + ' 条提及'
            : matrix
              ? item.groups.size + ' 个势力'
              : item.confirmed + ' 条联系'
        )
      },
      '当前时刻没有匹配的对象。'
    ),
    filter
  )
}
export function connectionsAction(f: Flow, c: ConnectionsCommand) {
  const end = f.read('at', 7)
  const at = end ? integer(end, 0, c.through, c.through) : undefined
  const start = f.read('since', 7)
  const since = start ? integer(start, 0, at ?? c.through, 0) : undefined
  const mode = since !== undefined && c.scope.mode === 'home' ? 'changes' : c.scope.mode
  return f.go({ kind: 'connections', ...c.scope, mode, at, since, query: f.read('query', 60) })
}
