import { unitTitle } from '../../project/chronology.js'
import { bindingQueue } from '../../project/bindings.js'
import { scriptIndex, unitById } from '../../project/script.js'
import { unitRemoval, removalTitle, type RemovalMode } from '../../project/unitRemoval.js'
import { current, proposeProduction } from './proposals.js'
import type { Scene } from './studio.js'
import {
  button,
  buttons,
  routes,
  caption,
  frame,
  list,
  note,
  pages,
  prose,
  row,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Change =
  | { step: 'bind'; unit: string; event: string }
  | ({ step: 'move'; before?: string } & Scene)
  | ({ step: 'remove'; mode: RemovalMode } & Scene)
export type OrderPage = { kind: 'order' } & (
  | { step: 'legacy'; event?: string }
  | ({ step: 'manage' | 'sort' } & Scene)
  | Extract<Change, { step: 'remove' | 'move' }>
)
export type OrderCommand = { op: 'order' } & Change
const status: Record<string, string> = {
  ready: '可关联',
  deferred: '已暂缓',
  conflict: '待核对',
  planned: '待编排',
  missing: '待建节点'
}

export function orderView(s: Screen, p: Extract<Page, { kind: 'order' }>) {
  const head = current(s)
  const project = head.project
  const index = scriptIndex(head)
  if (p.step === 'legacy') {
    const queue = bindingQueue(project, index)
    const item = queue.find((x) => x.event === p.event)
    if (!item)
      return frame(
        s,
        '旧稿关联',
        note('按原事件匹配连续段落和未写的主手稿场次。关联后保留原文、顺序和段落版本。'),
        ...pages(
          s,
          p,
          queue,
          (x) =>
            row(
              index.events.get(x.event)?.fragment?.title ?? x.event,
              x.count + ' 段 · ' + (x.reason ?? index.pages.get(x.first)?.text ?? ''),
              s.goto({ ...p, event: x.event }),
              'book',
              status[x.state]
            ),
          '没有未关联的正文。'
        )
      )
    const { event, unit } = item
    const i = project.passages.findIndex((page) => page.id === item.first)
    return frame(
      s,
      '旧稿 · ' + event,
      caption(item.count + ' 段 · ' + status[item.state] + (unit ? ' · ' + unit : '')),
      ...prose(
        s,
        p,
        project.passages
          .filter((x) => x.event === event)
          .map((x) => x.text)
          .join('\n\n')
      ),
      !!item.reason && note(item.reason, 'warn'),
      routes(
        s,
        'source',
        '定位原稿',
        button('定位正文', s.goto({ kind: 'reader', section: 'main', item: i })),
        !!unit && button('核对场次', s.goto({ kind: 'studio', step: 'scene', work: 'main', unit }))
      ),
      !!unit && buttons(button('送审关联原稿', s.action({ op: 'order', step: 'bind', unit, event })))
    )
  }
  const { work, unit } = unitById(project, p.work, p.unit)
  const scene = { work: work.id, unit: unit.id }
  const seq = work.units.indexOf(unit)
  const title = unitTitle(unit, index.beats)
  const info = caption(work.title + ' · 第 ' + (seq + 1) + ' 场 · ' + title)
  if (p.step === 'manage') {
    const modes: RemovalMode[] = unit.result
      ? work.id === 'main'
        ? ['unbind', 'result']
        : ['result']
      : ['plan']
    return frame(
      s,
      '场次管理',
      info,
      list([
        ...(work.units.length > 1
          ? [
              row(
                '调整发表顺序',
                '保留世界时间与原文版本',
                s.goto({ kind: 'order', step: 'sort', ...scene }),
                'edit'
              )
            ]
          : []),
        ...(work.id === 'main' && !unit.result
          ? [row('旧稿关联', '匹配原事件的连续段落', s.goto({ kind: 'order', step: 'legacy' }), 'book')]
          : []),
        ...modes.map((mode) =>
          row(
            removalTitle[mode],
            '先查看对正文、引文和关联内容的影响',
            s.goto({ kind: 'order', step: 'remove', mode, ...scene }),
            'diff'
          )
        )
      ])
    )
  }
  if (p.step === 'sort') {
    const next = work.units[seq + 1]
    const move = (before?: string) => s.goto({ kind: 'order', step: 'move', ...scene, before })
    return frame(
      s,
      '移到指定场次之前',
      info,
      !!next && buttons(button('移到末尾', move())),
      ...pages(
        s,
        p,
        work.units.map((item, i) => ({ item, i })).filter(({ item }) => item !== unit && item !== next),
        ({ item, i }) =>
          row('第 ' + (i + 1) + ' 场　' + unitTitle(item, index.beats), item.goal, move(item.id)),
        '没有其他可移动的位置。'
      )
    )
  }
  if (p.step === 'move') {
    const target = p.before ? work.units.findIndex((x) => x.id === p.before) : work.units.length
    const pos = target > seq ? target : target + 1
    return frame(
      s,
      '核对发表顺序',
      info,
      note(
        '第 ' +
          (seq + 1) +
          ' 场 → 第 ' +
          pos +
          ' 场。' +
          (unit.result?.pages ? '对应的正文段落也将移动。' : '') +
          '请核对伏笔、引文和披露次序。'
      ),
      buttons(button('送审调序', s.action({ op: 'order', step: 'move', ...scene, before: p.before })))
    )
  }
  if (p.step !== 'remove') throw Error('请重新选择场次。')
  const impact = unitRemoval(project, work, unit, p.mode, index.events)
  const details = [
    p.mode === 'plan'
      ? '取消这场未写编排。剧本节点会保留。'
      : p.mode === 'unbind'
        ? '解除关联，保留本场编排和 ' + impact.pages + ' 段正文。'
        : '移除整场成稿，包含 ' +
          (impact.pages ? impact.pages + ' 段主稿正文' : impact.blocks + ' 项内容') +
          '。保留场次编排。',
    impact.uses || impact.disclosed
      ? '撤回 ' + impact.uses + ' 处取材引文和 ' + impact.disclosed + ' 条消息披露。'
      : '',
    impact.requiredBy.length ? '依赖本场　' + impact.requiredBy.join('、') : '',
    impact.promises.length ? '相关伏笔　' + impact.promises.join('、') : '',
    impact.assets.length ? '相关素材　' + impact.assets.join('、') : ''
  ]
    .filter(Boolean)
    .join('\n\n')
  return frame(
    s,
    impact.title,
    info,
    ...prose(s, p, details),
    impact.blocked
      ? note(impact.blocked, 'warn')
      : buttons(
          button('送审' + impact.title, s.action({ op: 'order', step: 'remove', ...scene, mode: p.mode }))
        )
  )
}

export function orderAction(f: Flow, c: OrderCommand) {
  if (c.step === 'bind')
    return proposeProduction(f, '关联旧稿 · ' + c.event, [{ op: 'work.bind', unit: c.unit, event: c.event }])
  if (c.step === 'move')
    return proposeProduction(f, '调整发表顺序 · ' + c.unit, [
      { op: 'work.order', work: c.work, unit: c.unit, before: c.before }
    ])
  return proposeProduction(f, removalTitle[c.mode] + ' · ' + c.unit, [
    { op: 'work.remove', work: c.work, unit: c.unit, mode: c.mode }
  ])
}
