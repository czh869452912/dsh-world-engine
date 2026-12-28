import { review } from './tasks.js'
import type { Library } from '../project/store.js'
import type { Checkpoint } from '../project/checkpoints.js'
import { digest } from '../project/digest.js'
import { id } from '../project/model.js'

type RecordRow = ReturnType<Library['sessionTasks']>[number]

function summary(row: RecordRow, head: number) {
  const status =
    row.status === 'accepted'
      ? 'accepted'
      : row.base !== head
        ? 'stale'
        : (row.status ?? (row.passed ? 'validated' : 'blocked'))
  return {
    task: row.task,
    step: row.step,
    draft: row.task + '@' + row.step,
    objective: row.objective,
    base: row.base,
    status,
    ...(row.supersedes && { supersedes: row.supersedes }),
    tracked: !!row.tracked
  }
}

export function taskDirectory(
  db: Library,
  book: string,
  session: string,
  base: number,
  query: string | undefined,
  offset = 0,
  limit = 10
) {
  const q = query?.trim().toLowerCase()
  const rows = db
    .sessionTasks(book, session)
    .map((row) => summary(row, base))
    .filter((row) => !q || [row.task, row.objective, row.status].some((s) => s.toLowerCase().includes(q)))
  const results = rows.slice(offset, offset + Math.min(limit, 20))
  return {
    line: book,
    base,
    total: rows.length,
    results,
    nextOffset: offset + results.length < rows.length ? offset + results.length : null
  }
}

// A fresh model may have no usable conversation summary or draft handle.
// A checkpoint is a pointer, not authorization to run, publish or approve.
export function recoverTask(db: Library, book: string, session: string, base: number, task?: string) {
  const rows = db.sessionTasks(book, session, task === undefined ? undefined : id.parse(task))
  // An accepted successor closes its origin as well. Keep the stale draft
  // available by id, without accidentally resuming it after compaction.
  const superseded = new Set(rows.map((r) => r.supersedes).filter(Boolean))
  const row =
    task !== undefined
      ? rows[0]
      : (rows.find((r) => r.tracked && r.status !== 'accepted' && !superseded.has(r.task)) ??
        rows.find((r) => r.base === base && r.status !== 'accepted') ??
        rows[0])
  if (!row || row.step !== row.latest) {
    if (task !== undefined) throw Error('当前会话没有该任务，请用 world_read({tasks:true}) 查询')
    return { line: book, base, found: false }
  }
  const entry = db.task(book, row.task, row.step)!
  const data = JSON.parse(entry.payload) as { checkpoint?: Checkpoint; checks: unknown[]; session?: string }
  if (data.session !== session) throw Error('任务不属于当前会话')
  const r = review(db, book, row.task, row.step)
  const { journey, follow, results, anchors, production, claims, stale, receipt, ok } = r.validation
  const paused = journey?.hold || r.followPause
  return {
    ...summary(row, base),
    line: book,
    found: true,
    head: base,
    status: r.status,
    objectiveVersion: digest([r.objective, data.checks]),
    checkpoint: data.checkpoint,
    feedback: r.feedback,
    paused,
    request: r.request,
    committed: r.committed,
    counts: { events: r.changes.totalEvents, passages: r.changes.totalPassages },
    validation: {
      ok,
      receipt,
      results: results.map(({ check, ...v }) => ({ kind: check.kind, ...v })),
      blockedAnchors: anchors?.filter((a) => a.blocked).slice(0, 8),
      production: production?.slice(0, 6),
      stale: stale.slice(0, 12),
      claims: claims?.total,
      ...(journey && {
        journey: { complete: journey.complete, current: journey.current, next: journey.next }
      }),
      ...(follow && { follow: { remaining: follow.remaining, work: follow.work, blocked: follow.blocked } })
    },
    next:
      r.status === 'stale'
        ? '基线已变化。核对差异后用 world_edit({draft,base:head,rebase:true,changes:[]}) 迁移至新稿。原稿保留。'
        : paused
          ? '已暂停，等待作者要求继续。'
          : r.status === 'validated'
            ? '校验通过。核对原目标与 checkpoint，确认交付范围后再送审。'
            : r.next
  }
}
