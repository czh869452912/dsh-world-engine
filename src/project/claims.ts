import type { Claim, Project } from './model.js'
import { assetId } from './model.js'
import type { View } from '../knowledge/graph.js'
import { assessAnchors } from './anchors.js'

// Keep reference validation and the author's dependency index in lockstep.
export function visitProjectRefs(p: Project, visit: (ref: string, item: unknown) => void) {
  for (const e of p.entities ?? []) visit(e.kind + ':' + e.id, e)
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
    for (const entry of items ?? []) visit(type + ':' + entry.id, entry)
  }
  p.promises.forEach((q, i) => visit('promise:' + (q.id ?? '@' + i), q))
  p.assets.forEach((asset, i) => visit('asset:' + assetId(asset, i), asset))
  for (const [key, values] of Object.entries(p.domains)) visit('fact:' + key, values)
}

export function projectRefs(p: Project) {
  const refs = new Set<string>()
  visitProjectRefs(p, (ref) => refs.add(ref))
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

export const alternativeLimit = 8

export function claimGroups(claims: Claim[]) {
  const groups = new Map<string, { total: number; answers: Map<string | boolean | number, string[]> }>()
  const key = (t: Extract<NonNullable<Claim['test']>, { kind: 'fact' | 'belief' }>) =>
    JSON.stringify([t.kind, t.at, t.key, t.kind === 'belief' && t.actor])
  for (const c of claims) {
    const t = c.test
    if (!t || t.kind === 'event') continue
    const label = key(t)
    const group = groups.get(label) ?? { total: 0, answers: new Map<string | boolean | number, string[]>() }
    const list = group.answers.get(t.equals) ?? []
    list.push(c.id)
    group.total++
    group.answers.set(t.equals, list)
    groups.set(label, group)
  }
  return { groups, key }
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
  const { groups, key } = claimGroups(claims)
  return claims.map((c) => {
    const t = c.test
    const other: string[] = []
    let alternativeCount = 0
    if (t && t.kind !== 'event') {
      const group = groups.get(key(t))!
      alternativeCount = group.total - group.answers.get(t.equals)!.length
      for (const [value, ids] of group.answers) {
        if (value !== t.equals) other.push(...ids.slice(0, alternativeLimit - other.length))
        if (other.length >= alternativeLimit) break
      }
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
      ...(alternativeCount > other.length && { alternativeCount }),
      review:
        citations.some((e) => e.state === 'stale') ||
        !!c.counters?.length ||
        other.length > 0 ||
        (c.status === 'refuted' ? result?.state === 'met' : result?.state === 'violated')
    }
  })
}

export type ClaimReport = ReturnType<typeof assessClaims>[number]
export type Resolution = { version: string; note: string; recorded: string; revision: string }
export type ResolveClaim = (
  claim: Claim,
  report: ClaimReport,
  reports: ClaimReport[]
) => { evidenceVersion: string; decision?: Resolution }

function reviewed(view: History, resolve?: ResolveClaim) {
  const byId = new Map(view.project.claims?.map((claim) => [claim.id, claim]))
  const reports = assessClaims(view)
  return reports.map((report) => {
    const resolution = report.review && resolve ? resolve(byId.get(report.id)!, report, reports) : undefined
    return { ...report, ...resolution, review: report.review && !resolution?.decision }
  })
}
export function claimDiagnostics(view: History, resolve?: ResolveClaim) {
  const rows = reviewed(view, resolve).filter((r) => r.review)
  return rows.length ? { total: rows.length, items: rows.slice(0, 8) } : undefined
}

// Compare complete sets before taking samples. Removing a statement does
// not demonstrate that a doubt was resolved.
export function reviewDelta(
  before: History,
  after: History,
  previousReview?: ResolveClaim,
  currentReview?: ResolveClaim
) {
  if (!before.project.claims?.length && !after.project.claims?.length) return
  const from = new Set(
    reviewed(before, previousReview)
      .filter((r) => r.review)
      .map((r) => r.id)
  )
  const to = new Set(
    reviewed(after, currentReview)
      .filter((r) => r.review)
      .map((r) => r.id)
  )
  const current = new Map(after.project.claims?.map((c) => [c.id, c.text]))
  const previous = new Map(before.project.claims?.map((c) => [c.id, c.text]))
  const group = (ids: string[]) => ({
    total: ids.length,
    items: ids.slice(0, 6).map((id) => ({
      id,
      text: (current.get(id) ?? previous.get(id) ?? id).slice(0, 80)
    }))
  })
  return {
    added: group([...to].filter((id) => !from.has(id))),
    resolved: group([...from].filter((id) => !to.has(id) && current.has(id))),
    removed: group([...from].filter((id) => !current.has(id))),
    remaining: to.size
  }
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
  offset = 0,
  resolve?: ResolveClaim,
  target?: string
) {
  const reports = new Map(reviewed(view, resolve).map((r) => [r.id, r]))
  const prior = new Map(before?.claims?.map((c) => [c.id, c]))
  const rows: {
    claim: Claim
    before?: Claim
    report?: ReturnType<typeof reviewed>[number]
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
    if (target) return row.claim.id === target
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
  const page = matches.slice(offset, offset + 6)
  // Resolve just the direct references on this author page. A filtered or
  // paged-out witness must not turn into an opaque ID, or leak across revisions.
  function previews(old: boolean) {
    const ids = new Set<string>()
    for (const row of page) {
      const item = old ? (row.change === '删除' ? row.claim : row.before) : row.claim
      if (!item || (!old && row.change === '删除')) continue
      for (const { ref } of claimLinks(item)) if (ref.startsWith('claim:')) ids.add(ref.slice(6))
      if (!old) for (const id of row.report?.alternatives ?? []) ids.add(id)
    }
    if (!ids.size) return []
    const excerpt = (text: string) => {
      const chars = Array.from(text)
      return chars.length > 160 ? chars.slice(0, 159).join('') + '…' : text
    }
    return ((old ? before : view.project)?.claims ?? [])
      .filter((claim) => ids.has(claim.id))
      .map(({ id, text, status, supports }) => {
        const first = supports?.find((e) => 'quote' in e && e.quote)
        return {
          id,
          status,
          text: excerpt(text),
          ...(first && 'quote' in first && first.quote && { quote: excerpt(first.quote) })
        }
      })
  }
  return {
    total: rows.length,
    changed: rows.filter((r) => r.change).length,
    review: rows.filter((r) => r.report?.review).length,
    matched: matches.length,
    rows: page,
    links: previews(false),
    previousLinks: previews(true)
  }
}
