import type { View } from '../knowledge/graph.js'
import { scriptIndex, unitSources } from './script.js'
import { sourceId } from './evidence.js'
import { material } from './works.js'
import { assessDelivery } from './delivery.js'
import { digest } from './digest.js'
import type { Project } from './model.js'

// Also enforce version identity for raw project proposals and external editors.
// Publication order and the text of main passages have their own revision rules.
export function verifyProductionVersions(before: Project | undefined, after: Project) {
  function check(old: { version: string } | undefined, next: { version: string } | undefined, label: string) {
    if (old && next && old.version === next.version && JSON.stringify(old) !== JSON.stringify(next))
      throw Error('修改内容须更新版本 · ' + label)
  }
  const beats = new Map(before?.beats?.map((b) => [b.id, b]))
  for (const b of after.beats ?? []) check(beats.get(b.id), b, '剧本 ' + b.id)
  const works = new Map(before?.works?.map((w) => [w.id, w]))
  for (const w of after.works ?? []) {
    const prev = works.get(w.id)
    if (
      prev &&
      (prev.module !== w.module || prev.moduleVersion !== w.moduleVersion || !!prev.prose !== !!w.prose)
    )
      throw Error('不能更换已锁定的作品模块，请新建作品 ' + w.id)
    check(prev?.style, w.style, '文风 ' + w.id)
    const units = new Map(prev?.units.map((u) => [u.id, u]))
    // Raw proposals (including a first import) do not pass through editTask.
    // Check only newly written final scenes, leaving historical drafts readable.
    if (w.module === 'screenplay' || (w.module === 'storyboard' && w.moduleVersion === '2')) {
      const written = w.units
        .filter((u) => u.result && !u.result.draft && u.result.version !== units.get(u.id)?.result?.version)
        .map((u) => u.id)
      if (written.length) {
        const issue = assessDelivery(w, { units: written }).issues[0]
        if (issue) throw Error([w.title, issue.unit, issue.reason].filter(Boolean).join(' · '))
      }
    }
    for (const u of w.units) {
      const prevUnit = units.get(u.id)
      if (!prevUnit) continue
      const { result: oldResult, ...oldPlan } = prevUnit
      const { result, ...plan } = u
      check(oldPlan, plan, '编排 ' + w.id + ' / ' + u.id)
      check(oldResult, result, '成稿 ' + w.id + ' / ' + u.id)
    }
  }
}

export function productionIssues(v: View) {
  const issues: { beat?: string; work?: string; unit?: string; reason: string }[] = []
  if (!v.project.beats?.length && !v.project.works?.length) return issues
  const index = scriptIndex(v)
  for (const b of index.beats.values()) {
    let actor = false
    for (const ref of b.sources) {
      const id = sourceId(ref)
      const item = index.events.get(id) ?? index.actions.get(id)
      if (!item) issues.push({ beat: b.id, reason: '缺少剧本来源 ' + ref })
      if (item?.actor) actor = true
    }
    if (!actor && !(b.trigger && b.cast?.length))
      issues.push({ beat: b.id, reason: '来源没有行动者。外力事件请说明 trigger 并登记受影响的 cast。' })
  }
  const pages = new Map(v.project.passages.map((p) => [p.id, p]))
  for (const w of v.project.works ?? [])
    for (const u of w.units) {
      try {
        if (!u.result) {
          const beats = u.beats.map((id) => index.beats.get(id)!)
          const refs = new Set(beats.flatMap((b) => b.sources))
          if (u.reports?.some((r) => !refs.has(r.source))) throw Error('消息须来自本场选用的剧本节点')
          if ([...refs].every((ref) => index.events.has(sourceId(ref)))) unitSources(u, index)
          continue
        }
        const { basis, anchor } = material(w, u, index, v.through)
        if (u.result.basis !== digest(basis))
          throw Error('剧本、编排或实际后果已变化。核对原稿后用 work.write 确认或改写。')
        if (u.result.disclosed?.some((i) => !u.reports?.[i]))
          throw Error('披露序号须对应简报 reports 中的消息')
        for (const id of u.result.pages ?? []) {
          const p = pages.get(id)
          if (!p || p.event !== anchor.id || (p.outcome ?? 'success') !== anchor.status)
            throw Error('手稿与这场戏的实际结果不符 ' + id)
        }
      } catch (err) {
        issues.push({ work: w.id, unit: u.id, reason: (err as Error).message })
      }
    }
  return issues
}
