import { randomUUID } from 'node:crypto'
import { arrangement, sceneSpec, type Unit } from '../../project/model.js'
import { stepsOf, stepSource, pickKey, quoteLabel, senses, historyState } from '../../project/history.js'
import { usageEvidence } from '../../project/historyReview.js'
import { perspectiveNames } from '../../project/preferences.js'
import { scriptIndex, scriptTimeline, type ScriptIndex } from '../../project/script.js'
import { writingBrief } from '../../project/works.js'
import { materialLabels } from './studio.js'
import { describe } from './fields.js'
import type { Target } from './journal.js'
import { productionSource, productionStep, proposeProduction } from './proposals.js'
import {
  button,
  buttons,
  caption,
  chunks,
  field,
  form,
  frame,
  heading,
  integer,
  list,
  note,
  pages,
  prose,
  replaceSlice,
  row,
  textSlice,
  toggleItem,
  type Desk,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

export type ArrangeEdit = {
  work: string
  unit: string
  draft?: Target
  plan: ReturnType<typeof arrangement.parse>
}
type Plan = ArrangeEdit['plan']
type Pick = NonNullable<Plan['picks']>[number]
type Report = NonNullable<Plan['reports']>[number]
type Requirement = NonNullable<Plan['requires']>[number]
type View = NonNullable<Plan['view']>
const fields = {
  goal: '表达目标',
  stop: '停笔',
  entry: '入场',
  direction: '本场要求',
  show: '作者提示',
  cues: '指定动作'
}
type Detail = { step: 'detail'; key: keyof typeof fields; pos?: number; chunk?: number }
type PageRange = { offset?: number }
export type ArrangePage = { kind: 'arrange' } & (
  | { step: 'main' | 'initial' | 'perspective' | 'time' | 'details' | 'review' | 'spec' | 'show' | 'cues' }
  | { step: 'beats'; query?: string }
  | { step: 'picks' | 'reports' | 'requires'; item?: number }
  | Detail
)
export type ArrangeCommand = { op: 'arrange' } & (
  | { step: 'open'; work: string; unit?: string; draft?: Target }
  | { step: 'initial' | 'time' | 'spec' | 'save' | 'find' }
  | { step: 'toggle'; key: 'silent' | 'dialogue' | 'keyPoses' }
  | { step: 'perspective'; pov?: string; view?: View }
  | ({ step: 'beats'; id: string; query?: string } & PageRange)
  | ((
      | { step: 'picks'; pick: Pick }
      | { step: 'reports'; report: Report }
      | { step: 'requires'; requirement: Requirement }
    ) &
      PageRange)
  | (Detail & { clear?: boolean })
)
const home: ArrangePage = { kind: 'arrange', step: 'main' }
function open(f: Flow, c: Extract<ArrangeCommand, { step: 'open' }>) {
  const view = productionSource(f, c.draft)
  const work = view.project.works?.find((w) => w.id === c.work)
  const existing = work?.units.find((u) => u.id === c.unit)
  if (!work || (c.unit && !existing)) throw Error('请重新选择作品和场次')
  const plan: Plan = { beats: [], goal: '', stop: '' }
  if (existing) {
    const { id, version, result, selection, ...stored } = existing
    Object.assign(plan, structuredClone(stored))
  }
  f.edits.arrange = {
    work: work.id,
    unit: existing?.id ?? 'unit-' + randomUUID().slice(0, 10),
    draft: c.draft,
    plan
  }
  return f.go(existing ? home : { kind: 'arrange', step: 'initial' })
}
const toggle = <T>(rows: T[] | undefined, target: T, limit: number) => {
  const next = rows?.filter((x) => JSON.stringify(x) !== JSON.stringify(target)) ?? []
  if (next.length === (rows?.length ?? 0)) next.push(target)
  if (next.length > limit) throw Error('至多选择 ' + limit + ' 项')
  return next.length ? next : undefined
}
function data(s: Desk, e: ArrangeEdit) {
  const view = productionSource(s, e.draft)
  const work = view.project.works?.find((w) => w.id === e.work)
  if (!work) throw Error('作品已变化')
  const existing = work.units.find((x) => x.id === e.unit)
  return { view, work, existing }
}
function brief(s: Desk, e: ArrangeEdit) {
  const { view, work, existing } = data(s, e)
  const plan = arrangement.parse(e.plan)
  const unit: Unit = { ...plan, id: e.unit, version: 'preview' }
  const units = existing ? work.units.map((x) => (x.id === unit.id ? unit : x)) : [...work.units, unit]
  const project = {
    ...view.project,
    works: view.project.works!.map((w) => (w.id === work.id ? { ...work, units } : w))
  }
  return writingBrief({ ...view, project }, s.db.registry, work.id, unit.id)
}

function rows(index: ScriptIndex, plan: Plan) {
  const beats = plan.beats.flatMap((id) => index.beats.get(id) ?? [])
  const sources = [...new Set(beats.flatMap((b) => b.sources))]
  const events = sources.flatMap((id) => index.events.get(id.slice(6)) ?? [])
  const at = plan.at ?? Math.max(0, ...events.map((x) => x.at))
  const picks = beats.flatMap((b) =>
    b.history?.stage
      ? []
      : stepsOf(b).flatMap((step) => {
          const event = index.events.get(stepSource(b, step)?.slice(6) ?? '')
          if (!event || event.at > at) return []
          return (step.facets ?? []).flatMap((pt) => {
            const visible = plan.pov
              ? pt.viewer === plan.pov
              : !!plan.view && (plan.view === 'global' || pt.scope === plan.view)
            if (!visible) return []
            const pick = { beat: b.id, step: step.id, facet: pt.id }
            const selected = plan.picks?.findIndex((x) => pickKey(x) === pickKey(pick)) ?? -1
            return [
              {
                pick,
                title: b.title ?? b.id,
                text: pt.text,
                at: event.at,
                sense: pt.via ? senses[pt.via] : perspectiveNames[pt.scope!],
                selected,
                quote: quoteLabel(pt, !!plan.pov)
              }
            ]
          })
        })
  )
  const reports = events.flatMap((e) =>
    e.messages.flatMap((m, i) => {
      const time = e.at + (m.delay ?? 0)
      if (!plan.pov || m.to !== plan.pov || time > (plan.tellingAt ?? at)) return []
      const report = { source: 'event:' + e.id, index: i }
      const selected = plan.reports?.findIndex((x) => x.source === report.source && x.index === i) ?? -1
      const text = describe(
        { via: m.via, believes: m.believes, note: m.memory?.note, detail: m.fragment?.detail },
        materialLabels
      )
      return [{ report, text, at: time, selected }]
    })
  )
  return { picks, reports, at }
}
function readField(plan: Plan, c: Detail) {
  return c.key === 'cues'
    ? plan.spec?.cues?.[c.pos ?? 0]
    : c.key === 'show'
      ? plan.show?.[c.pos ?? 0]
      : plan[c.key]
}
export function arrangeView(s: Screen, p: Extract<Page, { kind: 'arrange' }>) {
  const edit = s.edits.arrange
  if (!edit) return frame(s, '场次编排', note('已退出编辑，请重新打开。'))
  const { plan } = edit
  let source
  try {
    source = data(s, edit)
  } catch {
    return frame(s, '场次编排', note('草稿已更新，请重新选择。', 'warn'))
  }
  const { view, work, existing } = source
  const index = scriptIndex(view)
  const people = view.project.entities?.filter((e) => e.kind === 'character') ?? []
  const choose = (
    step:
      | 'time'
      | 'perspective'
      | 'details'
      | 'beats'
      | 'picks'
      | 'reports'
      | 'requires'
      | 'review'
      | 'show'
      | 'spec'
      | 'cues'
  ) => s.goto({ kind: 'arrange', step })
  const fieldLink = (key: Detail['key'], pos?: number) =>
    s.goto({ kind: 'arrange', step: 'detail', key, pos })
  const done = () => buttons(button('回到编排', s.goto(home)))
  const film = work.module === 'screenplay' || work.module === 'storyboard'
  const who = plan.pov
    ? (people.find((x) => x.id === plan.pov)?.name ?? plan.pov)
    : plan.view
      ? perspectiveNames[plan.view]
      : '尚未指定'
  if (p.step === 'initial')
    return frame(
      s,
      '新编场次 · ' + work.title,
      caption('送审后保留编排，返回创作台会清除未送审的编辑。'),
      form(
        s.action({ op: 'arrange', step: 'initial' }),
        '开始编排',
        field(s.path('unit'), '场次编号（留空自动生成）', 80),
        field(s.path('goal'), '表达目标', 330, true),
        field(s.path('stop'), '停笔', 330, true)
      )
    )
  if (p.step === 'main')
    return frame(
      s,
      '场次编排',
      caption(work.title + ' · ' + edit.unit),
      note('表单暂存于本会话，退出编辑会清除。'),
      list([
        row(
          '选择剧本节点',
          plan.beats.map((id) => index.beats.get(id)?.title ?? id).join('、') || '可选择多个节点',
          choose('beats'),
          'document',
          plan.beats.length + ' 个'
        ),
        row('视角与范围', who, choose('perspective'), 'team'),
        row(
          '场次时刻',
          plan.at === undefined
            ? '随最后一个来源'
            : 'T' + plan.at + (plan.tellingAt !== undefined ? ' · T' + plan.tellingAt + ' 转述' : ''),
          choose('time'),
          'history'
        ),
        row('选取片段', '按本场视角和时刻筛选', choose('picks'), 'read', (plan.picks?.length ?? 0) + ' 项'),
        ...(plan.pov
          ? [
              row(
                '选取消息',
                '只列已送达本人的消息',
                choose('reports'),
                'read',
                (plan.reports?.length ?? 0) + ' 条'
              )
            ]
          : []),
        row(
          '前置披露',
          '前场已经核对的引文',
          choose('requires'),
          'bookmark',
          (plan.requires?.length ?? 0) + ' 项'
        ),
        row('表达与提示', plan.goal, choose('details'), 'edit'),
        ...(film ? [row('影视规格', '对白、动作与计时', choose('spec'), 'settings')] : [])
      ]),
      buttons(button('核对编排', choose('review')))
    )
  if (p.step === 'beats') {
    const query = p.query?.toLocaleLowerCase()
    const items = scriptTimeline(index).filter(
      ({ beat }) =>
        !query || [beat.id, beat.title, beat.choice].some((x) => x?.toLocaleLowerCase().includes(query))
    )
    return frame(
      s,
      '选择剧本节点',
      caption('已选 ' + plan.beats.length + ' / 12 · 取消节点也会移除其取材'),
      form(
        s.action({ op: 'arrange', step: 'find' }),
        '查找节点',
        field(s.path('query'), '标题、编号或选择', 100, false, undefined, p.query)
      ),
      ...pages(
        s,
        p,
        items,
        ({ beat, at }) =>
          row(
            beat.title ?? beat.id,
            'T' + at + ' · ' + (historyState(beat, index)?.state ?? '旧格式') + ' · ' + beat.choice,
            s.action({ op: 'arrange', step: 'beats', id: beat.id, offset: p.offset, query: p.query }),
            'document',
            plan.beats.includes(beat.id) ? '已选' : undefined
          ),
        '没有符合条件的节点。'
      ),
      done()
    )
  }
  if (p.step === 'perspective')
    return frame(
      s,
      '视角与范围',
      note('当前　' + who + '。切换会清空已选片段、消息和转述时刻。全局视角可选全部在场片段。'),
      buttons(
        ...(['external', 'narrator', 'global'] as const).map((key) =>
          button(perspectiveNames[key], s.action({ op: 'arrange', step: 'perspective', view: key }))
        )
      ),
      ...pages(
        s,
        p,
        people,
        (x) =>
          row(
            x.name,
            x.id,
            s.action({ op: 'arrange', step: 'perspective', pov: x.id }),
            'team',
            x.id === plan.pov ? '当前' : undefined
          ),
        '没有登记人物。'
      )
    )
  if (p.step === 'time')
    return frame(
      s,
      '场次时刻',
      note('修改时刻会清空已选片段和消息。转述需选择人物，并填写当时的时刻。'),
      form(
        s.action({ op: 'arrange', step: 'time' }),
        '暂存时刻',
        field(
          s.path('at'),
          '时刻（留空随最后一个来源）',
          8,
          false,
          '0 至 ' + view.through,
          plan.at?.toString()
        ),
        ...(plan.pov
          ? [field(s.path('telling'), '转述时刻（可选）', 8, false, undefined, plan.tellingAt?.toString())]
          : [])
      )
    )
  if (p.step === 'picks' || p.step === 'reports' || p.step === 'requires') {
    const step = p.step
    const title = { picks: '选取片段', reports: '选取消息', requires: '前置披露' }[step]
    type Option = { title: string; text: string; selected: number; toggle: ArrangeCommand }
    const options: Option[] = []
    if (step === 'requires') {
      const seen = new Set<string>()
      for (const unit of work.units) {
        if (unit.id === existing?.id) break
        for (const e of usageEvidence(view.project, work, unit, index.pages)) {
          if (!e.active || !e.reference) continue
          const requirement = { ...e.reference, unit: unit.id }
          const key = JSON.stringify([unit.id, pickKey(e.reference)])
          if (seen.has(key)) continue
          seen.add(key)
          options.push({
            title: unit.id + ' · 第 ' + e.link.row + ' 处',
            text: e.link.quote,
            selected:
              plan.requires?.findIndex((x) => x.unit === unit.id && pickKey(x) === pickKey(requirement)) ??
              -1,
            toggle: { op: 'arrange', step, requirement, offset: p.offset }
          })
        }
      }
    } else {
      const { picks, reports } = rows(index, plan)
      if (step === 'picks')
        for (const r of picks)
          options.push({
            title: 'T' + r.at + ' · ' + r.sense + ' · ' + r.title + (r.quote ? ' · ' + r.quote : ''),
            text: r.text,
            selected: r.selected,
            toggle: { op: 'arrange', step, pick: r.pick, offset: p.offset }
          })
      else
        for (const r of reports)
          options.push({
            title: 'T' + r.at + ' · ' + r.report.source.slice(6) + ' · 消息 ' + (r.report.index + 1),
            text: r.text,
            selected: r.selected,
            toggle: { op: 'arrange', step, report: r.report, offset: p.offset }
          })
    }
    const active = p.item !== undefined ? options[p.item] : undefined
    if (active)
      return frame(
        s,
        active.title,
        ...prose(s, p, active.text),
        buttons(button(active.selected === -1 ? '选用此项' : '取消选用', s.action(active.toggle)))
      )
    return frame(
      s,
      title,
      caption(who + ' · 已选 ' + (plan[step]?.length ?? 0) + ' 项'),
      ...pages(
        s,
        p,
        options,
        (v, item) =>
          row(
            v.title,
            v.text,
            s.goto({ ...p, item }),
            'read',
            v.selected < 0 ? undefined : '已选 ' + (v.selected + 1)
          ),
        step === 'requires' ? '此前尚无可用引文。' : '当前视角、时刻与节点下没有可用内容。'
      ),
      done()
    )
  }
  if (p.step === 'details')
    return frame(
      s,
      '表达与提示',
      list(
        (['goal', 'stop', 'entry', 'direction'] as const).map((k) =>
          row(fields[k], plan[k] ?? '可选', fieldLink(k), 'edit')
        )
      ),
      buttons(button('作者提示', choose('show'))),
      done()
    )
  if (p.step === 'show' || p.step === 'cues') {
    const key = p.step
    const lines = key === 'show' ? (plan.show ?? []) : (plan.spec?.cues ?? [])
    return frame(
      s,
      fields[key],
      key === 'show' && note('作者提示会出现在写稿材料中，不能作为引文依据。'),
      lines.length < (key === 'show' ? 12 : 24) &&
        buttons(button('添加' + fields[key], fieldLink(key, lines.length))),
      ...pages(
        s,
        p,
        lines,
        (line, i) => row(fields[key] + ' ' + (i + 1), line, fieldLink(key, i)),
        '还没有内容。'
      ),
      done()
    )
  }
  if (p.step === 'detail') {
    const { key, pos, chunk } = p
    const old = readField(plan, p)
    const { part, total } = textSlice(old ?? '', chunk)
    const cmd = { op: 'arrange' as const, step: 'detail' as const, key, pos, chunk }
    return frame(
      s,
      fields[key],
      ...chunks(s, p, total),
      form(
        s.action(cmd),
        '暂存修改',
        field(s.path('text'), fields[key], key === 'cues' ? 200 : 760, true, undefined, part)
      ),
      !!old &&
        key !== 'goal' &&
        key !== 'stop' &&
        buttons(button('移除此项', s.action({ ...cmd, clear: true })))
    )
  }
  if (p.step === 'spec') {
    const spec = plan.spec ?? {}
    const toggleSpec = (key: 'dialogue' | 'silent' | 'keyPoses') =>
      s.action({ op: 'arrange', step: 'toggle', key })
    return frame(
      s,
      '影视规格',
      caption(
        '当前　' +
          (spec.speech === 'dialogue' ? '有对白' : spec.speech === 'silent' ? '无对白' : '未指定对白') +
          ' · ' +
          (spec.cues?.length ?? 0) +
          ' 个指定动作'
      ),
      buttons(
        button('有对白', toggleSpec('dialogue')),
        button('无对白', toggleSpec('silent')),
        button('指定动作', choose('cues'))
      ),
      work.module === 'storyboard' &&
        form(
          s.action({ op: 'arrange', step: 'spec' }),
          '暂存计时',
          field(s.path('seconds'), '场次秒数', 18, false, undefined, spec.seconds?.toString()),
          field(s.path('fps'), '帧率', 4, false, undefined, spec.fps?.toString())
        ),
      work.module === 'storyboard' &&
        buttons(button(spec.keyPoses ? '取消关键姿势' : '要求关键姿势', toggleSpec('keyPoses'))),
      done()
    )
  }
  let material
  try {
    material = brief(s, edit)
  } catch (err) {
    const m =
      err instanceof Error && err.name !== 'ZodError' ? err.message : '请至少选择一个节点，补齐目标和停笔。'
    return frame(s, '核对编排', note(m, 'warn'), done())
  }
  const advanced = edit.draft || existing?.result
  return frame(
    s,
    '核对编排',
    caption(work.title + ' · ' + edit.unit + ' · ' + plan.beats.length + ' 个节点'),
    heading('本场可见材料'),
    ...prose(s, p, describe(material, materialLabels)),
    note(
      advanced
        ? '会保留草稿并重新检查已有关联，原稿不会自动更新。'
        : '仅送审编排，写稿授权需在采纳后单独确认。'
    ),
    buttons(button(advanced ? '保存编排并复核' : '送审编排', s.action({ op: 'arrange', step: 'save' })))
  )
}
function updateField(plan: Plan, c: Detail, value?: string) {
  const { key, pos } = c
  if (key === 'show' || key === 'cues') {
    const lines = (key === 'show' ? plan.show : plan.spec?.cues)?.slice() ?? []
    lines.splice(pos!, 1, ...(value ? [value] : []))
    if (key === 'show') plan.show = lines.length ? lines : undefined
    else plan.spec = { ...plan.spec, cues: lines.length ? lines : undefined }
  } else if (value) plan[key] = value
  else if (key === 'direction' || key === 'entry') delete plan[key]
}
export function arrangeAction(f: Flow, c: ArrangeCommand) {
  if (c.step === 'open') return open(f, c)
  const edit = f.edits.arrange
  if (!edit) throw Error('编排已变化，请重新选择')
  const { plan } = edit
  const { view, work, existing } = data(f, edit)
  if (c.step === 'save') {
    brief(f, edit)
    const ops = [{ op: 'work.plan', work: work.id, unit: edit.unit, ...arrangement.parse(plan) }]
    const label = '编排场次 · ' + work.title
    if (edit.draft || existing?.result) return productionStep(f, label, ops, edit.draft)
    return proposeProduction(f, label, ops)
  }
  if (c.step === 'initial') {
    const id = f.read('unit', 80) || edit.unit
    const goal = f.read('goal', 330, true),
      stop = f.read('stop', 330, true)
    if (work.units.some((u) => u.id === id)) throw Error('场次编号已使用')
    edit.unit = id
    Object.assign(plan, { goal, stop })
  }
  if (c.step === 'find') return f.go({ kind: 'arrange', step: 'beats', query: f.read('query', 100) })
  if (c.step === 'beats') {
    const next = toggleItem(plan.beats, c.id)
    if (next.length > 12) throw Error('每场至多选 12 个节点')
    const b = view.project.beats?.find((b) => b.id === c.id)
    if (next.includes(c.id) && b?.history?.stage) throw Error('阶段稿不可取材，请先补全现场')
    plan.beats = next
    if (!next.includes(c.id)) {
      const picks = plan.picks?.filter((x) => x.beat !== c.id)
      plan.picks = picks?.length ? picks : undefined
      const refs = new Set(view.project.beats?.filter((b) => next.includes(b.id)).flatMap((b) => b.sources))
      plan.reports = plan.reports?.filter((x) => refs.has(x.source))
    }
    return f.go({ kind: 'arrange', step: 'beats', query: c.query, offset: c.offset })
  }
  if (c.step === 'perspective' && (plan.view !== c.view || plan.pov !== c.pov)) {
    Object.assign(plan, {
      view: c.view,
      pov: c.pov,
      picks: undefined,
      reports: undefined,
      tellingAt: undefined
    })
  }
  if (c.step === 'time') {
    const time = (key: string) => {
      const v = f.read(key, 8)
      return v ? integer(v, 0, view.through, 0) : undefined
    }
    const at = time('at'),
      tellingAt = plan.pov ? time('telling') : undefined
    if (tellingAt !== undefined && (at === undefined || tellingAt < at))
      throw Error('转述时刻须不早于当时，请填写两个时刻')
    if (plan.at !== at || plan.tellingAt !== tellingAt)
      Object.assign(plan, { at, tellingAt, picks: undefined, reports: undefined })
  }
  if (c.step === 'reports' || c.step === 'picks' || c.step === 'requires') {
    if (c.step === 'picks') plan.picks = toggle(plan.picks, c.pick, 64)
    if (c.step === 'reports') plan.reports = toggle(plan.reports, c.report, 8)
    if (c.step === 'requires') plan.requires = toggle(plan.requires, c.requirement, 16)
    return f.go({ kind: 'arrange', step: c.step, offset: c.offset })
  }
  if (c.step === 'detail') {
    const max = c.key === 'cues' ? 200 : 1200
    updateField(
      plan,
      c,
      c.clear
        ? undefined
        : replaceSlice(readField(plan, c) ?? '', c.chunk, f.read('text', Math.min(760, max), true, true), max)
    )
    return f.go({ kind: 'arrange', step: c.key === 'cues' || c.key === 'show' ? c.key : 'details' })
  }
  if (c.step === 'toggle' || c.step === 'spec') {
    const spec = { ...plan.spec }
    if (c.step === 'toggle') {
      if (c.key === 'keyPoses') {
        if (!spec.fps) throw Error('请先暂存帧率')
        spec.keyPoses = spec.keyPoses ? undefined : true
      } else spec.speech = spec.speech === c.key ? undefined : c.key
    } else {
      const seconds = f.read('seconds', 18),
        fps = f.read('fps', 4)
      spec.seconds = seconds ? Number(seconds) : undefined
      spec.fps = fps ? integer(fps, 1, 240, 24) : undefined
      if (spec.keyPoses && !spec.fps) throw Error('关键姿势需要帧率')
    }
    const parsed = sceneSpec.safeParse(spec)
    if (!parsed.success) throw Error('请核对秒数、帧率及是否为完整帧')
    plan.spec = parsed.data
    return f.go({ kind: 'arrange', step: 'spec' })
  }
  return f.go(home)
}
