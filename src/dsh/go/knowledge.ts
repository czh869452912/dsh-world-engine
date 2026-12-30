import { network } from '../../knowledge/network.js'
import { isEntityKind, templates } from '../../project/dossier.js'
import { storyTracks } from '../../project/threads.js'
import { storyText } from '../../project/history.js'
import { reference } from './reader.js'
import { implicit } from './dossier.js'
import {
  button,
  shortcuts,
  caption,
  field,
  form,
  frame,
  heading,
  note,
  pages,
  prose,
  row,
  disclosure,
  routes,
  type Page,
  type Screen
} from './ui.js'

const category = (ref: string) => {
  const kind = ref.split(':')[0]
  return isEntityKind(kind) ? templates[kind].title : '关联对象'
}

export function people(s: Screen, page: Extract<Page, { kind: 'people' }>) {
  const head = s.db.head(s.book)
  if (!head) return frame(s, '档案与关系', note('采纳首稿后即可查看档案。'))
  const { nodes, records } = network(head, false)
  const current = nodes.find((n) => n.ref === page.ref)
  if (!current) {
    const key = page.search?.toLowerCase()
    const filtered = key
      ? nodes.filter((n) =>
          [n.name, category(n.ref), n.ref, n.summary, ...(n.aliases ?? [])].some((v) =>
            v?.toLowerCase().includes(key)
          )
        )
      : nodes
    return frame(
      s,
      '档案与关系',
      routes(
        s,
        'people',
        '档案工具',
        button('新建档案', s.goto({ kind: 'dossier', step: 'types' })),
        button('关系核对', s.goto({ kind: 'connections' })),
        !!key && button('清除筛选', s.goto({ kind: 'people' }))
      ),
      disclosure(
        s,
        key ? '修改筛选条件' : '按名字、别名或类别搜索',
        form(
          s.action({ op: 'search' }),
          '搜索档案',
          field(s.path('search'), '名字、别名或类别', 60, false, '例如 人物、势力、地点', page.search)
        )
      ),
      caption((key ? '“' + key + '”　' : '') + filtered.length + ' 个对象 · v' + s.base),
      ...pages(
        s,
        page,
        filtered,
        (n) =>
          row(
            n.name,
            n.summary || n.aliases?.join('、'),
            s.goto({ kind: 'people', ref: n.ref }),
            n.ref.startsWith('character:') ? 'user' : 'bookmark',
            category(n.ref)
          ),
        key ? '没有匹配的档案。' : '尚无档案。点「新建档案」登记人物、地点或其他设定。'
      )
    )
  }
  if (page.edit && current.registered) {
    return frame(
      s,
      '修改档案 · ' + current.name,
      caption('只更新填写的字段，其他资料原样保留。提交后可先对照，再决定是否采纳。'),
      current.summary && current.summary.length > 700 ? note('原简介　' + current.summary) : undefined,
      form(
        s.action({ op: 'edit', ref: current.ref }),
        '提交待审稿',
        field(
          s.path('name'),
          '新名称',
          80,
          false,
          current.name,
          current.name.length <= 80 ? current.name : undefined
        ),
        field(
          s.path('summary'),
          '新简介',
          700,
          false,
          '留空保留原简介',
          current.summary && current.summary.length <= 700 ? current.summary : undefined
        )
      )
    )
  }
  const names = new Map(nodes.map((n) => [n.ref, n.name]))
  const edges = records.filter((e) => e.from === current.ref || e.to === current.ref).reverse()
  const profile = [
    current.aliases?.length && '又名　' + current.aliases.join('、'),
    current.summary,
    ...Object.entries(current.profile ?? {}).map(([key, value]) => key + '　' + value)
  ]
    .filter(Boolean)
    .join('\n')
  const atTime =
    !!current.registered &&
    current.ref.startsWith('character:') &&
    button('当时所知', s.goto({ kind: 'lens', step: 'actor', actor: current.ref.slice(10) }), 'history')
  const compact = s.navigation === 'chips'
  const tools =
    current.registered &&
    routes(
      s,
      'profile',
      '管理档案',
      compact && atTime,
      button('修改档案', s.goto({ kind: 'people', ref: current.ref, edit: true })),
      button('管理关系', s.goto({ kind: 'relations', step: 'index', from: current.ref })),
      button('档案字段', s.goto({ kind: 'dossier', step: 'profile', ref: current.ref })),
      button('档案素材', s.goto({ kind: 'media', step: 'list', ref: current.ref, request: head.request }))
    )
  return frame(
    s,
    current.name,
    caption(category(current.ref) + (current.registered ? ' · 已建档' : ' · 剧情中出现') + '　v' + s.base),
    ...(profile ? prose(s, page, profile) : []),
    !compact && atTime && shortcuts(s, atTime),
    !current.registered && implicit(s, current.ref, current.name),
    tools && (compact ? tools : disclosure(s, '编辑档案、关系与素材', tools)),
    heading('关系记录 · ' + edges.length),
    caption('含历史关系，点按查看对方档案。'),
    ...pages(
      s,
      page,
      edges,
      (e) => {
        const outgoing = e.from === current.ref
        const other = outgoing ? e.to : e.from
        return row(
          (outgoing ? '→ ' : '← ') + (names.get(other) || other),
          [
            e.layer,
            e.layer === '信任' && e.delta !== undefined
              ? '变化 ' + (e.delta > 0 ? '+' : '') + e.delta
              : e.label !== e.layer && e.label,
            e.ended && '已结束',
            e.conflict && '存在冲突'
          ]
            .filter(Boolean)
            .join(' · '),
          s.goto({ kind: 'people', ref: other }),
          undefined,
          'T' + e.at
        )
      },
      '尚无关联记录。',
      6
    ),
    shortcuts(
      s,
      button(
        '引用到对话',
        reference(s, { refs: [current.ref] }, '请用 world_read 核对以下档案和有效关系。'),
        'quote'
      )
    )
  )
}

export function events(s: Screen, page: Extract<Page, { kind: 'events' }>) {
  const head = s.db.head(s.book)
  if (!head) return frame(s, '故事线', note('采纳首稿后即可浏览事件。'))
  const tracks = storyTracks(head)
  const names = new Map(tracks.declarations.map((e) => [e.id, e.name]))
  const laneTitle = (id: string) => names.get(id) || id
  const timeline = [...head.events].reverse()
  const event = page.event && timeline.find((e) => e.id === page.event)
  if (event) {
    const who = head.project.entities?.find((e) => e.kind === 'character' && e.id === event.actor)
    const lookup = new Map(head.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
    const beats = tracks.beats.get(event.id) ?? []
    const detail = [
      ...beats.map((b) => storyText(b, (ref) => lookup.get(ref))),
      event.fragment?.detail,
      event.choice,
      event.goal && '目标　' + event.goal,
      event.causes.length && '起因　' + event.causes.join('、')
    ]
      .filter(Boolean)
      .join('\n')
    return frame(
      s,
      beats[0]?.title || event.fragment?.title || event.id,
      caption(
        [
          'T' + event.at,
          tracks.lanes(event).map(laneTitle).join('、'),
          tracks.hidden(event) && '场外',
          { success: '成功', failed: '受阻', expired: '过期' }[event.status]
        ]
          .filter(Boolean)
          .join(' · ')
      ),
      ...prose(s, page, detail),
      routes(
        s,
        'event',
        '事件追踪',
        button('前因与后果', s.goto({ kind: 'story', step: 'trace', event: event.id })),
        button('剧本处理', s.goto({ kind: 'script', step: 'event', event: event.id })),
        !!event.fragment?.origin &&
          button('关联主场景', s.goto({ kind: 'events', event: event.fragment.origin, lane: '' })),
        !!event.fragment &&
          event.status === 'success' &&
          tracks.hidden(event) &&
          !tracks.prose.has(event.id) &&
          !tracks.beats.has(event.id) &&
          head.project.actions.some((x) => x.id === event.id) &&
          button('调整关联', s.goto({ kind: 'story', step: 'origin', event: event.id, items: [] }))
      ),
      routes(
        s,
        'followEvent',
        '事件与人物',
        button(
          '定位此事件',
          s.goto({
            kind: 'lens',
            step: 'selection',
            focus: { kind: 'event', key: event.id, viewer: '', time: head.through, base: s.base }
          })
        ),
        !!who && button('查看人物', s.goto({ kind: 'people', ref: 'character:' + who.id }))
      ),
      shortcuts(
        s,
        button(
          '引用到对话',
          reference(s, { refs: ['event:' + event.id] }, '请用 world_read 复核这条事件。'),
          'quote'
        )
      )
    )
  }
  if (page.lane === undefined) {
    const counts = new Map(tracks.declarations.map((e) => [e.id, 0]))
    for (const e of timeline) for (const id of tracks.lanes(e)) counts.set(id, (counts.get(id) ?? 0) + 1)
    return frame(
      s,
      '故事线与事件',
      caption(
        '截至 T' +
          head.through +
          '　共 ' +
          timeline.length +
          ' 条事件，含场外 ' +
          timeline.filter(tracks.hidden).length +
          ' 条'
      ),
      routes(
        s,
        'events',
        '浏览与查找',
        button('全部事件', s.goto({ kind: 'events', lane: '' })),
        button('查找事件', s.goto({ kind: 'story', step: 'lookup' })),
        button(s.bindRoutes ? '各线进展' : '故事线进展', s.goto({ kind: 'story', step: 'ledger' })),
        button('故事锚点', s.goto({ kind: 'anchors', step: 'list' }))
      ),
      ...pages(
        s,
        page,
        [...counts],
        ([lane, n]) =>
          row(laneTitle(lane), undefined, s.goto({ kind: 'events', lane }), 'history', n + ' 条'),
        '尚未记录故事线。'
      )
    )
  }
  const filtered = page.lane ? timeline.filter((e) => tracks.lanes(e).includes(page.lane!)) : timeline
  return frame(
    s,
    laneTitle(page.lane) || '全部事件',
    caption('按故事时间倒序'),
    ...pages(
      s,
      page,
      filtered,
      (e) =>
        row(
          tracks.beats.get(e.id)?.[0]?.title || e.fragment?.title || e.id,
          [tracks.hidden(e) && '场外', e.fragment?.detail, e.status !== 'success' && '未成功']
            .filter(Boolean)
            .join(' · '),
          s.goto({ kind: 'events', lane: page.lane, event: e.id }),
          undefined,
          'T' + e.at
        ),
      '该线暂无事件。'
    )
  )
}
