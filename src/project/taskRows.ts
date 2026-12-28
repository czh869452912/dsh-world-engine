import type { DatabaseSync } from 'node:sqlite'
import type { Command } from '../services/registry.js'
import { storeDraft } from './draftStorage.js'
import type { Checkpoint } from './checkpoints.js'

// Only opaque fingerprints in the local catalogue. No host session pointer
// or goal text in a draft, exported project or Git snapshot.
export type TaskContext = { key: string; objective: string; revision: number }

export type TaskSummary = {
  checkpoint?: Checkpoint
  derivedFrom?: { task: string; step: number }
  rebasedFrom?: { task: string; step?: number }
  objective: string
  session?: string
  passed: boolean
  project: { horizon?: number; gates?: unknown[] }
  checks?: unknown[]
  operations: Command[]
}

export function insertStep(
  db: DatabaseSync,
  book: string,
  task: string,
  base: number,
  step: number,
  data: TaskSummary | string,
  proposal: string | null = null,
  { context, imported = false }: { context?: TaskContext; imported?: boolean } = {}
) {
  const payload = typeof data === 'string' ? data : storeDraft(db, book, data)
  db.prepare('INSERT INTO creative_tasks(book,task,base,step,payload,proposal) VALUES(?,?,?,?,?,?)').run(
    book,
    task,
    base,
    step,
    payload,
    proposal
  )
  // List queries only need these fields. Keep one shape for old payloads
  // and new summaries so a mixed database needs no backfill.
  if (typeof data !== 'string') {
    const { objective, passed, session, project, operations } = data
    const tracked = !!(data.checkpoint || data.derivedFrom)
    let binding = tracked && session ? context : undefined
    const prior = step > 1 ? { task, step: step - 1 } : data.rebasedFrom
    if (tracked && session && prior?.step) {
      const row = db
        .prepare(
          "SELECT json_extract(meta,'$.context') stamp FROM task_catalog WHERE book=? AND task=? AND step=? AND json_extract(meta,'$.session')=?"
        )
        .get(book, prior.task, prior.step, session)
      if (row?.stamp) {
        const previous = JSON.parse(String(row.stamp)) as TaskContext
        // Keep the first objective for comparison across edits of the same goal.
        if (!binding || binding.key === previous.key) binding = previous
      }
    }
    const first =
      step === 1 && operations.find((o) => ['chapter.append', 'passage.write', 'work.write'].includes(o.op))
    const meta = JSON.stringify({
      dynamicChecks: !!(data.checks?.length || data.project.gates?.length),
      ...(!session && { importedReadOnly: imported }),
      ...(binding && { context: binding }),
      ...(tracked ? { tracked: true } : {}),
      ...(data.derivedFrom && { origin: data.derivedFrom.task + '@' + data.derivedFrom.step }),
      ...(data.checkpoint?.stage && { stage: data.checkpoint.stage }),
      ...(data.checkpoint?.next && { next: Array.from(data.checkpoint.next).slice(0, 100).join('') }),
      ...(data.rebasedFrom && { rebasedFrom: { task: data.rebasedFrom.task } }),
      objective,
      passed,
      session,
      project: { horizon: project.horizon },
      operations: first ? [{ op: first.op, chapter: first.chapter }] : []
    })
    db.prepare('INSERT INTO task_catalog(book,task,step,meta) VALUES(?,?,?,?)').run(book, task, step, meta)
  }
}
