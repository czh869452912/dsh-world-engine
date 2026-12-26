import { matches } from '../project/mediaBytes.js'
import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { id, assetId } from '../project/model.js'
import { mediaTypes, mediaLimit, localUri, assetTarget } from '../project/media.js'
import { entityRef } from '../project/removal.js'
import type { Library } from '../project/store.js'

export const importMedia = z.object({
  op: z.literal('importMedia'),
  book: id,
  source: id,
  ref: z.string().max(210).regex(entityRef),
  name: id,
  credit: id,
  target: id,
  mediaId: id.optional(),
  mime: z.string().max(48),
  data: z
    .string()
    .min(4)
    .max(Math.ceil(mediaLimit / 3) * 4)
})
export const previewMedia = z.object({
  op: z.literal('previewMedia'),
  book: id,
  request: id,
  asset: z.string().max(224)
})

export function proposeMedia(db: Library, session: string, a: z.infer<typeof importMedia>) {
  const head = db.head(a.book)
  if (!head || head.request !== a.source) throw Error('请回到最新正史再添加素材')
  const entity = head.project.entities?.find((e) => e.kind + ':' + e.id === a.ref)
  if (!entity) throw Error('请先创建并采纳该档案')
  const mime = a.mime as keyof typeof mediaTypes
  const data = Buffer.from(a.data, 'base64')
  if (data.length > mediaLimit || data.toString('base64') !== a.data || !matches(data, mime))
    throw Error('素材格式不符或超过 8 MiB，请核对文件')
  const kind = mediaTypes[mime]
  const hash = createHash('sha256').update(data).digest('hex')
  const mediaId = a.mediaId ?? randomUUID()
  const versions = head.project.assets.filter((v) => v.mediaId === mediaId)
  if (a.mediaId && !versions.some((v) => v.kind === kind && v.links?.some((l) => assetTarget(l) === a.ref)))
    throw Error('只能为同一档案中的同类素材追加版本')
  const revision = versions.reduce((n, v) => Math.max(n, v.revision ?? 1), 0) + 1
  head.project.assets.push({
    mediaId,
    revision,
    kind,
    name: a.name,
    credit: a.credit,
    target: a.target,
    links: [{ kind: entity.kind, id: entity.id }],
    uri: 'world-media:' + hash
  })
  return db.proposeMedia(
    session,
    head,
    { hash, data, mime },
    ('素材 · ' + entity.name + ' / ' + a.name).slice(0, 200)
  )
}

export function readMedia(db: Library, a: z.infer<typeof previewMedia>) {
  const item = db.read(a.request)
  if (item.book !== a.book) throw Error('素材版本不属于当前书稿')
  const asset = item.project.assets.find((v, i) => assetId(v, i) === a.asset)
  const hash = asset && localUri.exec(asset.uri)?.[1]
  if (!hash) throw Error('外部素材仅登记引用')
  const row = db.media(a.book, hash)
  if (!row || mediaTypes[row.mime as keyof typeof mediaTypes] !== asset.kind)
    throw Error('当前作品没有此本地素材')
  return { mime: row.mime, data: Buffer.from(row.content).toString('base64') }
}
