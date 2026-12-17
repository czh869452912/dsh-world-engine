import type { Project } from './model.js'
import { changes } from './changes.js'
import { conditionLabel } from './anchors.js'

const categories = {
  character: '人物',
  location: '地点',
  object: '物品',
  faction: '势力',
  thread: '故事线',
  lore: '世界观'
}
const facts = (values: Record<string, unknown>) =>
  Object.entries(values)
    .map(([key, value]) => key + '为' + String(value))
    .join('，')

// Project author-facing differences only. Avoid sending either whole project
// to each historic turn in a long conversation.
function settings(p: Project) {
  const rows: { id: string; type: string; title: string; detail: string }[] = []
  const add = (type: string, key: string, title: string, detail: string) =>
    rows.push({ id: type + ':' + key, type, title, detail })
  for (const e of p.entities ?? []) {
    const alias = e.aliases?.length ? '又名' + e.aliases.join('、') : ''
    add(categories[e.kind], e.id, e.name, [alias, e.summary].filter(Boolean).join(' · '))
  }
  const names = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
  for (const r of p.relations ?? [])
    add(
      '关系',
      r.id,
      (names.get(r.from) ?? r.from) + ' → ' + (names.get(r.to) ?? r.to),
      (r.ended ? '解除 · ' : '') + r.label + (r.event ? ' · 依据 ' + r.event : ' · 初始设定')
    )
  for (const [key, values] of Object.entries(p.domains)) add('属性', key, key, values.join(' / '))
  for (const g of p.goals) add('目标', g.id, g.actor, facts(g.target) + ' · 期限 T' + g.until)
  for (const r of p.rules)
    add(
      '规则',
      r.id,
      r.fragment?.title || r.id,
      r.actor + ' · ' + (facts(r.needs) || '无前提') + ' → ' + facts(r.sets)
    )
  for (const a of p.storyAnchors ?? []) add('锚点', a.id, a.title, conditionLabel(a))
  return rows
}

export function settingChanges(before: Project, after: Project) {
  return changes(settings(before), settings(after)).map(({ before, after }) => ({
    ...(after ?? before)!,
    change: !before ? '新增' : !after ? '移除' : '改写',
    previous: before && after ? [before.title, before.detail].filter(Boolean).join(' · ') : undefined
  }))
}
