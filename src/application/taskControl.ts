import { digest } from '../project/digest.js'
import type { Library } from '../project/store.js'
import { loadDraft, restoreWorkingDraft } from './tasks.js'

export type Control = 'select' | 'pause' | 'resume' | 'copy' | 'draft' | 'review'

export function taskControl(
  db: Library,
  session: string,
  book: string,
  task: string,
  step: number,
  command: Control
) {
  const { row, data } = loadDraft(db, book, task)
  // A paused draft can go stale while someone approves another proposal.
  // The owner must be able to unpause it before rebasing.
  if (
    db.bound(session) !== book ||
    step !== row.step ||
    (command !== 'resume' && row.base !== db.currentRevision(book))
  )
    throw Error('稿件或基线已更新，请重新选择最新稿。')
  const proposal = row.proposal && db.read(row.proposal)
  if (proposal && proposal.status !== 'rejected') throw Error('请在审阅中处理这份稿件。')
  if (command === 'copy') {
    if (db.access.own(book, task, session)) throw Error('本会话的稿件可直接另起一稿。')
    const settings = db.authorSettings(session, book)
    if (data.journey?.hold || data.followPause || db.access.paused(book, task))
      throw Error('原稿已暂停，请由原会话恢复后再交接。')
    if (data.viewWrites?.length || data.catchUp || settings.follow || data.settings?.follow)
      throw Error('涉及独立视角或跟随授权，请在原会话处理，不能复制授权。')
    // Explicit author action only. No prior session permissions, approvals,
    // model execution, or preflight tickets travel with a working copy.
    const copy = digest(['author-copy', book, session, task, step])
    if (!db.taskState(book, copy)) {
      restoreWorkingDraft(
        db,
        book,
        session,
        {
          ...data,
          settings: data.settings ? settings : undefined,
          rebasedFrom: undefined,
          derivedFrom: { task, step, base: row.base, objective: data.objective, checks: data.checks.length },
          requireScene: data.requireScene || settings.complete || db.sceneRequired(session, book, row.base)
        },
        copy
      )
      db.access.setTerms(book, session, copy, { mode: 'draft' })
      db.record(book, session, '复制工作稿 · ' + data.objective, undefined, undefined, row.base)
    }
    return { task: copy, step: db.taskState(book, copy)!.step, command }
  }
  db.access.requireOwner(book, task, session)
  if (command === 'select') db.access.choose(book, session, task)
  else if (command === 'pause' || command === 'resume') db.access.pause(book, task, command === 'pause')
  else db.access.setTerms(book, session, task, { ...db.access.terms(book, session, task), mode: command })
  const names = {
    select: '选为当前稿',
    pause: '暂停写入',
    resume: '恢复写入',
    draft: '只留草稿',
    review: '允许送审'
  }
  db.record(book, session, names[command] + ' · ' + data.objective, undefined, undefined, row.base)
  return { task, step, command }
}
