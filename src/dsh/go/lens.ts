import { historyLens, speechLabels } from '../../project/history.js'
import { scriptIndex } from '../../project/script.js'
import { visibleEntries, describeSelection, type NodeFocus } from '../../knowledge/selection.js'
import { current } from './proposals.js'
import {
  button,
  buttons,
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

type Cursor = { actor: string; at?: number; index?: number }
export type LensPage = { kind: 'lens' } & (
  | ({ step: 'actor' } & Cursor)
  | { step: 'selection'; focus: NodeFocus }
)
export type LensCommand = { op: 'lens' } & (
  | { step: 'cut'; actor: string }
  | { step: 'pin' | 'clear'; focus: NodeFocus }
)
const channels: Record<string, string> = {
  sight: '看到',
  hearing: '听到',
  touch: '触到',
  taste: '尝到',
  smell: '闻到'
}
function matches(s: Screen | Flow, focus: NodeFocus) {
  const saved = s.db.nodeFocus(s.book, s.session)
  return (
    saved &&
    saved.base === focus.base &&
    saved.viewer === focus.viewer &&
    saved.time === focus.time &&
    saved.kind === focus.kind &&
    saved.key === focus.key
  )
}
export function lensView(s: Screen, p: Extract<Page, { kind: 'lens' }>) {
  const head = current(s)
  const inspect = (focus: NodeFocus) => s.goto({ kind: 'lens', step: 'selection', focus })
  if (p.step === 'selection') {
    const { focus } = p
    const { selection, related, total } = describeSelection(head, focus)
    return frame(
      s,
      selection.title,
      caption((focus.viewer ? '人物视角' : '作者视角') + ' · T' + focus.time + ' · v' + focus.base),
      'detail' in selection && !!selection.detail && note(selection.detail),
      matches(s, focus)
        ? buttons(button('取消指定', s.action({ op: 'lens', step: 'clear', focus })))
        : buttons(button('指定并引用', s.action({ op: 'lens', step: 'pin', focus }))),
      caption('只改变当前会话的定位，会替换已指定的选段或节点。'),
      heading('关联对象 · ' + total),
      ...pages(
        s,
        p,
        related,
        (r) =>
          row(
            r.title,
            r.via,
            undefined,
            'bookmark',
            'at' in r && r.at !== undefined ? 'T' + r.at : undefined
          ),
        '当前视角没有更多关联。'
      ),
      total > related.length && caption('只列出前 ' + related.length + ' 个关联对象。')
    )
  }
  const time = p.at ?? head.through
  const actor = p.actor
  const person = head.project.entities?.find((e) => e.kind === 'character' && e.id === actor)
  if (!person) return frame(s, '人物视角', note('请先登记视角人物。'))
  // Both projections filter independently before ordering. The index for a
  // message pin is relative to this character's inbox, never the global log.
  const messages = visibleEntries(head, time, actor).map((e, i) => ({
    time: e.at,
    via: '消息 · ' + e.name,
    text: e.text,
    key: String(i)
  }))
  const sensed = historyLens(scriptIndex(head), actor, time).map((e) => ({
    time: e.at,
    via: (channels[e.via] || e.via) + (e.spokenBy ? ' · ' + speechLabels[e.spokenBy] : ''),
    text: e.text,
    key: undefined
  }))
  const entries = [...messages, ...sensed].sort((a, b) => b.time - a.time)
  const cursor = p.index !== undefined && entries[p.index]
  const label = person.name + ' · 截至 T' + time
  if (cursor)
    return frame(
      s,
      cursor.via,
      caption(label + ' · 发生于 T' + cursor.time),
      ...prose(s, p, cursor.text),
      cursor.key !== undefined &&
        buttons(
          button(
            '定位这条消息',
            inspect({ base: s.base, viewer: actor, time, kind: 'event', key: cursor.key })
          )
        )
    )
  return frame(
    s,
    '当时所知',
    heading(label),
    caption('仅展示已核对的本人感知和截至该时刻收到的消息，内容可能与事实不符。'),
    form(
      s.action({ op: 'lens', step: 'cut', actor }),
      '回看人物经历',
      field(s.path('time'), '观察时刻', 7, false, '0 – ' + head.through, String(time))
    ),
    ...pages(
      s,
      p,
      entries,
      (e, index) => row(e.via, e.text, s.goto({ ...p, at: time, index }), 'history', 'T' + e.time),
      '此时尚无已核对的感知或消息。'
    )
  )
}
export function lensAction(f: Flow, c: LensCommand) {
  const head = current(f)
  if (c.step === 'cut')
    return f.go({
      kind: 'lens',
      step: 'actor',
      actor: c.actor,
      at: integer(f.read('time', 7), 0, head.through, head.through)
    })
  if (c.step === 'clear' && !matches(f, c.focus)) throw Error('已定位其他内容，请重新核对')
  f.run({ op: 'pinNode', book: f.book, focus: c.step === 'pin' ? c.focus : null })
  if (c.step === 'clear') return { toast: '已取消指定', refresh: true }
  return {
    refresh: true,
    toast: '已指定节点，请核对后发送',
    insert:
      '先用 world_read({selected:true}) 核对当前指定的' +
      (c.focus.viewer ? '人物消息' : '事件') +
      '。如果作品、版本、时刻或选择已变，请停下。\n' +
      JSON.stringify({ line: f.book, base: f.base, time: c.focus.time, viewer: c.focus.viewer }) +
      '\n'
  }
}
