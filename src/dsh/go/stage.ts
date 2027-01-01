import { randomUUID } from 'node:crypto'
import { historyGaps, quoteLabel, senses, speechLabels, storyText } from '../../project/history.js'
import { beat as beatSchema, type Beat, type History, type HistoryStep } from '../../project/model.js'
import { perspectiveNames } from '../../project/preferences.js'
import { scriptIndex } from '../../project/script.js'
import { current, productionStep, proposeProduction } from './proposals.js'
import {
  button,
  buttons,
  routes,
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
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Step = HistoryStep
type Facet = NonNullable<Step['facets']>[number]
type Scene = Extract<History, { kind: 'scene' }> & { steps: Step[]; present: string[] }
export type StageEdit = { beat: Omit<Beat, 'history'> & { history: Scene }; original?: Beat }
const basic = { title: '节点标题', intent: '目标', choice: '选择', stakes: '代价', trigger: '外力触发' }
const setting = { act: '幕', heading: '场头', start: '初态', end: '收场' }
const names = { ...basic, ...setting }
const kinds = { action: '动作', dialogue: '对白', sound: '声音', environment: '环境' }
type Key = keyof typeof names
type At = { index: number }
type Entry = At & { kindOf: Step['kind']; actor?: string; source?: string; chunk?: number }
type Point = At & { pos: number; viewer?: string; via?: Facet['via']; scope?: Facet['scope']; chunk?: number }
type Form =
  | { step: 'meta'; key: Key; chunk?: number }
  | { step: 'new' }
  | { step: 'setting' }
  | ({ step: 'write' } & Entry)
  | ({ step: 'word' } & Point)
export type StagePage = { kind: 'stage' } & (
  | Form
  | { step: 'main' | 'details' | 'present' | 'threads' | 'place' | 'sources' | 'review' | 'steps' }
  | (At & { step: 'item' | 'facet' | 'type' | 'links' })
  | (Entry & { step: 'actor' | 'source' })
  | (Point & { step: 'sense' })
  | (At & { step: 'link'; ref: string })
)
export type StageCommand = { op: 'stage' } & (
  | Form
  | { step: 'open'; beat: string; event?: never }
  | { step: 'open'; event: string; beat?: never }
  | { step: 'present' | 'threads' | 'place' | 'sources'; id: string }
  | (At & { step: 'delete' | 'up' | 'down' | 'pin' })
  | (At & { step: 'link'; ref: string; remove?: boolean })
  | (At & { step: 'remove'; pos: number })
  | (Point & { step: 'verbatim'; markSpeaker?: true })
  | { step: 'save'; draft: boolean }
)
const main: StagePage = { kind: 'stage', step: 'main' }
const details: StagePage = { kind: 'stage', step: 'details' }
const item = (index: number): StagePage => ({ kind: 'stage', step: 'item', index })
const textOf = ({ beat: b }: StageEdit, key: Key) =>
  key in basic ? b[key as keyof typeof basic] : b.history[key as keyof typeof setting]
const limit = (key: Key) => (key === 'act' || key === 'title' ? 200 : 1200)
const small = (value: string | undefined, n: number) => (value && value.length <= n ? value : undefined)
function begin(f: Flow, c: Extract<StageCommand, { step: 'open' }>) {
  const head = current(f)
  const original = head.project.beats?.find((b) => b.id === c.beat)
  const e = c.event ? head.events.find((e) => e.id === c.event) : undefined
  if (!e && !original) throw Error('原事件或节点已变化')
  const b: Beat = original
    ? structuredClone(original)
    : {
        id: 'beat-' + randomUUID().slice(0, 10),
        version: 'new',
        threads: ['正文'],
        sources: ['event:' + e!.id],
        title: e!.fragment?.title,
        intent: '',
        choice: '',
        stakes: ''
      }
  const old = b.history
  const history =
    old?.kind === 'scene'
      ? old
      : {
          kind: 'scene' as const,
          format: 1 as const,
          act: old?.act,
          order: old?.order,
          steps: [],
          present: undefined
        }
  const present =
    history.present ??
    (head.project.entities ?? [])
      .filter(
        (x) =>
          x.kind === 'character' &&
          (head.events.some((y) => b.sources.includes('event:' + y.id) && y.actor === x.id) ||
            history.steps?.some((s) => s.actor === x.id || s.facets?.some((v) => v.viewer === x.id)))
      )
      .map((x) => x.id)
  f.edits.stage = { original, beat: { ...b, history: { ...history, present, steps: history.steps ?? [] } } }
  return f.go(main)
}
function sceneProblems(edit: StageEdit, index: ReturnType<typeof scriptIndex>) {
  const b = edit.beat
  const gaps = historyGaps(b, index)
  if (!b.sources.some((x) => index.events.get(x.slice(6))?.actor) && !b.trigger)
    gaps.unshift('请填写外力触发')
  if (!b.title || !b.intent || !b.choice || !b.stakes) gaps.unshift('请补全标题、目标、选择和代价')
  return gaps
}
function refresh(s: StageEdit) {
  const h = s.beat.history
  h.silent = !h.steps.some((x) => x.kind === 'dialogue')
}
function adaptations(s: Screen | Flow, beat: string) {
  return current(s).project.works?.flatMap((w) => w.units.filter((u) => u.beats.includes(beat))) ?? []
}
export function stageView(s: Screen, p: Extract<Page, { kind: 'stage' }>) {
  const edit = s.edits.stage
  if (!edit) return frame(s, '现场编辑', note('已退出编辑，请从原事件重新打开。'))
  const { beat: b, original } = edit,
    h = b.history
  const head = current(s),
    project = head.project
  const entities = project.entities ?? []
  const people = entities.filter((x) => x.kind === 'character')
  const who = (id: string) => people.find((x) => x.id === id)?.name ?? id
  const index = scriptIndex(head)
  const buttonTo = (title: string, page: StagePage) => button(title, s.goto(page))
  const link = (step: 'present' | 'threads' | 'place' | 'sources' | 'new' | 'setting' | 'steps' | 'review') =>
    s.goto({ kind: 'stage', step })
  const change = (key: Key) => s.goto({ kind: 'stage', step: 'meta', key })
  const gap = sceneProblems(edit, index)
  if (p.step === 'main') {
    return frame(
      s,
      '现场编辑',
      caption(b.title ?? '新现场'),
      note('更改暂存在本会话。退出编辑或返回创作台会清除，送审后保留。'),
      !!gap.length && note(gap[0], 'warn'),
      list([
        row(
          '剧情取舍',
          b.choice || '标题、目标、选择、代价',
          !b.intent ? link('new') : s.goto(details),
          'edit'
        ),
        row(
          '幕与场头',
          h.heading || '场头、初态与收场',
          !h.act && !h.heading && !h.start && !h.end ? link('setting') : s.goto(details),
          'edit'
        ),
        row('在场人物', h.present.map(who).join('、') || '空景', link('present'), 'team'),
        row(
          '现场步骤',
          h.steps.length +
            ' 步 · ' +
            h.steps.reduce((n, x) => n + (x.facets?.length ?? 0), 0) +
            ' 个可选片段',
          link('steps'),
          'document'
        ),
        row('详细设置', '来源、故事线、地点与逐项编辑', s.goto(details), 'settings')
      ]),
      buttons(button('预览并检查', link('review')))
    )
  }
  if (p.step === 'new')
    return frame(
      s,
      '剧情取舍',
      form(
        s.action({ op: 'stage', step: 'new' }),
        '暂存剧情',
        field(s.path('title'), '节点标题', 110, true, undefined, small(b.title, 110)),
        field(s.path('intent'), '目标', 155, true),
        field(s.path('choice'), '选择', 155, true),
        field(s.path('stakes'), '代价', 155, true),
        field(s.path('trigger'), '外力触发（无行动者时必填）', 155)
      )
    )
  if (p.step === 'setting')
    return frame(
      s,
      '幕与场头',
      form(
        s.action({ op: 'stage', step: 'setting' }),
        '暂存场景',
        field(s.path('act'), '幕', 80, true),
        field(s.path('order'), '幕内顺序（可选）', 8),
        field(s.path('heading'), '场头', 150, true),
        field(s.path('start'), '初态', 255, true),
        field(s.path('end'), '收场', 255, true)
      )
    )
  if (p.step === 'details')
    return frame(
      s,
      '详细设置',
      routes(
        s,
        'scene',
        '现场关联',
        button('来源', link('sources')),
        button('故事线', link('threads')),
        button('地点', link('place'))
      ),
      ...pages(
        s,
        p,
        Object.keys(names) as Key[],
        (key) => row(names[key], textOf(edit, key) ?? '尚未填写', change(key), 'edit'),
        '',
        6
      ),
      buttonRow(s)
    )
  if (p.step === 'meta') {
    const old = textOf(edit, p.key) ?? '',
      { part, total } = textSlice(old, p.chunk)
    return frame(
      s,
      names[p.key],
      ...chunks(s, p, total),
      form(
        s.action({ op: 'stage', step: 'meta', key: p.key, chunk: p.chunk }),
        '暂存修改',
        field(s.path('value'), names[p.key], Math.min(760, limit(p.key)), true, undefined, part)
      )
    )
  }
  if (p.step === 'present' || p.step === 'place' || p.step === 'threads' || p.step === 'sources') {
    const step = p.step
    const choose = (id: string) => s.action({ op: 'stage', step, id })
    const rows =
      step === 'sources'
        ? [...index.events.values()]
            .reverse()
            .map((e) => ({ id: 'event:' + e.id, title: e.fragment?.title ?? e.id, subtitle: 'T' + e.at }))
        : [
            ...(step === 'threads'
              ? [{ id: '正文', title: '正文', subtitle: '' }]
              : step === 'place'
                ? [{ id: '', title: '不指定地点', subtitle: '' }]
                : []),
            ...entities
              .filter(
                (e) =>
                  e.kind === (step === 'threads' ? 'thread' : step === 'place' ? 'location' : 'character')
              )
              .map((e) => ({
                id: step === 'place' ? 'location:' + e.id : e.id,
                title: e.name,
                subtitle: e.id
              }))
          ]
    const selected =
      step === 'present'
        ? h.present
        : step === 'place'
          ? [b.place ?? '']
          : step === 'sources'
            ? b.sources
            : b.threads
    return frame(
      s,
      { present: '在场人物', place: '地点', threads: '故事线', sources: '来源事件' }[step],
      caption('已选 ' + selected.length + ' 项'),
      ...pages(
        s,
        p,
        rows,
        (x) =>
          row(x.title, x.subtitle, choose(x.id), undefined, selected.includes(x.id) ? '已选' : undefined),
        '暂无可选项。'
      ),
      buttonRow(s)
    )
  }
  if (p.step === 'review') {
    const linked = adaptations(s, b.id).length
    const labels = new Map(entities.map((x) => [x.kind + ':' + x.id, x.name]))
    const text = [
      b.title,
      '目标　' + b.intent,
      '选择　' + b.choice,
      '代价　' + b.stakes,
      b.trigger,
      storyText(b, (k) => labels.get(k)),
      ...h.steps.flatMap((step) =>
        (step.facets ?? []).map((pt) =>
          [
            pt.viewer ? who(pt.viewer) : perspectiveNames[pt.scope!],
            pt.via && senses[pt.via],
            quoteLabel(pt),
            pt.text
          ]
            .filter(Boolean)
            .join(' · ')
        )
      )
    ]
      .filter(Boolean)
      .join('\n\n')
    return frame(
      s,
      '核对现场',
      gap.length ? note(gap.join(' · '), 'warn') : note('结构齐备。人物感知仍需逐一核对。'),
      ...prose(s, p, text),
      !!linked && note('已有 ' + linked + ' 场引用本节点。先保存草稿，核对取材和原稿后再送审。'),
      buttons(
        button('继续编辑', s.goto(main)),
        !linked && button('送审阶段稿', s.action({ op: 'stage', step: 'save', draft: true }))
      ),
      !gap.length &&
        buttons(
          button(
            linked ? '保存草稿并复核' : '送审完整现场',
            s.action({ op: 'stage', step: 'save', draft: false })
          )
        )
    )
  }
  if (p.step === 'steps')
    return frame(
      s,
      '现场步骤',
      routes(
        s,
        'steps',
        '步骤工具',
        buttonTo('添加步骤', { kind: 'stage', step: 'type', index: h.steps.length }),
        button('回到现场', s.goto(main))
      ),
      ...pages(
        s,
        p,
        h.steps,
        (x, i) =>
          row(
            i + 1 + ' · ' + kinds[x.kind] + (x.actor ? ' · ' + who(x.actor) : ''),
            x.text,
            s.goto(item(i)),
            'document',
            (x.facets?.length ?? 0) + ' 片段'
          ),
        '添加行动、回应和可观察的现场变化。'
      )
    )
  if (!('index' in p)) throw Error('请重新选择步骤')
  const { index: at } = p
  const step = h.steps[at]
  const gotoStep = (x: Entry) =>
    s.goto({
      ...x,
      kind: 'stage',
      step:
        x.kindOf === 'dialogue' || x.kindOf === 'action' ? 'actor' : b.sources.length > 1 ? 'source' : 'write'
    })
  if (p.step === 'type')
    return frame(
      s,
      '步骤类型',
      list(
        (Object.keys(kinds) as Step['kind'][]).map((kindOf) =>
          row(kinds[kindOf], undefined, gotoStep({ index: at, kindOf }))
        )
      )
    )
  if (p.step === 'actor')
    return frame(
      s,
      p.kindOf === 'dialogue' ? '选择说话者' : '选择行动者',
      ...pages(
        s,
        p,
        h.present,
        (id) =>
          row(
            who(id),
            id,
            s.goto({ ...p, actor: id, step: b.sources.length > 1 ? 'source' : 'write', offset: 0 })
          ),
        '请先从现场编辑页登记在场人物。'
      )
    )
  if (p.step === 'source')
    return frame(
      s,
      '选择步骤来源',
      list(
        b.sources.map((source) =>
          row(
            index.events.get(source.slice(6))?.fragment?.title ?? source,
            undefined,
            s.goto({ ...p, source, step: 'write' })
          )
        )
      )
    )
  if (p.step === 'write') {
    const { part, total } = textSlice(step?.text ?? '', p.chunk)
    return frame(
      s,
      kinds[p.kindOf],
      caption(p.actor ? who(p.actor) : '只描述现场可见或可听内容'),
      ...chunks(s, p, total),
      form(
        s.action({
          op: 'stage',
          step: 'write',
          index: at,
          actor: p.actor,
          kindOf: p.kindOf,
          source: p.source,
          chunk: p.chunk
        }),
        '暂存步骤',
        field(s.path('text'), p.kindOf === 'dialogue' ? '台词原话' : '经过', 760, true, undefined, part)
      )
    )
  }
  if (!step) return frame(s, '现场步骤', note('该步骤已移除。'), buttonRow(s))
  const points = step.facets ?? []
  const point = (pos: number): Point => ({ index: at, pos })
  const where = (f: Facet) => (f.viewer ? who(f.viewer) + ' · ' + senses[f.via!] : perspectiveNames[f.scope!])
  if (p.step === 'item') {
    const source = step.source ?? b.sources[0]
    const e = index.events.get(source.slice(6))
    return frame(
      s,
      at + 1 + ' · ' + kinds[step.kind] + (step.actor ? ' · ' + who(step.actor) : ''),
      caption((e?.fragment?.title ?? source) + (step.outcome ? ' · 已核对结果' : '')),
      ...prose(s, p, step.text),
      buttons(
        buttonTo('编辑步骤', {
          kind: 'stage',
          step: 'write',
          index: at,
          kindOf: step.kind,
          actor: step.actor,
          source: step.source
        }),
        buttonTo('添加片段', { kind: 'stage', step: 'facet', index: at })
      ),
      ...pages(
        s,
        p,
        points,
        (pt, i) =>
          row(
            where(pt),
            pt.text,
            s.goto({
              kind: 'stage',
              step: 'word',
              ...point(i),
              viewer: pt.viewer,
              via: pt.via,
              scope: pt.scope
            }),
            'read',
            quoteLabel(pt)
          ),
        '未设置可供取材的片段。'
      ),
      buttons(
        buttonTo('关联对象', { kind: 'stage', step: 'links', index: at }),
        !!e &&
          button(
            step.outcome ? '取消结果核对' : '核对事件结果',
            s.action({ op: 'stage', step: 'pin', index: at })
          )
      ),
      buttons(
        at > 0 && button('上移', s.action({ op: 'stage', step: 'up', index: at })),
        at + 1 < h.steps.length && button('下移', s.action({ op: 'stage', step: 'down', index: at })),
        button('移除步骤', s.action({ op: 'stage', step: 'delete', index: at }))
      ),
      buttons(button('回到步骤列表', link('steps')))
    )
  }
  if (p.step === 'links')
    return frame(
      s,
      '关联对象',
      ...pages(
        s,
        p,
        entities.filter((e) => ['character', 'faction', 'location', 'object', 'lore'].includes(e.kind)),
        (x) => {
          const ref = x.kind + ':' + x.id
          const existing = step.links?.find((l) => l.ref === ref)
          return row(
            x.name,
            existing?.role ?? ref,
            s.goto({ kind: 'stage', step: 'link', index: at, ref }),
            'edit',
            existing ? '已关联' : undefined
          )
        },
        '还没有登记对象。'
      )
    )
  if (p.step === 'link') {
    const ref = p.ref
    const old = step.links?.find((x) => x.ref === ref)
    const change = { op: 'stage' as const, step: 'link' as const, index: at, ref }
    return frame(
      s,
      '关联对象',
      caption(ref),
      form(
        s.action(change),
        '暂存关联',
        field(s.path('role'), '在这一步的作用', 200, true, undefined, old?.role)
      ),
      !!old && buttons(button('移除关联', s.action({ ...change, remove: true })))
    )
  }
  if (p.step === 'facet') {
    return frame(
      s,
      '片段可见范围',
      note('人物片段只供所选人物取材。叙述片段不写入人物记忆。'),
      ...pages(
        s,
        p,
        h.present,
        (id) =>
          row(
            who(id),
            '选择感官',
            s.goto({ kind: 'stage', step: 'sense', ...point(points.length), viewer: id })
          ),
        '本场没有在场人物。'
      ),
      buttons(
        ...(['external', 'narrator', 'global'] as const).map((scope) =>
          button(
            perspectiveNames[scope],
            s.goto({ kind: 'stage', step: 'word', ...point(points.length), scope })
          )
        )
      )
    )
  }
  if (p.step === 'sense')
    return frame(
      s,
      '选择感官',
      list(
        (Object.keys(senses) as (keyof typeof senses)[]).map((via) =>
          row(senses[via], undefined, s.goto({ ...p, step: 'word', via }))
        )
      )
    )
  if (p.step === 'word') {
    const target = { ...point(p.pos), scope: p.scope, viewer: p.viewer, via: p.via }
    const old = points[p.pos],
      { part, total } = textSlice(old?.text ?? '', p.chunk)
    return frame(
      s,
      '可取材片段',
      caption(p.viewer ? who(p.viewer) + ' · ' + senses[p.via!] : perspectiveNames[p.scope!]),
      note('只填允许取材的内容。普通片段可改写，逐字片段必须保留整句台词。'),
      ...chunks(s, p, total),
      form(
        s.action({ op: 'stage', step: 'word', ...target, chunk: p.chunk }),
        '暂存片段',
        field(s.path('text'), '感知内容', 760, true, undefined, part)
      ),
      buttons(
        step.kind === 'dialogue' &&
          button('使用整句原话', s.action({ op: 'stage', step: 'verbatim', ...target })),
        step.kind === 'dialogue' && !!step.actor && !!p.viewer && p.via === 'hearing' &&
          button(
            '整句原话 · 标明' + speechLabels[p.viewer === step.actor ? 'pov' : 'other'],
            s.action({ op: 'stage', step: 'verbatim', ...target, markSpeaker: true })
          ),
        !!old && button('移除片段', s.action({ op: 'stage', step: 'remove', ...point(p.pos) }))
      )
    )
  }
  throw Error('请重新选择步骤')
}
function buttonRow(s: Screen) {
  return buttons(button('回到现场', s.goto(main)))
}

function save(f: Flow, edit: StageEdit, draft: boolean) {
  const head = current(f)
  const { original, beat: b } = edit
  const h = b.history
  const gaps = sceneProblems(edit, scriptIndex(head))
  if (!draft && gaps.length) throw Error(gaps[0])
  const parsed = beatSchema.parse({ ...b, history: { ...h, stage: draft ? 'draft' : undefined } })
  const { version, ...next } = parsed
  const label = (draft ? '现场阶段稿' : '修订现场') + ' · ' + (b.title ?? b.id)
  const submit = adaptations(f, b.id).length ? productionStep : proposeProduction
  // Retain version-checked, step-only edits where no other field changed.
  if (original?.history?.kind === 'scene' && parsed.history?.kind === 'scene') {
    const prior = original.history.steps ?? []
    const steps = parsed.history.steps ?? []
    const sameMeta =
      JSON.stringify({ ...original, history: { ...original.history, steps: [] } }) ===
      JSON.stringify({ ...parsed, history: { ...parsed.history, steps: [] } })
    if (sameMeta && steps.length === prior.length && steps.every((x, i) => x.id === prior[i].id)) {
      const changes = steps.flatMap((x, i) =>
        JSON.stringify(x) === JSON.stringify(prior[i])
          ? []
          : [{ op: 'beat.step', id: b.id, version, step: x.id, replace: x }]
      )
      if (!changes.length) throw Error('现场尚无改动')
      if (changes.length <= 20) return submit(f, label, changes)
    }
  }
  return submit(f, label, [{ op: 'beat.put', ...next }])
}
export function stageAction(f: Flow, c: StageCommand) {
  if (c.step === 'open') return begin(f, c)
  const edit = f.edits.stage
  if (!edit) throw Error('暂存内容已清除，请重新打开')
  const { beat: b } = edit,
    h = b.history
  if (c.step === 'save') return save(f, edit, c.draft)
  if (c.step === 'new') {
    const fields = {
      title: f.read('title', 110, true),
      intent: f.read('intent', 155, true),
      choice: f.read('choice', 155, true),
      stakes: f.read('stakes', 155, true),
      trigger: f.read('trigger', 155) || undefined
    }
    Object.assign(b, fields)
    return f.go(main)
  }
  if (c.step === 'setting') {
    const order = f.read('order', 8)
    const fields = {
      act: f.read('act', 80, true),
      order: order ? integer(order, 0, 99999999, 0) : undefined,
      heading: f.read('heading', 150, true),
      start: f.read('start', 255, true),
      end: f.read('end', 255, true)
    }
    Object.assign(h, fields)
    return f.go(main)
  }
  if (c.step === 'meta') {
    const { key } = c
    const value = replaceSlice(
      textOf(edit, key) ?? '',
      c.chunk,
      f.read('value', Math.min(limit(key), 760), true, true),
      limit(key)
    )
    if (key in basic) b[key as keyof typeof basic] = value
    else h[key as keyof typeof setting] = value
    return f.go(details)
  }
  if ('id' in c) {
    const { step, id } = c
    if (step === 'place') {
      b.place = id || undefined
      return f.go(main)
    }
    if (step === 'present') {
      const next = toggleItem(h.present, id)
      if (next.length > 80) throw Error('在场人物至多 80 位')
      if (!next.includes(id) && h.steps.some((x) => x.actor === id || x.facets?.some((v) => v.viewer === id)))
        throw Error('请先处理此人的现场步骤和感知')
      h.present = next
    } else {
      const next = toggleItem(b[step], id)
      if (!next.length || next.length > (step === 'threads' ? 8 : 12))
        throw Error('请至少保留一项，并核对选择数量')
      if (step === 'sources') {
        const previous = b.sources
        if (!next.includes(id) && h.steps.some((x) => (x.source ?? previous[0]) === id))
          throw Error('已有步骤使用该来源')
        if (previous.length === 1) for (const entry of h.steps) entry.source ??= previous[0]
      }
      b[step] = next
    }
    return f.go({ kind: 'stage', step })
  }
  const at = c.index
  const x = h.steps[at]
  if (c.step === 'write') {
    if (!x && h.steps.length >= 256) throw Error('请另开一场')
    const text = replaceSlice(x?.text ?? '', c.chunk, f.read('text', 760, true, true), 1200)
    if (x?.facets?.some((v) => v.verbatim) && x.text !== text) throw Error('请先核对并移除旧的逐字片段')
    h.steps[at] = { ...x, id: x?.id ?? randomUUID(), text, kind: c.kindOf, source: c.source, actor: c.actor }
    refresh(edit)
    return f.go(item(at))
  }
  if (!x) throw Error('请重新选择步骤')
  if (c.step === 'delete') {
    h.steps.splice(at, 1)
    refresh(edit)
    return f.go({ kind: 'stage', step: 'steps' })
  }
  if (c.step === 'up' || c.step === 'down') {
    const to = at + (c.step === 'up' ? -1 : 1)
    h.steps.splice(at, 1)
    h.steps.splice(to, 0, x)
    return f.go({ kind: 'stage', step: 'steps' })
  }
  if (c.step === 'pin') {
    const ref = x.source ?? b.sources[0]
    x.outcome = x.outcome ? undefined : current(f).events.find((y) => y.id === ref.slice(6))?.status
  }
  if (c.step === 'link') {
    const rest = (x.links ?? []).filter((v) => v.ref !== c.ref)
    if (!c.remove) rest.push({ ref: c.ref, role: f.read('role', 200, true) })
    if (rest.length > 12) throw Error('每步至多关联 12 个对象')
    x.links = rest.length ? rest : undefined
  }
  if (c.step === 'remove') x.facets?.splice(c.pos, 1)
  if (c.step === 'verbatim' || c.step === 'word') {
    const points = (x.facets ??= [])
    if (c.pos >= 16) throw Error('每步至多 16 个片段')
    const old = points[c.pos]
    const value =
      c.step === 'verbatim'
        ? x.text
        : replaceSlice(old?.text ?? '', c.chunk, f.read('text', 760, true, true), 1200)
    points[c.pos] = {
      id: old?.id ?? randomUUID(),
      text: value,
      viewer: c.viewer,
      via: c.via,
      scope: c.scope,
      ...(old?.pace && { pace: old.pace }),
      ...(old?.transition && { transition: old.transition }),
      ...(c.step === 'verbatim' && c.markSpeaker && { spokenBy: x.actor === c.viewer ? 'pov' : 'other' }),
      ...(c.step === 'verbatim' && { verbatim: true as const })
    }
  }
  return f.go(item(at))
}
