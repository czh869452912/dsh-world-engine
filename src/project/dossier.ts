// The six templates describe author metadata. None of these values are facts,
// memberships, character knowledge, or conditions for the simulation.
export const templates = {
  character: {
    title: '人物',
    code: 'CHR',
    core: ['性别', '身份'],
    suggest: ['年龄', '外貌', '动机', '说话方式']
  },
  faction: { title: '势力', code: 'ORG', core: ['性质', '目标'], suggest: ['活动范围', '资源', '组织结构'] },
  location: { title: '地点', code: 'LOC', core: ['类型', '方位'], suggest: ['环境', '进入条件', '地标'] },
  object: { title: '物品', code: 'OBJ', core: ['类别', '用途'], suggest: ['材质', '来历', '使用限制'] },
  thread: { title: '故事线', code: 'ARC', core: ['核心问题', '阶段'], suggest: ['起点', '冲突', '收束条件'] },
  lore: { title: '世界观', code: 'LAW', core: ['范围', '内容'], suggest: ['代价', '例外', '依据'] }
} as const

export type EntityKind = keyof typeof templates
export const entityRef = /^(character|location|object|faction|thread|lore):.+$/s
// Old books may explicitly name an affiliation without the membership flag.
// A recorded choice takes precedence. Never infer a role from profile prose.
export const affiliation = (r: { from: string; to: string; label: string; membership?: boolean }) =>
  r.to.startsWith('faction:') &&
  /^(character|faction):/.test(r.from) &&
  (r.membership ?? /^(成员|隶属|所属|隶属于|下属)$/.test(r.label))
export type Profile = Record<string, string | number | boolean>
export const kinds = Object.keys(templates) as EntityKind[]
export const isEntityKind = (kind: string): kind is EntityKind => Object.hasOwn(templates, kind)
export const unknownField = '待定'
export const fieldLimit = 32
export const orderedProfile = (profile?: Profile) =>
  profile &&
  Object.fromEntries(
    Object.keys(profile)
      .sort()
      .map((key) => [key, profile[key]])
  )
export const validField = (key: string) =>
  !!key &&
  key === key.trim() &&
  key.length <= 40 &&
  !/[\u0000-\u001f\u007f]/.test(key) &&
  ![
    '__proto__',
    'constructor',
    'prototype',
    '名称',
    '姓名',
    '别名',
    '简介',
    'name',
    'summary',
    'aliases',
    'id',
    'kind'
  ].includes(key)

// Project an old, sparse entry without migrating immutable revisions. New edits
// materialize the slots. Never infer a value from a name, pronoun or summary.
export function profileFor(kind: EntityKind, fields?: Profile): Profile {
  return {
    ...Object.fromEntries(templates[kind].core.map((key) => [key, unknownField])),
    ...fields
  }
}
export function pendingFields(kind: EntityKind, fields?: Profile) {
  return templates[kind].core.filter((key) => fields?.[key] == null || fields[key] === unknownField)
}

// Reuse the book's own vocabulary without copying another character's values.
// A tie retains first appearance, as in the project log. Mixed types are left
// open for the author to choose explicitly.
export function bookFields(kind: EntityKind, entities: { kind: EntityKind; profile?: Profile }[] = []) {
  const core = new Set<string>(templates[kind].core)
  const fields = new Map<string, { key: string; type: string; count: number }>()
  for (const e of entities) {
    if (e.kind !== kind) continue
    for (const [key, value] of Object.entries(e.profile ?? {})) {
      if (core.has(key)) continue
      const row = fields.get(key) ?? { key, type: typeof value, count: 0 }
      if (row.type !== typeof value) row.type = 'mixed'
      row.count++
      fields.set(key, row)
    }
  }
  return [...fields.values()].sort((a, b) => b.count - a.count)
}
export const profileGuide =
  '实体用 entity.put 的 item {kind,id,name,profile,aliases?,summary?}。profile 逐项填基础字段，' +
  kinds.map((k) => k + ' 用' + templates[k].core.join('、')).join('，') +
  '。未知填“待定”，非适用填“不适用”，勿按姓名猜性别。扩展字段直接加在 profile 内，优先沿用同书同类字段名和类型，见 world_read() 的 profileFields。' +
  '例 {op:"entity.put",item:{kind:"character",id:"lin",name:"林岚",profile:{性别:"女",身份:"领航员",呼号:"南风"}}}。'
