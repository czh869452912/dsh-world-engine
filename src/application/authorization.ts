import { z } from 'zod'
import type { Library } from '../project/store.js'
import { id } from '../project/model.js'
import { candidate } from './tasks.js'
import { writingBrief } from '../project/works.js'
import { digest } from '../project/digest.js'
import { unitById } from '../project/script.js'

// A grant is owned by the author service, outside user-editable projects.
// A saved plan, a tool call or a POV name is never a grant.
export const writingSource = z
  .object({
    request: id,
    work: id.default('main'),
    unit: id,
    draft: z.object({ task: id, step: z.number().int().positive() }).strict().optional()
  })
  .strict()
type Source = z.infer<typeof writingSource>

export function writingScope(book: string, target: Source) {
  const { request, work, unit, draft } = target
  return JSON.stringify([book, request, work, unit, draft?.task, draft?.step])
}

export function previewWriting(db: Library, book: string, target: Source) {
  const head = db.workingHead(book)
  const { draft, work, unit } = target
  if (!head || head.request !== target.request) throw Error('请重新核对最新世界线与版本')
  if (draft) {
    const row = db.task(book, draft.task)
    if (!row || row.step !== draft.step || row.base !== head.base + 1 || row.proposal)
      throw Error('草稿步骤已更换或已送审，请重新选择')
  }
  const view = draft ? candidate(db, book, draft.task, draft.step) : head
  const item = unitById(view.project, work, unit)
  const brief = writingBrief(view, db.registry, work, unit)
  const scope = writingScope(book, target)
  const token = digest([scope, item.work.module, item.work.moduleVersion, brief])
  return { brief, token, allowed: db.approvedBrief(scope) === token, base: head.base + 1 }
}

export function approveWriting(
  db: Library,
  session: string,
  book: string,
  target: Source,
  token: string,
  allow: boolean
) {
  const preview = previewWriting(db, book, target)
  if (preview.token !== token) throw Error('写稿材料已变，请重新打开完整预览')
  db.decideBrief(session, book, writingScope(book, target), token, allow)
  return { allowed: allow }
}
