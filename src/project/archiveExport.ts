import type { DatabaseSync } from 'node:sqlite'
import type { Library } from './store.js'
import { ArchiveMedia, prepareArchive } from './archive.js'
import { portableDraft } from './archiveDraft.js'
import { snapshotReader } from './draftStorage.js'
import { digest } from './digest.js'

// Export a single family, even when invoked on a derived line. In particular,
// never serialize the SQLite file, host activity, credentials or author grants.
const family = 'WITH family(book) AS (SELECT ? UNION ALL SELECT book FROM world_lines WHERE root=?) '
export function replayDigest({
  events,
  through,
  waiting,
  review
}: Pick<ReturnType<Library['read']>, 'events' | 'through' | 'waiting' | 'review'>) {
  return digest([events, through, waiting, review])
}

function* records(sql: DatabaseSync, root: string, session: string) {
  const media = new ArchiveMedia()
  const read = (query: string) => sql.prepare(family + query).iterate(root, root)
  for (const { payload, note, ...meta } of read(
    `SELECT e.book,e.request,e.base,e.label,e.status,e.created,e.payload,n.note
       FROM entries e JOIN family USING(book) LEFT JOIN review_notes n USING(request) ORDER BY e.rowid`
  )) {
    const view = JSON.parse(String(payload))
    media.reference(view.project)
    yield {
      type: 'entry',
      ...meta,
      project: view.project,
      replay: replayDigest(view),
      note: note ?? undefined
    }
  }
  for (const { plan, report, ...meta } of read(
    'SELECT s.book,s.task,s.source,s.plan,s.report FROM world_sketches s JOIN family USING(book) ORDER BY s.rowid'
  )) {
    const { intent, nodes } = JSON.parse(String(plan))
    yield { type: 'sketch', ...meta, plan: { intent, nodes }, report: report && JSON.parse(String(report)) }
  }
  const readStep = snapshotReader(sql, true)
  for (const { payload, ...meta } of read(
    `SELECT t.book,t.task,t.step,t.base,t.proposal,t.payload
       FROM creative_tasks t JOIN family USING(book) ORDER BY t.rowid`
  )) {
    const step = portableDraft(readStep(String(meta.book), String(payload)), session)
    media.reference(step.data.project)
    yield { type: 'step', ...meta, ...step }
  }
  for (const { book, payload } of read(
    'SELECT s.book,s.payload FROM local_samples s JOIN family USING(book) ORDER BY s.rowid'
  ))
    yield { type: 'sample', book, data: JSON.parse(String(payload)) }
  for (const meta of read(
    `SELECT t.book,t.source,t.request,t.base,t.recorded
       FROM world_trace t JOIN family USING(book) WHERE t.source <> '接收待审稿' ORDER BY t.id`
  ))
    yield { type: 'trace', ...meta }
  for (const { hash, mime, content } of sql
    .prepare('SELECT hash,mime,content FROM world_media WHERE root=? ORDER BY rowid')
    .iterate(root)) {
    const bytes = Buffer.from(content as Uint8Array)
    media.verify(String(hash), String(mime), bytes)
    yield { type: 'media', hash, mime, data: bytes.toString('base64') }
  }
  media.check()
}

export function prepareExport(
  db: Library,
  sql: DatabaseSync,
  session: string,
  active: string,
  request: string
) {
  if (db.bound(session) !== active) throw Error('会话已切换，请在当前世界重新导出')
  const head = db.workingHead(active)
  if (!head || head.request !== request) throw Error('当前版本已更新，请刷新后重新导出')
  const root = db.family(active)
  const settings = (book: string) => {
    const row = sql
      .prepare('SELECT payload FROM author_settings WHERE book=? AND session=?')
      .get(book, session)
    return row && JSON.parse(String(row.payload))
  }
  const branches = sql
    .prepare('SELECT book,name,origin FROM world_lines WHERE root=? ORDER BY rowid')
    .all(root)
    .map(({ book, name, origin }) => ({
      book: String(book),
      name: String(name),
      origin: JSON.parse(String(origin)),
      settings: settings(String(book))
    }))
  const start = sql.prepare('SELECT title FROM world_starts WHERE book=?').get(root)?.title as
    | string
    | undefined
  const title = db.shelfName(active) ?? head.project.world
  return {
    title,
    ...prepareArchive(
      { title, root, active, start, settings: settings(root), branches },
      records(sql, root, session)
    )
  }
}
