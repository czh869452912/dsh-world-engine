import { randomUUID } from 'node:crypto'
import { assessAnchors, conditionLabel } from '../../project/anchors.js'
import type { StoryAnchor } from '../../project/model.js'
import { beatsBySource } from '../../project/evidence.js'
import { current, proposeEdits } from './proposals.js'
import {
  button,
  buttons,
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
  toggleItem,
  type Page,
  type Screen,
  type Flow
} from './ui.js'

const strengths = { guided: '引导', preferred: '偏好', exploratory: '探索', locked: '锁定' }
const states = {
  dormant: '未触发',
  pending: '待达成',
  met: '已达成',
  violated: '已违反',
  unknown: '依据不足'
}
const kinds = {
  event: '事件发生',
  actor: '人物行动',
  sets: '行动改变事实',
  fact: '时刻事实',
  belief: '人物所信'
}
type Mode = keyof typeof kinds
type Setup = {
  id?: string
  mode?: Mode
  actor?: string
  event?: string
  key?: string
  value?: string | number | boolean
  forbid?: boolean
  strength?: StoryAnchor['strength']
  after?: string
  tracks?: string[]
}
export type AnchorsPage = { kind: 'anchors' } & (
  | { step: 'list' }
  | { step: 'read'; id: string }
  | {
      step:
        | 'type'
        | 'actor'
        | 'event'
        | 'key'
        | 'value'
        | 'options'
        | 'strength'
        | 'after'
        | 'tracks'
        | 'write'
      setup: Setup
    }
)
export type AnchorsCommand = { op: 'anchors' } & (
  | { step: 'write'; setup: Setup }
  | { step: 'remove'; id: string }
)
export function anchorsView(s: Screen, p: Extract<Page, { kind: 'anchors' }>) {
  const head = current(s)
  const { storyAnchors: anchors = [], actions, entities = [], domains } = head.project
  const reports = assessAnchors(head)
  const names = beatsBySource(head.project)
  const tracks = entities.filter((e) => e.kind === 'thread')
  const actor = (id: string) => entities.find((e) => e.kind === 'character' && e.id === id)?.name || id
  const name = (id: string) =>
    names.get(id)?.[0]?.title || actions.find((a) => a.id === id)?.fragment?.title || id
  const open = (step: Exclude<AnchorsPage['step'], 'list' | 'read'>, setup: Setup) =>
    s.goto({ kind: 'anchors', step, setup })
  if (p.step === 'list')
    return frame(
      s,
      '故事锚点',
      caption('截至 T' + head.through + ' · ' + anchors.length + ' 个约束'),
      note('锚点只检查结果，不会安排人物行动。违反锁定锚点的稿件无法采纳。'),
      buttons(button('添加锚点', open('type', {}))),
      ...pages(
        s,
        p,
        reports,
        (r, i) =>
          row(
            r.title,
            conditionLabel(anchors[i]),
            s.goto({ kind: 'anchors', step: 'read', id: r.id }),
            'bookmark',
            strengths[r.strength] + ' · ' + states[r.state]
          ),
        '尚无故事锚点。'
      )
    )
  if (p.step === 'read') {
    const i = anchors.findIndex((a) => a.id === p.id)
    if (i < 0) return frame(s, '故事锚点', note('此锚点已变化。'))
    const a = anchors[i],
      r = reports[i]
    return frame(
      s,
      a.title,
      caption(strengths[a.strength] + ' · ' + states[r.state] + ' · 截至 T' + head.through),
      ...prose(
        s,
        p,
        conditionLabel(a) +
          (a.tracks?.length
            ? '\n所属故事线　' + a.tracks.map((id) => tracks.find((t) => t.id === id)?.name || id).join('、')
            : '')
      ),
      !!r.evidence &&
        buttons(button('查看依据事件', s.goto({ kind: 'events', lane: '', event: r.evidence }))),
      a.strength === 'locked' && note('修改或移除锁定锚点后，采纳时还需输入确认文字。', 'warn'),
      buttons(
        button(
          '调整锚点',
          open('options', { id: a.id, strength: a.strength, after: a.after, tracks: a.tracks })
        ),
        button('移除锚点待审', s.action({ op: 'anchors', step: 'remove', id: a.id }))
      )
    )
  }
  const q = p.setup
  const old = anchors.find((a) => a.id === q.id)
  const strength = q.strength ?? 'guided'
  const next = (step: Exclude<AnchorsPage['step'], 'list' | 'read'>, patch: Partial<Setup> = {}) =>
    open(step, { ...q, ...patch })
  const { mode } = q
  if (p.step === 'type')
    return frame(
      s,
      '选择锚点条件',
      list(
        (Object.keys(kinds) as Mode[]).map((mode) =>
          row(
            kinds[mode],
            undefined,
            open(mode === 'event' ? 'event' : mode === 'actor' || mode === 'belief' ? 'actor' : 'key', {
              id: q.id,
              after: q.after,
              strength,
              tracks: q.tracks,
              mode
            }),
            'bookmark'
          )
        )
      )
    )
  if (p.step === 'actor')
    return frame(
      s,
      '选择人物',
      ...pages(
        s,
        p,
        entities.filter((e) => e.kind === 'character'),
        (e) => row(e.name, e.summary, next(mode === 'actor' ? 'options' : 'key', { actor: e.id }), 'user'),
        '请先建立人物档案。'
      )
    )
  if (p.step === 'event' || p.step === 'after') {
    const trigger = p.step === 'after'
    return frame(
      s,
      trigger ? '选择前置事件' : '选择行动',
      trigger && buttons(button('取消前置条件', next('options', { after: undefined }))),
      ...pages(
        s,
        p,
        [...actions].reverse(),
        (a) =>
          row(
            name(a.id),
            a.actor && actor(a.actor),
            next('options', trigger ? { after: a.id } : { event: a.id }),
            'history',
            'T' + a.at
          ),
        '没有可选的行动。'
      )
    )
  }
  if (p.step === 'key')
    return frame(
      s,
      '选择事实',
      ...pages(
        s,
        p,
        Object.entries(domains),
        ([key, values]) => row(key, values.join('、'), next('value', { key }), 'bookmark'),
        '请先登记世界事实及可选值。'
      )
    )
  if (p.step === 'value')
    return frame(
      s,
      '选择目标值',
      heading(q.key!),
      ...pages(
        s,
        p,
        domains[q.key!],
        (value) => row(String(value), undefined, next('options', { value }), 'bookmark'),
        '没有可选的值。'
      )
    )
  if (p.step === 'tracks')
    return frame(
      s,
      '关联故事线',
      caption('已选 ' + (q.tracks?.length ?? 0) + ' / 32'),
      buttons(button('完成选择', next('options'))),
      ...pages(
        s,
        p,
        tracks,
        (t) =>
          row(
            t.name,
            t.summary,
            next('tracks', { tracks: toggleItem(q.tracks ?? [], t.id) }),
            'bookmark',
            q.tracks?.includes(t.id) ? '已选' : undefined
          ),
        '暂无故事线。'
      )
    )
  if (p.step === 'strength')
    return frame(
      s,
      '约束强度',
      list(
        (Object.keys(strengths) as StoryAnchor['strength'][]).map((strength) =>
          row(
            strengths[strength],
            strength === 'locked' ? '违反时阻止采纳，修改时再次确认' : '提供核对提示，不阻止采纳',
            next('options', { strength }),
            'bookmark'
          )
        )
      )
    )
  const timed = mode === 'event' || mode === 'sets' || mode === 'actor'
  const description = mode
    ? [
        kinds[mode],
        q.actor && actor(q.actor),
        q.event && name(q.event),
        q.key && q.key + ' = ' + q.value,
        timed && (q.forbid ? '禁止发生' : '需发生')
      ]
        .filter(Boolean)
        .join(' · ')
    : conditionLabel(old!)
  if (p.step === 'options')
    return frame(
      s,
      '锚点条件',
      heading(description),
      !!q.after && caption('仅在「' + name(q.after) + '」成功后检查'),
      !!q.tracks?.length && caption('已关联 ' + q.tracks.length + ' 条故事线'),
      buttons(
        button('强度 · ' + strengths[strength], next('strength')),
        button('前置事件', next('after')),
        !!tracks.length && button('关联故事线', next('tracks'))
      ),
      buttons(
        button('重选条件', next('type')),
        timed && button(q.forbid ? '改为需发生' : '改为禁止发生', next('options', { forbid: !q.forbid }))
      ),
      buttons(button('填写锚点', next('write')))
    )
  const condition = old?.condition
  return frame(
    s,
    '填写锚点',
    note(strengths[strength] + ' · ' + description),
    form(
      s.action({ op: 'anchors', step: 'write', setup: q }),
      '提交锚点待审',
      field(
        s.path('title'),
        '锚点名称',
        100,
        !old,
        old?.title,
        old?.title && old.title.length <= 100 ? old.title : undefined
      ),
      ...(timed || (!mode && condition?.kind === 'event')
        ? [
            field(
              s.path('from'),
              '起始时刻（含）',
              7,
              false,
              '0',
              String(condition?.kind === 'event' ? condition.from : 0)
            ),
            field(
              s.path('end'),
              '截止时刻（含）',
              7,
              true,
              '最多 999999',
              condition?.kind === 'event' ? String(condition.before - 1) : undefined
            )
          ]
        : [
            field(
              s.path('at'),
              '检查时刻',
              7,
              true,
              '当前 T' + head.through,
              condition && condition.kind !== 'event' ? String(condition.at) : undefined
            )
          ])
    )
  )
}

export function anchorsAction(f: Flow, c: AnchorsCommand) {
  const head = current(f)
  if (c.step === 'remove')
    return proposeEdits(
      f,
      '移除锚点 · ' + (head.project.storyAnchors?.find((v) => v.id === c.id)?.title || c.id),
      [{ op: 'remove', type: 'anchor', id: c.id }]
    )
  const q = c.setup
  const old = head.project.storyAnchors?.find((a) => a.id === q.id)
  const title = f.read('title', 100, !old) || old!.title
  if ((q.tracks?.length ?? 0) > 32) throw Error('每个锚点最多关联 32 条故事线')
  let condition: StoryAnchor['condition']
  if (
    q.mode === 'event' ||
    q.mode === 'actor' ||
    q.mode === 'sets' ||
    (!q.mode && old?.condition.kind === 'event')
  ) {
    const from = integer(f.read('from', 7), 0, 999999, 0)
    const before = integer(f.read('end', 7, true), from, 999999, from) + 1
    condition = q.mode
      ? {
          kind: 'event',
          from,
          before,
          forbid: q.forbid,
          actor: q.actor,
          event: q.event,
          ...(q.mode === 'sets' && { sets: { [q.key!]: q.value! } })
        }
      : { ...old!.condition, kind: 'event', from, before }
  } else {
    const at = integer(f.read('at', 7, true), 0, 1000000, head.through)
    if (q.mode === 'belief')
      condition = { kind: 'belief', actor: q.actor!, key: q.key!, equals: q.value!, at }
    else if (q.mode === 'fact') condition = { kind: 'fact', key: q.key!, equals: q.value!, at }
    else if (old && old.condition.kind !== 'event') condition = { ...old.condition, at }
    else throw Error('请重新选择锚点条件')
  }
  const item = {
    id: q.id ?? randomUUID(),
    title,
    strength: q.strength ?? 'guided',
    origin: 'author',
    after: q.after,
    tracks: q.tracks,
    condition
  }
  return proposeEdits(f, '故事锚点 · ' + title, [{ op: 'anchor.put', item }])
}
