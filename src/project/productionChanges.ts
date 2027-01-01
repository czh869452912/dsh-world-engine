import { perspectiveNames } from './preferences.js'
import { unitTitle } from './chronology.js'
import type { Project, Unit, Work, Beat } from './model.js'
import type { Blocks } from '../services/outputs.js'
import { stepsOf, storyText, pickKey, quoteLabel, senses } from './history.js'
import { usageEvidence } from './historyReview.js'
import { quotationLocations } from './retainedQuotes.js'
import { matchesPages } from './script.js'

// Author-only comparison. Never include these rows in a writer or POV read.
export type ProductionChange = {
  kind: 'beat' | 'decision' | 'work' | 'unit' | 'use' | 'report'
  work?: string
  unit?: string
  scene?: string
  position?: number
  beat?: string
  step?: string
  facet?: string
  title?: string
  row?: number
  page?: string
  shot?: string
  quote?: string
  location?: {
    state: 'same' | 'moved' | 'missing' | 'multiple'
    useIndex?: number
    position?: number
    unit?: string
    page?: string
    row?: number
    shot?: string
  }
  removal?: 'plan' | 'result' | 'unbind'
  publication?: 'publish' | 'withdraw' | 'draft'
  from?: number
  to?: number
  before?: string
  after?: string
}

export const lostDisclosure = (row: ProductionChange) =>
  (row.kind === 'use' || row.kind === 'report') && row.before === '有效'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const excerpt = (s: string) => (s.length > 180 ? s.slice(0, 179).replace(/[\uD800-\uDBFF]$/, '') + '…' : s)
type Block = Blocks[number]
const fields: [string, (b: Block) => unknown][] = [
  ['镜号', (b) => b.shot?.id],
  ['景别', (b) => b.shot?.framing],
  ['机位', (b) => b.shot?.camera],
  ['调度', (b) => b.shot?.blocking],
  ['镜内动作', (b) => b.text],
  ['声音', (b) => b.caption],
  ['对白', (b) => b.shot?.dialogue],
  ['关键姿势', (b) => b.shot?.poses],
  ['衔接', (b) => b.shot?.cut],
  ['指定动作', (b) => b.covers],
  ['时长（秒）', (b) => b.seconds],
  ['剧本格式', (b) => b.part]
]
export const blockChanges = (a: Block, b: Block) => fields.filter(([, pick]) => !same(pick(a), pick(b)))

function preview(block: Block | undefined, other?: Block) {
  if (!block) return '—'
  if (!other || block.text !== other.text) return block.text
  const changed = blockChanges(block, other)[0]
  if (!changed) return block.text
  const [field, read] = changed
  const value = read(block)
  const title = field === '声音' && !block.shot ? '配文' : field
  return title + ' · ' + (typeof value === 'string' ? value : (JSON.stringify(value) ?? '无'))
}

// Inserting a paragraph before a chapter does not move every other paragraph.
export function moves<T extends { id: string }>(a: T[], b: T[]) {
  const old = new Map(a.map((v, i) => [v.id, i + 1]))
  const next = new Set(b.map((v) => v.id))
  const common = a.filter((v) => next.has(v.id))
  const result = new Map<string, { from: number; to: number }>()
  let rank = 0
  b.forEach((v, i) => {
    const from = old.get(v.id)
    if (from && common[rank++].id !== v.id) result.set(v.id, { from, to: i + 1 })
  })
  return result
}

function pairs<T>(a: T[], b: T[], key: (item: T) => string, visit: (left?: T, right?: T) => void) {
  const earlier = new Map(a.map((v) => [key(v), v]))
  for (const v of b) {
    const id = key(v)
    visit(earlier.get(id), v)
    earlier.delete(id)
  }
  for (const v of earlier.values()) visit(v)
}

const byId = (item: { id: string }) => item.id
// A metadata-only edit can leave the visible sentence unchanged. Give the
// comparison a meaningful pair instead of displaying the same text twice.
function changedField<T extends object>(a: T, b: T, labels: Partial<Record<keyof T, string>>) {
  for (const k of Object.keys(labels) as (keyof T)[]) {
    if (same(a[k], b[k])) continue
    const v = a[k]
    return labels[k] + ' · ' + (typeof v === 'string' ? v : (JSON.stringify(v) ?? '无'))
  }
}
function planText(a?: Unit, b?: Unit) {
  if (!a || !b) return
  return changedField(a, b, {
    goal: '目标',
    pov: '视角人物',
    view: '叙述范围',
    at: '现场时刻',
    tellingAt: '讲述时刻',
    entry: '入场',
    beats: '取材节点',
    picks: '取材片段',
    requires: '前置披露',
    reports: '消息',
    show: '作者提示',
    direction: '写法',
    stop: '停笔处',
    spec: '交付规格'
  })
}
function beatText(b: Beat | undefined, other?: Beat) {
  if (!b) return
  const history = b.history
  const state = history?.stage ? '阶段稿' : history?.kind === 'scene' ? '完整现场' : history ? '简记' : '节点'
  const step = other && stepsOf(b).find((s, i) => !same(s, stepsOf(other)[i]))
  const prior = other && step && stepsOf(other).find((s) => s.id === step.id)
  const facet = prior && step?.facets?.find((f, i) => !same(f, prior.facets?.[i]))
  let text: string | undefined
  if (step) {
    if (!prior || step.text !== prior.text) text = step.text
    else if (facet) {
      const scope = facet.via ? senses[facet.via] : perspectiveNames[facet.scope!]
      text = [
        '片段 ' + facet.id,
        facet.viewer,
        scope,
        quoteLabel(facet),
        facet.pace && { linger: '展开', brief: '略写' }[facet.pace],
        facet.transition && { continue: '接上', cut: '跳切', return: '回到此线' }[facet.transition],
        facet.text
      ]
        .filter(Boolean)
        .join(' · ')
    } else
      text =
        changedField(step, prior, {
          actor: '行动者',
          links: '步骤关联',
          source: '事件来源',
          outcome: '结果',
          changes: '实际变化',
          facts: '现场事实',
          kind: '步骤类型'
        }) ?? step.text
  }
  if (!text && history?.kind === 'scene' && other?.history?.kind === 'scene')
    text = changedField(history, other.history, {
      heading: '场头',
      present: '在场者',
      start: '开场',
      end: '收场',
      silent: '无对白'
    })
  if (!text && other)
    text = changedField(b, other, {
      intent: '意图',
      choice: '选择',
      stakes: '代价',
      title: '标题',
      trigger: '起因',
      place: '地点',
      threads: '故事线',
      cast: '人物',
      sources: '事件来源',
      turn: '立场变化'
    })
  text ??= storyText(b)
  return excerpt(
    [state, history?.act, history?.order, step?.id, text].filter((x) => x !== undefined).join(' · ')
  )
}

function side(p: Project) {
  const beats = new Map(p.beats?.map((b) => [b.id, b]))
  const positions = new Map(p.passages.map((page, i) => [page.id, i + 1]))
  const pages = new Map(p.passages.map((page) => [page.id, page]))
  const versions = new Map(p.passages.map((page) => [page.id, page.version]))
  const units = (w?: Work) => w?.units ?? []
  function content(u?: Unit): Blocks {
    return u?.result?.blocks ?? u?.result?.pages?.map((id) => ({ text: pages.get(id)?.text ?? '' })) ?? []
  }
  function links(w?: Work, u?: Unit) {
    return w && u ? usageEvidence(p, w, u, pages) : []
  }
  function reports(u?: Unit) {
    if (!u) return []
    const active = !u.result?.draft && matchesPages(u, versions)
    return (u.result?.disclosed ?? []).flatMap((i) => {
      const r = u.reports?.[i]
      return r ? [{ id: JSON.stringify([r.source, r.index]), label: r.source + ' / ' + r.index, active }] : []
    })
  }
  return { units, content, links, reports, versions, beats, positions }
}

type Link = ReturnType<typeof usageEvidence>[number]
const linkId = (e: Link) =>
  JSON.stringify([e.reference && pickKey(e.reference), e.page, e.shot, e.link.row, e.link.quote])
const useState = (e?: Link) =>
  !e ? undefined : e.active ? '有效' : e.expired || !e.located ? '失效' : '阶段稿'
const label = (u: Unit | undefined, text?: string) =>
  u && excerpt([!u.result ? '未写' : u.result.draft ? '阶段稿' : '正式稿', text ?? u.goal].join(' · '))
function profile(w?: Work) {
  if (!w) return
  const { units, ...meta } = w
  return meta
}

export function productionChanges(a: Project, b: Project) {
  const rows: ProductionChange[] = []
  let locate: ReturnType<typeof quotationLocations> | undefined
  pairs(a.beats ?? [], b.beats ?? [], byId, (left, right) => {
    if (same(left, right)) return
    const beat = right ?? left!
    rows.push({
      kind: 'beat',
      beat: beat.id,
      title: beat.title,
      before: beatText(left, right),
      after: beatText(right, left)
    })
  })
  pairs(
    a.scriptDecisions ?? [],
    b.scriptDecisions ?? [],
    (d) => d.event,
    (left, right) => {
      if (!same(left, right))
        rows.push({
          kind: 'decision',
          title: (right ?? left!).event,
          before: left && left.status + ' · ' + left.reason,
          after: right && right.status + ' · ' + right.reason
        })
    }
  )
  if (!a.works?.length && !b.works?.length) return rows
  const old = side(a),
    next = side(b)
  pairs(a.works ?? [], b.works ?? [], byId, (l, r) => {
    const work = (r ?? l!).id
    const name = (w?: Work) => w && [w.title, w.module, w.style?.version].filter(Boolean).join(' · ')
    if (!same(profile(l), profile(r))) rows.push({ kind: 'work', work, before: name(l), after: name(r) })
    const order = moves(old.units(l), next.units(r))
    pairs(old.units(l), next.units(r), byId, (u, v) => {
      const unit = (v ?? u!).id
      const moved = order.get(unit)
      const first = old.content(u),
        second = next.content(v)
      let i = 0
      while (i < first.length && i < second.length && same(first[i], second[i])) i++
      const edited = i < first.length || i < second.length
      if (
        !edited &&
        !moved &&
        same(u, v) &&
        !v?.result?.pages?.some((id) => old.versions.get(id) !== next.versions.get(id))
      )
        return
      const scene = excerpt(unitTitle(v ?? u!, v ? next.beats : old.beats))
      pairs(old.links(l, u), next.links(r, v), linkId, (a, b) => {
        const before = useState(a),
          after = useState(b)
        if (before === after) return
        const { reference, page, shot, link } = b ?? a!
        rows.push({
          kind: 'use',
          work,
          unit,
          ...reference,
          scene,
          page,
          ...(page && { position: (b ? next : old).positions.get(page) }),
          shot,
          row: link.row,
          quote: excerpt(link.quote),
          ...(a?.located && !b?.active && { location: location(a, u) }),
          before,
          after
        })
      })
      pairs(old.reports(u), next.reports(v), byId, (a, b) => {
        if (a?.active === b?.active) return
        rows.push({
          kind: 'report',
          work,
          unit,
          scene,
          title: (b ?? a!).label,
          before: a && (a.active ? '有效' : '未披露'),
          after: b && (b.active ? '有效' : '未披露')
        })
      })
      const retained = u?.result?.pages?.every((id) => next.versions.has(id))
      const removal =
        !v && !u?.result ? 'plan' : u?.result && !v?.result ? (retained ? 'unbind' : 'result') : undefined
      const publication = v?.result?.draft
        ? u?.result && !u.result.draft
          ? 'withdraw'
          : 'draft'
        : u?.result?.draft && v?.result
          ? 'publish'
          : undefined
      rows.push({
        kind: 'unit',
        work,
        unit,
        scene,
        ...(edited &&
          work === 'main' && {
            position:
              (v?.result?.pages?.[i] && next.positions.get(v.result.pages[i])) ||
              (u?.result?.pages?.[i] && old.positions.get(u.result.pages[i])) ||
              undefined
          }),
        ...moved,
        ...(edited && { row: i + 1, shot: second[i]?.shot?.id ?? first[i]?.shot?.id }),
        removal,
        publication,
        before: label(u, edited ? preview(first[i], second[i]) : planText(u, v)),
        after: label(v, edited ? preview(second[i], first[i]) : planText(v, u))
      })
    })
  })
  return rows

  function location(e: Link, old?: Unit): ProductionChange['location'] {
    // Long quotations stay in the immutable baseline, never the receipt.
    const link = e.link.quote.length > 180 ? { useIndex: old?.result?.uses?.indexOf(e.link) } : {}
    const hits = (locate ??= quotationLocations(a, b))({
      work: e.work,
      unit: e.unit,
      page: e.page,
      ...e.link
    })
    if (hits.length !== 1) return { ...link, state: hits.length ? 'multiple' : 'missing' }
    const { page, position, shot, row, unit } = hits[0]
    const same = e.page ? page === e.page : e.shot ? e.shot === shot : e.link.row === row
    return { ...link, state: same ? 'same' : 'moved', page, position, shot, row, unit }
  }
}
