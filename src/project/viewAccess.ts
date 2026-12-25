import type { Entity } from './model.js'
import type { FollowView, SettingGrant } from './preferences.js'

// These are selectable suggestions, never a source of permissions at
// read time. Save actual field grants with the normal value/time pins.
const personal = new Set([
  '身份',
  '性别',
  '年龄',
  '职责',
  '外貌',
  '形貌',
  '性格',
  '性情',
  '作风',
  '习惯',
  '职业',
  '称呼',
  '称谓',
  '说话方式',
  '说话习惯',
  '语气',
  '口头禅',
  '声音',
  '惯用手',
  '所知'
])
const shared = new Set([
  '公开形象',
  '公开身份',
  '公开称谓',
  '公开面貌',
  '公开标识',
  '公开规则',
  '公开习俗',
  '公开规矩',
  '常识'
])
const physical = new Set(['外观', '形态', '形状', '材质', '颜色', '俗称'])
const setting = new Set(['类型', '地标', '建筑风格', '公共标识'])

export function suggestedReferences(entities: Entity[], view: FollowView, through: number) {
  const existing = view.references ?? []
  const seen = new Set(existing.map((g) => JSON.stringify([g.ref, g.field])))
  const self = view.perspective === 'character' ? view.actor : undefined
  const own: SettingGrant[] = [],
    publicRows: SettingGrant[] = []
  // The current dossier does not attest to a historic value. Backfill
  // before this boundary needs deliberate grants with an earlier start.
  const from = through === 0 ? 0 : through + 1
  if (from > 1000000) return []
  for (const e of entities) {
    if (e.kind === 'thread' || !e.profile) continue
    const ref = e.kind + ':' + e.id
    const mine = e.kind === 'character' && e.id === self
    for (const [field, value] of Object.entries(e.profile)) {
      if (value === '待定' || value === '不适用' || seen.has(JSON.stringify([ref, field]))) continue
      if (
        (mine && personal.has(field)) ||
        (e.kind !== 'lore' && shared.has(field)) ||
        (e.kind === 'object' && physical.has(field)) ||
        (e.kind === 'location' && setting.has(field))
      ) {
        const rows = mine ? own : publicRows
        rows.push({ ref, field, from, related: true })
      }
    }
  }
  return [...own, ...publicRows].slice(0, Math.max(0, 256 - existing.length))
}

const knowledgeFields: Record<string, Set<string>> = {
  lore: new Set(['范围', '内容', '常识', '公开规则', '公开规矩', '公开习俗']),
  location: new Set(['地标', '方位', '描述', '声音', '环境', '用途', '定规', '规则']),
  object: new Set(['类别', '用途', '形态', '外观', '使用限制']),
  faction: new Set(['性质', '公开面貌', '公开形象'])
}
// A general rule may be known even when the scene never names it.
// These options are shown to the author only and are unchecked by default.
export function knowledgeOptions(entities: Entity[]) {
  return entities.flatMap((e) =>
    Object.entries(e.profile ?? {}).flatMap(([field, value]) =>
      !knowledgeFields[e.kind]?.has(field) || value === '待定' || value === '不适用'
        ? []
        : [{ ref: e.kind + ':' + e.id, name: e.name, field, value, related: e.kind !== 'lore' }]
    )
  )
}
