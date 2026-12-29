import { randomUUID } from 'node:crypto'
import { network } from '../../knowledge/network.js'
import { beatsBySource } from '../../project/evidence.js'
import { frame as relationFrame, pairKey, type ActiveRow } from '../../knowledge/frame.js'
import { templates } from '../../project/dossier.js'
import { current, proposeEdits } from './proposals.js'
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
  type Screen,
  type Flow,
  type Page
} from './ui.js'

type Pair = { from: string; to: string }
type Hint = { source: string; detail?: string; event?: string }
type Change = Pair & { end?: string; membership?: boolean; event?: string }
export type RelationsPage = { kind: 'relations' } & (
  | { step: 'index'; from: string; at?: number }
  | { step: 'choose'; from: string; query?: string }
  | ({ step: 'history'; index?: number; at?: number } & Pair)
  | ({ step: 'basis' | 'write'; hint?: Hint } & Change)
)
export type RelationsCommand = { op: 'relations' } & (
  | { step: 'search' | 'time'; from: string }
  | { step: 'remove'; id: string }
  | ({ step: 'write' } & Change)
)
const title = (v: ActiveRow) =>
  [
    v.membership ? '隶属' : v.layer,
    v.label,
    v.ended ? '已解除' : v.conflict ? '有冲突' : v.verify ? '与推演不符' : undefined
  ]
    .filter(Boolean)
    .join(' · ')
const allowed = (from: string, to: string) => /^(character|faction):/.test(from) && to.startsWith('faction:')
export function relationsView(s: Screen, p: Extract<Page, { kind: 'relations' }>) {
  const head = current(s)
  const info = network(head, false)
  const names = new Map(info.nodes.map((n) => [n.ref, n.name]))
  const name = (ref: string) => names.get(ref) ?? ref
  const registered = new Set(head.project.entities?.map((e) => e.kind + ':' + e.id))
  const { from } = p
  const history = (a: string, b: string, at?: number) =>
    s.goto({ kind: 'relations', step: 'history', from: a, to: b, at })
  if (p.step === 'index') {
    const at = p.at ?? head.through
    const { pairs } = relationFrame(info, at, false)
    const active = [...pairs.values()]
      .filter((pair) => pair.from === from || pair.to === from)
      .sort((a, b) => b.history.at(-1)!.at - a.history.at(-1)!.at)
    return frame(
      s,
      '管理关系 · ' + name(from),
      caption('截至 T' + at + ' · ' + active.length + ' 个相关对象'),
      registered.has(from) &&
        buttons(button('登记关系', s.goto({ kind: 'relations', step: 'choose', from }))),
      form(
        s.action({ op: 'relations', step: 'time', from }),
        '按时刻查看',
        field(s.path('time'), '观察时刻', 7, false, '当前 T' + head.through)
      ),
      ...pages(
        s,
        p,
        active,
        (pair) => {
          const other = pair.from === from ? pair.to : pair.from
          return row(
            name(other),
            pair.current.length
              ? pair.current.map((r) => (r.from === from ? '→ ' : '← ') + title(r)).join('、')
              : '目前无生效关系',
            history(from, other, at),
            'history',
            pair.history.length + ' 条'
          )
        },
        '该时刻没有关联记录。'
      )
    )
  }
  if (p.step === 'choose') {
    const key = p.query?.toLocaleLowerCase()
    const options =
      head.project.entities?.filter(
        (e) =>
          e.kind + ':' + e.id !== from &&
          (!key ||
            [e.name, templates[e.kind].title, ...(e.aliases ?? [])].some((x) =>
              x.toLocaleLowerCase().includes(key)
            ))
      ) ?? []
    return frame(
      s,
      '选择关系对象',
      caption('发起方　' + name(from)),
      form(
        s.action({ op: 'relations', step: 'search', from }),
        '查找对象',
        field(s.path('query'), '名称、别名或类别', 60, false, undefined, p.query)
      ),
      ...pages(
        s,
        p,
        options,
        (e) =>
          row(
            e.name,
            templates[e.kind].title,
            s.goto({ kind: 'relations', step: 'basis', from, to: e.kind + ':' + e.id }),
            'bookmark'
          ),
        '没有其他匹配的已建档对象。'
      )
    )
  }
  const { to } = p
  const direction = name(from) + ' → ' + name(to)
  const change = (a: string, b: string, extra: Partial<Change> = {}) =>
    s.goto({ kind: 'relations', step: 'basis', from: a, to: b, ...extra })
  if (p.step === 'history') {
    const at = p.at ?? head.through
    const pair = relationFrame(info, at, false).pairs.get(pairKey(from, to))
    if (!pair) return frame(s, '联系历史', note('该时刻没有记录。'))
    const records = [...pair.history].reverse()
    const detail = records[p.index ?? -1]
    const link = (r: ActiveRow) => name(r.from) + ' → ' + name(r.to)
    if (detail) {
      const active = pair.current.includes(detail)
      return frame(
        s,
        title(detail),
        caption(link(detail) + '　T' + detail.at + ' · ' + (active ? '在观察时刻有效' : '历史记录')),
        ...prose(
          s,
          p,
          [
            detail.source,
            detail.detail,
            detail.aspect,
            detail.value !== undefined && String(detail.value),
            detail.delta !== undefined && '变化　' + detail.delta
          ]
            .filter(Boolean)
            .join('\n')
        ),
        detail.verify && note('与推演事实「' + detail.verify.fact + '」不一致，请核对事件。', 'warn'),
        !!detail.event &&
          buttons(button('查看依据事件', s.goto({ kind: 'events', lane: '', event: detail.event }))),
        active &&
          detail.layer === '关系' &&
          at === head.through &&
          registered.has(detail.from) &&
          registered.has(detail.to) &&
          buttons(
            button(
              '登记解除',
              change(detail.from, detail.to, { end: detail.label, membership: !!detail.membership })
            )
          ),
        !!detail.id &&
          detail.layer === '关系' &&
          at === head.through &&
          note('仅误录时移除。移除记录可能让更早的状态重新生效。剧情中关系结束请登记解除。', 'warn'),
        !!detail.id &&
          detail.layer === '关系' &&
          at === head.through &&
          buttons(button('提交移除误录待审', s.action({ op: 'relations', step: 'remove', id: detail.id })))
      )
    }
    return frame(
      s,
      name(from) + ' 与 ' + name(to),
      caption('截至 T' + at + ' · 各方向分别计算'),
      note(
        pair.current.length
          ? pair.current.map((r) => link(r) + '　' + title(r)).join('\n')
          : '目前无生效关系。'
      ),
      routes(
        s,
        'relation',
        '关系工具',
        button('对方档案', s.goto({ kind: 'people', ref: to })),
        at === head.through &&
          registered.has(from) &&
          registered.has(to) &&
          button('变更关系', change(from, to))
      ),
      heading('联系历史'),
      ...pages(
        s,
        p,
        records,
        (r, index) =>
          row(title(r), link(r) + ' · ' + r.source, s.goto({ ...p, index }), 'history', 'T' + r.at),
        '暂无关系记录。'
      )
    )
  }
  const pair = relationFrame(info, head.through, false).pairs.get(pairKey(from, to))
  const previous = pair && [...pair.history].reverse().find((v) => v.layer === '关系' && v.from === from)
  const titles = beatsBySource(head.project)
  const actions = new Set(head.project.actions.map((a) => a.id))
  const events = head.events
    .filter((e) => actions.has(e.id) && e.status === 'success' && (!previous || e.at >= previous.at))
    .reverse()
  const hint = p.hint
  const evidence = hint && note(['待核实 · ' + hint.source, hint.detail].filter(Boolean).join('\n'))
  if (p.step === 'basis') {
    const write = (event?: string) =>
      s.goto({
        kind: 'relations',
        step: 'write',
        from,
        to,
        event,
        end: p.end,
        membership: p.membership,
        hint
      })
    const linked = hint?.event && events.find((e) => e.id === hint.event)
    return frame(
      s,
      p.end ? '登记解除' : '选择关系依据',
      heading(direction),
      evidence,
      previous &&
        note(
          (previous.ended ? '已解除　' : '最近登记　') +
            previous.label +
            ' · T' +
            previous.at +
            '。变更会保留旧记录。'
        ),
      !p.end &&
        buttons(
          button('调换方向', s.goto({ kind: 'relations', step: 'basis', from: to, to: from, hint })),
          !previous && button('作为初始关系', write())
        ),
      !!linked && buttons(button('依据来源事件 · T' + linked.at, write(linked.id))),
      caption('选择一次已成功的事件作为变化依据。'),
      ...pages(
        s,
        p,
        events,
        (e) =>
          row(
            titles.get(e.id)?.[0]?.title || e.fragment?.title || e.id,
            e.fragment?.detail || e.choice,
            write(e.id),
            'history',
            'T' + e.at
          ),
        '暂无可作为变化依据的事件。'
      )
    )
  }
  const event = events.find((e) => e.id === p.event)
  return frame(
    s,
    p.end ? '解除关系' : '登记关系',
    heading(direction),
    evidence,
    caption(
      event
        ? 'T' + event.at + ' · ' + (titles.get(event.id)?.[0]?.title || event.fragment?.title || event.id)
        : '初始关系 · T0'
    ),
    p.end
      ? note('解除「' + p.end + '」，历史记录保留。')
      : note(
          p.membership
            ? '明确的任职或隶属，从人物或下级势力指向上级。'
            : '登记联系不改变持有、位置或人物所知。'
        ),
    !p.end &&
      allowed(from, to) &&
      buttons(
        button(p.membership ? '改为普通关系' : '设为隶属关系', s.goto({ ...p, membership: !p.membership }))
      ),
    p.end
      ? buttons(
          button(
            '提交解除待审',
            s.action({
              op: 'relations',
              step: 'write',
              from,
              to,
              end: p.end,
              event: p.event,
              membership: p.membership
            })
          )
        )
      : form(
          s.action({ op: 'relations', step: 'write', from, to, event: p.event, membership: p.membership }),
          '提交关系待审',
          field(
            s.path('label'),
            p.membership ? '职务或隶属名称' : '关系名称',
            90,
            true,
            p.membership ? '例如 领航员' : '例如 合作伙伴'
          )
        )
  )
}
export function relationsAction(f: Flow, c: RelationsCommand) {
  const head = current(f)
  if (c.step === 'search')
    return f.go({ kind: 'relations', step: 'choose', from: c.from, query: f.read('query', 60) })
  if (c.step === 'time')
    return f.go({
      kind: 'relations',
      step: 'index',
      from: c.from,
      at: integer(f.read('time', 7), 0, head.through, head.through)
    })
  if (c.step === 'remove') {
    const r = head.project.relations?.find((r) => r.id === c.id)
    if (!r) throw Error('请重新选择关系记录')
    return proposeEdits(f, '移除误录 · ' + r.label, [{ op: 'remove', type: 'relation', id: c.id }])
  }
  if (c.step !== 'write') throw Error('请重新选择操作')
  const { from, to, event, end, membership } = c
  if ((event || end) && !head.events.some((e) => e.id === event && e.status === 'success'))
    throw Error('请先选择已成功的依据事件')
  const label = end || f.read('label', 90, true)
  const name = (ref: string) => head.project.entities?.find((e) => e.kind + ':' + e.id === ref)?.name ?? ref
  const at = event ? head.events.find((e) => e.id === event)?.at : 0
  return proposeEdits(
    f,
    (end ? '解除关系 · ' : '登记关系 · ') + name(from) + ' → ' + name(to) + ' · ' + label + ' · T' + at,
    [
      {
        op: 'relation.put',
        item: {
          id: randomUUID(),
          from,
          to,
          label,
          membership: !!membership,
          event,
          ...(end && { ended: true })
        }
      }
    ]
  )
}
