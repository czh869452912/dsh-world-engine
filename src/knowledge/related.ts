import { z } from 'zod'
import { entityRef, kinds, templates, type EntityKind } from '../project/dossier.js'
import type { View } from './graph.js'
import { frame, type ActiveRow } from './frame.js'
import { network } from './network.js'

export const relatedLimit = 12288
const ref = z.string().max(210).regex(entityRef)
const input = z
  .object({
    related: z.array(ref).min(1).max(8).optional(),
    unlinked: z.boolean().optional(),
    mentions: z.boolean().optional(),
    kind: z.enum(kinds as [EntityKind, ...EntityKind[]]).optional(),
    labels: z.array(z.string().trim().min(1).max(200)).min(1).max(12).optional(),
    fields: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
    direction: z.enum(['in', 'out', 'both']).optional(),
    at: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().default(0),
    limit: z.number().int().positive().max(40).default(32),
    query: z.string().max(200).optional()
  })
  .strict()
type Party = ReturnType<typeof network>['nodes'][number]
const size = (v: unknown) => JSON.stringify(v).length
const kindOf = (ref: string) => ref.slice(0, ref.indexOf(':')) as EntityKind
const clip = (s: string, n: number) =>
  s.length <= n ? s : s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '') + '…'
const profileKeys: Record<EntityKind, string[]> = {
  character: ['动机', '目标', '状态'],
  object: ['使用限制', '限制', '状态', '代价', '耐久'],
  location: ['进入条件', '环境'],
  faction: ['资源', '活动范围'],
  thread: ['冲突', '收束条件'],
  lore: ['代价', '例外']
}
function card(n: Party, fields?: string[]) {
  const kind = kindOf(n.ref)
  const keys = fields ?? [...templates[kind].core, ...profileKeys[kind]]
  const shortened: string[] = []
  const text = (key: string, s: string) => {
    const result = clip(s, 88)
    if (result !== s) shortened.push(key)
    return result
  }
  const profile = Object.fromEntries(
    keys.flatMap((key) => {
      const value = n.profile && Object.hasOwn(n.profile, key) ? n.profile[key] : undefined
      return value === undefined ? [] : [[key, typeof value === 'string' ? text(key, value) : value]]
    })
  )
  return {
    ref: n.ref,
    name: n.name,
    ...(!fields && n.summary && { summary: text('summary', n.summary) }),
    ...(Object.keys(profile).length > 0 && { profile }),
    ...(shortened.length && { shortened })
  }
}

function evidence(row: ActiveRow) {
  const { from, to, layer, label, at, id, event, fact, membership } = row
  return {
    from,
    to,
    layer,
    label,
    at,
    id,
    event,
    fact,
    membership,
    ...(layer === '提及' && { source: row.source, excerpt: row.detail && clip(row.detail, 160) })
  }
}

// The general graph intentionally preserves historical paths. The author
// needs a different question answered here: what is effective *now*?
// Only project one hop. A second hop can be requested with a batch of refs.
export function readRelated(view: View, args: unknown, stamp: { base: number; draft?: string }) {
  const f = input.parse(args)
  if (!!f.related === !!f.unlinked)
    throw Error('传 related 以及 1–8 个完整引用，或单独用 unlinked:true 盘点。')
  if (f.unlinked && (f.direction || f.labels || f.mentions))
    throw Error('盘点未关联档案请省略 direction、labels 和 mentions。')
  if (f.mentions && (f.labels || f.direction))
    throw Error('待核实提及没有确认方向和关系名，请省略 labels 和 direction。')
  const at = f.at ?? view.through
  if (at > view.through) throw Error('超出当前推演时刻')
  const include = !!(f.unlinked || f.mentions)
  const { nodes, edges } = frame(network(view, include), at, include)
  const focus = new Set(f.related)
  for (const ref of focus)
    if (!nodes.has(ref)) throw Error('当前时刻没有对象 ' + ref + '，用 world_query 搜索完整引用。')
  const q = f.query?.trim().toLowerCase()
  const matches = (n: Party, r?: ActiveRow) => {
    if (f.kind && kindOf(n.ref) !== f.kind) return false
    return (
      !q ||
      [
        n.ref,
        n.name,
        n.summary,
        ...(n.aliases ?? []),
        ...Object.values(n.profile ?? {}),
        r?.label,
        r?.layer === '提及' ? r.detail : undefined
      ].some((s) => s != null && String(s).toLowerCase().includes(q))
    )
  }
  const rows: { entities: string[]; row?: ActiveRow }[] = []
  const linked = new Set<string>(),
    mentions = new Map<string, number>()
  for (const edge of edges.values()) {
    const refs = [edge.from, edge.to]
    if (f.unlinked) {
      for (const ref of refs) {
        if (edge.hint) mentions.set(ref, (mentions.get(ref) ?? 0) + 1)
        else linked.add(ref)
      }
      continue
    }
    if (edge.hint !== !!f.mentions || !refs.some((ref) => focus.has(ref))) continue
    for (const row of edge.current) {
      if (f.labels && !f.labels.includes(row.label)) continue
      const neighbors = []
      if (focus.has(row.from) && f.direction !== 'in') neighbors.push(row.to)
      if (focus.has(row.to) && f.direction !== 'out') neighbors.push(row.from)
      const entities = neighbors.filter((ref) => matches(nodes.get(ref)!, row))
      if (entities.length) rows.push({ entities, row })
    }
  }
  if (f.unlinked) {
    for (const e of view.project.entities ?? []) {
      const ref = e.kind + ':' + e.id
      if (!linked.has(ref) && matches(nodes.get(ref)!)) rows.push({ entities: [ref] })
    }
    rows.sort((a, b) => (mentions.get(b.entities[0]) ?? 0) - (mentions.get(a.entities[0]) ?? 0))
  } else rows.sort((a, b) => b.row!.at - a.row!.at)
  const positions = new Map<string, string>()
  for (const e of view.events) {
    if (e.at > at) break
    for (const [key, val] of Object.entries(e.sets))
      if (key.startsWith('位置/')) {
        const ref = 'character:' + key.slice(3)
        if (focus.has(ref)) positions.set(ref, String(val))
      }
  }
  const info = {
    ...stamp,
    at,
    scope: 'author',
    mode: f.unlinked ? 'unlinked' : f.mentions ? 'mentions' : 'current',
    focus: [...focus].map((ref) => ({ ref, name: nodes.get(ref)!.name, position: positions.get(ref) })),
    total: rows.length,
    ...(f.mentions && { warning: '文字提及仅供核对，方向和关系均未确认。' }),
    ...(f.unlinked && { withMentions: rows.filter((x) => mentions.has(x.entities[0])).length })
  }
  const entities = new Map<string, ReturnType<typeof card>>()
  const relations: ReturnType<typeof evidence>[] = []
  let next = f.offset
  let used = size({ ...info, entities: [], relations: [], nextOffset: null }) + 32
  for (const { entities: refs, row } of rows.slice(f.offset, f.offset + f.limit)) {
    const extras = refs
      .filter((ref) => !entities.has(ref))
      .map((ref) => ({
        ...card(nodes.get(ref)!, f.fields),
        ...(f.unlinked && { mentions: mentions.get(ref) ?? 0 })
      }))
    const record = row && evidence(row)
    used += extras.reduce((sum, n) => sum + size(n) + 1, 0) + (record ? size(record) + 1 : 0)
    if (used > relatedLimit) break
    for (const n of extras) entities.set(n.ref, n)
    if (record) relations.push(record)
    next++
  }
  const nextOffset = next < rows.length ? next : null
  const result = { ...info, entities: [...entities.values()], relations, nextOffset }
  if (nextOffset === f.offset || size(result) > relatedLimit)
    throw Error('单条超出关联摘要预算，请减少 related 或用 fields:[] 只看引用。')
  return result
}

// A small index into the most recent scene. Counts are distinct neighbors;
// samples are deliberately incomplete and never include text suggestions.
export function relationPreviews(view: View, focus: string[]) {
  if (!focus.length) return []
  const { edges } = frame(network(view, false), view.through, false)
  const selected = new Set(focus)
  const byRef = new Map(focus.map((ref) => [ref, [] as { ref: string; row: ActiveRow }[]]))
  for (const edge of edges.values()) {
    const row = edge.current.reduce((best, r) =>
      (r.fact && !best.fact) || (!!r.fact === !!best.fact && r.at > best.at) ? r : best
    )
    byRef.get(edge.from)?.push({ ref: edge.to, row })
    byRef.get(edge.to)?.push({ ref: edge.from, row })
  }
  return [...byRef].flatMap(([ref, contacts]) => {
    if (!contacts.length) return []
    const counts: Partial<Record<EntityKind, number>> = {}
    for (const other of contacts) {
      const kind = kindOf(other.ref)
      counts[kind] = (counts[kind] ?? 0) + 1
    }
    const sample = contacts
      .sort(
        (a, b) =>
          Number(!!b.row.fact) - Number(!!a.row.fact) ||
          Number(selected.has(b.ref)) - Number(selected.has(a.ref)) ||
          b.row.at - a.row.at
      )
      .slice(0, 2)
      .map(({ ref: other, row }) => ({
        ref: other,
        direction: row.from === ref ? 'out' : 'in',
        label: clip(row.label, 28),
        at: row.at,
        layer: row.layer
      }))
    return [{ ref, counts, sample }]
  })
}

// Offer a review route only for changed dossiers with real evidence. A
// deliberately isolated entry does not block drafting or require a reply.
export function unlinkedClues(view: View, edited: Set<string>) {
  if (!edited.size) return
  const { edges } = frame(network(view), view.through, true)
  const pending = new Map<string, number>()
  const linked = new Set<string>()
  for (const edge of edges.values())
    for (const ref of [edge.from, edge.to]) {
      if (!edited.has(ref)) continue
      if (!edge.hint) linked.add(ref)
      else pending.set(ref, (pending.get(ref) ?? 0) + 1)
    }
  const candidates = [...pending].filter(([ref]) => !linked.has(ref)).sort((a, b) => b[1] - a[1])
  if (!candidates.length) return
  return {
    total: candidates.length,
    refs: candidates.slice(0, 5).map(([ref]) => ref),
    hint: '本步有未关联档案被文字提及。必要时用 world_read({draft,related:refs,mentions:true}) 核对。只在依据明确时补关系，可保留独立设定。'
  }
}
