import type { Blocks } from '../../services/outputs.js'
import { slate, type Unit, type Work } from '../../project/model.js'
import { lineLabel } from '../../project/film.js'
import type { WriteEdit } from './write.js'
import { addRow } from './rows.js'
import { shotDetail, shotLink, shotOutput } from './shot.js'
import {
  button,
  buttons,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  list,
  note,
  pages,
  prose,
  row,
  toggleItem,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Block = Blocks[number]
type Part = NonNullable<Block['part']>
type Heading = Extract<Part, { type: 'heading' }>
type Setting = Heading['setting']
type Line = 'action' | 'dialogue' | 'sound'
type Editor =
  | { mode: 'head'; setting?: Setting }
  | { mode: 'line'; type: Line; index?: number }
  | { mode: 'cast'; pos?: number }
type Display = { mode: 'select' | 'people' } | { mode: 'covers'; index: number }
type Change =
  | { mode: 'remove'; pos: number }
  | { mode: 'silent' }
  | { mode: 'cover'; index: number; pos: number; offset?: number }
export type FilmPage = { step: 'film' } & (Editor | Display)
export type FilmCommand = { step: 'film' } & (Editor | Change)

const names = { action: '动作', sound: '音效', dialogue: '对白', heading: '场头', end: '收尾' }
const main = { kind: 'write' as const, step: 'main' as const }
const item = (index: number) => ({ kind: 'write' as const, step: 'item' as const, index })
const film = (page: Editor | Display) => ({ kind: 'write' as const, step: 'film' as const, ...page })
const to = (s: Screen, title: string, page: Editor | Display) => button(title, s.goto(film(page)))
const action = (s: Screen, command: Editor | Change) => s.action({ op: 'write', step: 'film', ...command })
const done = (s: Screen) => button('回到本场', s.goto(main))
export function filmTitle(b: Block, i: number) {
  if (b.seconds) return (b.shot?.id ?? '镜头 ' + (i + 1)) + ' · ' + b.seconds + ' 秒'
  if (b.part?.type === 'heading' || b.part?.type === 'end') return names[b.part.type]
  if (b.part)
    return i + ' · ' + names[b.part.type] + (b.part.type === 'dialogue' ? ' · ' + b.part.speaker : '')
  return ''
}
const headOf = (rows: Blocks) => {
  const part = rows[0]?.part
  return part?.type === 'heading' ? part : undefined
}
export function filmOutput(work: Work, rows: Blocks) {
  if (work.module === 'storyboard') return shotOutput(work, rows)
  const head = headOf(rows)
  if (!head || rows.length < 3 || rows.at(-1)?.part?.type !== 'end') throw Error('请补齐场头、正文与收尾')
  const { type, ...meta } = head
  const lines = rows.slice(1, -1).map(({ part, text, covers }) => {
    if (part?.type === 'action') return { action: text, covers }
    if (part?.type === 'sound') return { sound: text, covers }
    if (part?.type === 'dialogue') return { speaker: part.speaker, cue: part.cue, line: text, covers }
    throw Error('请核对本场顺序')
  })
  return { ...meta, place: rows[0].text, lines, end: rows.at(-1)!.text }
}
export function filmControl(s: Screen, work: Work, edit: WriteEdit) {
  const { rows } = edit
  if (work.module === 'storyboard')
    return routes(
      s,
      'shots',
      '分镜工具',
      rows.length < 100 && shotLink(s, '添加镜头', { mode: 'new', index: rows.length }),
      !!rows.length && button('整场预览', s.goto({ kind: 'write', step: 'preview' }))
    )
  if (!rows.length) return buttons(to(s, '填写场头与收尾', { mode: 'head' }))
  return routes(
    s,
    'film',
    '剧本工具',
    rows.length < 100 && to(s, '添加表演内容', { mode: 'select' }),
    rows.length >= 3 && button('整场预览', s.goto({ kind: 'write', step: 'preview' }))
  )
}
const editText = (s: Screen, i: number, label: string, key: 'text' | 'caption' = 'text') =>
  button(label, s.goto({ kind: 'write', step: 'text', index: i, key }))
function move(s: Screen, rows: Blocks, i: number, margin: number) {
  return buttons(
    i > margin && button('上移', s.action({ op: 'write', step: 'up', index: i })),
    i + 1 < rows.length - margin && button('下移', s.action({ op: 'write', step: 'down', index: i })),
    button('移除', s.goto({ kind: 'write', step: 'delete', index: i }))
  )
}
const covers = (s: Screen, b: Block, index: number, unit: Unit) =>
  !!unit.spec?.cues?.length && to(s, '指定动作 ' + (b.covers?.length ?? 0), { mode: 'covers', index })
export function filmTools(
  s: Screen,
  p: Page,
  edit: WriteEdit,
  work: Work,
  unit: Unit,
  i: number,
  title: string
) {
  const rows = edit.rows,
    b = rows[i],
    part = b.part
  if (work.module === 'storyboard')
    return frame(
      s,
      title,
      ...shotDetail(s, p, rows, i, unit),
      routes(
        s,
        'content',
        '镜头内容',
        editText(s, i, '镜内动作'),
        editText(s, i, '声音', 'caption'),
        covers(s, b, i, unit)
      ),
      work.moduleVersion !== '1' &&
        routes(
          s,
          'camera',
          '镜头设计',
          shotLink(s, b.shot ? '镜头参数' : '补齐镜头参数', {
            mode: b.shot ? 'parameters' : 'new',
            index: i
          }),
          !!b.shot && shotLink(s, '镜内对白', { mode: 'dialogue', index: i }),
          !!b.shot && shotLink(s, '关键姿势', { mode: 'poses', index: i })
        ),
      work.moduleVersion === '1' && buttons(shotLink(s, '时长', { mode: 'timing', index: i })),
      move(s, rows, i, 0),
      buttons(done(s))
    )
  if (part?.type === 'heading')
    return frame(
      s,
      '场头',
      caption([part.scene, part.setting, part.time, part.silent ? '无对白' : '有对白'].join(' · ')),
      ...prose(s, p, b.text + '\n\n出场　' + (part.cast.join('、') || '空镜')),
      routes(
        s,
        'location',
        '场头工具',
        to(s, '修改场头', { mode: 'head' }),
        editText(s, i, '编辑地点'),
        to(s, '出场人物', { mode: 'people' })
      ),
      buttons(button(part.silent ? '改为有对白' : '标为无对白', action(s, { mode: 'silent' })), done(s))
    )
  if (part?.type === 'end')
    return frame(
      s,
      '收尾',
      ...prose(s, p, b.text),
      routes(s, 'ending', '收尾工具', editText(s, i, '修改收尾'), done(s))
    )
  if (!part) return frame(s, '本场', buttons(done(s)))
  return frame(
    s,
    title,
    part.type === 'dialogue' && heading(lineLabel(part)),
    ...prose(s, p, b.text),
    routes(
      s,
      'performance',
      '表演内容',
      editText(s, i, '编辑内容'),
      part.type === 'dialogue' && to(s, '说话人与提示', { mode: 'line', index: i, type: 'dialogue' }),
      covers(s, b, i, unit)
    ),
    move(s, rows, i, 1),
    buttons(done(s))
  )
}
export function filmView(
  s: Screen,
  p: Extract<Page, { kind: 'write'; step: 'film' }>,
  edit: WriteEdit,
  work: Work,
  unit: Unit
) {
  const { rows } = edit,
    head = headOf(rows)
  if (p.mode === 'covers') {
    const list = rows[p.index].covers ?? []
    return frame(
      s,
      '指定动作',
      caption('按本场演出顺序选择已呈现的动作。'),
      ...pages(
        s,
        p,
        unit.spec?.cues ?? [],
        (x, pos) =>
          row(
            '动作 ' + (pos + 1),
            x,
            action(s, { mode: 'cover', index: p.index, pos, offset: p.offset }),
            'edit',
            list.includes(pos) ? '已覆盖' : undefined
          ),
        '本场没有指定动作。'
      ),
      buttons(button('完成选择', s.goto(item(p.index))))
    )
  }
  if (p.mode === 'head') {
    const setting = p.setting ?? head?.setting ?? '内景'
    return frame(
      s,
      '场头与收尾',
      caption('当前　' + setting),
      buttons(...(['内景', '外景', '内外景'] as const).map((v) => to(s, v, { mode: 'head', setting: v }))),
      note(
        head ? '地点、出场人物与收尾可分项修改。' : '先选择场景类型。新场默认无对白，添加对白后自动调整。'
      ),
      form(
        action(s, { mode: 'head', setting }),
        '暂存场头',
        field(s.path('scene'), '场号', 48, true, '例如 S01', head?.scene),
        field(s.path('time'), '时段', 200, true, '例如 黄昏', head?.time),
        ...(!head
          ? [
              field(s.path('place'), '地点', 150, true),
              field(s.path('cast'), '出场人物（用顿号分隔，空镜留空）', 140),
              field(s.path('end'), '收尾画面或切点', 200, true)
            ]
          : [])
      )
    )
  }
  if (!head) throw Error('请先填写场头')
  if (p.mode === 'people')
    return frame(
      s,
      '出场人物',
      routes(s, 'cast', '出场人物', to(s, '添加人物', { mode: 'cast' }), button('返回场头', s.goto(item(0)))),
      ...pages(
        s,
        p,
        head.cast,
        (person, pos) => row(person, undefined, s.goto(film({ mode: 'cast', pos })), 'edit'),
        '本场为空镜。'
      )
    )
  if (p.mode === 'cast')
    return frame(
      s,
      '出场人物',
      form(
        action(s, { mode: 'cast', pos: p.pos }),
        '暂存人物',
        field(
          s.path('name'),
          '出场名',
          200,
          true,
          undefined,
          p.pos !== undefined ? head.cast[p.pos] : undefined
        )
      ),
      p.pos !== undefined && buttons(button('移除人物', action(s, { mode: 'remove', pos: p.pos })))
    )
  if (p.mode === 'select')
    return frame(
      s,
      '添加表演内容',
      list(
        (['action', 'dialogue', 'sound'] as const).map((type) =>
          row(names[type], undefined, s.goto(film({ mode: 'line', type })))
        )
      )
    )
  if (p.mode === 'line') {
    const old = p.index !== undefined ? rows[p.index]?.part : undefined
    const person = old?.type === 'dialogue' ? old : undefined
    return frame(
      s,
      names[p.type],
      p.type === 'dialogue' && caption('出场　' + (head.cast.join('、') || '未登记')),
      form(
        action(s, { mode: 'line', type: p.type, index: p.index }),
        '暂存表演内容',
        ...(p.type === 'dialogue'
          ? [
              field(s.path('speaker'), '说话人', 200, true, undefined, person?.speaker),
              field(s.path('cue'), '表演提示（选填）', 200, false, undefined, person?.cue)
            ]
          : []),
        ...(!person ? [field(s.path('text'), names[p.type], p.type === 'dialogue' ? 350 : 760, true)] : [])
      )
    )
  }
  throw Error('请选择场头或表演内容')
}

export function filmAction(f: Flow, c: FilmCommand, edit: WriteEdit, work: Work, unit: Unit) {
  const { rows } = edit,
    head = headOf(rows)
  if (c.mode === 'cover') {
    const row = rows[c.index]
    row.covers = toggleItem(row.covers ?? [], c.pos).sort((a, b) => a - b)
    return f.go({ ...film({ mode: 'covers', index: c.index }), offset: c.offset })
  }
  if (c.mode === 'head') {
    const id = slate.safeParse(f.read('scene', 48, true))
    if (!id.success) throw Error('场号请用字母、数字、点、横线或下划线')
    const meta = { scene: id.data, time: f.read('time', 200, true), setting: c.setting ?? '内景' }
    if (head) Object.assign(head, meta)
    else {
      const place = f.read('place', 150, true),
        end = f.read('end', 200, true)
      const cast = [
        ...new Set(
          f
            .read('cast', 140)
            .split(/[、,，\n]/)
            .map((v) => v.trim())
            .filter(Boolean)
        )
      ]
      if (cast.length > 100) throw Error('本场出场人物至多 100 位')
      addRow(edit, { text: place, part: { type: 'heading', ...meta, silent: true, cast } })
      addRow(edit, { text: end, part: { type: 'end' } })
    }
    return f.go(main)
  }
  if (!head) throw Error('请先填写场头')
  if (c.mode === 'silent') {
    head.silent = !head.silent
    return f.go(item(0))
  }
  if (c.mode === 'remove' || c.mode === 'cast') {
    const cast = head.cast.slice()
    cast.splice(c.pos ?? cast.length, 1, ...(c.mode === 'cast' ? [f.read('name', 200, true)] : []))
    if (cast.length > 100 || new Set(cast).size !== cast.length) throw Error('请核对人数和重复的出场名')
    head.cast = cast
    return f.go(film({ mode: 'people' }))
  }
  if (c.mode === 'line') {
    const part: Part =
      c.type === 'dialogue'
        ? { type: 'dialogue', speaker: f.read('speaker', 200, true), cue: f.read('cue', 200) || undefined }
        : { type: c.type }
    if (c.index !== undefined) {
      rows[c.index].part = part
      return f.go(item(c.index))
    }
    const text = f.read('text', c.type === 'dialogue' ? 350 : 760, true)
    addRow(edit, { text, part }, rows.length - 1)
    if (c.type === 'dialogue') head.silent = false
  }
  return f.go(main)
}
