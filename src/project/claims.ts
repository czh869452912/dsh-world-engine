import type { Claim, Project } from './model.js'
import { assetId } from './model.js'
import type { View } from '../knowledge/graph.js'
import { assessAnchors } from './anchors.js'

export function projectRefs(p: Project) {
  const refs = new Set<string>()
  for (const e of p.entities ?? []) refs.add(e.kind + ':' + e.id)
  for (const [type, items] of [
    ['event', p.actions],
    ['goal', p.goals],
    ['rule', p.rules],
    ['passage', p.passages],
    ['anchor', p.storyAnchors],
    ['beat', p.beats],
    ['work', p.works],
    ['relation', p.relations],
    ['claim', p.claims]
  ] as const) {
    for (const entry of items ?? []) refs.add(type + ':' + entry.id)
  }
  p.promises.forEach((q, i) => refs.add('promise:' + (q.id ?? '@' + i)))
  p.assets.forEach((asset, i) => refs.add('asset:' + assetId(asset, i)))
  for (const key of Object.keys(p.domains)) refs.add('fact:' + key)
  return refs
}

export function claimLinks(c: Claim) {
  const links = (c.about ?? []).map((ref) => ({ field: 'about', ref }))
  for (const field of ['supports', 'counters'] as const)
    for (const e of c[field] ?? []) {
      if ('ref' in e) links.push({ field, ref: e.ref })
      if ('passage' in e) links.push({ field, ref: 'passage:' + e.passage })
    }
  return links
}

type History = Pick<View, 'project' | 'events' | 'through'>
export function checkClaimLinks(view: History) {
  if (!view.project.claims?.length) return
  const known = projectRefs(view.project)
  for (const event of view.events) known.add('event:' + event.id)
  for (const c of view.project.claims)
    for (const { field, ref } of claimLinks(c)) {
      if (ref === 'claim:' + c.id || !known.has(ref))
        throw Error(
          'claim:' + c.id + '.' + field + ' 引用自身或不存在的对象 ' + ref + '。可同批补建或修正引用。'
        )
    }
}

// An inconsistency is a review lead. A character can lie, evidence can be
// incomplete and mutually exclusive explanations can intentionally coexist.
export function assessClaims(view: History, at = view.through) {
  const claims = (view.project.claims ?? []).filter((c) => c.at === undefined || c.at <= at)
  if (!claims.length) return []
  const pages = new Map(view.project.passages.map((p) => [p.id, p]))
  const storyAnchors = claims.flatMap((c) =>
    c.test
      ? [
          {
            id: c.id,
            title: c.id,
            condition: c.test,
            strength: 'exploratory' as const,
            origin: 'source' as const
          }
        ]
      : []
  )
  const tests = new Map(
    assessAnchors({ ...view, project: { ...view.project, storyAnchors } }, at).map((r) => [r.id, r])
  )
  const alternatives = new Map<string, Map<string | boolean | number, string[]>>()
  const key = (t: Extract<NonNullable<Claim['test']>, { kind: 'fact' | 'belief' }>) =>
    JSON.stringify([t.kind, t.at, t.key, t.kind === 'belief' && t.actor])
  for (const c of claims) {
    const t = c.test
    if (!t || t.kind === 'event' || c.status === 'refuted') continue
    const group = alternatives.get(key(t)) ?? new Map()
    const list = group.get(t.equals) ?? []
    list.push(c.id)
    group.set(t.equals, list)
    alternatives.set(key(t), group)
  }
  return claims.map((c) => {
    const t = c.test
    const other: string[] = []
    if (t && t.kind !== 'event' && c.status !== 'refuted')
      for (const [value, ids] of alternatives.get(key(t)) ?? []) {
        if (value !== t.equals) other.push(...ids.slice(0, 8 - other.length))
        if (other.length >= 8) break
      }
    const citations = (['supports', 'counters'] as const).flatMap((field) =>
      (c[field] ?? []).map((e, index) => {
        if ('ref' in e) return { field, index, state: 'linked' as const }
        if ('source' in e) return { field, index, state: 'external' as const }
        const page = pages.get(e.passage)
        return {
          field,
          index,
          state:
            page?.version === e.version && page.text.includes(e.quote)
              ? ('verified' as const)
              : ('stale' as const),
          passage: e.passage,
          current: page?.version
        }
      })
    )
    const result = tests.get(c.id)
    return {
      id: c.id,
      status: c.status,
      citations,
      result,
      alternatives: other,
      review:
        citations.some((e) => e.state === 'stale') ||
        (!!c.counters?.length && !['refuted', 'confirmed'].includes(c.status)) ||
        other.length > 0 ||
        (c.status === 'refuted' ? result?.state === 'met' : result?.state === 'violated')
    }
  })
}

export function claimDiagnostics(view: History) {
  const rows = assessClaims(view).filter((r) => r.review)
  return rows.length ? { total: rows.length, items: rows.slice(0, 8) } : undefined
}

export const claimLabels = {
  observed: '原文',
  reported: '转述',
  hypothesis: '推测',
  confirmed: '已确认',
  refuted: '已否定',
  unknown: '未定'
}

// Only the author's workspace uses this page. Include removals and unresolved
// evidence even when a change elsewhere in the story caused the discrepancy.
export function claimPage(
  view: History,
  before: Project | undefined,
  scope: 'all' | 'changes' | 'review' = 'all',
  query = '',
  offset = 0
) {
  const reports = new Map(assessClaims(view).map((r) => [r.id, r]))
  const prior = new Map(before?.claims?.map((c) => [c.id, c]))
  const rows: {
    claim: Claim
    before?: Claim
    report?: ReturnType<typeof assessClaims>[number]
    change?: string
  }[] = []
  for (const claim of view.project.claims ?? []) {
    const original = prior.get(claim.id)
    prior.delete(claim.id)
    const change = !before
      ? undefined
      : !original
        ? '新增'
        : JSON.stringify(original) !== JSON.stringify(claim)
          ? '修改'
          : undefined
    rows.push({
      claim,
      report: reports.get(claim.id),
      change,
      before: change && original ? original : undefined
    })
  }
  for (const claim of prior.values()) rows.push({ claim, change: '删除' })
  const q = query.trim().toLowerCase()
  const matches = rows.filter((row) => {
    if (scope === 'changes' && !row.change) return false
    if (scope === 'review' && !row.report?.review) return false
    return (
      !q || claimLabels[row.claim.status].includes(q) || JSON.stringify(row.claim).toLowerCase().includes(q)
    )
  })
  matches.sort(
    (a, b) =>
      Number(!!b.report?.review) - Number(!!a.report?.review) || Number(!!b.change) - Number(!!a.change)
  )
  return {
    total: rows.length,
    changed: rows.filter((r) => r.change).length,
    review: rows.filter((r) => r.report?.review).length,
    matched: matches.length,
    rows: matches.slice(offset, offset + 6)
  }
}
