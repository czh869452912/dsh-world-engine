import { z } from 'zod'
import { draftReader } from './archiveDraft.js'
import { id, type Project } from './model.js'
import { checkpoint } from './checkpoints.js'
import { defaultSettings } from './preferences.js'
import type { Library } from './store.js'
import { evaluate } from './schema.js'
import { replayDigest } from './archiveExport.js'
import { digest } from './digest.js'

const draftSelection = z
  .object({
    task: id,
    step: z.number().int().positive()
  })
  .strict()
export { draftSelection }
export type DraftSelection = z.infer<typeof draftSelection>

const fields = z
  .object({
    objective: id,
    checks: z.array(z.object({ kind: id }).passthrough()).max(20),
    project: z.unknown(),
    checkpoint: checkpoint.optional(),
    journey: z.record(z.unknown()).optional(),
    complete: z.boolean().optional(),
    requireScene: z.boolean().optional(),
    preserveHistory: z.boolean().optional(),
    auto: z.boolean().optional()
  })
  .strict()
const handoff = z
  .object({
    format: z.literal('world-draft/1'),
    base: z.string(),
    replay: z.string(),
    data: fields
  })
  .strict()
export type Handoff = z.infer<typeof handoff> & { data: { project: Project } }

// No operation log, approval ticket, DSH goal, settings grants or session keys
// go to a work branch. An imported task is always a new, unsubmitted draft.
export function captureTask(
  db: Library,
  book: string,
  session: string,
  head: ReturnType<Library['read']>,
  selection: DraftSelection
): Handoff {
  const { task, step } = draftSelection.parse(selection)
  const row = db.task(book, task)
  if (
    !row ||
    row.step !== step ||
    row.base !== head.base + 1 ||
    (row.proposal && db.read(row.proposal).status !== 'rejected')
  )
    throw Error('请选本版最新且未送审的草稿')
  const d = JSON.parse(row.payload)
  if (d.session !== session) throw Error('只能携带本会话的草稿')
  if (d.settings?.follow || d.viewWrites?.length || d.catchUp)
    throw Error('跟随写稿与独立视角需要原授权。请先完成该稿，或通过工程包迁移书库。')
  const candidate = evaluate(d.project, db.registry)
  const data = fields.parse({
    project: candidate.project,
    objective: d.objective,
    checks: d.checks,
    checkpoint: d.checkpoint,
    complete: d.settings?.complete,
    journey: d.journey,
    requireScene: d.requireScene,
    preserveHistory: d.preserveHistory,
    auto: d.auto
  })
  return {
    format: 'world-draft/1',
    base: digest(head.project),
    replay: replayDigest(candidate),
    data: { ...data, project: candidate.project }
  }
}

export function decodeTask(db: Library, project: Project, value: unknown) {
  const packet = handoff.parse(value)
  const d = packet.data
  if (packet.base !== digest(project)) throw Error('工作稿与正式基线不一致')
  const { complete, ...data } = d
  const task = draftReader(db.registry)({
    ...data,
    operations: [],
    passed: false,
    settings: { ...defaultSettings, complete: !!complete }
  })
  const view = evaluate(task.project, db.registry)
  if (replayDigest(view) !== packet.replay || task.project.branch !== project.branch)
    throw Error('工作稿重放或世界线不一致')
  return { ...task, suggestions: undefined, review: undefined, viewWrites: undefined }
}
