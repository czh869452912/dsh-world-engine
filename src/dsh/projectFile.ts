import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { inspectArchive } from '../project/archive.js'
import { archiveChunk, archiveLimit } from '../project/archiveLimits.js'
import { id } from '../project/model.js'
import type { Library } from '../project/store.js'
import type { Subscription } from '../project/subscriptions.js'

const token = z.string().uuid()
const offset = z.number().int().nonnegative().max(archiveLimit)
export const projectFile = z
  .object({
    op: z.literal('projectFile'),
    transfer: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('export'), book: id, request: z.string().min(1).max(220) }).strict(),
      z.object({ kind: z.literal('read'), token, offset }).strict(),
      z
        .object({
          kind: z.literal('upload'),
          token: token.optional(),
          offset,
          size: offset.positive(),
          data: z
            .string()
            .min(4)
            .max(4 * Math.ceil(archiveChunk / 3))
        })
        .strict(),
      z.object({ kind: z.literal('cancel'), token }).strict()
    ])
  })
  .strict()
export const projectImport = z.object({ op: z.literal('projectImport'), token, title: id }).strict()

type Transfer = {
  session: string
  book?: string // Absent only for uploads into a new conversation.
  file: Buffer
  link?: Subscription
  offset: number
  expiry?: NodeJS.Timeout
}
// Typert transports one string per call. No temp paths, partial library writes
// or durable import capabilities. A completed preview pins the exact bytes.
const active = new WeakMap<Library, Map<string, Transfer>>()
function transfers(db: Library, session: string) {
  const files = active.get(db) ?? new Map<string, Transfer>()
  active.set(db, files)
  function discard(token: string) {
    clearTimeout(files.get(token)?.expiry)
    files.delete(token)
  }
  function touch(token: string, item: Transfer) {
    clearTimeout(item.expiry)
    item.expiry = setTimeout(() => discard(token), 10 * 60 * 1000)
    item.expiry.unref()
  }
  function start(source: Buffer | number, book?: string) {
    const size = typeof source === 'number' ? source : source.length
    const total = [...files.values()].reduce((n, item) => n + item.file.length, size)
    if (files.size >= 8 || total > archiveLimit * 2)
      throw Error('正在处理其他工程包，请关闭未完成的导入或稍后重试')
    const token = randomUUID()
    const file = typeof source === 'number' ? Buffer.alloc(size) : source
    const item = { session, book, file, offset: 0 }
    files.set(token, item)
    touch(token, item)
    return token
  }
  function get(token: string) {
    const item = files.get(token)
    if (!item || item.session !== session) throw Error('工程包已过期或会话不符，请重新选择文件')
    if (item.book !== db.bound(session)) {
      discard(token)
      throw Error('会话绑定已变更，请重新打开工程')
    }
    touch(token, item)
    return item
  }
  return { start, discard, get }
}

function page(file: Buffer, offset: number) {
  if (offset >= file.length) throw Error('工程包读取位置有误')
  const part = file.subarray(offset, offset + archiveChunk)
  return { data: part.toString('base64'), offset: offset + part.length, size: file.length }
}

export function transferProject(
  db: Library,
  session: string,
  action: z.infer<typeof projectFile>['transfer']
) {
  const files = transfers(db, session)
  if (action.kind === 'export') {
    const { file, title } = db.exportProject(session, action.book, action.request)
    const first = page(file, 0)
    const token = first.offset < first.size ? files.start(file, action.book) : undefined
    return { ...first, title, token }
  }
  if (action.kind === 'cancel') {
    files.get(action.token)
    files.discard(action.token)
    return { cancelled: true }
  }
  if (action.kind === 'read') {
    const item = files.get(action.token)
    if (!item.book) throw Error('此工程包不可下载')
    const part = page(item.file, action.offset)
    if (part.offset === part.size) files.discard(action.token)
    return part
  }
  if (db.bound(session)) throw Error('请新建会话后再导入工程')
  const { offset, size, data } = action
  const bytes = Buffer.from(data, 'base64')
  if (
    bytes.toString('base64') !== data ||
    !bytes.length ||
    offset + bytes.length > size ||
    (!action.token && offset)
  )
    throw Error('文件分块不完整，请重新选择工程包')
  const token = action.token ?? files.start(size)
  const item = files.get(token)
  if (item.book || item.offset !== offset || item.file.length !== size)
    throw Error('工程包分块顺序有误，请重新选择文件')
  bytes.copy(item.file, offset)
  item.offset += bytes.length
  if (item.offset !== size) return { token, offset: item.offset }
  try {
    const preview = inspectArchive(item.file)
    return { token, offset: size, preview, title: db.availableTitle(preview.title) }
  } catch (error) {
    files.discard(token)
    throw error
  }
}

// A native picker already delivered the bytes. Keep the same bounded preview
// lifetime and single-use confirmation as the Web chunked transfer.
export function stageProject(db: Library, session: string, file: Buffer, link?: Subscription) {
  if (db.bound(session)) throw Error('请新建会话后再导入工程')
  if (!file.length || file.length > archiveLimit) throw Error('工程包为空或超过 128 MiB')
  const preview = inspectArchive(file)
  const title = db.availableTitle(preview.title)
  const files = transfers(db, session)
  const token = files.start(file)
  const item = files.get(token)
  item.offset = file.length
  item.link = link
  return { preview, token, title }
}

export function confirmProject(db: Library, session: string, action: z.infer<typeof projectImport>) {
  const files = transfers(db, session)
  const item = files.get(action.token)
  if (item.book || item.offset !== item.file.length) throw Error('请先选择完整的工程包')
  try {
    db.importProject(session, item.file, action.title, item.link)
  } catch (error) {
    if (error instanceof z.ZodError) throw Error('工程中的数据格式不符，未写入书库。请核对插件版本。')
    throw error
  } finally {
    files.discard(action.token)
  }
}
