import { slate, type Unit, type Work } from '../../project/model.js'
import { lineLabel, shotRanges } from '../../project/film.js'
import type { Blocks } from '../../services/outputs.js'
import { addRow } from './rows.js'
import type { WriteEdit } from './write.js'
import {
  button,
  buttons,
  caption,
  chunks,
  field,
  form,
  frame,
  integer,
  list,
  note,
  pages,
  prose,
  replaceSlice,
  row,
  textSlice,
  type Flow,
  type Page,
  type Screen
} from './ui.js'
const names = { camera: '机位与运动', blocking: '构图与调度', cut: '末态与切点' }
type Form = (
  | { mode: 'new' | 'timing' }
  | { mode: 'meta'; key: keyof typeof names; chunk?: number }
  | { mode: 'pose' | 'line'; pos: number; chunk?: number }
) & { index: number }
type Shift = { mode: 'remove'; index: number; pos: number; key: 'poses' | 'dialogue' }
type Display = { mode: 'parameters' | 'poses' | 'dialogue'; index: number }
export type ShotPage = { step: 'shot' } & (Form | Display)
export type ShotCommand = { step: 'shot' } & (Form | Shift)
const target = (p: Form | Display) => ({ kind: 'write' as const, step: 'shot' as const, ...p })
const item = (index: number) => ({ kind: 'write' as const, step: 'item' as const, index })
const action = (s: Screen, c: Form | Shift) => s.action({ op: 'write', step: 'shot', ...c })
export const shotLink = (s: Screen, label: string, p: Form | Display) => button(label, s.goto(target(p)))
export function shotOutput(work: Work, rows: Blocks) {
  if (work.moduleVersion === '1' || rows.every((x) => !x.shot))
    return rows.map((x) => ({ shot: x.text, seconds: x.seconds, sound: x.caption }))
  if (rows.some((x) => !x.shot || !x.caption)) throw Error('请补齐所有镜头的参数和声音。静音也请注明。')
  return rows.map((x) => ({
    ...x.shot,
    shot: x.text,
    seconds: x.seconds,
    sound: x.caption,
    covers: x.covers
  }))
}
export function shotDetail(s: Screen, p: Page, rows: Blocks, i: number, unit: Unit) {
  const b = rows[i],
    shot = b.shot
  const r = shotRanges(rows, unit.spec?.fps)[i]
  const text = [
    shot && [shot.framing, shot.camera].join(' · '),
    shot && '调度　' + shot.blocking,
    b.text,
    ...(shot?.dialogue ?? []).map((d) => lineLabel(d) + '　' + d.line),
    b.caption && '声音　' + b.caption,
    ...(shot?.poses ?? []).map((x) => '镜内 F' + x.frame + '　' + x.pose),
    shot && '衔接　' + shot.cut
  ]
    .filter(Boolean)
    .join('\n\n')
  return [
    caption(
      r.start + '–' + r.end + ' 秒' + (r.from !== undefined ? ' · 场内 F' + r.from + '–' + (r.to! - 1) : '')
    ),
    ...prose(s, p, text)
  ]
}
export function shotView(
  s: Screen,
  p: Extract<Page, { kind: 'write'; step: 'shot' }>,
  edit: WriteEdit,
  work: Work,
  unit: Unit
) {
  const { index } = p
  const b = edit.rows[index],
    shot = b?.shot,
    legacy = work.moduleVersion === '1'
  const back = () => button('回到镜头', s.goto(item(index)))
  if (p.mode === 'new') {
    return frame(
      s,
      b ? '补齐镜头参数' : '添加镜头',
      caption(unit.spec?.fps ? '本场 ' + unit.spec.fps + ' 帧每秒' : '秒数支持小数'),
      form(
        action(s, { mode: 'new', index }),
        '暂存镜头',
        ...(!legacy
          ? [
              field(s.path('id'), '镜号', 48, true, '例如 S01-010'),
              field(s.path('framing'), '景别', 60, true),
              field(s.path('camera'), '机位与运动', 100, true),
              field(s.path('blocking'), '构图与调度', 120, true),
              field(s.path('cut'), '末态与切点', 100, true)
            ]
          : []),
        field(s.path('seconds'), '时长（秒）', 16, true, undefined, b?.seconds?.toString()),
        ...(!b ? [field(s.path('shot'), '镜内动作', legacy ? 500 : 190, true)] : []),
        ...(!b?.caption ? [field(s.path('sound'), '声音或静音', 120, !legacy)] : [])
      )
    )
  }
  if (!b) return frame(s, '镜头', note('请返回场次选择镜头。'))
  if (p.mode === 'parameters' && shot)
    return frame(
      s,
      '镜头参数',
      list([
        row(
          '镜号、景别与时长',
          shot.id + ' · ' + shot.framing + ' · ' + b.seconds + ' 秒',
          s.goto(target({ mode: 'timing', index }))
        ),
        ...(Object.keys(names) as (keyof typeof names)[]).map((key) =>
          row(names[key], shot[key], s.goto(target({ mode: 'meta', index, key })))
        )
      ]),
      buttons(back())
    )
  if (p.mode === 'timing')
    return frame(
      s,
      '镜头时长',
      form(
        action(s, { mode: 'timing', index }),
        '暂存参数',
        ...(shot
          ? [
              field(s.path('id'), '镜号', 48, true, undefined, shot.id),
              field(s.path('framing'), '景别', 200, true, undefined, shot.framing)
            ]
          : []),
        field(s.path('seconds'), '时长（秒）', 16, true, undefined, b.seconds?.toString())
      )
    )
  if (!shot) return frame(s, '镜头', note('请先补齐镜头参数。'))
  if (p.mode === 'meta') {
    const { key, chunk } = p
    const { part, total } = textSlice(shot[key], chunk)
    return frame(
      s,
      names[key],
      ...chunks(s, p, total),
      form(
        action(s, { mode: 'meta', index, key, chunk }),
        '暂存参数',
        field(s.path('value'), names[key], 760, true, undefined, part)
      )
    )
  }
  if (p.mode === 'poses') {
    const fps = unit.spec?.fps
    const poses = shot.poses ?? []
    return frame(
      s,
      '关键姿势',
      fps
        ? caption('镜内帧号 0 至 ' + (Math.round(b.seconds! * fps) - 1))
        : note('请先在场次编排中指定帧率。'),
      buttons(
        !!fps && poses.length < 100 && shotLink(s, '添加姿势', { mode: 'pose', index, pos: poses.length }),
        back()
      ),
      ...pages(
        s,
        p,
        poses,
        (v, pos) => row('镜内 F' + v.frame, v.pose, s.goto(target({ mode: 'pose', index, pos }))),
        '尚无关键姿势。'
      )
    )
  }
  if (p.mode === 'dialogue') {
    const lines = shot.dialogue ?? []
    return frame(
      s,
      '镜内对白',
      buttons(
        lines.length < 50 && shotLink(s, '添加对白', { mode: 'line', index, pos: lines.length }),
        back()
      ),
      ...pages(
        s,
        p,
        lines,
        (v, pos) => row(lineLabel(v), v.line, s.goto(target({ mode: 'line', index, pos }))),
        '本镜没有对白。'
      )
    )
  }
  if (p.mode === 'pose' || p.mode === 'line') {
    const { pos, chunk, mode } = p
    const pose = mode === 'pose' ? shot.poses?.[pos] : undefined
    const line = mode === 'line' ? shot.dialogue?.[pos] : undefined
    const { part, total } = textSlice(pose?.pose ?? line?.line ?? '', chunk, mode === 'line' ? 350 : 600)
    const key = mode === 'pose' ? 'poses' : 'dialogue'
    return frame(
      s,
      mode === 'pose' ? '姿势' : '对白',
      ...chunks(s, p, total),
      form(
        action(s, { mode, index, pos, chunk }),
        '暂存' + (mode === 'pose' ? '姿势' : '对白'),
        ...(mode === 'pose'
          ? [field(s.path('frame'), '镜内帧号', 10, true, undefined, pose?.frame.toString())]
          : [
              field(s.path('speaker'), '说话人', 200, true, undefined, line?.speaker),
              field(s.path('cue'), '表演提示', 200, false, undefined, line?.cue)
            ]),
        field(
          s.path('text'),
          mode === 'pose' ? '姿势' : '台词',
          mode === 'pose' ? 750 : 360,
          true,
          undefined,
          part
        )
      ),
      !!(line || pose) && buttons(button('移除此项', action(s, { mode: 'remove', key, index, pos })))
    )
  }
  throw Error('请重新选择镜头')
}
export function shotAction(f: Flow, c: ShotCommand, edit: WriteEdit, work: Work, unit: Unit) {
  const { index } = c
  const b = edit.rows[index],
    shot = b?.shot,
    legacy = work.moduleVersion === '1'
  if (c.mode === 'new' || c.mode === 'timing') {
    const raw = f.read('seconds', 16, true)
    const seconds = Number(raw)
    if (!/^\d+(?:\.\d+)?$/.test(raw) || !Number.isFinite(seconds) || seconds <= 0 || seconds > 3600)
      throw Error('时长须大于 0 且不超过 3600 秒')
    const fps = unit.spec?.fps
    if (fps && (Math.round(seconds * fps) < 1 || Math.abs(seconds * fps - Math.round(seconds * fps)) >= 1e-6))
      throw Error('镜头时长必须对齐整帧')
    const id = legacy ? '' : f.read('id', 48, true)
    if (!legacy) {
      if (!slate.safeParse(id).success) throw Error('请按场号格式填写镜号')
      if (
        edit.rows.some((v, i) => i !== index && v.shot?.id === id) ||
        work.units.some((u) => u.id !== unit.id && u.result?.blocks?.some((v) => v.shot?.id === id))
      )
        throw Error('本作品中已有相同镜号')
    }
    const framing = legacy ? '' : f.read('framing', c.mode === 'new' ? 60 : 200, true)
    if (c.mode === 'new') {
      const text = b?.text ?? f.read('shot', legacy ? 500 : 190, true)
      const caption = b?.caption ?? (f.read('sound', 120, !legacy) || undefined)
      const full = legacy
        ? undefined
        : {
            id,
            framing,
            camera: f.read('camera', 100, true),
            blocking: f.read('blocking', 120, true),
            cut: f.read('cut', 100, true)
          }
      const block = { ...b, text, caption, seconds, shot: full }
      if (b) edit.rows[index] = block
      else addRow(edit, block)
    } else {
      if (shot) Object.assign(shot, { id, framing })
      b.seconds = seconds
    }
    return f.go(item(index))
  }
  if (!shot) throw Error('请重新选择镜头')
  if (c.mode === 'meta') {
    shot[c.key] = replaceSlice(shot[c.key], c.chunk, f.read('value', 760, true, true), 1200)
    return f.go(target({ mode: 'parameters', index }))
  }
  if (c.mode === 'remove') {
    shot[c.key]?.splice(c.pos, 1)
    if (!shot[c.key]?.length) delete shot[c.key]
    return f.go(target({ mode: c.key, index }))
  }
  if (c.mode === 'line') {
    const line = replaceSlice(
      shot.dialogue?.[c.pos]?.line ?? '',
      c.chunk,
      f.read('text', 360, true, true),
      1200,
      350
    )
    const value = { speaker: f.read('speaker', 200, true), cue: f.read('cue', 200) || undefined, line }
    const lines = (shot.dialogue ??= [])
    lines[c.pos] = value
    return f.go(target({ mode: 'dialogue', index }))
  }
  if (c.mode === 'pose') {
    const fps = unit.spec?.fps
    if (!fps) throw Error('请先指定帧率')
    const frame = integer(f.read('frame', 10, true), 0, Math.round(b.seconds! * fps) - 1, 0)
    if (shot.poses?.some((v, i) => v.frame === frame && c.pos !== i)) throw Error('该帧已有姿势')
    const pose = replaceSlice(shot.poses?.[c.pos]?.pose ?? '', c.chunk, f.read('text', 750, true, true), 1200)
    const poses = (shot.poses ??= [])
    poses[c.pos] = { frame, pose }
    poses.sort((a, b) => a.frame - b.frame)
    return f.go(target({ mode: 'poses', index }))
  }
  throw Error('请重新选择镜头')
}
