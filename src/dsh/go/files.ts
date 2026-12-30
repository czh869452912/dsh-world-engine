import { randomUUID } from 'node:crypto'
import { basename, join, isAbsolute, normalize } from 'node:path'
import {
  constants,
  openSync,
  closeSync,
  writeFileSync,
  readFileSync,
  realpathSync,
  lstatSync,
  fstatSync,
  readdirSync,
  mkdirSync
} from 'node:fs'
import { stageProject, transferProject } from '../projectFile.js'
import type { Subscription } from '../../project/subscriptions.js'
import { archiveLimit } from '../../project/archiveLimits.js'
import { exportWork } from '../../project/works.js'
import { mediaCopy, prepareMedia, submitMedia, type MediaCommand, type MediaChoice } from './media.js'
import {
  button,
  buttons,
  caption,
  field,
  form,
  frame,
  heading,
  list,
  note,
  pages,
  row,
  type Desk,
  type Effect,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

const output = 'world-exports'
type Document = { kind: 'project' } | { kind: 'work'; id: string }
type Preview = ReturnType<typeof stageProject>
type DiskEntry = { name: string; sub: boolean; size: number; mtime: number }
export type FilePage = { kind: 'files' } & (
  | { step: 'import' | 'browse' | 'exports' }
  | { step: 'preview'; upload: Preview; link?: Subscription }
  | { step: 'confirm'; doc: Document }
  | { step: 'saved'; name: string; size: number }
)
type Choice = { step: 'pickProject' }
export type FileCommand = { op: 'file' } & (
  | Choice
  | MediaCommand
  | { step: 'open'; params: boolean }
  | { step: 'load'; file: DiskEntry }
  | { step: 'restore'; token: string; title: string }
  | { step: 'export'; doc: Document }
  | { step: 'copy'; id: string }
)
const size = (bytes: number) =>
  bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MiB' : Math.ceil(bytes / 1024) + ' KiB'

// Workspace paths come only from the authenticated DSH session header.
// Never turn a device filename, a title, or a chat argument into a host path.
function directory(s: Desk, sub: boolean, create = false) {
  if (!s.folder || !isAbsolute(s.folder)) throw Error('此会话没有可用的宿主目录')
  const root = normalize(s.folder)
  const target = sub ? join(root, output) : root
  const check = (p: string) => {
    const stat = lstatSync(p, { throwIfNoEntry: false })
    if (!stat) return false
    if (!stat.isDirectory() || stat.isSymbolicLink() || normalize(realpathSync.native(p)) !== p)
      throw Error('请使用会话内的普通目录')
    return true
  }
  if (!check(root)) throw Error('会话目录不可用')
  if (!sub || check(target)) return target
  if (!create) return
  mkdirSync(target, { mode: 0o700 })
  if (!check(target)) throw Error('无法创建导出目录')
  return target
}
function archives(s: Desk) {
  return [true, false]
    .flatMap((sub) => {
      const folder = directory(s, sub)
      if (!folder) return []
      return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        if (!entry.isFile() || !/^([^/\\:\u0000-\u001f]+)\.dshworld$/iu.test(entry.name)) return []
        const info = lstatSync(join(folder, entry.name), { throwIfNoEntry: false })
        return info?.isFile() ? [{ name: entry.name, sub, size: info.size, mtime: info.mtimeMs }] : []
      })
    })
    .sort((a, b) => b.mtime - a.mtime)
}
function readArchive(s: Desk, file: DiskEntry) {
  const folder = directory(s, file.sub)
  if (!folder || basename(file.name) !== file.name || !file.name.toLowerCase().endsWith('.dshworld'))
    throw Error('请重新选择工程')
  const path = join(folder, file.name)
  if (!lstatSync(path).isFile() || file.size > archiveLimit) throw Error('仅可选择不超过 128 MiB 的普通文件')
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0))
  try {
    const info = fstatSync(fd)
    if (!info.isFile() || info.nlink !== 1 || info.size !== file.size || info.mtimeMs !== file.mtime)
      throw Error('文件已变化，请重新选择')
    return readFileSync(fd)
  } finally {
    closeSync(fd)
  }
}
function renderWork(s: Desk, id: string) {
  const head = s.db.head(s.book)
  if (!head || head.base + 1 !== s.base) throw Error('请重新选择最新正史')
  const markdown = exportWork(head.project, s.db.registry, id)
  if (!markdown?.trim()) throw Error('还没有可导出的正文')
  return markdown
}
function save(s: Desk, bytes: Buffer, prefix: string, extension: string): FilePage {
  const folder = directory(s, true, true)!
  const name = prefix + '-v' + s.base + '-' + randomUUID().slice(0, 12) + '.' + extension
  const fd = openSync(join(folder, name), 'wx', 0o600)
  try {
    writeFileSync(fd, bytes)
  } finally {
    closeSync(fd)
  }
  return { kind: 'files', step: 'saved', name, size: bytes.length }
}

export function fileView(s: Screen, p: Extract<Page, { kind: 'files' }>) {
  const params = s.features.includes('open-params')
  if (p.step === 'import')
    return frame(
      s,
      '导入工程',
      note('请选择可信的 .dshworld 工程包。先查看概要，确认后创建独立副本。'),
      s.features.includes('files') &&
        buttons(button('从设备选择', s.action({ op: 'file', step: 'pickProject' }))),
      s.features.includes('files') && caption('设备文件会上传到当前 DSH 宿主，单个文件最多 8 MiB。'),
      !!s.folder && buttons(button('从会话目录选择', s.goto({ kind: 'files', step: 'browse' }))),
      !!s.folder && caption('大文件可以先上传到会话根目录或 world-exports 文件夹，最大 128 MiB。')
    )
  if (p.step === 'browse') {
    const items = archives(s)
    return frame(
      s,
      '选择宿主工程',
      ...pages(
        s,
        p,
        items,
        (file) =>
          row(
            file.name,
            file.sub ? output : '会话根目录',
            s.action({ op: 'file', step: 'load', file }),
            'book',
            size(file.size)
          ),
        '在会话根目录或 world-exports 中没有找到 .dshworld 文件。'
      ),
      buttons(button('打开会话文件', s.action({ op: 'file', step: 'open', params: false })))
    )
  }
  if (p.step === 'preview') {
    const { preview: v, title, token } = p.upload
    return frame(
      s,
      p.link ? '订阅预览' : '导入预览',
      !!p.link && caption('远端工程 · ' + p.link.tip.slice(0, 10)),
      heading(v.title),
      caption(v.branch + ' v' + v.revision + ' · ' + v.lines + ' 条世界线'),
      list([
        row('版本', v.accepted + ' 份正史 · ' + v.pending + ' 份待审 · ' + v.rejected + ' 份退回'),
        row('创作', v.tasks + ' 项任务 · ' + v.steps + ' 个步骤 · ' + v.media + ' 个素材'),
        row('当前线', v.entities + ' 份档案 · ' + v.beats + ' 个节点 · ' + v.passages + ' 段正文')
      ]),
      !!v.pending && caption('确认后可在本会话「审阅稿件」处理副本中的待审稿。其他世界线请先切换到对应分支。'),
      ...(v.sources?.length
        ? [
            note('原著文件需另行登记。导入时会核验历史版本。'),
            list(v.sources.map((ref) => row(ref.source, ref.version))),
            ...(v.moreSources ? [note('仅列前 64 个版本。')] : [])
          ]
        : []),
      note('将创建「' + title + '」并绑定本会话。原工程保持不变。预览保留 10 分钟。'),
      form(
        s.action({ op: 'file', step: 'restore', token, title }),
        p.link ? '订阅并打开副本' : '确认导入副本',
        field(s.path('title'), '自定义副本书名（可选）', 80, false, title)
      )
    )
  }
  if (p.step === 'saved')
    return frame(
      s,
      '文件已保存',
      heading(p.name),
      caption('会话目录 / ' + output + ' · ' + size(p.size)),
      note('请从文件页下载。宿主保留此文件，下载完成后可按需清理。'),
      buttons(button('打开导出目录', s.action({ op: 'file', step: 'open', params })))
    )
  const head = s.db.head(s.book)
  const works = [
    { id: 'main', title: '手稿正文' },
    ...(head?.project.works ?? []).filter((w) => w.id !== 'main')
  ]
  const target = (doc: Document) => s.goto({ kind: 'files', step: 'confirm', doc })
  if (p.step === 'confirm') {
    const doc = p.doc
    const project = doc.kind === 'project'
    return frame(
      s,
      project ? '导出工程包' : '导出 Markdown',
      heading(project ? s.title : works.find((w) => w.id === doc.id)?.title || '作品'),
      caption(s.branch + ' · v' + s.base),
      project
        ? note(
            '包含整本书的各条世界线、稿件、任务、审阅记录和本地素材，可能含未公开内容。工程包未加密。',
            'warn'
          )
        : note('导出所选作品当前正史的正文。尚有缺项时，文档会标明阶段稿。'),
      !!s.folder &&
        note('确认后在当前会话的 world-exports 目录创建新文件。能访问此目录的人和工具也能读取它。', 'warn'),
      !!s.folder && buttons(button('确认保存到会话目录', s.action({ op: 'file', step: 'export', doc }))),
      !project && buttons(button('复制 Markdown', s.action({ op: 'file', step: 'copy', id: doc.id })))
    )
  }
  return frame(
    s,
    '导出与迁移',
    caption(s.title + ' · ' + s.branch + ' v' + s.base),
    buttons(
      button('同步工程', s.goto({ kind: 'sync', step: 'project' })),
      !!head && button('工作分支', s.goto({ kind: 'sync', step: 'branch' }))
    ),
    !!s.folder
      ? buttons(button('导出完整工程', target({ kind: 'project' })))
      : note('此会话没有可用宿主目录。可复制短篇正文，或从同一宿主的 Web 工作台下载工程。'),
    !!head && heading('单独导出作品'),
    ...(head
      ? pages(s, p, works, (w) => row(w.title, 'Markdown', target({ kind: 'work', id: w.id }), 'book'), '')
      : []),
    caption('导入时请新建世界创作会话，在选书之前点「导入工程」。')
  )
}

export class FileSelection {
  private pending?: Choice | MediaChoice
  private release?: () => void
  clear() {
    this.pending = undefined
    this.release?.()
    this.release = undefined
  }
  preview(s: Desk, file: Buffer, open: (p: Page) => void, link?: Subscription): Effect {
    const upload = stageProject(s.db, s.session, file, link)
    open({ kind: 'files', step: 'preview', upload, link })
    this.release = () => {
      try {
        transferProject(s.db, s.session, { kind: 'cancel', token: upload.token })
      } catch {
        /* consumed or expired */
      }
    }
    return { refresh: true }
  }
  receive(
    s: Desk,
    value: Record<string, unknown>,
    read: (handle: string) => Uint8Array,
    open: (p: Page) => void
  ): Effect {
    const pending = this.pending
    this.pending = undefined
    if (!pending) return { toast: '页面已变化，请重选文件' }
    if (value.status === 'cancelled') return { toast: '已取消选择' }
    const file = Array.isArray(value.files) && value.files.length === 1 ? value.files[0] : undefined
    if (value.status !== 'selected' || typeof file?.handle !== 'string')
      return { toast: '未能读取文件，请重新选择' }
    const bytes = Buffer.from(read(file.handle))
    if (bytes.length > 8 * 1024 * 1024 || bytes.length !== file.bytes) throw Error('设备文件过大或不完整')
    if (pending.step === 'pickMedia') {
      const { page, release } = prepareMedia(s, pending, bytes, file)
      open(page)
      this.release = release
      return { refresh: true }
    }
    if (s.book) throw Error('请新建会话后导入工程')
    return this.preview(s, bytes, open)
  }
  invoke(f: Flow, cmd: FileCommand): Effect {
    switch (cmd.step) {
      case 'pickMedia':
        this.pending = cmd
        return { type: cmd.photo ? 'pickImage' : 'pickFile', action: 'selected', maxFiles: 1 }
      case 'submitMedia':
        return submitMedia(f, cmd.upload)
      case 'saveMedia': {
        const { bytes, extension } = mediaCopy(f, cmd.request, cmd.key)
        return f.finish('素材副本已保存', save(f, bytes, 'media', extension))
      }
      case 'pickProject':
        if (f.book) throw Error('请新建会话后导入工程')
        this.pending = cmd
        return { type: 'pickFile', action: 'selected', maxFiles: 1 }
      case 'open':
        return {
          open: cmd.params ? { page: 'files', params: { sessionId: f.session, path: output } } : 'files'
        }
      case 'load':
        return this.preview(f, readArchive(f, cmd.file), (page) => f.go(page))
      case 'restore':
        f.run({ op: 'projectImport', token: cmd.token, title: f.read('title', 80) || cmd.title })
        return f.finish('已导入独立副本')
      case 'copy': {
        const copy = renderWork(f, cmd.id)
        if (copy.length > 8000) throw Error('正文超过复制上限，请保存到会话目录')
        return { copy, toast: '已复制作品' }
      }
      case 'export': {
        const doc = cmd.doc
        const request = f.db.workingHead(f.book)?.request
        if (!request) throw Error('本书暂时没有可导出的稿件')
        const saved =
          doc.kind === 'project'
            ? save(f, f.db.exportProject(f.session, f.book, request).file, 'world', 'dshworld')
            : save(f, Buffer.from(renderWork(f, doc.id)), 'manuscript', 'md')
        return f.finish('已保存至会话目录', saved)
      }
    }
  }
}
