import { lastChapter } from '../../project/chapters.js'
import { writingRequest, type Split } from '../../project/continuation.js'
import { viewCards } from '../../project/preferences.js'
import { current } from './proposals.js'
import {
  button,
  buttons,
  caption,
  field,
  form,
  frame,
  heading,
  list,
  note,
  row,
  routes,
  type Desk,
  type Flow,
  type Screen
} from './ui.js'

export type ContinuePage = { kind: 'continue'; count?: number; split?: Split }
export type ContinueCommand = {
  op: 'continue'
  count: number
  split: Split
  work: string
  isolated: boolean
  through: number
}

function primary(s: Desk) {
  const settings = s.db.authorSettings(s.session, s.book)
  const work = settings.primary ?? 'main'
  const profile = viewCards(settings).find((v) => v.work === work)
  return { work, profile, isolated: !!profile?.isolated && !profile?.paused }
}
export function continueView(s: Screen, p: ContinuePage) {
  const head = current(s)
  const { work, profile, isolated } = primary(s)
  const manuscript = head.project.works?.find((w) => w.id === work)
  const main = work === 'main'
  const last = main ? lastChapter(head.project.passages) : undefined
  const title = manuscript?.title || profile?.title || (main ? '手稿正文' : '主稿')
  const subtitle =
    title + ' · T' + head.through + (last ? ' · ' + last.title + ' ' + last.characters + ' 字' : '')
  if (p.count === undefined) {
    const counts = [0, 1, 3, 5, 8]
    return frame(
      s,
      '续写范围',
      caption(subtitle),
      s.bindRoutes
        ? routes(
            s,
            'count',
            '多场内容合并送审',
            ...counts.map((count) =>
              button(count ? '写 ' + count + ' 场' : '按目标', s.goto({ kind: 'continue', count }))
            )
          )
        : list(
            counts.map((count) =>
              row(
                count ? '写 ' + count + ' 场' : '按目标推进',
                count > 1 ? '逐场推进，合成一稿送审' : count ? '写一场完整正文' : '根据目标和停笔处自然分场',
                s.goto({ kind: 'continue', count }),
                'write'
              )
            )
          )
    )
  }
  const count = p.count
  const choices: Record<Split, string> = {
    continue: last ? '接续末章' : '写在第一章',
    new: '另起新章',
    natural: '自然分章'
  }
  if (main && !p.split)
    return frame(
      s,
      '分章方式',
      caption(subtitle),
      list(
        (['continue', 'new', 'natural'] as const)
          .filter((id) => last || id !== 'new')
          .map((split) =>
            row(
              choices[split],
              split === 'natural' ? '接续末章，到自然转折再分章' : undefined,
              s.goto({ ...p, split }),
              'book'
            )
          )
      )
    )
  const split = p.split ?? 'continue'
  return frame(
    s,
    '续写正文',
    caption(subtitle),
    heading(
      [count ? '写 ' + count + ' 场' : '按目标推进', main && choices[split], isolated && '独立视角']
        .filter(Boolean)
        .join(' · ')
    ),
    note('会将续写要求放进会话输入框。请核对后再发送，结果仍需审阅。'),
    form(
      s.action({ op: 'continue', count, split, through: head.through, work, isolated }),
      '填入续写要求',
      field(
        s.path('direction'),
        '本轮方向与停笔处（可选）',
        420,
        false,
        '例如 写到轮船靠岸，暂不揭晓信里的秘密'
      )
    ),
    buttons(button('重新选择', s.goto({ kind: 'continue' })))
  )
}

export function continueAction(f: Flow, cmd: ContinueCommand) {
  const head = current(f)
  const { work, isolated } = primary(f)
  if (cmd.through !== head.through || cmd.work !== work || cmd.isolated !== isolated)
    throw Error('创作设置已变化，请重新选择续写范围')
  const insert = writingRequest({
    book: f.book,
    base: f.base,
    through: head.through,
    work,
    count: cmd.count,
    split: cmd.split,
    isolated,
    direction: f.read('direction', 420)
  })
  if (insert.length > 2000) throw Error('续写要求过长，请精简方向')
  return { insert, toast: '已填入续写要求，请核对后发送' }
}
