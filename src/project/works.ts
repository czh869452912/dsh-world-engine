import { assessDelivery } from './delivery.js'
import { filmMarkdown } from './film.js'
import type { Project, Unit, Work } from './model.js'
import type { View } from '../knowledge/graph.js'
import type { VisibleScene } from '../services/outputs.js'
import type { Registry } from '../services/registry.js'
import { readableBlocks, scriptIndex, unitById, unitSources, type ScriptIndex } from './script.js'
import { manuscriptMarkdown } from './markdown.js'
import { checkPrerequisites } from './historyReview.js'

// Keep this independent of the current style and later events. The saved result
// records its own style version. A new style never rewrites or invalidates old pages.
export function material(work: Work, unit: Unit, index: ScriptIndex, through: number) {
  const { beats, events, anchor, at, reports, facets } = unitSources(unit, index)
  if ((unit.tellingAt ?? at) > through) throw Error('这场戏的时刻尚未到达')
  const { result: _, version: planVersion, id, ...plan } = unit
  const basis = {
    work: work.id,
    module: work.module,
    moduleVersion: work.moduleVersion,
    unit: id,
    planVersion,
    plan,
    beats,
    events: events.map((e) => ({
      id: e.id,
      at: e.at,
      actor: e.actor,
      status: e.status,
      issues: e.issues,
      causes: e.causes,
      informedBy: e.informedBy,
      sets: e.sets,
      changes: index.evidence.get(e.id)?.changes.filter((d) => d.at <= at)
    })),
    reports
  }
  return { anchor, at, reports, basis, facets }
}

export function visibleScene(
  p: Project,
  work: Work,
  u: Unit,
  source: ReturnType<typeof material>
): VisibleScene {
  const { at, reports } = source
  const pov = p.entities?.find((e) => e.kind === 'character' && e.id === u.pov)?.name
  if (u.pov && !pov) throw Error('请登记视角人物档案')
  const style = work.style
  const voice = style?.voices?.find((v) => v.actor === u.pov)?.voice
  // Whitelist before cloning, formatting or limiting. Do not fall back to the
  // beat text, scene title, world facts, private goals, prior draft or raw message.
  const scene: VisibleScene = {
    at,
    pov,
    entry: u.entry,
    visible: [...source.facets.map((f) => f.facet.text), ...(u.show ?? [])],
    ...(u.tellingAt !== undefined && { tellingAt: u.tellingAt }),
    reports,
    goal: u.goal,
    stop: u.stop,
    direction: u.direction,
    ...(u.spec && { spec: u.spec }),
    ...(style && {
      style: { guide: style.guide, examples: style.examples?.slice(0, 2), avoid: style.avoid, voice }
    })
  }
  return structuredClone(scene)
}

export function writingBrief(
  v: View,
  registry: Registry,
  workId: string,
  id: string,
  index = scriptIndex(v)
) {
  const { work, unit } = unitById(v.project, workId, id)
  const module = registry.workModule(work.module, work.moduleVersion)
  checkPrerequisites(v.project, work, unit, index)
  const source = material(work, unit, index, v.through)
  const scene = visibleScene(v.project, work, unit, source)
  const result = { scene, instructions: module.prepare(structuredClone(scene)), format: module.help }
  if (JSON.stringify(result).length > 12288) throw Error('本场材料过长，请缩短可见提示、拆分消息或分场。')
  return result
}

// Author revision is a separate, explicit read. A writer brief must never
// acquire an older manuscript, even when the same scene has been written.
export function authorManuscript(p: Project, workId: string, id: string, shot?: string, offset = 0) {
  const { work, unit } = unitById(p, workId, id)
  if (!Number.isSafeInteger(offset) || offset < 0 || (shot !== undefined && offset !== 0))
    throw Error('按镜号读取或用非负整数 offset 分页')
  const rows = readableBlocks(p, work, unit)
  const selected = shot === undefined ? rows : rows.filter((b) => b.shot?.id === shot)
  if (shot !== undefined && selected.length !== 1) throw Error('找不到唯一的指定镜头')
  const blocks = []
  let size = 0
  for (const row of selected.slice(offset, offset + 40)) {
    const result = row.shot
      ? { ...row.shot, shot: row.text, sound: row.caption, seconds: row.seconds, covers: row.covers }
      : row
    size += JSON.stringify(result).length
    if (size > 12288 && blocks.length) break
    blocks.push(result)
  }
  const next = offset + blocks.length
  return {
    module: work.module,
    version: work.moduleVersion,
    beats: unit.beats,
    total: selected.length,
    blocks,
    ...(next < selected.length && { nextOffset: next })
  }
}

// Portable export contains only the output, in this work's own publication order.
export function exportWork(p: Project, registry: Registry, id: string) {
  const w = p.works?.find((w) => w.id === id)
  if (!w && id === 'main') return manuscriptMarkdown(p.passages)
  if (!w) throw Error('找不到作品')
  const report = assessDelivery(w)
  const notice = report.complete
    ? ''
    : '> 阶段稿 · ' +
      report.written +
      '/' +
      report.total +
      ' 场已写，' +
      report.ready +
      ' 场结构齐备。缺项或旧版内容尚待核对。\n' +
      report.issues
        .map(
          ({ unit, reason }) =>
            '> ' + (unit ? '第 ' + (w.units.findIndex((u) => u.id === unit) + 1) + ' 场 · ' : '') + reason
        )
        .join('\n') +
      '\n\n'
  if (id === 'main') {
    const missing = w.units.flatMap((u, i) => (u.result ? [] : [i + 1]))
    return (
      notice +
      (missing.length ? '> 待写场次　' + missing.join('、') + '\n\n' : '') +
      manuscriptMarkdown(p.passages)
    )
  }
  const adapter = registry.workModules.find((m) => m.id === w.module && m.version === w.moduleVersion)
  const film = w.module === 'screenplay' || w.module === 'storyboard'
  const timing = w.module === 'storyboard' ? '文字分镜 · ' + report.seconds + ' 秒\n\n' : ''
  return (
    notice +
    (film && w.title ? '# ' + w.title.replace(/[\r\n]+/g, ' ') + '\n\n' : '') +
    timing +
    w.units
      .map((u, i) => {
        const label = '第 ' + (i + 1) + ' 场'
        if (!u.result) return '## ' + label + ' · 待写'
        const content = structuredClone(readableBlocks(p, w, u))
        const fps = u.spec?.fps
        const frames = fps && content.reduce((sum, row) => sum + (row.seconds ?? 0) * fps, 0)
        const frameCount =
          frames && Math.abs(frames - Math.round(frames)) < 1e-6 ? ' · ' + Math.round(frames) + ' 帧' : ''
        const prefix =
          w.module === 'storyboard'
            ? '## ' +
              label +
              ' · ' +
              content.length +
              ' 镜' +
              (fps ? ' · ' + fps + ' fps' + frameCount + ' · 帧号从本场起算' : '') +
              '\n\n'
            : w.units.length > 1 && w.module !== 'screenplay'
              ? '## ' + label + '\n\n'
              : ''
        if (w.module === 'screenplay' || (w.module === 'storyboard' && w.moduleVersion === '2'))
          return prefix + filmMarkdown(content, fps)
        return (
          prefix +
          (adapter
            ? adapter.export(content)
            : content
                .map((b) => [b.text, b.caption, b.seconds && b.seconds + ' 秒'].filter(Boolean).join(' · '))
                .join('\n\n'))
        )
      })
      .join('\n\n')
  )
}
