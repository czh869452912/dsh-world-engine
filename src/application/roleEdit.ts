import { digest } from '../project/digest.js'
import { evaluate } from '../project/schema.js'
import type { Library } from '../project/store.js'
import type { TaskContext } from '../project/taskRows.js'
import { roleChoices, type Question } from './roleChoices.js'
import { stageTask } from './tasks.js'

const busy = new WeakMap<Library, Set<string>>()

export async function editWithRoles(
  db: Library,
  book: string,
  input: { base: number; task: string; step: number; operations: { op?: unknown }[] },
  caller: { id: string; context?: TaskContext },
  guard: () => void,
  choose: (question: Question, check: () => void) => Promise<unknown>
) {
  const { base, task, step, operations } = input
  const session = caller.id
  const mode = db.writingMode(session)
  const staged = stageTask(db, book, input, true, caller)
  // Repeated tool calls reuse the saved result. A new setting does not
  // retroactively authorize an old task or imported archive.
  if (
    !staged.data?.settings?.offstage ||
    staged.data.catchUp ||
    staged.data.followPause ||
    staged.data.journey?.hold ||
    staged.data.derivedFrom ||
    staged.data.reverted ||
    staged.data.rebasedFrom ||
    !['story', 'auto'].includes(mode) ||
    !db.authorSettings(session, book).offstage ||
    !operations.some((op) => op.op === 'advance') ||
    !staged.head.project.rules.some((r) => r.offer)
  )
    return staged.commit()
  const previous =
    staged.previous && staged.previous.horizon > staged.head.through
      ? evaluate(staged.previous, db.registry)
      : staged.head
  if (staged.view.through <= previous.through) return staged.commit()
  const key = JSON.stringify([book, session])
  let active = busy.get(db)
  if (!active) busy.set(db, (active = new Set()))
  if (active.has(key)) throw Error('本会话正在核对场外选择，请等待当前回执。')
  const state = digest(db.taskState(book, task) ?? null)
  function check() {
    guard()
    if (
      db.bound(session) !== book ||
      db.currentRevision(book) !== base ||
      digest(db.taskState(book, task) ?? null) !== state ||
      db.writingMode(session) !== mode ||
      !db.authorSettings(session, book).offstage
    )
      throw Error('场外选择期间授权、稿步或世界线已变化。未写入提议，请重读最新稿。')
    db.access.requireWrite(book, session, step ? task : undefined)
  }
  active.add(key)
  try {
    check()
    const result = await roleChoices(
      staged.head,
      previous,
      staged.view,
      db.registry,
      50 - operations.length,
      staged.data.roles,
      async (question) => {
        check()
        const answer = await choose(question, check)
        check()
        return answer
      }
    )
    check()
    const { log } = result
    if (!result.operations.length) {
      if (log.rows.length || log.more) staged.data.roles = log
      return staged.commit()
    }
    // Validate the exact requested step with the additional actions before
    // any write. Incompatible edits leave the author's original candidate
    // intact and make the rejected choice visible for manual resolution.
    let final: typeof staged | undefined
    try {
      const replay = stageTask(db, book, input, true, caller, undefined, undefined, {
        version: staged.version,
        log,
        operations: result.operations
      })
      if (replay.view && digest(replay.view) === digest(result.view)) final = replay
    } catch {
      // A dependent production, quoted passage or checkpoint may conflict.
    }
    check()
    if (!final) {
      for (const row of log.rows.slice(staged.data.roles?.rows.length ?? 0))
        if (row.state === 'selected') row.state = 'conflict'
      staged.data.roles = log
      return staged.commit()
    }
    return final.commit()
  } finally {
    active.delete(key)
  }
}
