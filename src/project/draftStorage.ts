import type { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { deflateRawSync, inflateRawSync } from 'node:zlib'
import type { TaskSummary } from './taskRows.js'

// Immutable draft rows are still independently addressable. Share repeated
// chunks within one book, without replaying edits or following a delta chain.
// Keep SQL-searchable fields in the row, and export ordinary project JSON.
const maxBlock = 32768
const minBlock = 6144
const tag = '$worldDraft'
const hashOf = (data: Uint8Array) => createHash('sha256').update(data).digest('hex')
export function storeDraft(db: DatabaseSync, book: string, data: TaskSummary) {
  const bytes = Buffer.from(JSON.stringify(data.project))
  if (bytes.length < 16384) return JSON.stringify(data)
  const has = db.prepare('SELECT 1 FROM draft_chunks WHERE book=? AND hash=?')
  const save = db.prepare('INSERT INTO draft_chunks(book,hash,content) VALUES(?,?,?)')
  const blocks: string[] = []
  let cursor = 0
  while (cursor < bytes.length) {
    const bound = Math.min(cursor + maxBlock, bytes.length)
    // Prefer an object boundary so edits to a variable-length header do not
    // shift every subsequent block. Joining buffers also preserves UTF-8 when
    // a large individual paragraph spans a fallback boundary.
    const end = bytes.subarray(cursor, bound).indexOf('},{', minBlock)
    const stop = end < 0 ? bound : cursor + end + 2
    const chunk = bytes.subarray(cursor, stop)
    const hash = hashOf(chunk)
    if (!has.get(book, hash)) save.run(book, hash, deflateRawSync(chunk, { level: 3 }))
    blocks.push(hash)
    cursor = stop
  }
  return JSON.stringify({
    ...data,
    project: { horizon: data.project.horizon, [tag]: 1, blocks, size: bytes.length }
  })
}

export function expandDraft(db: DatabaseSync, book: string, payload: string) {
  if (!payload.includes('"$worldDraft":1')) return payload
  const data = JSON.parse(payload)
  if (data.project?.[tag] !== 1) return payload
  const { blocks, size } = data.project
  const fetch = db.prepare('SELECT content FROM draft_chunks WHERE book=? AND hash=?')
  const chunks = blocks.map((hash: string) => {
    const row = fetch.get(book, hash)
    if (!row) throw Error('草稿缺失数据块 ' + hash)
    const chunk = inflateRawSync(row.content as Uint8Array, { maxOutputLength: maxBlock })
    if (hashOf(chunk) !== hash) throw Error('草稿数据块校验失败 ' + hash)
    return chunk
  })
  const bytes = Buffer.concat(chunks)
  if (bytes.length !== size) throw Error('草稿数据长度不符')
  data.project = JSON.parse(bytes.toString('utf8'))
  return JSON.stringify(data)
}
