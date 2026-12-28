import type { DatabaseSync } from 'node:sqlite'
import type { Command } from '../services/registry.js'
import { storeDraft } from './draftStorage.js'

export type TaskSummary = {
  checkpoint?: unknown
  rebasedFrom?: { task: string }
  objective: string
  session?: string
  passed: boolean
  project: { horizon?: number }
  operations: Command[]
}

export function insertStep(
  db: DatabaseSync,
  book: string,
  task: string,
  base: number,
  step: number,
  data: TaskSummary | string,
  proposal: string | null = null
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
    const first =
      step === 1 && operations.find((o) => ['chapter.append', 'passage.write', 'work.write'].includes(o.op))
    const meta = JSON.stringify({
      ...(data.checkpoint ? { tracked: true } : {}),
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
