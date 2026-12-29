import { reviewMoments } from '../../knowledge/reviewMap.js'
import { atlasSnapshot, type AtlasPage } from './atlas.js'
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
  note,
  pages,
  prose,
  row,
  type Flow,
  type Screen
} from './ui.js'

const filters = { all: '全部变化', on: '场内', off: '场外', prose: '正文变动' }
type Filter = keyof typeof filters
type Scope = { origin?: AtlasPage['origin']; prior?: boolean; filter?: Filter; query?: string }
export type MovementPage = Scope & {
  kind: 'movement'
  event?: string
  passage?: string
  offset?: number
  part?: number
}
export type MovementCommand = { op: 'movement'; scope: Scope }
type Moment = ReturnType<typeof reviewMoments>[number]
type State = NonNullable<Moment['after']>
const status = { success: '成功', expired: '过期', failed: '受阻' }
const stage = (m: State) => (m.hidden ? '场外' : '场内')
const summary = (m: State) =>
  ['T' + m.at, stage(m), m.lane, m.actor, status[m.status]].filter(Boolean).join(' · ')
function changes(m: Moment) {
  const text = m.proseChanges
  return [
    m.event && '事件' + m.change,
    text?.added && '新增 ' + text.added + ' 段',
    text?.removed && '移除 ' + text.removed + ' 段',
    text?.revised && '改写 ' + text.revised + ' 段',
    text?.linked && '调整关联 ' + text.linked + ' 段'
  ]
    .filter(Boolean)
    .join(' · ')
}
function description(m: State) {
  return [
    summary(m),
    m.title,
    m.detail,
    m.scene && '来源　' + m.scene,
    m.pageRange && '原文　第 ' + m.pageRange + ' 段'
  ]
    .filter(Boolean)
    .join('\n')
}

export function movementView(s: Screen, p: MovementPage) {
  const { origin, prior, query } = p
  const filter = p.filter ?? 'all'
  const current = atlasSnapshot(s, origin)
  const gone = () => frame(s, '剧情演进', note('稿件状态已变化，请返回重新选择。'))
  if (!current) return gone()
  const source = origin && 'source' in origin ? origin.source : undefined
  const base = source ? current.base : current.base - 1
  // A manual import or new branch can start at v1 without an earlier
  // snapshot. Do not manufacture changes by comparing it with a blank book.
  if (!base && !s.db.startingPoint(current.book))
    return frame(
      s,
      '剧情演进',
      caption(current.title),
      note('这是该线的起点，没有更早的版本可对照。'),
      buttons(button('查看事件图谱', s.goto({ kind: 'atlas', origin, layer: 'events' })))
    )
  const previous =
    source && 'task' in source && source.step > 1
      ? { source: { task: source.task, step: source.step - 1 }, archive: true }
      : undefined
  const step = prior && previous && atlasSnapshot(s, previous)
  if (prior && !step) return gone()
  const baseline = step ? undefined : s.db.baseline({ book: current.book, base })
  const before = step ? step.view : baseline!
  const old = prior ? previous : base && baseline ? { version: baseline.request } : undefined
  const after = current.view
  const moments = reviewMoments(before, after)
  const info = caption(
    current.title +
      ' · 对照' +
      (prior ? '上一步' : base ? '正史 v' + base : '首稿起点') +
      '　T' +
      before.through +
      ' → T' +
      after.through +
      ' · 作者只读'
  )
  const scope = { origin, prior, filter, query }
  const go = (options: Partial<MovementPage>) => s.goto({ kind: 'movement', ...scope, ...options })
  const key = query?.toLowerCase()
  const matches = (state?: State) =>
    !!state &&
    (!key ||
      (/^t\d+$/.test(key)
        ? state.at === Number(key.slice(1))
        : [state.title, state.lane, state.actor, state.detail, state.scene, 'T' + state.at].some((v) =>
            v?.toLowerCase().includes(key)
          )))
  const visible = moments.filter((m) => {
    if (filter === 'prose' && !m.prose) return false
    if (filter === 'off' || filter === 'on') {
      // When an event moves between lanes it belongs in both searches.
      return [m.before, m.after].some((x) => x && x.hidden === (filter === 'off') && matches(x))
    }
    return matches(m.before) || matches(m.after)
  })
  if (!p.event)
    return frame(
      s,
      '剧情演进',
      info,
      !!previous && buttons(button(prior ? '对照原正史' : '对照上一步', go({ prior: !prior }))),
      routes(
        s,
        'filter',
        '查看范围',
        button('全部变化', go({ filter: 'all' })),
        button('正文变动', go({ filter: 'prose' })),
        button('场内', go({ filter: 'on' })),
        button('场外', go({ filter: 'off' }))
      ),
      disclosure(
        s,
        query ? '搜索 · ' + clip(query, 12) : '搜索剧情',
        form(
          s.action({ op: 'movement', scope }),
          '筛选演进',
          field(s.path('query'), '事件、人物、故事线或时刻', 60, false, '例如 林岚、T3', query)
        )
      ),
      !!query && buttons(button('清除搜索', go({ query: undefined }))),
      heading(filters[filter] + ' · ' + visible.length + ' / ' + moments.length),
      ...pages(
        s,
        p,
        visible,
        (m) => {
          const state = (m.after ?? m.before)!
          return row(
            state.title,
            summary(state) + '　' + changes(m),
            go({ event: m.id }),
            'history',
            m.event ? m.change : '仅正文'
          )
        },
        moments.length ? '这个范围内没有匹配的变化。' : '本轮没有事件或对应正文的变动。'
      ),
      !prior && buttons(button('关系变化', s.goto({ kind: 'connections', origin, mode: 'changes' })))
    )
  const i = visible.findIndex((m) => m.id === p.event)
  const moment = visible[i]
  if (!moment) return gone()
  const { before: a, after: b } = moment
  // reviewMap bounds passage numbers for chat cards. Here the item list is
  // paginated and must cover every paragraph, including reassigned ones.
  const index = (view: typeof after) =>
    new Map(view.project.passages.map((x, i) => [x.id, { ...x, number: i + 1 }]))
  const left = index(before),
    right = index(after)
  const ids = [
    ...new Set([...right.values(), ...left.values()].filter((x) => x.event === p.event).map((x) => x.id))
  ]
  if (p.passage) {
    if (!ids.includes(p.passage)) return gone()
    const x = left.get(p.passage),
      y = right.get(p.passage)
    const body = (label: string, entry: typeof x) =>
      label +
      (entry
        ? ' · 第 ' +
          entry.number +
          ' 段' +
          (entry.event !== p.event ? ' · 属于其他事件' : '') +
          '\n' +
          entry.text
        : ' · 无此段')
    return frame(
      s,
      '原文对照',
      info,
      ...prose(s, p, body('对照稿', x) + '\n\n' + body('本稿', y)),
      buttons(button('回到变化', s.action({ op: 'back' })))
    )
  }
  const state = (b ?? a)!
  const chart = (origin: AtlasPage['origin'], at: number) =>
    s.goto({
      kind: 'atlas',
      origin,
      layer: 'events',
      at,
      ref: 'event:' + moment.id
    })
  return frame(
    s,
    state.title,
    info,
    heading(changes(moment)),
    ...prose(
      s,
      p,
      [a && '对照稿\n' + description(a), b && '本稿\n' + description(b)].filter(Boolean).join('\n\n')
    ),
    (!!b || (!!old && !!a)) &&
      routes(
        s,
        'snapshots',
        '事件图谱',
        !!old && !!a && button('对照稿图谱', chart(old, a.at)),
        !!b && button('本稿图谱', chart(origin, b.at))
      ),
    visible.length > 1 &&
      routes(
        s,
        'change',
        '切换变更',
        i > 0 && button('上一处', go({ event: visible[i - 1].id })),
        i + 1 < visible.length && button('下一处', go({ event: visible[i + 1].id }))
      ),
    heading('关联原文 · ' + ids.length + ' 段'),
    ...pages(
      s,
      p,
      ids,
      (id) => {
        const x = left.get(id),
          y = right.get(id)
        return row(
          (y ? '本稿第 ' + y.number : '对照稿第 ' + x!.number) + ' 段',
          (y ?? x)!.text,
          go({ event: p.event, passage: id }),
          'book',
          !x ? '新增' : !y ? '移除' : x.text !== y.text ? '改写' : x.event !== y.event ? '调整关联' : '对照'
        )
      },
      '该事件没有关联原文。',
      5
    )
  )
}
export function movementAction(f: Flow, c: MovementCommand) {
  return f.go({ kind: 'movement', ...c.scope, query: f.read('query', 60) || undefined })
}
