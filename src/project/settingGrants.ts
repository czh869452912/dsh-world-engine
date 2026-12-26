import type { Entity } from './model.js'
import type { SettingGrant } from './preferences.js'
import { digest } from './digest.js'

function fact(entity: Entity, field?: string) {
  if (field === undefined) return { name: entity.name }
  if (!entity.profile || !Object.hasOwn(entity.profile, field)) return
  return { name: entity.name, field, value: entity.profile[field] }
}

// Sharing one field also shares its display name, never its private ref,
// neighbours, summary, aliases or remaining profile. A later value change
// suspends the grant until an author deliberately shares it again.
export function pinSettings(entities: Entity[], grants: SettingGrant[], old: SettingGrant[]) {
  const lookup = new Map(entities.map((e) => [e.kind + ':' + e.id, e]))
  const seen = new Set<string>()
  return grants.map((g) => {
    const { ref, field, from, until } = g
    if (until !== undefined && until < from) throw Error('设定截止时刻早于生效时刻')
    const scope = { ref, field, from, until, ...(g.related && { related: true as const }) }
    const key = digest(scope)
    if (seen.has(key)) throw Error('请勿重复授权同一设定')
    seen.add(key)
    const entity = lookup.get(ref)
    const selected = entity && fact(entity, field)
    // An expired grant should not prevent pausing this volume or editing
    // another. Retain its old stamp, never re-pin to a changed value.
    if (
      g.stamp &&
      old.some((item) => item.stamp === g.stamp && digest({ ...item, stamp: undefined }) === key)
    )
      return { ...scope, stamp: g.stamp }
    if (!selected) throw Error('请重新选择可查阅的档案与字段')
    const stamp = digest([scope, selected])
    if (g.stamp && g.stamp !== stamp) throw Error('授权设定已变，请重新核对')
    return { ...scope, stamp: g.stamp ?? stamp }
  })
}

export function visibleSetting(entity: Entity | undefined, g: SettingGrant) {
  const { ref, field, from, until } = g
  if (!entity || entity.kind + ':' + entity.id !== ref) return
  const value = fact(entity, field)
  if (value && g.stamp === digest([{ ref, field, from, until, ...(g.related && { related: true }) }, value]))
    return value
}
