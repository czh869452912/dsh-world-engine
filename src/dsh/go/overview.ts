import { occupations } from '../../engine/index.js'
import { authorPulse } from '../../project/pulse.js'
import { authorContext } from '../../services/context.js'
import { describe } from './fields.js'
import { reference } from './reader.js'
import {
  button,
  buttons,
  shortcuts,
  routes,
  caption,
  frame,
  heading,
  list,
  note,
  pages,
  prose,
  row,
  type Screen,
  type Page
} from './ui.js'

export type OverviewPage = { kind: 'overview' } & (
  | { step: 'main' | 'events' | 'busy' | 'clues' }
  | { step: 'topics' }
  | { step: 'trace'; withRequest?: boolean }
  | { step: 'topic'; id: string; source?: string; index?: number }
  | { step: 'trust' | 'future' | 'waiting'; index?: number }
)
type Overview = Extract<Page, { kind: 'overview' }>
const labels = {
  actor: '行动者',
  goal: '目标',
  at: '时刻',
  until: '期限',
  id: '编号',
  needs: '条件',
  sets: '结果',
  choice: '选择',
  fragment: '内容',
  messages: '消息',
  issues: '问题',
  key: '字段',
  kind: '类型',
  expected: '期望',
  actual: '实际',
  title: '标题',
  detail: '细节',
  track: '故事线',
  source: '依据'
}
function trace(s: Screen, p: Extract<Overview, { step: 'trace' }>) {
  const offset = p.offset ?? 0
  const rows = s.db.sessionTrace(s.book, s.session, offset, p.withRequest)
  return frame(
    s,
    '操作记录',
    caption('仅本会话和当前世界线 · 按发生顺序倒排'),
    buttons(
      button(
        p.withRequest ? '显示所有操作' : '只看关联稿件',
        s.goto({ ...p, withRequest: !p.withRequest, offset: 0 })
      )
    ),
    rows.length
      ? list(
          rows.slice(0, 10).map((entry) => {
            const request = entry.request
            const related = request && s.db.sessionEntries(s.book, s.session, false, request)[0]
            return row(
              entry.source,
              related ? related.label : entry.base !== null ? '基于 v' + entry.base : undefined,
              request && related ? s.goto({ kind: 'journal', step: 'item', source: { request } }) : undefined,
              'history',
              '#' + entry.id
            )
          })
        )
      : note('暂无符合条件的记录。'),
    (offset > 0 || rows.length > 10) &&
      routes(
        s,
        'history',
        '翻页',
        offset > 0 && button('上一页', s.goto({ ...p, offset: offset - 10 })),
        rows.length > 10 && button('下一页', s.goto({ ...p, offset: offset + 10 }))
      )
  )
}
export function topics(s: Screen, head: NonNullable<ReturnType<Screen['db']['head']>>) {
  const context = authorContext(s.db, head, s.session, s.db.sessionTasks(s.book, s.session))
  return s.db.registry.panels(head, context).filter((x) => x.rows?.length)
}

export function overviewView(s: Screen, p: Overview) {
  if (p.step === 'trace') return trace(s, p)
  const head = s.db.head(s.book)
  if (!head) return frame(s, '世界概览', note('采纳首稿后可查看当前世界。'))
  const { events, project, through, waiting } = head
  const info = caption(s.title + ' · ' + s.branch + ' · v' + s.base + ' · T' + through)
  const event = (id: string) => s.goto({ kind: 'events', event: id })
  const names = new Map(project.entities?.filter((x) => x.kind === 'character').map((e) => [e.id, e.name]))
  const actor = (id: string) => names.get(id) ?? id
  const go = (
    step: 'main' | 'events' | 'busy' | 'clues' | 'topics' | 'trust' | 'future' | 'waiting' | 'trace'
  ) => s.goto({ kind: 'overview', step })
  if (p.step === 'topics' || p.step === 'topic') {
    const panels = topics(s, head)
    if (p.step === 'topics')
      return frame(
        s,
        '世界专题',
        info,
        ...pages(
          s,
          p,
          panels,
          (x) =>
            row(
              x.title,
              x.source,
              s.goto({ kind: 'overview', step: 'topic', id: x.id, source: x.source }),
              'document',
              x.rows!.length + ' 项'
            ),
          '本版暂无专题。'
        )
      )
    const panel = panels.find((x) => x.id === p.id && (!p.source || p.source === x.source))
    const rows = panel?.rows
    if (!rows || !panel) return frame(s, '世界专题', note('当前版本已无此专题。'))
    const active = p.index !== undefined ? rows[p.index] : undefined
    if (active) {
      const link = active.event && events.some((e) => e.id === active.event)
      return frame(
        s,
        active.title,
        caption(panel.title + ' · ' + panel.source),
        ...prose(s, p, active.detail),
        (!!active.ref || !!link) &&
          routes(
            s,
            'about',
            '相关资料',
            !!active.ref && button('查看资料', s.goto({ kind: 'atlas', layer: 'all', ref: active.ref })),
            !!link && button('查看事件', event(active.event!))
          )
      )
    }
    return frame(
      s,
      panel.title,
      info,
      ...pages(
        s,
        p,
        rows,
        (x, index) => row(x.title, x.detail, s.goto({ ...p, index }), 'read'),
        '当前没有记录。'
      )
    )
  }
  const future = project.actions.filter((a) => a.at > through).sort((a, b) => a.at - b.at)
  const busy = occupations(events, through).sort((a, b) => a.occupation!.until - b.occupation!.until)
  const pulse = authorPulse(head, head.base > 0 ? s.db.baseline(head) : undefined)
  const changed = new Set(pulse.changed)
  const clues = pulse.clues
    .filter((x) => head.review.promises[x.index].state !== '已回收')
    .sort((a, b) => a.priority - b.priority)
  if (p.step === 'main')
    return frame(
      s,
      '世界概览',
      info,
      caption(
        [
          events.length + ' 个事件',
          (project.entities?.length ?? 0) + ' 份档案',
          project.passages.length + ' 段正文',
          (project.works?.length ?? 0) + ' 部作品'
        ].join(' · ')
      ),
      list([
        row(
          '本版进展',
          head.base ? '相较上一版新增或修改的事件' : '首版已发生的事件',
          go('events'),
          'history',
          String(head.base ? changed.size : events.length)
        ),
        row('进行中的行动', '占用的时间和资源', go('busy'), 'pending', String(busy.length)),
        row('等待条件', '还未成立的前提', go('waiting'), 'pending', String(waiting.length)),
        row('将来安排', '已计划，未推演', go('future'), 'history', String(future.length)),
        row('信任变化', '从人物态度追溯消息来源', go('trust'), 'team', String(pulse.trust.length)),
        row('未回收伏笔', '按复核与回收顺序排列', go('clues'), 'bookmark', String(clues.length))
      ]),
      !s.bindRoutes && heading('专题与诊断'),
      routes(
        s,
        'diagnostics',
        '专题与诊断',
        button('世界专题', go('topics')),
        button('上下文', s.goto({ kind: 'overview', step: 'topic', id: 'context', source: 'workbench' })),
        button('操作记录', go('trace'))
      )
    )
  if (p.step === 'events')
    return frame(
      s,
      '本版进展',
      info,
      ...pages(
        s,
        p,
        events.filter((e) => !head.base || changed.has(e.id)).reverse(),
        (e) =>
          row(e.fragment?.title ?? e.id, e.fragment?.detail ?? e.choice, event(e.id), 'history', 'T' + e.at),
        '本版没有新增或改动的事件。'
      )
    )
  if (p.step === 'busy')
    return frame(
      s,
      '进行中的行动',
      info,
      ...pages(
        s,
        p,
        busy,
        (e) =>
          row(
            e.fragment?.title ?? actor(e.actor ?? e.id),
            'T' +
              e.at +
              ' 开始 · T' +
              (e.occupation!.until + 1) +
              ' 恢复可用 · ' +
              e.occupation!.resources.join('、'),
            event(e.id),
            'pending',
            e.occupation!.until === through ? '收尾' : '进行中'
          ),
        '当前没有占用中的行动。'
      )
    )
  if (p.step === 'clues')
    return frame(
      s,
      '未回收伏笔',
      info,
      ...pages(
        s,
        p,
        clues,
        (c) =>
          row(
            project.promises[c.index].question,
            head.review.promises[c.index].state + (c.missing ? ' · 缺 ' + c.missing + ' 条证据' : ''),
            s.goto({ kind: 'clues', step: 'detail', index: c.index }),
            'bookmark',
            head.review.promises[c.index].overdue ? '逾期' : undefined
          ),
        '没有未回收伏笔。'
      )
    )
  if (p.step === 'trust') {
    const item = p.index === undefined ? undefined : pulse.trust[p.index]
    if (!item)
      return frame(
        s,
        '信任变化',
        info,
        ...pages(
          s,
          p,
          pulse.trust,
          (x, index) =>
            row(
              actor(x.actor) + ' → ' + actor(x.person),
              x.from + ' → ' + x.to,
              s.goto({ ...p, index }),
              'team'
            ),
          '本版没有信任变化。'
        )
      )
    const byId = new Map(events.map((e) => [e.id, e]))
    return frame(
      s,
      actor(item.actor) + ' → ' + actor(item.person),
      caption('信任值　' + item.from + ' → ' + item.to),
      shortcuts(
        s,
        button('人物所知', s.goto({ kind: 'lens', step: 'actor', actor: item.actor, at: through }), 'history')
      ),
      ...pages(
        s,
        p,
        item.sources,
        (x) =>
          row(byId.get(x.event)?.fragment?.title ?? x.event, 'T' + x.at + ' 送达', event(x.event), 'history'),
        '旧消息已变化。'
      )
    )
  }
  if (p.step === 'future' || p.step === 'waiting') {
    const planned = p.step === 'future'
    const items = planned ? future : waiting
    const target = p.index !== undefined ? items[p.index] : undefined
    if (target) {
      const plannedAction = project.actions.find((a) => a.id === target.id)
      return frame(
        s,
        plannedAction?.fragment?.title ?? target.id,
        info,
        note(planned ? '该行动尚未发生，实际结果以推演为准。' : '行动尚在等待，请核对未满足的条件。'),
        ...prose(s, p, describe(planned ? target : { ...plannedAction, ...target }, labels)),
        shortcuts(
          s,
          button(
            '引用到对话',
            reference(
              s,
              { refs: ['action:' + target.id] },
              '请核对这条行动的条件和时刻，尚未发生的行动不要当作结果。'
            ),
            'quote'
          )
        )
      )
    }
    const byId = new Map(project.actions.map((a) => [a.id, a]))
    return frame(
      s,
      planned ? '将来安排' : '等待条件',
      info,
      ...pages<{ id: string }>(
        s,
        p,
        items,
        (x, index) => {
          const a = byId.get(x.id)
          return row(
            a?.fragment?.title ?? x.id,
            a?.fragment?.detail ?? a?.choice,
            s.goto({ ...p, index }),
            'history',
            a ? 'T' + a.at : undefined
          )
        },
        '没有符合条件的行动。'
      )
    )
  }
  throw Error('请重新选择概览条目')
}
