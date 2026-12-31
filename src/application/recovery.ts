import { review, verifySavedStep, type Draft } from './tasks.js'
import { checkResults, compactChecks, gateReceipt } from '../project/gates.js'
import { manifestKey, manifestPageSize } from '../project/manifest.js'
import { evaluate } from '../project/schema.js'
import type { Library } from '../project/store.js'
import { checkpointSummary, type Checkpoint } from '../project/checkpoints.js'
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
    ...(row.origin && { fromDraft: row.origin }),
    ...(row.stage && { stage: row.stage }),
    ...(row.planned && { planned: row.planned }),
    tracked: !!row.tracked
  }
}

// Catalog flags describe the save, never a proof of current file contents.
// Re-read at most one screen of immutable steps, and only for active checks.
export function freshStatus(db: Library, book: string, task: string, step: number, saved: string) {
  if (!['validated', 'blocked', 'pending'].includes(saved) || !db.access.shouldRecheck(book, task, step))
    return { status: saved, assessment: 'saved', verified: undefined }
  try {
    return { ...verifySavedStep(db, book, task, step), assessment: 'current', savedStatus: saved }
  } catch {
    return {
      status: saved === 'pending' ? saved : 'blocked',
      assessment: 'unverified',
      savedStatus: saved,
      verified: false
    }
  }
}

export function activeDraft(
  db: Library,
  book: string,
  session: string,
  base: number,
  scope: 'session' | 'agent' = 'session',
  context?: TaskContext
) {
  const live = db.liveDraft(book, session, base, scope, context)
  if (!live) return
  const current = freshStatus(
    db,
    book,
    live.task,
    live.step,
    live.status ?? (live.passed ? 'validated' : 'blocked')
  )
  return {
    ...live,
    passed: current.verified === undefined ? live.passed : Number(current.verified),
    paused: db.access.paused(book, live.task)
  }
}

export function authorRows(
  db: Library,
  book: string,
  session: string,
  base: number,
  rows: ReturnType<Library['tasks']>,
  context?: TaskContext
) {
  const selected = db.access.preferred(book, session, base, context)
  const summarize = (row: (typeof rows)[number]): (typeof rows)[number] => {
    const task = String(row.task)
    const saved = String(row.status ?? (row.passed ? 'validated' : 'blocked'))
    const live = freshStatus(db, book, task, Number(row.step), row.base !== base ? 'stale' : saved)
    return {
      ...row,
      savedPassed: row.passed,
      passed: live.verified === undefined ? row.passed : Number(live.verified),
      assessment: live.assessment,
      readOnly: Number(!db.access.own(book, task, session)),
      hasChecks: Number(db.access.shouldRecheck(book, task, Number(row.step))),
      selected: Number(row.base === base && task === selected),
      paused: Number(db.access.paused(book, task))
    }
  }
  return db.registry.withResources('review', () => rows.map(summarize))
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
  const selected = db.access.preferred(book, session, base, context)
  // Only a status search needs to recheck beyond this page. A name or
  // task-id search can continue to work from the lightweight catalog.
  const statusQuery = q && ['validated', 'blocked'].some((label) => label.includes(q))
  const rows = db
    .sessionTasks(book, session)
    .map((row) => summary(row, base, context))
    .map((row) => (statusQuery ? { ...row, ...freshStatus(db, book, row.task, row.step, row.status) } : row))
    .filter((row) => !q || [row.task, row.objective, row.status].some((s) => s.toLowerCase().includes(q)))
  if (selected) rows.sort((a, b) => Number(b.task === selected) - Number(a.task === selected))
  const results = rows.slice(offset, offset + Math.min(limit, 20)).map((row) => ({
    ...row,
    ...(!statusQuery && freshStatus(db, book, row.task, row.step, row.status)),
    selected: row.base === base && selected === row.task,
    paused: db.access.paused(book, row.task),
    read: { task: row.task }
  }))
  return {
    line: book,
    base,
    total: rows.length,
    results,
    nextOffset: offset + results.length < rows.length ? offset + results.length : null,
    ...(offset + results.length < rows.length && {
      nextRead: { tasks: true, query, limit, offset: offset + results.length }
    })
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
  return checkPage(
    db,
    book,
    row.base,
    evaluate(data.project, db.registry),
    data.checks ?? [],
    { draft: task + '@' + step },
    index,
    offset,
    limit
  )
}

export function proposalCheck(
  db: Library,
  book: string,
  request: string,
  index: number,
  { offset, limit }: { offset: number; limit: number }
) {
  const item = db.read(request)
  if (item.book !== book) throw Error('提案不属于本书')
  const { checks } = db.proposalRequirements(book, request)
  return checkPage(db, book, item.base, item, checks, { request }, index, offset, limit)
}

function checkPage(
  db: Library,
  book: string,
  base: number,
  view: ReturnType<typeof evaluate>,
  checks: Draft['checks'],
  owner: { draft: string } | { request: string },
  index: number,
  offset: number,
  requested: number
) {
  const limit = Math.min(requested, manifestPageSize)
  const gate = view.project.gates?.[index - checks.length]
  const check = checks[index] ?? gate?.check
  if (!check) throw Error('未找到此项条件，check 使用 validation.results 从 0 开始的序号')
  const key = manifestKey(check.kind)
  const values = key && check[key]
  const total = Array.isArray(values) ? values.length : 1
  if (offset >= total) throw Error('超出清单范围，请按 nextOffset 翻页')
  const page =
    key && Array.isArray(values) ? { ...check, [key]: values.slice(offset, offset + limit) } : check
  return {
    base,
    head: db.currentRevision(book),
    index,
    ...(gate && { gate: { id: gate.id, title: gate.title } }),
    receipt: gateReceipt(view, checks),
    total,
    offset,
    nextOffset: offset + limit < total ? offset + limit : null,
    ...(offset + limit < total && { nextRead: { ...owner, check: index, offset: offset + limit, limit } }),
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
  const viable = rows.filter((r) => r.base === base && r.status !== 'accepted' && !superseded.has(r.task))
  const selected = db.access.preferred(book, session, base, context)
  const chosen = viable.filter((r) => db.access.isSelected(book, session, r.task))
  // A choice among pre-goal drafts is useful for inspection. It cannot
  // establish that the author wants this new goal applied to that draft.
  const choice = viable.find((r) => r.task === selected) ?? (chosen.length === 1 ? chosen[0] : undefined)
  if (task === undefined && context && viable.length > 1 && !choice) {
    return {
      line: book,
      base,
      found: false,
      selection: 'required',
      readOnly: true,
      total: viable.length,
      candidates: viable.slice(0, 12).map((v) => ({
        ...summary(v, base, context),
        ...freshStatus(db, book, v.task, v.step, summary(v, base, context).status),
        paused: db.access.paused(book, v.task),
        read: { task: v.task }
      })),
      nextRead: { tasks: true },
      next: '同一目标存在多份稿件。只读核对各稿，等待作者在创作任务中选定当前稿，不要按保存顺序续写。'
    }
  }
  const row =
    task !== undefined
      ? rows[0]
      : choice
        ? choice
        : (viable.find((r) => r.tracked) ??
          viable[0] ??
          rows.find((r) => r.tracked && r.status !== 'accepted' && !superseded.has(r.task)) ??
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
  const paused = db.access.paused(book, row.task) ? '作者已暂停' : journey?.hold || r.followPause
  const acceptance = r.acceptance
  return {
    ...summary(row, base, context),
    line: book,
    selection: task !== undefined ? 'explicit' : choice ? 'author' : context ? 'unique' : 'recent',
    found: true,
    head: base,
    status: r.status,
    objectiveVersion: digest([r.objective, data.checks]),
    mandate: db.access.terms(book, session, row.task) ?? db.access.terms(book, session),
    acceptance,
    ...(acceptance.readOnly && { readOnly: true }),
    nextRead: { draft: row.task + '@' + row.step },
    ...(r.derivedFrom && { derivedFrom: r.derivedFrom }),
    checkpoint: checkpointSummary(data.checkpoint),
    consequences: r.consequences,
    feedback: r.feedback,
    paused,
    request: r.request,
    committed: r.committed,
    counts: { events: r.changes.totalEvents, passages: r.changes.totalPassages },
    validation: {
      ok,
      receipt,
      results: compactChecks(results, { draft: row.task + '@' + row.step }).map((v) => ({
        kind: v.check.kind,
        ...v
      })),
      blockedAnchors: anchors?.filter((a) => a.blocked).slice(0, 8),
      production: production?.slice(0, 6),
      stale: stale.slice(0, 12),
      claims: claims?.total,
      ...(journey && {
        journey: { complete: journey.complete, current: journey.current, next: journey.next }
      }),
      ...(follow && { follow: { remaining: follow.remaining, work: follow.work, blocked: follow.blocked } })
    },
    next: acceptance.readOnly
      ? acceptance.guidance
      : r.status === 'stale'
        ? '基线已变化。核对差异后用 world_edit({draft,base:head,rebase:true,changes:[]}) 迁移至新稿。原稿保留。'
        : paused
          ? '已暂停，等待作者要求继续。'
          : r.status === 'validated'
            ? r.acceptance.guidance
            : r.next
  }
}
