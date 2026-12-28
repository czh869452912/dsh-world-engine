import type { Library } from '../../project/store.js'
import { activeDraft } from '../../application/recovery.js'
import type { Desk } from './ui.js'

export function desk(db: Library, session: string): Desk {
  const info = db.summary(session)
  if (!('book' in info))
    return { db, session, book: '', base: 0, title: '', branch: '', mode: info.writingMode, pending: [] }
  const book = info.book
  const base = Number(info.version)
  return {
    db,
    session,
    book,
    base,
    title: String(info.world ?? ''),
    branch: String(info.branch ?? ''),
    mode: info.writingMode,
    pending: book ? db.submissions(book, session) : [],
    draft: book ? activeDraft(db, book, session, base) : undefined
  }
}
