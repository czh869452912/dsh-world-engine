import { randomUUID } from 'node:crypto'
import {
  kinds,
  templates,
  type EntityKind,
  isEntityKind,
  unknownField,
  validField,
  profileFor,
  fieldLimit
} from '../../project/dossier.js'
import type { Entity } from '../../project/model.js'
import { removalPreview } from '../../project/removal.js'
import { current, proposeEdits } from './proposals.js'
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
  list,
  note,
  pages,
  prose,
  row,
  type Flow,
  type Page,
  type Screen,
  type Node
} from './ui.js'

type Value = 'text' | 'number' | 'boolean'
type Slot = { ref: string; key?: string; type?: Value }
type NewEntry = { category: EntityKind; ref?: string; name?: string }
export type DossierPage = { kind: 'dossier' } & (
  | { step: 'types' }
  | ({ step: 'create' } & NewEntry)
  | { step: 'profile' | 'aliases' | 'remove'; ref: string }
  | ({ step: 'field' } & Slot)
)
export type DossierCommand = { op: 'dossier' } & (
  | ({ step: 'create' } & NewEntry)
  | { step: 'aliases' | 'remove'; ref: string }
  | ({ step: 'field'; erase?: boolean } & Slot)
)
const labels = { text: '文字', number: '数字', boolean: '是非' }
const types = Object.keys(labels) as Value[]
const core = (kind: EntityKind, key: string) => templates[kind].core.some((k) => k === key)
const find = (all: Entity[] | undefined, ref: string) => all?.find((e) => e.kind + ':' + e.id === ref)
const print = (value: unknown) => (typeof value === 'boolean' ? (value ? '是' : '否') : String(value ?? ''))
const plural = (text: string) => [
  ...new Set(
    text
      .split(/[，,、\n]/)
      .map((t) => t.trim())
      .filter(Boolean)
  )
]
export function implicit(s: Screen, ref: string, name: string) {
  const category = ref.split(':')[0]
  return (
    isEntityKind(category) &&
    buttons(button('补建档案', s.goto({ kind: 'dossier', step: 'create', category, ref, name })))
  )
}
export function dossierView(s: Screen, p: Extract<Page, { kind: 'dossier' }>) {
  const head = current(s)
  if (p.step === 'types')
    return frame(
      s,
      '新建档案',
      caption('先选择档案类别，填写核心资料后交给作者核对。'),
      list(
        kinds.map((category) =>
          row(
            '新建' + templates[category].title,
            templates[category].core.join(' · '),
            s.goto({ kind: 'dossier', step: 'create', category }),
            'bookmark'
          )
        )
      )
    )
  if (p.step === 'create') {
    const spec = templates[p.category]
    return frame(
      s,
      (p.ref ? '补建' : '新建') + spec.title,
      note('不确定的核心资料可留空，按“待定”登记。档案内容仅作写作参考，不会自动变成人物所知。'),
      form(
        s.action({ op: 'dossier', step: 'create', category: p.category, ref: p.ref }),
        '提交新档案',
        field(s.path('name'), '名称', 80, true, undefined, p.name),
        ...spec.core.map((k, i) => field(s.path('core' + i), k, 120, false, unknownField)),
        field(s.path('aliases'), '别名（用顿号分隔）', 120),
        field(s.path('summary'), '简介', 360)
      )
    )
  }
  const e = find(head.project.entities, p.ref)
  if (!e) return frame(s, '档案', note('已经找不到这份档案，请重新选择。'))
  const { ref } = p
  const profile = profileFor(e.kind, e.profile)
  const bound = head.project.stateBindings?.filter((b) => b.ref === ref).map((b) => b.field) ?? []
  const pick = (key?: string, type?: Value) => s.goto({ kind: 'dossier', step: 'field', ref, key, type })
  if (p.step === 'profile')
    return frame(
      s,
      '档案字段 · ' + e.name,
      !!bound.length && caption('动态字段由事件更新，可在对话中修订 · ' + bound.join('、')),
      caption(
        '核心字段　' +
          templates[e.kind].core.join('、') +
          '　·　' +
          Object.keys(profile).length +
          ' / ' +
          fieldLimit
      ),
      routes(
        s,
        'fields',
        '档案字段',
        button('修改别名', s.goto({ kind: 'dossier', step: 'aliases', ref })),
        Object.keys(profile).length < fieldLimit && button('新增字段', pick())
      ),
      ...pages(
        s,
        p,
        Object.entries(profile).filter(([k]) => !bound.includes(k)),
        ([key, value]) =>
          row(
            key,
            print(value),
            pick(key),
            'edit',
            core(e.kind, key)
              ? '核心'
              : typeof value === 'boolean'
                ? '是非'
                : typeof value === 'number'
                  ? '数字'
                  : '文字'
          ),
        '暂无档案字段。'
      ),
      buttons(button('检查移除影响', s.goto({ kind: 'dossier', step: 'remove', ref })))
    )
  if (p.step === 'aliases') {
    const value = e.aliases?.join('、') ?? ''
    return frame(
      s,
      '修改别名 · ' + e.name,
      ...(value ? prose(s, p, value) : []),
      form(
        s.action({ op: 'dossier', step: 'aliases', ref }),
        '提交别名待审',
        field(
          s.path('aliases'),
          '替换全部别名',
          700,
          false,
          '用顿号或换行分隔',
          Array.from(value).length <= 700 ? value : undefined
        )
      ),
      note('留空会清除所有别名，原名和引用保持不变。')
    )
  }
  if (p.step === 'remove') {
    const offset = p.offset ?? 0
    const impact = removalPreview(head.project, ref, s.db.registry, offset)
    const page = (offset: number) => s.goto({ ...p, offset })
    return frame(
      s,
      '检查移除影响 · ' + e.name,
      note(
        '仍有 ' +
          impact.blockers +
          ' 项引用需要先处理。移除档案会同时移除 ' +
          impact.relations +
          ' 条直接关系，正文文字保持不变。',
        'warn'
      ),
      !!impact.references.length &&
        list(
          impact.references.map((r) =>
            row(
              'label' in r ? r.label : r.source,
              'field' in r ? r.field : undefined,
              undefined,
              'bookmark',
              r.effect
            )
          )
        ),
      (offset > 0 || impact.nextOffset !== null) &&
        buttons(
          offset > 0 && button('上一页', page(Math.max(0, offset - 16))),
          impact.nextOffset !== null && button('下一页', page(impact.nextOffset))
        ),
      impact.blockers
        ? buttons(
            button(
              '引用到对话核对',
              reference(s, { removal: ref }, '请只核对这些引用并列出修正建议，等我确认后再改动。')
            )
          )
        : !!impact.operation &&
            buttons(button('提交移除待审', s.action({ op: 'dossier', step: 'remove', ref })))
    )
  }
  if (p.step !== 'field') return frame(s, '档案', note('请重新选择字段。'))
  const key = p.key
  const value = key !== undefined && Object.hasOwn(profile, key) ? profile[key] : undefined
  const mandatory = !!key && core(e.kind, key)
  const type =
    p.type ?? (typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : 'text')
  const original = print(value)
  const inputs: Node[] = []
  if (!key) inputs.push(field(s.path('key'), '字段名', 40, true, templates[e.kind].suggest.join('、')))
  inputs.push(
    field(
      s.path('value'),
      labels[type] + '值',
      800,
      true,
      type === 'boolean' ? '请填写是或否' : '请输入内容',
      Array.from(original).length <= 800 ? original : undefined
    )
  )
  return frame(
    s,
    key ? '修改字段 · ' + key : '新增字段',
    caption(e.name + ' · ' + (mandatory ? '核心字段，仅限文字' : '选择值类型')),
    !mandatory && buttons(...types.map((t) => button((type === t ? '✓ ' : '') + labels[t], pick(key, t)))),
    !!key && heading('原值　' + original),
    form(s.action({ op: 'dossier', step: 'field', ref, key, type }), '提交字段待审', ...inputs),
    !!key &&
      !mandatory &&
      buttons(button('提交移除字段待审', s.action({ op: 'dossier', step: 'field', ref, key, erase: true })))
  )
}

function typed(raw: string, type?: Value) {
  if (type === 'number') {
    if (!/^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw) || !Number.isFinite(Number(raw)))
      throw Error('请填写有效数字')
    return Number(raw)
  }
  if (type === 'boolean') {
    if (!['是', '否'].includes(raw)) throw Error('请填写是或否')
    return raw === '是'
  }
  if (raw.length > 800) throw Error('文字过长，请精简')
  return raw
}
export function dossierAction(f: Flow, c: DossierCommand) {
  const { project } = current(f)
  const submit = (label: string, op: object) => proposeEdits(f, label, [op])
  if (c.step === 'create') {
    if (c.ref && find(project.entities, c.ref)) throw Error('此对象已经建档')
    const name = f.read('name', 80, true)
    const aliases = plural(f.read('aliases', 120))
    const profile = Object.fromEntries(
      templates[c.category].core.map((key, i) => [key, f.read('core' + i, 120) || unknownField])
    )
    const item = {
      kind: c.category,
      id: c.ref?.slice(c.category.length + 1) || randomUUID(),
      name,
      profile,
      ...(aliases.length && { aliases }),
      summary: f.read('summary', 360) || undefined
    }
    return submit('新建' + templates[c.category].title + ' · ' + name, { op: 'entity.put', item })
  }
  const { ref } = c
  const e = find(project.entities, ref)
  if (!e) throw Error('档案已变化，请重新选择')
  if (c.step === 'remove') {
    const impact = removalPreview(project, ref, f.db.registry)
    if (!impact.operation || impact.blockers) throw Error('请先处理引用')
    return submit('移除档案 · ' + e.name, impact.operation)
  }
  if (c.step === 'aliases') {
    const aliases = plural(f.read('aliases', 700))
    if (aliases.some((x) => x.length > 200)) throw Error('单个别名不能超过 200 字')
    if (JSON.stringify(aliases) === JSON.stringify(e.aliases ?? [])) throw Error('别名没有变化')
    return submit('修改别名 · ' + e.name, { op: 'entity.patch', ref, aliases })
  }
  if (c.step !== 'field') throw Error('请重新选择字段')
  const key = c.key ?? f.read('key', 40, true)
  if (!validField(key)) throw Error('请使用有效字段名，避开名称、别名和简介')
  const profile = profileFor(e.kind, e.profile)
  if (!c.key && Object.hasOwn(profile, key)) throw Error('该字段已存在，请直接修改')
  if (!c.key && Object.keys(profile).length >= fieldLimit) throw Error('每份档案最多 32 个字段')
  const value = c.erase ? null : typed(f.read('value', 800, true), c.type)
  if (core(e.kind, key) && typeof value !== 'string') throw Error('核心字段需保留文字值')
  if (profile[key] === value) throw Error('字段没有变化')
  return submit((c.erase ? '移除' : '修改') + '字段 · ' + e.name + ' / ' + key, {
    op: 'entity.patch',
    ref,
    profile: { [key]: value }
  })
}
