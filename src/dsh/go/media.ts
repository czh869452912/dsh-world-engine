import { randomUUID } from 'node:crypto'
import { assetId } from '../../project/model.js'
import { attachments, localUri, mediaMime, mediaTypes, type Asset } from '../../project/media.js'
import { matches } from '../../project/mediaBytes.js'
import { submission } from './review.js'
import { thumbnail } from './thumbnail.js'
import {
  button,
  buttons,
  caption,
  clip,
  field,
  form,
  frame,
  heading,
  note,
  pages,
  prose,
  row,
  type Desk,
  type Flow,
  type Screen,
  type Page
} from './ui.js'

type Mime = keyof typeof mediaTypes
export type MediaChoice = {
  step: 'pickMedia'
  ref: string
  source: string
  photo: boolean
  previous?: { mediaId: string; kind: Asset['kind']; name: string }
}
type Upload = MediaChoice & { token: string; name: string; mime: Mime; size: number }
type Location = { request: string; ref?: string }
export type MediaPage = { kind: 'media' } & (
  | ({ step: 'list' } & Location)
  | ({ step: 'detail'; key: string } & Location)
  | ({ step: 'image'; key: string; picture: { src: string; aspect: number } } & Location)
  | { step: 'upload'; upload: Upload }
)
export type MediaCommand =
  | MediaChoice
  | { step: 'submitMedia'; upload: Upload }
  | { step: 'saveMedia'; request: string; key: string }

const names = { image: '图片', audio: '音频', video: '视频', model3d: '三维模型', other: '其他素材' }
const extensions: Record<Mime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg',
  'video/mp4': 'mp4',
  'video/webm': 'webm'
}
function source(s: Desk, request: string) {
  const head = s.db.head(s.book)
  return head?.request === request ? head : submission(s, request)?.item
}
export type PreviewImage = { op: 'previewImage'; request: string; key: string }
export async function mediaPreview(s: Desk, cmd: PreviewImage) {
  const item = source(s, cmd.request)
  const asset = item?.project.assets.find((a, i) => assetId(a, i) === cmd.key && a.kind === 'image')
  const hash = asset && localUri.exec(asset.uri)?.[1]
  const file = hash && s.db.media(s.book, hash)
  if (!file || !file.mime.startsWith('image/') || !matches(Buffer.from(file.content), file.mime)) return
  return thumbnail(s.db, file.content)
}

// Only hold bytes for the life of the confirmation form, never in tickets,
// history, bridge data, chat attachments or the permanent media store.
const pending = new WeakMap<Desk['db'], Map<string, Buffer>>()
export function prepareMedia(
  s: Desk,
  choice: MediaChoice,
  bytes: Buffer,
  file: { name?: unknown; mediaType?: unknown }
) {
  const { ref, previous, photo } = choice
  const head = s.db.head(s.book)
  if (head?.request !== choice.source || !head.project.entities?.some((e) => e.kind + ':' + e.id === ref))
    throw Error('档案已更新，请重新选择')
  const name =
    typeof file.name === 'string'
      ? file.name
          .split(/[\\/]/)
          .at(-1)
          ?.replace(/[\u0000-\u001f]/g, '')
          .trim() || '素材'
      : '素材'
  const mime = mediaMime({ name, type: typeof file.mediaType === 'string' ? file.mediaType : '' })
  if (!mime || !matches(bytes, mime) || (photo && mediaTypes[mime] !== 'image'))
    throw Error('素材格式不符，请重新选择')
  if (previous && previous.kind !== mediaTypes[mime]) throw Error('追加版本需要选择同类素材')
  const files = pending.get(s.db) ?? new Map<string, Buffer>()
  if (files.size >= 8) throw Error('正在处理其他素材，请稍后再试')
  const token = randomUUID()
  pending.set(s.db, files)
  files.set(token, bytes)
  const timer = setTimeout(() => files.delete(token), 600000)
  timer.unref()
  const release = () => {
    clearTimeout(timer)
    files.delete(token)
  }
  const upload: Upload = { ...choice, token, name: clip(name, 90), size: bytes.length, mime }
  return { page: { kind: 'media', step: 'upload', upload } as MediaPage, release }
}

export function submitMedia(f: Flow, u: Upload) {
  const bytes = pending.get(f.db)?.get(u.token)
  if (!bytes) throw Error('素材已过期，请重新选择')
  const { request } = f.run({
    op: 'importMedia',
    book: f.book,
    source: u.source,
    ref: u.ref,
    mediaId: u.previous?.mediaId,
    name: f.read('name', 90) || u.name,
    target: f.read('target', 90, true),
    credit: f.read('credit', 100, true),
    mime: u.mime,
    data: bytes.toString('base64')
  }) as { request: string }
  return f.finish('素材已提交待审', { kind: 'review', request })
}
export function mediaCopy(f: Flow, request: string, key: string) {
  if (!source(f, request)) throw Error('稿件状态已变化，请重新选择')
  const { mime, data } = f.run({ op: 'previewMedia', book: f.book, request, asset: key }) as {
    mime: Mime
    data: string
  }
  const bytes = Buffer.from(data, 'base64')
  if (!Object.hasOwn(extensions, mime) || !matches(bytes, mime)) throw Error('素材内容不完整')
  return { bytes, extension: extensions[mime] }
}

function choose(s: Screen, ref: string, source: string, previous?: MediaChoice['previous']) {
  const pick = (photo: boolean) => s.action({ op: 'file', step: 'pickMedia', ref, source, photo, previous })
  return s.features.includes('files')
    ? [
        caption('选择后上传至当前 DSH 宿主，最多 8 MiB。支持 JPG、PNG、WebP、MP3、WAV、OGG、MP4、WebM。'),
        buttons(
          (!previous || previous.kind === 'image') &&
            button(previous ? '追加图片版本' : '从相册选择', pick(true)),
          button(previous ? '追加文件版本' : '选择素材文件', pick(false))
        )
      ]
    : [caption('此客户端未提供文件选择，可在同一宿主的 Web 工作台添加素材。')]
}
export function mediaView(s: Screen, p: Extract<Page, { kind: 'media' }>) {
  if (p.step === 'upload') {
    const u = p.upload
    const owner = s.db.head(s.book)?.project.entities?.find((e) => e.kind + ':' + e.id === u.ref)
    if (!owner || !pending.get(s.db)?.has(u.token))
      return frame(s, '添加素材', note('选择已失效，请返回档案重新选择。', 'warn'))
    return frame(
      s,
      '添加素材 · ' + owner.name,
      heading(u.name),
      caption(u.mime + ' · ' + Math.ceil(u.size / 1024) + ' KiB'),
      u.previous && note('追加到「' + u.previous.name + '」，保留已有版本。'),
      note('10 分钟内填写用途与来源。提交后保存到作者书库，采纳后才会出现在正史。'),
      form(
        s.action({ op: 'file', step: 'submitMedia', upload: u }),
        '提交素材待审',
        field(s.path('name'), '素材名称（可选）', 90, false, u.name),
        field(s.path('target'), '用途', 90, true, '例如 人物立绘、环境音'),
        field(s.path('credit'), '来源或署名', 100, true, '例如 本人绘制')
      )
    )
  }
  const item = source(s, p.request)
  if (!item) return frame(s, '素材', note('稿件状态已变化，请重新打开。', 'warn'))
  const { ref, request } = p
  const owner = ref ? item.project.entities?.find((e) => e.kind + ':' + e.id === ref) : undefined
  const editable = !!owner && item.status === 'accepted'
  const items = ref
    ? attachments(item.project.assets, ref)
    : item.project.assets.map((asset, i) => ({ ...asset, key: assetId(asset, i) })).reverse()
  if (p.step === 'list')
    return frame(
      s,
      owner ? '档案素材 · ' + owner.name : '书稿素材',
      caption((item.status === 'pending' ? '待审稿' : '正史 v' + s.base) + ' · ' + items.length + ' 个版本'),
      ...(editable ? choose(s, ref!, request) : []),
      ...pages(
        s,
        p,
        items,
        (a) =>
          row(
            a.name,
            names[a.kind] + ' · ' + a.target,
            s.goto({ kind: 'media', step: 'detail', ref, request, key: a.key }),
            'bookmark',
            'v' + (a.revision ?? 1)
          ),
        '还没有关联素材。'
      )
    )
  const a = items.find((v) => v.key === p.key)
  if (!a) return frame(s, '素材', note('找不到该素材版本。'))
  const local = localUri.test(a.uri)
  if (p.step === 'image')
    return frame(
      s,
      a.name,
      caption('图片预览 · v' + (a.revision ?? 1) + (item.status === 'pending' ? ' · 待审稿' : '')),
      {
        type: 'image',
        src: p.picture.src,
        alt: clip(a.name, 80),
        aspect: Math.min(4, Math.max(0.25, p.picture.aspect))
      },
      caption('仅显示缩略图。原件和署名可在素材详情中查看。')
    )
  return frame(
    s,
    a.name,
    caption(names[a.kind] + ' · v' + (a.revision ?? 1) + (item.status === 'pending' ? ' · 待审稿' : '')),
    local &&
      a.kind === 'image' &&
      buttons(button('预览图片', s.action({ op: 'previewImage', request, key: a.key }))),
    ...prose(
      s,
      p,
      '用途　' + a.target + '\n来源　' + (a.credit || '未注明') + (local ? '' : '\n外部引用　' + a.uri)
    ),
    ...(editable && a.mediaId
      ? choose(s, ref!, request, { mediaId: a.mediaId, name: a.name, kind: a.kind })
      : []),
    local &&
      !!s.folder &&
      note('查看原件会在当前会话的 world-exports 目录保存副本。能访问该目录的人和工具也能读取它。', 'warn'),
    local &&
      !!s.folder &&
      buttons(button('保存素材副本', s.action({ op: 'file', step: 'saveMedia', request, key: a.key }))),
    local && !s.folder && caption('此会话没有宿主目录，可从同一宿主的 Web 工作台预览原件。'),
    !local && caption('仅登记引用，不会访问外部文件。')
  )
}
