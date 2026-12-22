import type { Project, Unit, Work } from './model.js'
import type { View } from '../knowledge/graph.js'
import type { VisibleScene } from '../services/outputs.js'
import type { Registry } from '../services/registry.js'
import { readableBlocks, scriptIndex, unitById, unitSources, type ScriptIndex } from './script.js'
import { manuscriptMarkdown } from './markdown.js'

// Keep this independent of the current style and later events. The saved result
// records its own style version. A new style never rewrites or invalidates old pages.
export function material(work: Work, unit: Unit, index: ScriptIndex, through: number) {
  const { beats, events, anchor, at, reports } = unitSources(unit, index)
  if (at > through) throw Error('这场戏的时刻尚未到达')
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
  return { anchor, at, reports, basis }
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
    visible: u.show ?? [],
    reports,
    goal: u.goal,
    stop: u.stop,
    direction: u.direction,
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
  const source = material(work, unit, index, v.through)
  const scene = visibleScene(v.project, work, unit, source)
  const result = { scene, instructions: module.prepare(structuredClone(scene)), format: module.help }
  if (JSON.stringify(result).length > 12288) throw Error('本场材料过长，请缩短可见提示、拆分消息或分场。')
  return result
}

// Portable export contains only the output, in this work's own publication order.
export function exportWork(p: Project, registry: Registry, id: string) {
  const w = p.works?.find((w) => w.id === id)
  if (id === 'main') return manuscriptMarkdown(p.passages)
  if (!w) throw Error('找不到作品')
  const adapter = registry.workModules.find((m) => m.id === w.module && m.version === w.moduleVersion)
  return w.units
    .filter((u) => u.result)
    .map((u) => {
      const content = structuredClone(readableBlocks(p, w, u))
      return adapter
        ? adapter.export(content)
        : content
            .map((b) => [b.text, b.caption, b.seconds && b.seconds + ' 秒'].filter(Boolean).join(' · '))
            .join('\n\n')
    })
    .join('\n\n')
}
