import { randomUUID } from 'node:crypto'
import type { Work } from '../../project/model.js'
import { current, proposeProduction } from './proposals.js'
import { mediaNames, medium } from './studio.js'
import {
  button,
  buttons,
  caption,
  chunks,
  field,
  form,
  frame,
  heading,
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

type Entry =
  | { key: 'guide' }
  | { key: 'examples' | 'avoid'; index: number }
  | { key: 'voices'; actor: string }
type Change =
  | { step: 'create'; module: string; main?: boolean }
  | { step: 'rename'; work: string }
  | { step: 'edit'; work: string; entry: Entry; chunk?: number }
export type ProfilePage = { kind: 'profile' } & (
  | Change
  | { step: 'medium' }
  | { step: 'overview' | 'copy' | 'show' | 'voices' | 'examples' | 'avoid'; work: string }
)
export type ProfileCommand = { op: 'profile' } & (
  | Change
  | { step: 'reset'; work: string; source?: string }
  | { step: 'remove'; work: string; entry: Entry }
)

const names = { guide: '文风指引', examples: '样段', avoid: '慎用词', voices: '人物声线' }
function original(w: Work, e: Entry) {
  const style = w.style
  if (e.key === 'guide') return style?.guide
  if (e.key === 'voices') return style?.voices?.find((v) => v.actor === e.actor)?.voice
  return style?.[e.key]?.[e.index]
}

export function profileView(s: Screen, p: Extract<Page, { kind: 'profile' }>) {
  const { project } = current(s)
  const works = project.works ?? []
  if (p.step === 'medium') {
    const modules = s.db.registry.currentWorkModules
    return frame(
      s,
      '新建作品',
      note('每部作品可以复用已发生的剧本节点，自行安排发表顺序、视角和文风。'),
      !works.some((w) => w.id === 'main') &&
        buttons(
          button('建立主手稿', s.goto({ kind: 'profile', step: 'create', module: 'novel', main: true }))
        ),
      ...pages(
        s,
        p,
        modules,
        (m) =>
          row(
            mediaNames[m.id] ?? m.id,
            m.prose ? '按段写作' : m.help,
            s.goto({ kind: 'profile', step: 'create', module: m.id })
          ),
        '没有可用的作品模块。'
      )
    )
  }
  if (p.step === 'create')
    return frame(
      s,
      '新建' + (p.main ? '主手稿' : (mediaNames[p.module] ?? p.module)),
      form(
        s.action({ op: 'profile', step: 'create', module: p.module, main: p.main }),
        '送审新作品',
        field(s.path('title'), '作品名', 200, true, undefined, p.main ? '主手稿' : undefined),
        ...(!p.main ? [field(s.path('work'), '作品编号（留空自动生成）', 100)] : [])
      )
    )
  const work = p.work
  const w = works.find((x) => x.id === work)
  if (!w) return frame(s, '作品设置', note('请重新选择作品。'))
  const characters = (project.entities ?? []).filter((e) => e.kind === 'character')
  const actor = (id: string) => characters.find((e) => e.id === id)?.name ?? id
  const style = w.style
  const link = (step: 'show' | 'copy' | 'rename' | 'voices' | 'examples' | 'avoid') =>
    s.goto({ kind: 'profile', work, step })
  const edit = (entry: Entry) => s.goto({ kind: 'profile', work, step: 'edit', entry })
  if (p.step === 'rename')
    return frame(
      s,
      '修改作品名',
      form(
        s.action({ op: 'profile', step: 'rename', work }),
        '送审改名',
        field(s.path('title'), '作品名', 200, true, undefined, w.title)
      )
    )
  if (p.step === 'copy')
    return frame(
      s,
      '复用文风',
      note('送审后可核对完整变化。只复制所选作品的当前文风和声线。'),
      ...pages(
        s,
        p,
        works.filter((x) => x.id !== work && x.style),
        (x) =>
          row(
            x.title,
            x.style?.guide,
            s.action({ op: 'profile', step: 'reset', work, source: x.id }),
            'book',
            '送审复用'
          ),
        '尚无其他作品设置文风。'
      )
    )
  if (p.step === 'show' && style) {
    const body = [
      style.guide,
      ...(style.examples ?? []).map((text, i) => '样段 ' + (i + 1) + '\n' + text),
      style.avoid?.length && '慎用词　' + style.avoid.join('、'),
      ...(style.voices ?? []).map((v) => actor(v.actor) + '\n' + v.voice)
    ]
      .filter(Boolean)
      .join('\n\n')
    return frame(s, '完整文风', ...prose(s, p, body))
  }
  if (p.step === 'voices')
    return frame(
      s,
      '人物声线',
      note('仅视角相符时加入写稿材料。'),
      ...pages(
        s,
        p,
        characters,
        (e) =>
          row(
            e.name,
            style?.voices?.find((v) => v.actor === e.id)?.voice ?? '还未指定',
            edit({ key: 'voices', actor: e.id })
          ),
        '请先登记人物。'
      )
    )
  if (p.step === 'examples' || p.step === 'avoid') {
    const key = p.step
    const items = style?.[key] ?? []
    return frame(
      s,
      names[key],
      key === 'examples' && note('前两段会进入写稿材料。'),
      items.length < (key === 'examples' ? 4 : 12) &&
        buttons(button('添加' + names[key], edit({ key, index: items.length }))),
      ...pages(
        s,
        p,
        items,
        (v, index) => row(names[key] + ' ' + (index + 1), v, edit({ key, index })),
        '还未添加。'
      )
    )
  }
  if (p.step === 'edit') {
    const { entry, chunk } = p
    const text = original(w, entry)
    const { part, total } = textSlice(text ?? '', chunk)
    const label = names[entry.key]
    return frame(
      s,
      label,
      caption(w.title + (entry.key === 'voices' ? ' · ' + actor(entry.actor) : '')),
      note('仅填写可以交给写稿者的内容。改动不会自动重写既有成稿。'),
      ...chunks(s, p, total),
      form(
        s.action({ op: 'profile', step: 'edit', work, entry, chunk }),
        '送审' + label,
        field(s.path('value'), label, entry.key === 'avoid' ? 200 : 760, true, undefined, part)
      ),
      !!text &&
        entry.key !== 'guide' &&
        buttons(button('送审移除此项', s.action({ op: 'profile', step: 'remove', work, entry })))
    )
  }
  return frame(
    s,
    w.title,
    caption(medium(w) + ' · ' + work),
    buttons(button('修改作品名', link('rename')), button('复用文风', link('copy'))),
    heading('交给写稿者的文风'),
    note(style?.guide ?? '当前使用媒介默认写法。'),
    buttons(button('编辑文风指引', edit({ key: 'guide' })), !!style && button('查看完整文风', link('show'))),
    !!style &&
      list(
        (['examples', 'avoid', 'voices'] as const).map((key) =>
          row(names[key], undefined, link(key), 'edit', String(style[key]?.length ?? 0))
        )
      ),
    !!style && buttons(button('送审恢复默认文风', s.action({ op: 'profile', step: 'reset', work })))
  )
}
export function profileAction(f: Flow, c: ProfileCommand) {
  const works = current(f).project.works ?? []
  const submit = (label: string, change: object) =>
    proposeProduction(f, label, [{ op: 'work.profile', ...change }])
  if (c.step === 'create') {
    const title = f.read('title', 200, true)
    const work = c.main ? 'main' : f.read('work', 100) || 'work-' + randomUUID().slice(0, 8)
    if ((!c.main && work === 'main') || works.some((w) => w.id === work))
      throw Error('作品编号已使用或已保留，请换一个。')
    return submit('新建作品 · ' + title, { work, module: c.module, title })
  }
  const work = c.work
  const w = works.find((item) => item.id === work)
  if (!w) throw Error('请重新选择作品。')
  if (c.step === 'rename')
    return submit('修改作品名 · ' + w.title, { work, title: f.read('title', 200, true) })
  if (c.step === 'reset')
    return submit(
      (c.source ? '复用文风' : '恢复默认文风') + ' · ' + w.title,
      c.source ? { work, styleFrom: c.source } : { work, style: null }
    )
  const { entry } = c
  const { version, ...style } = w.style ?? { guide: '', version: '' }
  const old = original(w, entry) ?? ''
  const limit = entry.key === 'avoid' ? 200 : 1200
  const next =
    c.step === 'remove'
      ? undefined
      : replaceSlice(old, c.chunk, f.read('value', Math.min(limit, 760), true, true), limit)
  if (entry.key === 'guide') style.guide = next!
  else if (entry.key === 'voices') {
    const voices = style.voices?.filter((v) => v.actor !== entry.actor) ?? []
    if (next) voices.push({ actor: entry.actor, voice: next })
    style.voices = voices.length ? voices : undefined
  } else {
    const values = style[entry.key]?.slice() ?? []
    values.splice(entry.index, 1, ...(next ? [next] : []))
    style[entry.key] = values.length ? values : undefined
  }
  return submit('修改' + names[entry.key] + ' · ' + w.title, { work, style })
}
