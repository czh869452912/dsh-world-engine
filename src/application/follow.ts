import { digest } from '../project/digest.js'
import type { View } from '../knowledge/graph.js'
import { sourceId } from '../project/evidence.js'
import { stepsOf } from '../project/history.js'
import { usageEvidence } from '../project/historyReview.js'
import type { Beat, Unit, Work } from '../project/model.js'
import { activeViews, pointOfView, type AuthorSettings } from '../project/preferences.js'
import { sceneOrder } from '../project/sceneOrder.js'

// Use immutable work ids for storage. Selecting another primary changes
// reading defaults and dispatch priority without moving a single paragraph.
export function followTargets(settings: AuthorSettings) {
  return activeViews(settings).map((v) => ({
    work: v.work,
    ...pointOfView(v),
    ...(v.includeSide && { includeSide: true }),
    ...(v.isolated && { isolated: true }),
    ...(v.range && { since: v.since })
  }))
}
type Target = ReturnType<typeof followTargets>[number]
type Scene = { beat: Beat; at: number; order: number; past: boolean }
type Plan = {
  op: 'work.plan'
  work?: string
  unit: string
  beats: string[]
  before?: string
  pov?: string
  view?: 'external' | 'narrator' | 'global'
  picks: NonNullable<Unit['picks']>
  goal: string
  stop: string
}
type Volume = Target & { total: number; remaining: number; backlog: number }
type Follow = Volume & {
  volumes: Volume[]
  missing: string[]
  beat?: string
  unit?: string
  plan?: Plan
  next?: string
  checkPerceptions?: { pov: string; unmarked: number; available: number }[]
  profile?: { op: 'work.profile'; work: string; title: string; module: 'novel' }
  isolated?: boolean
  order?: { op: 'work.order'; work: string; unit: string; before: string }
}

const dispatchView =
  '使用 world_edit({draft,writeView:true,changes:[]}) 调用独立视角子智能体。每次完成一场，沿用最新 draft。'
const matches = (u: Unit, t: Target) => u.pov === t.pov && u.view === t.view
function eligible(b: Beat, t: Target) {
  if (!t.includeSide && !b.threads.includes('正文')) return false
  return !t.pov || (b.history?.kind === 'scene' && !!b.history.present?.includes(t.pov))
}
function coverage(
  v: View,
  w: Work | undefined,
  t: Target,
  pages: Map<string, View['project']['passages'][number]>,
  priorMain?: Set<string>
) {
  const covered = new Set<string>()
  const planned = new Map<string, Unit>()
  for (const u of w?.units ?? []) {
    const selected = matches(u, t)
    if (selected) for (const p of u.picks ?? []) planned.set(p.beat, u)
    if (!selected && !priorMain?.has(u.id)) continue
    for (const link of usageEvidence(v.project, w!, u, pages))
      if (link.active && link.reference) covered.add(link.reference.beat)
  }
  return { covered, planned }
}

function touchpoint(w: Work | undefined, ranks: Map<string, number>, position: number, skip?: Unit) {
  // A newly recovered scene goes just before the first later scene, even
  // when its chapter already contains dozens of accepted paragraphs.
  return w?.units.find((u) => u !== skip && u.beats.some((b) => (ranks.get(b) ?? -1) > position))
}

function materials(beat: Beat, target: Target) {
  return stepsOf(beat).flatMap((step) =>
    (step.facets ?? [])
      .filter((f) =>
        target.pov ? f.viewer === target.pov : target.view === 'global' || f.scope === target.view
      )
      .map((f) => ({ beat: beat.id, step: step.id, facet: f.id }))
  )
}
function nextPlan(s: Scene, target: Target, work: Work | undefined, before?: Unit): Plan | undefined {
  const { beat } = s
  const picks = materials(beat, target)
  if (!picks.length) return
  const taken = new Set(work?.units.map((u) => u.id))
  let number = taken.size + 1
  while (taken.has('scene-' + number)) number++
  return {
    op: 'work.plan',
    ...(target.work !== 'main' && { work: target.work }),
    unit: 'scene-' + number,
    beats: [beat.id],
    ...(before && { before: before.id }),
    ...(target.pov ? { pov: target.pov } : { view: target.view }),
    picks:
      picks.length <= 64
        ? picks
        : Array.from({ length: 64 }, (_, i) => picks[Math.round(((picks.length - 1) * i) / 63)]),
    goal: '通过可见细节展开这一场',
    stop: '到达本场最后一个可披露的动作或回应'
  }
}

// Scan across the accepted boundary only on actual progression or an
// explicit catch-up. Settings changes and unrelated edits never start work.
export function manuscriptFollow(
  before: View,
  after: View,
  settings?: AuthorSettings,
  catchUp = false
): Follow | undefined {
  if (!settings?.follow) return
  const prior = new Set(before.events.map((e) => e.id))
  const existing = new Set(
    before.project.beats?.filter((b) => b.history?.kind === 'scene' && !b.history.stage).map((b) => b.id)
  )
  const at = new Map(after.events.map((e) => [e.id, e.at]))
  const all = sceneOrder(
    (after.project.beats ?? []).filter(
      (b) => b.history?.kind === 'scene' && !b.history.stage && b.sources.every((s) => at.has(sourceId(s)))
    ),
    (s) => at.get(sourceId(s))!
  ).map(({ beat, at }, order) => ({
    beat,
    at,
    order,
    past: existing.has(beat.id) && beat.sources.every((s) => prior.has(sourceId(s)))
  }))
  if (!catchUp && !all.some((s) => !s.past && s.beat.sources.some((ref) => !prior.has(sourceId(ref))))) return
  const ranks = new Map(all.map((s) => [s.beat.id, s.order]))
  const pages = new Map(after.project.passages.map((p) => [p.id, p]))
  const works = new Map(after.project.works?.map((w) => [w.id, w]))
  const priorMain = new Set(
    before.project.works
      ?.find((w) => w.id === 'main')
      ?.units.filter((u) => u.result)
      .map((u) => u.id)
  )
  const queue = followTargets(settings).map((target) => {
    const work = works.get(target.work)
    const scenes = all.filter(
      (s) => (target.since === undefined || s.at > target.since) && eligible(s.beat, target)
    )
    const { covered, planned } = coverage(
      after,
      work,
      target,
      pages,
      target.work === 'main' ? priorMain : undefined
    )
    const missing = scenes.filter((s) => !covered.has(s.beat.id))
    const volume = {
      ...target,
      total: scenes.length,
      remaining: missing.length,
      backlog: missing.filter((s) => s.past).length
    }
    return { volume, work, target, planned, missing, scenes }
  })
  if (!queue.length) return
  const volumes = queue.map((q) => q.volume)
  const firstScene = queue
    .slice()
    .sort((a, b) => (a.missing[0]?.order ?? Infinity) - (b.missing[0]?.order ?? Infinity))[0]
  const current = firstScene.missing[0]?.beat
  // Check all perspectives on the same scene before dispatching even the
  // primary. A later addition would change a sibling's source version.
  const pending = current
    ? queue.filter((q) => q.missing[0]?.beat === current && !q.planned.has(current.id))
    : []
  const active = pending.find((q) => !materials(current!, q.target).length) ?? firstScene
  const { target, missing, planned, work } = active
  const status: Follow = {
    ...target,
    total: volumes.reduce((n, v) => n + v.total, 0),
    remaining: volumes.reduce((n, v) => n + v.remaining, 0),
    backlog: volumes.reduce((n, v) => n + v.backlog, 0),
    volumes,
    missing: missing.slice(0, 8).map((s) => s.beat.id)
  }
  if (!status.total) return
  // Preserve intentional existing cuts, but a newly filled hole must not
  // silently become a flashback at the end of the manuscript.
  for (const q of queue) {
    if (!q.work) continue
    const priorIds = new Set(
      before.project.works
        ?.find((w) => w.id === q.work!.id)
        ?.units.filter((u) => u.result)
        .map((u) => u.id)
    )
    const filled = new Set(q.scenes.filter((s) => s.past).map((s) => s.beat.id))
    let last: { unit: string; rank: number } | undefined
    for (const u of q.work.units) {
      if (!u.result) continue
      const rank = Math.min(...u.beats.map((b) => ranks.get(b) ?? Infinity))
      if (!Number.isFinite(rank)) continue
      if (last && last.rank > rank && !priorIds.has(u.id) && u.beats.some((b) => filled.has(b))) {
        return {
          ...status,
          order: {
            op: 'work.order',
            work: q.work.id,
            unit: u.id,
            before: touchpoint(q.work, ranks, rank, u)!.id
          },
          next: '补写的旧场排在了后文之后。用 order 建议把新场移到后文之前，保留原文顺序。'
        }
      }
      if (!last || rank > last.rank) last = { unit: u.id, rank }
    }
  }
  if (!missing.length) return status
  const first = missing[0]
  const beat = first.beat.id
  status.beat = beat
  const check = pending.flatMap(({ target }) => {
    if (!target.pov) return []
    const unmarked = stepsOf(first.beat).filter(
      (s) => s.actor === target.pov && !s.facets?.some((f) => f.viewer === target.pov)
    ).length
    return unmarked ? [{ pov: target.pov, unmarked, available: materials(first.beat, target).length }] : []
  })
  if (check.length) status.checkPerceptions = check
  const reminder = check.length
    ? '先核对 checkPerceptions。本人的动作或对白还有未标感知的步骤。读本场并用 beat.step 补足本人确能感知的细节、原话与回应，保留原步骤和已有片段。充分取材后再写稿。'
    : ''
  const existingPlan = planned.get(beat)
  if (existingPlan) {
    // An accepted single-scene plan already has a pinned selection. Resume
    // that selection without re-planning, or importing any of its free text.
    if (
      target.isolated &&
      !existingPlan.result &&
      existingPlan.picks?.length &&
      existingPlan.beats.length === 1 &&
      existingPlan.beats[0] === beat &&
      existingPlan.picks.every((p) => p.beat === beat) &&
      !existingPlan.reports?.length &&
      existingPlan.tellingAt === undefined &&
      (existingPlan.at ?? first.at) === first.at
    ) {
      return {
        ...status,
        unit: existingPlan.id,
        plan: {
          op: 'work.plan',
          work: target.work,
          unit: existingPlan.id,
          beats: [beat],
          picks: existingPlan.picks,
          goal: '沿用本场已选取材',
          stop: '本场最后一个可感知的变化'
        },
        next: reminder + '沿用原编排。' + dispatchView
      }
    }
    if (target.isolated && (!existingPlan.result || existingPlan.result.draft))
      return {
        ...status,
        unit: existingPlan.id,
        next: '已有跨场、转述或阶段编排，请先在原作品中核对并完成该场。独立跟随不会替换原稿。可用 hold 暂停等待作者。'
      }
    const ref = JSON.stringify({ work: target.work, unit: existingPlan.id })
    return {
      ...status,
      unit: existingPlan.id,
      next:
        '用 world_read({draft,scene:' +
        ref +
        '}) 核对本卷材料。' +
        (existingPlan.result && !existingPlan.result.draft
          ? '若原文已写到此场，用 work.write 在保留原引用的基础上补齐 uses，勿重写已有段落。'
          : '用 work.write 为本卷写完整正文。') +
        '每场 uses 定位实际采用的片段，pick 从 0、row 从 1 计，quote 为该段原句。'
    }
  }
  const plan = nextPlan(first, target, work, touchpoint(work, ranks, first.order))
  if (!plan)
    return {
      ...status,
      next:
        '先用 world_read({script:true,beat,draft}) 读取缺少取材的现场，以 beat.step 保留步骤并补足 ' +
        (target.pov ? 'viewer 和实际感官 via' : 'scope:' + target.view) +
        ' 的独立 facets。不得扩大知情范围，不能代入未在场的人物。'
    }
  const title = settings.views?.find((v) => v.work === target.work)?.title
  if (!work && (target.work !== 'main' || title)) {
    const name = after.project.entities?.find((e) => e.kind === 'character' && e.id === target.pov)?.name
    status.profile = {
      op: 'work.profile',
      work: target.work,
      module: 'novel',
      title: title ?? (name ?? target.pov ?? '视角').slice(0, 190) + ' · 手稿'
    }
  }
  return {
    ...status,
    plan,
    next:
      reminder +
      (first.past ? '先补最早的缺场，保留已有手稿。' : '') +
      (target.isolated
        ? dispatchView
        : (status.profile ? '先按 profile 建立本卷。' : '') +
          '按 plan 编排，可合并相邻场。保留 before 的插入位置，沿用最新 draft。核对简报后 work.write 写完整正文和逐场 uses。')
  }
}

// Permit only new pages attached to an eligible historical unit. Existing
// pages must still compare byte-for-byte in the original relative order.
export function insertionPages(before: View, after: View, settings?: AuthorSettings) {
  const allowed = new Set<string>()
  if (!settings?.follow) return allowed
  const main = followTargets(settings).find((t) => t.work === 'main')
  if (!main || main.since === before.through) return allowed
  const old = new Map(before.project.beats?.map((b) => [b.id, b]))
  const times = new Map(before.events.map((e) => [e.id, e.at]))
  const original = new Set(
    before.project.works
      ?.find((w) => w.id === 'main')
      ?.units.filter((u) => u.result)
      .map((u) => u.id)
  )
  for (const u of after.project.works?.find((w) => w.id === 'main')?.units ?? []) {
    if (!matches(u, main) || original.has(u.id) || !u.picks?.length) continue
    if (
      !u.beats.every((id) => {
        const b = old.get(id)
        return (
          b &&
          b.history?.kind === 'scene' &&
          !b.history.stage &&
          eligible(b, main) &&
          u.picks!.some((p) => p.beat === id) &&
          b.sources.every((s) => times.has(sourceId(s))) &&
          (main.since === undefined ||
            Math.max(...b.sources.map((s) => times.get(sourceId(s))!)) > main.since)
        )
      })
    )
      continue
    for (const id of u.result?.pages ?? []) allowed.add(id)
  }
  return allowed
}

// A catch-up request grants adaptation, not another turn of world history.
// New perceptions may be attached to a recorded step; its original action
// and already authorized perceptions must stay intact.
export function checkCatchUp(
  before: View,
  after: View,
  settings: AuthorSettings,
  ops: { op: string; [key: string]: unknown }[]
) {
  const targets = followTargets(settings)
  const shares = new Set(targets.map((t) => t.work))
  const old = new Map(before.project.beats?.map((b) => [b.id, b]))
  const current = new Map(after.project.beats?.map((b) => [b.id, b]))
  for (const op of ops) {
    if (op.op === 'beat.step') {
      const prior = old.get(String(op.id))
      const latest = current.get(String(op.id))
      const a = prior && stepsOf(prior).find((s) => s.id === op.step)
      const b = latest && stepsOf(latest).find((s) => s.id === op.step)
      if (
        !a ||
        !b ||
        op.before ||
        op.remove ||
        digest({ ...a, facets: undefined }) !== digest({ ...b, facets: undefined }) ||
        a.facets?.some((f) => !b.facets?.some((g) => digest(f) === digest(g))) ||
        b.facets?.some(
          (f) =>
            !a.facets?.some((g) => digest(f) === digest(g)) &&
            !targets.some((t) => (t.pov ? f.viewer === t.pov : f.scope === t.view))
        )
      )
        throw Error('补写只能给原步骤补充所选视角的新感知，须保留经过和已有片段。')
      continue
    }
    if (
      !['work.plan', 'work.write', 'work.order', 'work.profile', 'work.bind'].includes(op.op) ||
      !shares.has(String(op.work ?? 'main'))
    )
      throw Error('补写任务只能补齐所选手稿，不能推进时间、改写设定或其他作品。')
    if (op.op === 'work.profile' && before.project.works?.some((w) => w.id === (op.work ?? 'main')))
      throw Error('补写期间请保留原作品和文风。')
  }
  if (after.through !== before.through || digest(after.events) !== digest(before.events))
    throw Error('补写不能改变世界时间和事件。')
}

export function protectVolumes(before: View, after: View) {
  const current = new Map(after.project.works?.map((w) => [w.id, w]))
  for (const w of before.project.works ?? []) {
    if (!w.prose || w.id === 'main') continue
    const units = w.units.filter((u) => u.result?.blocks && !u.result.draft)
    if (!units.length) continue
    const original = new Set(units.map((u) => u.id))
    const next = current.get(w.id)?.units.filter((u) => original.has(u.id))
    if (
      units.some((u, i) => {
        const n = next?.[i]
        return (
          !n ||
          n.id !== u.id ||
          n.pov !== u.pov ||
          n.view !== u.view ||
          n.result?.draft ||
          digest(n.result?.blocks ?? []) !== digest(u.result!.blocks)
        )
      })
    )
      throw Error('跟随时不能改动原手稿的正文、顺序或视角 · ' + w.title + '。改写请另建普通草稿。')
  }
}
