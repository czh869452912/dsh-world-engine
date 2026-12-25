import type { View } from '../knowledge/graph.js'
import { sourceId } from '../project/evidence.js'
import { stepsOf } from '../project/history.js'
import { usageEvidence } from '../project/historyReview.js'
import { pointOfView, type AuthorSettings } from '../project/preferences.js'
import { sceneOrder } from '../project/sceneOrder.js'

// Only a newly resolved main scene can trigger adaptation. A historical
// backfill, a private scene, a note or a future plan grants no permission.
// A plan that merely lists six scenes proves nothing about the final text.
export function manuscriptFollow(before: View, after: View, settings?: AuthorSettings) {
  if (!settings?.follow) return
  const prior = new Set(before.events.map((e) => e.id))
  const at = new Map(after.events.map((e) => [e.id, e.at]))
  const scenes = sceneOrder(
    (after.project.beats ?? []).filter(
      (b) =>
        b.history?.kind === 'scene' &&
        !b.history.stage &&
        b.threads.includes('正文') &&
        b.sources.every((s) => at.has(sourceId(s))) &&
        b.sources.some((s) => !prior.has(sourceId(s)))
    ),
    (s) => at.get(sourceId(s))!
  )
  if (!scenes.length) return
  const { pov, view } = pointOfView(settings)
  const work = after.project.works?.find((w) => w.id === 'main')
  const covered = new Set<string>()
  const pages = new Map(after.project.passages.map((p) => [p.id, p]))
  const planned = new Map<string, NonNullable<typeof work>['units'][number]>()
  for (const unit of work?.units ?? []) {
    if (unit.pov !== pov || unit.view !== view) continue
    for (const pick of unit.picks ?? []) planned.set(pick.beat, unit)
    for (const link of usageEvidence(after.project, work!, unit, pages))
      if (link.active && link.page && link.reference) covered.add(link.reference.beat)
  }
  const missing = scenes.filter(({ beat }) => !covered.has(beat.id))
  const status = {
    ...pointOfView(settings),
    total: scenes.length,
    remaining: missing.length,
    missing: missing.slice(0, 8).map(({ beat }) => beat.id)
  }
  if (!missing.length) return status
  const { beat } = missing[0]
  const existing = planned.get(beat.id)
  if (existing)
    return {
      ...status,
      unit: existing.id,
      next:
        '沿用最新 draft，用 world_read({draft,scene:{unit:"' +
        existing.id +
        '"}}) 核对可见材料。' +
        (existing.result && !existing.result.draft
          ? '若原文已写到此场，用 work.write 补齐 uses。否则按取材重写。'
          : '用 work.write 写完整主手稿。') +
        '每个新增明线现场都要在 uses 里定位实际采用的片段，pick 从 0、row 从 1 计，quote 为该段原句。'
    }
  const picks = stepsOf(beat).flatMap((step) =>
    (step.facets ?? [])
      .filter((f) => (pov ? f.viewer === pov : f.scope === view))
      .map((f) => ({ beat: beat.id, step: step.id, facet: f.id }))
  )
  if (!picks.length)
    return {
      ...status,
      beat: beat.id,
      next:
        '先用 world_read({script:true,beat,draft}) 读取缺少取材的现场，以 beat.step 保留步骤并补足 ' +
        (pov ? 'viewer 和实际感官 via' : 'scope:' + view) +
        ' 的独立 facets。不得扩大知情范围，不能代入未在场的人物。'
    }
  const taken = new Set(work?.units.map((u) => u.id))
  let number = taken.size + 1
  while (taken.has('scene-' + number)) number++
  return {
    ...status,
    plan: {
      op: 'work.plan',
      unit: 'scene-' + number,
      beats: [beat.id],
      ...pointOfView(settings),
      picks: picks.slice(0, 12),
      goal: '通过可见细节展开这一场',
      stop: '到达本场最后一个可披露的动作或回应'
    },
    next: '按 plan 建议选材，可合并相邻场次，沿用最新 draft。核对简报后 work.write 写完整主手稿和逐场 uses，勿透露未授权内容。'
  }
}
