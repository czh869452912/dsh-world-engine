import { review, type Draft } from './tasks.js'
import { checkResults, gateReceipt, manifestKey } from '../project/gates.js'
import { evaluate } from '../project/schema.js'
import type { Library } from '../project/store.js'
import type { Checkpoint } from '../project/checkpoints.js'
import type { TaskContext } from '../project/taskRows.js'
import { digest } from '../project/digest.js'
import { id } from '../project/model.js'

type RecordRow = ReturnType<Library['sessionTasks']>[number]

function association(row: RecordRow, context?: TaskContext) {
  if (!context) return
  if (!row.contextKey) return 'unbound'
  if (row.contextKey !== context.key) return 'other'
  return row.contextObjective === context.objective ? 'matched' : 'changed'
}

function summary(row: RecordRow, head: number, context?: TaskContext) {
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
    ...(context && { context: association(row, context), savedRevision: row.contextRevision }),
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
  limit = 10,
  context?: TaskContext
) {
  const q = query?.trim().toLowerCase()
  const rows = db
    .sessionTasks(book, session)
    .map((row) => summary(row, base, context))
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

export function taskCheck(
  db: Library,
  book: string,
  task: string,
  step: number,
  index: number,
  { offset, limit }: { offset: number; limit: number }
) {
  const row = db.task(book, task, step)
  if (!row) throw Error('当前世界线没有这个任务步骤')
  const data = JSON.parse(row.payload) as Draft
  const checks = data.checks ?? []
  const gate = data.project.gates?.[index - checks.length]
  const check = checks[index] ?? gate?.check
  if (!check) throw Error('未找到此项条件，check 使用 validation.results 从 0 开始的序号')
  const key = manifestKey(check.kind)
  const values = key && check[key]
  const total = Array.isArray(values) ? values.length : 1
  if (offset >= total) throw Error('超出清单范围，请按 nextOffset 翻页')
  const page =
    key && Array.isArray(values) ? { ...check, [key]: values.slice(offset, offset + limit) } : check
  const view = evaluate(data.project, db.registry)
  return {
    base: row.base,
    head: db.currentRevision(book),
    index,
    ...(gate && { gate: { id: gate.id, title: gate.title } }),
    receipt: gateReceipt(view, checks),
    total,
    offset,
    nextOffset: offset + limit < total ? offset + limit : null,
    scope: page !== check && (offset > 0 || limit < total) ? 'page' : 'check',
    result: checkResults(view, [page], db.registry)[0]
  }
}

// A fresh model may have no usable conversation summary or draft handle.
// A checkpoint is a pointer, not authorization to run, publish or approve.
export function recoverTask(
  db: Library,
  book: string,
  session: string,
  base: number,
  task?: string,
  context?: TaskContext
) {
  const all = db.sessionTasks(book, session, task === undefined ? undefined : id.parse(task))
  // An accepted successor closes its origin as well. Keep the stale draft
  // available by id, without accidentally resuming it after compaction.
  const superseded = new Set(all.map((r) => r.supersedes).filter(Boolean))
  const available = all.filter((r) => !superseded.has(r.task))
  // Two branches may serve different versions of the same host goal. A
  // recent note on an older branch cannot move recovery off the live goal.
  const related = context && available.filter((r) => r.contextKey === context.key)
  const exact = related?.filter((r) => r.contextObjective === context?.objective)
  const matching = exact?.length ? exact : related
  const rows =
    task !== undefined || !context
      ? all
      : matching?.length
        ? matching
        : available.filter((r) => !r.contextKey)
  const row =
    task !== undefined
      ? rows[0]
      : (rows.find((r) => r.tracked && r.status !== 'accepted' && !superseded.has(r.task)) ??
        rows.find((r) => r.base === base && r.status !== 'accepted') ??
        rows[0])
  if (!row || row.step !== row.latest) {
    if (task !== undefined) throw Error('当前会话没有该任务，请用 world_read({tasks:true}) 查询')
    return {
      line: book,
      base,
      found: false,
      ...(context && {
        next: '当前目标没有对应检查点。可用 world_read({tasks:true}) 核对其他任务，勿自动续接。'
      })
    }
  }
  const entry = db.task(book, row.task, row.step)!
  const data = JSON.parse(entry.payload) as { checkpoint?: Checkpoint; checks: unknown[]; session?: string }
  if (data.session !== session) throw Error('任务不属于当前会话')
  const r = review(db, book, row.task, row.step)
  const { journey, follow, results, anchors, production, claims, stale, receipt, ok } = r.validation
  const paused = journey?.hold || r.followPause
  return {
    ...summary(row, base, context),
    line: book,
    found: true,
    head: base,
    status: r.status,
    objectiveVersion: digest([r.objective, data.checks]),
    ...(r.derivedFrom && { derivedFrom: r.derivedFrom }),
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
      context && association(row, context) !== 'matched'
        ? '本稿未关联当前目标或目标内容已改变。先核对宿主目标、原范围和验收条件，再决定是否续接。'
        : r.status === 'stale'
          ? '基线已变化。核对差异后用 world_edit({draft,base:head,rebase:true,changes:[]}) 迁移至新稿。原稿保留。'
          : paused
            ? '已暂停，等待作者要求继续。'
            : r.status === 'validated'
              ? '校验通过。核对原目标与 checkpoint，确认交付范围后再送审。'
              : r.next
  }
}
