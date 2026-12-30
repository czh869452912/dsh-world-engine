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
export const canAffiliate = (r: { from: string; to: string }) =>
  r.to.startsWith('faction:') && /^(character|faction):/.test(r.from)
export const affiliation = (r: { from: string; to: string; label: string; membership?: boolean }) =>
  canAffiliate(r) && (r.membership ?? /^(成员|隶属|所属|隶属于|下属)$/.test(r.label))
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
export const relationGuide =
  '明确任职或隶属才用 membership:true，从人物或下属势力指向上级，label 写职务。合作、监管和供货按事实方向写普通关系。保管和使用不能推定所有权。' +
  '物品种类、库存概况写 profile，通用规则及适用范围写 lore。只连有独立依据且值得追踪的具体对象，勿按目录给势力挂满物品或逐件连通用规则。'

export const stockGuide =
  '剧情要交接的唯一实物在 T0 就登记 {op:"stock.put",id:"物品ID",owner:"人物ID"}，物品和人物用裸 ID，势力持有人用 faction:势力ID。只写“保管”关系不会产生持有状态，已登记持有也勿重复写成静态关系。'

export const profileGuide =
  '新建只需 {op:"entity.put",kind:"character",name:"林岚"}。id 默认用名称，重名另给。可选 aliases、summary 和 profile，资料不足后补。profile 基础字段中，' +
  kinds.map((k) => k + ' 用' + templates[k].core.join('、')).join('，') +
  '。未知可省略，非适用填“不适用”，勿按姓名猜性别。静态扩展字段加在 profile 内，剧情会改变的单值字段用 state.bind 与事件 sets，优先沿用同书同类字段名和类型，见 world_read() 的 profileFields。' +
  '例 {op:"entity.put",kind:"character",id:"lin",name:"林岚",profile:{性别:"女",身份:"领航员",呼号:"南风"}}。'
