import { storyTracks, threadLedger } from '../../project/threads.js'
import { eventEvidence, describeChange } from '../../project/evidence.js'
import { current } from './proposals.js'
import { reference } from './reader.js'
import {
  button,
  buttons,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  integer,
  note,
  pages,
  prose,
  row,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Attachment = { event: string; origin: string; thread?: string; sync: boolean }
type Batch = { items: Attachment[] }
export type StoryPage = { kind: 'story' } & (
  | { step: 'ledger'; key?: string; planned?: boolean }
  | { step: 'lookup'; query?: string; at?: number }
  | { step: 'trace'; event: string }
  | ({ step: 'batch' | 'preview' } & Batch)
  | ({ step: 'origin'; event: string } & Batch)
  | ({ step: 'edit'; item: Attachment } & Batch)
)
export type StoryCommand = { op: 'story' } & (
  | { step: 'lookup' }
  | ({ step: 'include'; item: Attachment } & Batch)
  | ({ step: 'submit'; request: string } & Batch)
)
export function storyView(s: Screen, p: Extract<Page, { kind: 'story' }>) {
  const head = current(s)
  const events = new Map(head.events.map((e) => [e.id, e]))
  const tracks = storyTracks(head)
  const title = (id: string) => tracks.beats.get(id)?.[0]?.title || events.get(id)?.fragment?.title || id
  const open = (event: string) => s.goto({ kind: 'events', lane: '', event })
  if (p.step === 'lookup') {
    const key = p.query?.toLowerCase()
    const people = new Map(
      head.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name])
    )
    const filtered = head.events
      .filter(
        (e) =>
          (p.at === undefined || e.at === p.at) &&
          (!key ||
            [
              e.id,
              title(e.id),
              e.actor,
              e.actor && people.get(e.actor),
              e.fragment?.detail,
              e.choice,
              ...tracks.lanes(e)
            ].some((v) => v?.toLowerCase().includes(key)))
      )
      .reverse()
    return frame(
      s,
      '查找事件',
      form(
        s.action({ op: 'story', step: 'lookup' }),
        '按条件查找',
        field(s.path('query'), '标题、事件内容或行动人', 80, false, undefined, p.query),
        field(s.path('time'), '发生时刻', 7, false, '0 – ' + head.through, p.at?.toString())
      ),
      ...pages(
        s,
        p,
        filtered,
        (e) => row(title(e.id), e.fragment?.detail || e.choice, open(e.id), 'history', 'T' + e.at),
        '没有匹配事件。'
      )
    )
  }
  if (p.step === 'trace') {
    const e = events.get(p.event)
    if (!e) return frame(s, '事件后果', note('事件已经变化。'))
    const proof = eventEvidence(head).get(p.event)
    const links = [
      ...e.causes.map((id) => ({ id, label: '起因' })),
      ...(proof?.uses ?? []).map((r) => ({ id: r.id, label: r.via === 'cause' ? '影响后续' : '被观察' }))
    ]
    return frame(
      s,
      '事件后果',
      heading(title(p.event)),
      caption('T' + e.at + ' · 截至 T' + head.through + ' 已生效的变化'),
      ...prose(
        s,
        p,
        proof?.changes.map((d) => 'T' + d.at + ' · ' + describeChange(d)).join('\n\n') ||
          '尚无可核对的状态变化。'
      ),
      heading('前因与后续'),
      ...pages(
        s,
        p,
        links,
        (link) => row(title(link.id), link.label, events.has(link.id) ? open(link.id) : undefined, 'history'),
        '暂无关联事件。'
      ),
      buttons(
        button(
          '引用补叙要求',
          reference(
            s,
            { refs: ['event:' + e.id] },
            '先用 world_read 核对原事件和行动。请单独建立补叙或修订草稿，保持当前时刻，核对对后续和原稿的影响。'
          )
        )
      )
    )
  }
  const ledger = threadLedger(head)
  const batch = (items: Attachment[]) => s.goto({ kind: 'story', step: 'batch', items })
  if (p.step === 'ledger') {
    const lane = ledger.rows.find((r) => r.key === p.key)
    if (!lane)
      return frame(
        s,
        '故事线进展',
        caption(
          '已启动 ' +
            ledger.started +
            ' 条登记线 · ' +
            ledger.planned +
            ' 项将来安排 · ' +
            ledger.loose +
            ' 件待关联'
        ),
        !!ledger.editable.size && buttons(button('整理场外事件', batch([]))),
        ...pages(
          s,
          p,
          ledger.rows,
          (r) =>
            row(
              r.name,
              r.question || r.summary || r.stage,
              s.goto({ kind: 'story', step: 'ledger', key: r.key }),
              'history',
              r.events.length + ' 事件 · ' + r.planned.length + ' 安排'
            ),
          '没有已登记的故事线。'
        )
      )
    const detail = [
      lane.summary,
      lane.question && '核心问题　' + lane.question,
      lane.stage && '阶段　' + lane.stage,
      lane.stakes && '未决　' + lane.stakes,
      lane.change?.effect && '最近变化　' + lane.change.effect,
      lane.signal && '待回应　' + lane.signal.actor + ' · ' + lane.signal.via
    ]
      .filter(Boolean)
      .join('\n')
    return frame(
      s,
      lane.name,
      caption(
        [
          lane.last !== undefined ? '最近进展 T' + lane.last : '尚未推进',
          lane.next !== undefined && '下一项安排 T' + lane.next
        ]
          .filter(Boolean)
          .join(' · ')
      ),
      ...(detail ? prose(s, p, detail) : []),
      routes(
        s,
        'story',
        '故事线工具',
        !!lane.id && button('故事线档案', s.goto({ kind: 'people', ref: 'thread:' + lane.id })),
        button(p.planned ? '已发生事件' : '将来安排', s.goto({ ...p, offset: 0, planned: !p.planned }))
      ),
      ...(p.planned
        ? pages(
            s,
            p,
            lane.planned,
            (e) => row(e.fragment?.title || e.id, e.fragment?.detail, undefined, 'history', '计划 T' + e.at),
            '没有将来安排。'
          )
        : pages(
            s,
            p,
            [...lane.events].reverse(),
            (e) => row(e.fragment?.title || e.id, e.fragment?.detail, open(e.id), 'history', 'T' + e.at),
            '尚无事件。'
          ))
    )
  }
  const { items } = p
  const edit = (item: Attachment) => s.goto({ kind: 'story', step: 'edit', items, item })
  const choose = (event: string) => s.goto({ kind: 'story', step: 'origin', items, event })
  if (p.step === 'batch') {
    const options = head.events.filter((e) => ledger.editable.has(e.id))
    return frame(
      s,
      '整理场外事件',
      note('每次最多选择 20 件，逐项指定同刻或更早的主场景。默认保留原时刻。'),
      !!items.length && buttons(button('核对关联清单', s.goto({ kind: 'story', step: 'preview', items }))),
      caption('已选 ' + items.length + ' 件'),
      ...pages(
        s,
        p,
        options,
        (e) => {
          const selected = items.find((item) => item.event === e.id)
          return row(
            title(e.id),
            selected ? '关联到 ' + title(selected.origin) : e.fragment?.detail,
            selected ? edit(selected) : choose(e.id),
            'history',
            selected ? '已选' : 'T' + e.at
          )
        },
        '没有可单独调整的场外事件。已写入剧本的场次请在剧本内核对。'
      )
    )
  }
  if (p.step === 'origin') {
    const e = events.get(p.event)!
    const old = items.find((i) => i.event === e.id)
    const choices = ledger.scenes.filter((scene) => scene.at <= e.at).reverse()
    return frame(
      s,
      '选择主场景',
      heading(title(e.id) + ' · T' + e.at),
      ...pages(
        s,
        p,
        choices,
        (scene) =>
          row(
            title(scene.id),
            scene.fragment?.detail,
            edit({ event: e.id, origin: scene.id, sync: false, thread: old?.thread ?? e.fragment?.track }),
            'history',
            'T' + scene.at
          ),
        '没有同刻或更早且已成功的主场景。'
      )
    )
  }
  if (p.step === 'edit') {
    const { item } = p
    const event = events.get(item.event)!,
      origin = events.get(item.origin)!
    const thread = tracks.declarations.find((t) => t.id === item.thread)
    return frame(
      s,
      '调整场外事件',
      heading(title(item.event) + ' → ' + title(item.origin)),
      caption('场外 T' + event.at + ' · 主场景 T' + origin.at),
      item.sync && note('同步会将该场外行动移至 T' + origin.at + '，重新推演后续。', 'warn'),
      buttons(
        button('另选主场景', choose(item.event)),
        event.at !== origin.at &&
          button(item.sync ? '保留原时刻' : '同步时刻', edit({ ...item, sync: !item.sync }))
      ),
      form(
        s.action({ op: 'story', step: 'include', item, items }),
        '加入关联清单',
        field(s.path('thread'), '故事线（可填名称）', 96, false, thread?.name ?? item.thread)
      ),
      items.some((x) => x.event === item.event) &&
        buttons(button('移出清单', batch(items.filter((x) => x.event !== item.event)))),
      ...(tracks.declarations.length
        ? pages(
            s,
            p,
            tracks.declarations,
            (t) =>
              row(
                t.name,
                t.summary,
                edit({ ...item, thread: t.id }),
                'bookmark',
                item.thread === t.id ? '当前' : undefined
              ),
            ''
          )
        : [])
    )
  }
  return frame(
    s,
    '核对关联清单',
    note(
      '共 ' +
        items.length +
        ' 件，其中 ' +
        items.filter((i) => i.sync).length +
        ' 件同步时刻。送审后依然需要确认采纳。'
    ),
    ...pages(
      s,
      p,
      items,
      (i) =>
        row(
          title(i.event) + ' → ' + title(i.origin),
          tracks.declarations.find((t) => t.id === i.thread)?.name || i.thread,
          edit(i),
          'history',
          i.sync ? 'T' + events.get(i.event)?.at + ' → T' + events.get(i.origin)?.at : '保留时刻'
        ),
      '还未选择事件。'
    ),
    !!items.length &&
      buttons(
        button('生成修订稿并审阅', s.action({ op: 'story', step: 'submit', items, request: head.request }))
      )
  )
}
export function storyAction(f: Flow, c: StoryCommand) {
  const head = current(f)
  if (c.step === 'lookup') {
    const time = f.read('time', 7)
    return f.go({
      kind: 'story',
      step: 'lookup',
      query: f.read('query', 80),
      at: time ? integer(time, 0, head.through, 0) : undefined
    })
  }
  if (c.step === 'include') {
    const event = head.events.find((e) => e.id === c.item.event)
    const input = f.read('thread', 96)
    const thread = input ? (storyTracks(head).resolve(input) ?? input) : c.item.thread
    const items = c.items.filter((x) => x.event !== c.item.event)
    if (items.length >= 20) throw Error('一稿最多处理 20 件场外事件')
    if (!c.item.sync && event?.fragment?.origin === c.item.origin && event.fragment.track === thread)
      throw Error('关联和时刻没有变化')
    return f.go({ kind: 'story', step: 'batch', items: [...items, { ...c.item, thread }] })
  }
  const { request } = f.run({ op: 'attachStories', book: f.book, request: c.request, items: c.items }) as {
    request: string
  }
  return f.finish('已生成修订稿', { kind: 'review', request })
}
