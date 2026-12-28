import type { Library } from '../project/store.js'
import type { View } from '../knowledge/graph.js'
import type { Claim, Project } from '../project/model.js'
import { assessClaims, claimLinks, type ResolveClaim } from '../project/claims.js'
import { digest } from '../project/digest.js'
import { candidate } from './tasks.js'

type Target = { task: string; step: number } | { request: string }

// Sidecar opinions belong only to the local author. No project operation,
// imported Git material or model claim status can write a decision.
export function evidenceScope(db: Library, book: string, scope: Target, write = false) {
  if ('task' in scope) {
    const row = db.taskState(book, scope.task)
    if (!row || (write && (row.step !== scope.step || row.base !== db.currentRevision(book))))
      throw Error('稿件已变化，请重新核对最新步骤。')
    const before = row.base ? db.baseline({ book, base: row.base }) : db.startingPoint(book)
    return {
      view: candidate(db, book, scope.task, scope.step),
      before: before?.project,
      revision: scope.task + '@' + scope.step
    }
  }
  const item = db.read(scope.request)
  if (
    item.book !== book ||
    (write &&
      (item.status === 'pending'
        ? item.base !== db.currentRevision(book)
        : db.head(book)?.request !== scope.request))
  )
    throw Error('提案或正史版本已变化，请重新核对。')
  const before =
    item.status === 'accepted' && db.head(book)?.request === item.request
      ? undefined
      : (item.base ? db.baseline(item) : db.startingPoint(book))?.project
  return { view: item, before, revision: scope.request }
}

export function evidenceResolver(
  db: Library,
  book: string,
  view: Pick<View, 'project' | 'events'>,
  force = false
): ResolveClaim | undefined {
  const notes = db.access.decisions(book)
  if (!force && !notes.length) return
  const byVersion = new Map(notes.map((n) => [n.version, n]))
  const objects = new Map<string, unknown>()
  const p: Project = view.project
  for (const [name, items] of [
    ['claim', p.claims],
    ['passage', p.passages],
    ['beat', p.beats],
    ['event', view.events],
    ['goal', p.goals],
    ['work', p.works],
    ['rule', p.rules],
    ['anchor', p.storyAnchors],
    ['relation', p.relations]
  ] as const)
    for (const item of items ?? []) objects.set(name + ':' + item.id, item)
  for (const e of p.entities ?? []) objects.set(e.kind + ':' + e.id, e)
  const fingerprints = new Map<string, string>()
  let sources: Map<string, unknown> | undefined
  const pins = (c: Claim) =>
    [...(c.supports ?? []), ...(c.counters ?? [])].flatMap((e) => {
      if (!('source' in e)) return []
      sources ??= new Map(
        db.registry.domains
          .find((d) => d.id === 'sources')
          ?.resources?.()
          .map((v) => [String(v.source), v])
      )
      return [[e.source, sources.get(e.source)]]
    })
  return (claim, report) => {
    const refs = [...claimLinks(claim).map((v) => v.ref), ...report.alternatives.map((id) => 'claim:' + id)]
    const linked = refs.map((ref) => {
      if (!fingerprints.has(ref)) {
        const object = objects.get(ref)
        fingerprints.set(
          ref,
          digest([ref, object, object && ref.startsWith('claim:') ? pins(object as Claim) : null])
        )
      }
      return fingerprints.get(ref)
    })
    const evidenceVersion = digest([claim, report, linked, pins(claim)])
    const decision = byVersion.get(evidenceVersion)
    return { evidenceVersion, ...(decision && decision.claim === claim.id && { decision }) }
  }
}

export function recordOpinion(
  db: Library,
  book: string,
  session: string,
  scope: Target,
  id: string,
  version: string,
  note: string | null
) {
  if ('task' in scope) db.access.requireOwner(book, scope.task, session)
  const { view, revision } = evidenceScope(db, book, scope, true)
  const claim = view.project.claims?.find((c) => c.id === id)
  const report = assessClaims(view).find((r) => r.id === id)
  const resolve = evidenceResolver(db, book, view, true)!
  if (!claim || !report?.review || resolve(claim, report).evidenceVersion !== version)
    throw Error('证据已经变化，请重新查看原句。')
  db.access.note(book, session, id, version, revision, note)
  db.record(book, session, (note ? '保留分歧 · ' : '重新复核 · ') + id)
  return { recorded: !!note, version }
}

// Explicit author-side claim reads are the only model surface carrying
// these notes. Do not add them to character graphs or search results.
export function evidenceHandoff(db: Library, book: string, view: View, refs: string[]) {
  const selected = new Set(refs.filter((v) => v.startsWith('claim:')).map((r) => r.slice(6)))
  if (!selected.size) return
  const reports = assessClaims(view).filter((r) => selected.has(r.id))
  if (!reports.length) return
  const byId = new Map(view.project.claims?.filter((c) => selected.has(c.id)).map((c) => [c.id, c]))
  const resolve = evidenceResolver(db, book, view, true)!
  const byRef = new Map(reports.map((r) => [r.id, r]))
  return [...selected].flatMap((id) => {
    const report = byRef.get(id)
    if (!report) return []
    const claim = byId.get(report.id)!
    const revision = resolve(claim, report)
    return {
      ref: 'claim:' + claim.id,
      classification: claim.status,
      needsReview: report.review && !revision.decision,
      ...(report.result && { test: report.result.state }),
      alternatives: report.alternatives,
      ...revision
    }
  })
}
