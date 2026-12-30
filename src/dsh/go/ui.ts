import type { JournalPage } from './journal.js'
import type { Library } from '../../project/store.js'
import type { MovementPage, MovementCommand } from './movement.js'
import type { ConnectionsPage, ConnectionsCommand } from './connections.js'
import type { DirectoryPage, DirectoryCommand } from './directory.js'
import type { WritePage, WriteCommand } from './write.js'
import type { QuotesPage, QuotesCommand } from './quotes.js'
import type { ArrangePage, ArrangeCommand } from './arrange.js'
import type { StagePage, StageCommand } from './stage.js'
import type { ScriptPage, ScriptCommand } from './script.js'
import type { OrderPage, OrderCommand } from './order.js'
import type { ProfilePage, ProfileCommand } from './profile.js'
import type { SamplesPage, SamplesCommand } from './samples.js'
import type { StudioPage, StudioCommand } from './studio.js'
import type { LensPage, LensCommand } from './lens.js'
import type { AnchorsPage, AnchorsCommand } from './anchors.js'
import type { CluesPage, CluesCommand } from './clues.js'
import type { StoryPage, StoryCommand } from './story.js'
import type { ProofPage, ProofCommand } from './proof.js'
import type { RelationsPage, RelationsCommand } from './relations.js'
import type { DossierPage, DossierCommand } from './dossier.js'
import type { WritingMode } from '../../project/preferences.js'
import type { LinePage, LineCommand } from './lines.js'
import type { SketchPage, SketchCommand } from './sketch.js'
import type { AtlasPage, AtlasCommand } from './atlas.js'
import type { FilePage, FileCommand } from './files.js'
import type { SyncPage, SyncCommand, Transfer } from './sync.js'
import type { MediaPage } from './media.js'
import type { ManuscriptPage, ManuscriptCommand } from './manuscript.js'
import type { ContinuePage, ContinueCommand } from './continue.js'
import type { SettingsPage, SettingsCommand } from './settings.js'
import type { ImpactPage, ImpactCommand } from './proposals.js'

// The client sees opaque, per-page actions. It never supplies a session,
// book, base, approval flag, proposal, entity or tool payload to dispatch.
export type Sample = boolean | 'tide' | 'campus' | 'pact'
export type Verdict = 'approve' | 'reject' | 'revise'
export type Source = { request: string } | { task: string; step: number }
export type Page = (
  | MovementPage
  | ConnectionsPage
  | DirectoryPage
  | import('./overview.js').OverviewPage
  | WritePage
  | QuotesPage
  | ArrangePage
  | StagePage
  | ScriptPage
  | OrderPage
  | ProfilePage
  | SamplesPage
  | StudioPage
  | LensPage
  | AnchorsPage
  | CluesPage
  | StoryPage
  | ProofPage
  | JournalPage
  | ImpactPage
  | RelationsPage
  | DossierPage
  | LinePage
  | SketchPage
  | AtlasPage
  | FilePage
  | SyncPage
  | MediaPage
  | ManuscriptPage
  | ContinuePage
  | SettingsPage
  | { kind: 'home' | 'shelf' | 'modes' | 'queue' | 'lines' | 'compose' }
  | { kind: 'create'; sample: Sample }
  | { kind: 'bind' | 'switch'; target: string; revision: number }
  | { kind: 'versions'; target: string }
  | { kind: 'review'; request: string; detail?: number; path?: number[]; raw?: boolean }
  | { kind: 'confirm'; request: string; verdict: Verdict }
  | { kind: 'reader'; source?: Source; section?: string; item?: number; archive?: boolean }
  | { kind: 'people'; search?: string; ref?: string; edit?: boolean; at?: number }
  | { kind: 'events'; lane?: string; event?: string }
) & { offset?: number; part?: number }

export type Command =
  | import('./media.js').PreviewImage
  | MovementCommand
  | ConnectionsCommand
  | DirectoryCommand
  | WriteCommand
  | QuotesCommand
  | ArrangeCommand
  | StageCommand
  | ScriptCommand
  | OrderCommand
  | ProfileCommand
  | SamplesCommand
  | StudioCommand
  | LensCommand
  | AnchorsCommand
  | CluesCommand
  | StoryCommand
  | ProofCommand
  | ImpactCommand
  | RelationsCommand
  | DossierCommand
  | LineCommand
  | SketchCommand
  | AtlasCommand
  | FileCommand
  | SyncCommand
  | Transfer
  | ManuscriptCommand
  | ContinueCommand
  | SettingsCommand
  | { op: 'page'; page: Page }
  | { op: 'back' }
  | { op: 'create'; sample: Sample }
  | { op: 'bind' | 'switch'; target: string; revision: number }
  | { op: 'mode'; mode: WritingMode }
  | { op: 'search' }
  | { op: 'edit'; ref: string }
  | { op: 'insert'; text: string }
  | { op: 'resume'; task: string; step: number }
  | { op: 'decide'; request: string; verdict: Verdict; revision?: { task: string; step: number } }

export type Link = { id: string; args: Record<string, string> }
export type Node = { type: string; [key: string]: unknown }
export type Block = Node | undefined | false
export type SessionEdits = {
  write?: import('./write.js').WriteEdit
  quotes?: import('./quotes.js').QuotesEdit
  stage?: import('./stage.js').StageEdit
  arrange?: import('./arrange.js').ArrangeEdit
}
export type Desk = {
  folder?: string
  db: Library
  session: string
  book: string
  base: number
  title: string
  branch: string
  mode: WritingMode
  pending: ReturnType<Library['submissions']>
  draft?: ReturnType<Library['liveDraft']>
}
export type Screen = Desk & {
  edits: SessionEdits
  features: readonly string[]
  fold: boolean
  navigation?: 'chips' | 'segmented'
  expand?: Link
  bindRoutes?: (key: string, tickets: string[]) => string
  atlasOpen: boolean
  action: (command: Command) => Link
  goto: (page: Page) => Link
  path: (name: string) => string
}

export type Effect = {
  type?: 'pickFile' | 'pickImage'
  action?: string
  maxFiles?: number
  copy?: string
  toast?: string
  insert?: string
  open?:
    | string
    | { page: 'session'; params: { sessionId: string } }
    | { page: 'files'; params: { sessionId: string; path: string } }
  refresh?: boolean | string
}

export type Flow = Desk & {
  edits: SessionEdits
  read: (name: string, max: number, required?: boolean, verbatim?: boolean) => string
  run: (action: object) => unknown
  go: (page: Page) => Effect
  finish: (toast: string, page?: Page) => Effect
}

export function integer(raw: string, min: number, max: number, fallback: number) {
  const value = raw === '' ? fallback : Number(raw)
  if ((raw && !/^\d+$/.test(raw)) || !Number.isSafeInteger(value) || value < min || value > max)
    throw Error('请填写 ' + min + ' 至 ' + max + ' 的整数')
  return value
}

export const toggleItem = <T>(items: T[], item: T) =>
  items.includes(item) ? items.filter((x) => x !== item) : [...items, item]

export const pairs = (values: object) =>
  Object.entries(values)
    .map(([key, value]) => key + '　' + String(value))
    .join('\n')

// Leave room for bridge envelopes and controls, even with escaped text.
// Text pages use Unicode scalars, never split a surrogate pair or drop prose.
export function clip(text: string, limit = 80) {
  const chars = Array.from(text.slice(0, limit * 2 + 1))
  return chars.length <= limit ? text : chars.slice(0, limit - 1).join('') + '…'
}
export const paragraph = (text: string): Node => ({ type: 'text', text })
export const caption = (text: string): Node => ({
  type: 'text',
  text: clip(text, 240),
  tone: 'muted',
  style: { size: 'caption' }
})
export const heading = (text: string): Node => ({
  type: 'text',
  text: clip(text, 120),
  style: { size: 'body', weight: 'semibold', color: '#06685f' }
})
// Match the Web instrument's orange title marks and numbered stations.
// Keep native text, font scaling and compact layouts. The app adjusts
// contrast against its own light and dark surfaces.
export const panelTitle = (title: string, station?: number): Node => {
  const text = clip(title, 120)
  return {
    type: 'text',
    text,
    style: { size: station ? 'caption' : 'body', weight: 'semibold' },
    spans: [
      {
        text: station ? String(station).padStart(2, '0') + '  ' : '/// ',
        mono: true,
        weight: 'bold',
        color: 'accent'
      },
      { text, weight: station ? 'semibold' : 'bold', ...(station && { color: '#06685f' }) }
    ]
  }
}
export const note = (text: string, tone = 'info'): Node => ({
  type: 'callout',
  text: clip(text, 500),
  tone,
  ...(tone === 'info' && { style: { size: 'caption' } })
})
export const stack = (title: string, ...children: Block[]): Node => ({
  v: 2,
  type: 'stack',
  accent: '#a83a0a',
  style: { gap: 'S' },
  title: clip(title),
  children: children.filter(Boolean)
})
export const list = (items: object[]): Node => ({ type: 'list', items })
export const row = (title: string, subtitle?: string, action?: Link, icon?: string, trailing?: string) => ({
  title: clip(title.trim() || '未命名', 72),
  ...(subtitle && { subtitle: clip(subtitle, 96) }),
  ...(trailing && { trailing: clip(trailing, 22) }),
  ...(icon && { icon }),
  ...(action && { action })
})
export const button = (label: string, action: Link, icon?: string) => ({
  label,
  action,
  ...(icon && { icon })
})
// Descriptors stay in the navigation ticket map. A canvas is opened only
// after a tap, with no document identifiers in the payload.
export const atlasButton = (s: Screen, label: string, page: Omit<AtlasPage, 'kind'>) =>
  s.features.includes('canvas') &&
  button(
    label,
    s.action({ op: 'atlas', step: 'canvas', target: { kind: 'atlas', ...page } }),
    page.lineage ? 'fork' : 'diagram'
  )
type Choice = ReturnType<typeof button> | false | undefined
const visible = (item: Choice): item is ReturnType<typeof button> => !!item

// Go lays out three or more actions as a single full-width column. Keep
// direct gestures (submit, insert, open canvas, etc.) on real buttons.
export function buttons(...choices: Choice[]): Node {
  const items = choices.filter(visible)
  if (items.length <= 2) return { type: 'actions', items }
  const children = []
  for (let i = 0; i < items.length; i += 2) children.push({ type: 'actions', items: items.slice(i, i + 2) })
  return { type: 'stack', style: { gap: 'S' }, children }
}

// Secondary one-tap actions can open a canvas or fill the composer, so
// they require a direct gesture. Use the same icon and chevron rows as
// the launcher, reserving full-width action buttons for explicit commits.
export function shortcuts(s: Screen, ...choices: Choice[]): Node {
  const items = choices.filter(visible)
  if (s.navigation !== 'chips') return buttons(...items)
  return list(
    items.map(({ label, action, icon }) =>
      row(
        label,
        undefined,
        action,
        icon ?? 'document',
        icon === 'quote' ? '仅填入' : action.id === 'show-atlas' ? '画布' : undefined
      )
    )
  )
}

// Chips have independent outlines, content width and a 40 dp face inside
// a 48 dp touch target. Older Go builds may only offer segmented controls.
export function routes(s: Screen, key: string, label: string, ...choices: Choice[]): Node {
  const items = choices.filter(visible)
  // Go merges a single chip with the whole group in the accessibility
  // tree, but only the small visible chip actually responds. A chevron row
  // makes the icon, verb, metadata and full hit area one native action.
  if (s.navigation === 'chips' && items.length === 1 && Array.from(items[0].label).length <= 8) {
    const item = items[0]
    // Long page counts can squeeze the only action down to an ellipsis.
    if (key === 'pages' || key === 'prose') return list([row(item.label, label, item.action, 'book')])
    const hint = Array.from(label).length <= 4 && Array.from(item.label).length <= 5 ? label : undefined
    return list([row(item.label, undefined, item.action, item.icon ?? 'document', hint)])
  }
  if (!s.navigation || !s.bindRoutes || items.length < 2) return buttons(...items)
  const options = items.map(({ label, action }) => ({ label, value: action.args.ticket }))
  return {
    type: s.navigation,
    label: clip(label, 120),
    bind: s.bindRoutes(
      key,
      options.map((option) => option.value)
    ),
    onChange: { id: 'navigate' },
    options
  }
}

export function disclosure(s: Screen, label: string, ...blocks: Block[]): Node {
  const children = blocks.filter(Boolean)
  return s.fold ? { type: 'collapsible', label, children } : { type: 'stack', style: { gap: 'S' }, children }
}
export const field = (
  bind: string,
  label: string,
  maxLength: number,
  required = false,
  placeholder?: string,
  value?: string
) => ({
  type: 'textField',
  label,
  bind,
  maxLength,
  required,
  ...(value !== undefined && { value }),
  ...(maxLength > 100 && { multiline: true, maxLines: 5 }),
  ...(placeholder && { placeholder: clip(placeholder, 80) })
})
export const form = (submit: Link, submitLabel: string, ...children: Node[]): Node => ({
  type: 'form',
  submit,
  submitLabel,
  children
})
export const home: Page = { kind: 'home' }

export function frame(s: Screen, title: string, ...children: Block[]) {
  return stack(
    title,
    !s.bindRoutes && panelTitle(title),
    routes(
      s,
      'top',
      s.navigation === 'chips' ? '///  ' + title : title,
      button('返回', s.action({ op: 'back' }), 'reply'),
      button('创作台', s.goto(home), 'home'),
      s.navigation === 'chips' &&
        !!s.book &&
        title !== '功能索引' &&
        button('功能索引', s.goto({ kind: 'directory' }), 'search')
    ),
    s.atlasOpen && caption('关闭面板即可回到图谱。'),
    ...children
  )
}

export function pages<T>(
  s: Screen,
  page: Page,
  rows: T[],
  render: (item: T, i: number) => object,
  empty: string,
  size = 8
): Block[] {
  if (!rows.length) return [note(empty)]
  const start = Math.min(page.offset ?? 0, Math.floor((rows.length - 1) / size) * size)
  const end = Math.min(rows.length, start + size)
  const range = start + 1 + ' – ' + end + '　共 ' + rows.length + ' 项'
  const last = Math.floor((rows.length - 1) / size) * size
  const to = (offset: number) => s.goto({ ...page, offset })
  return [
    rows.length > size && s.navigation !== 'chips' && caption(range),
    list(rows.slice(start, end).map((item, i) => render(item, start + i))),
    rows.length > size &&
      (s.navigation
        ? routes(
            s,
            'pages',
            range,
            start > size && button('首页', to(0)),
            start > 0 && button('上一页', to(start - size)),
            end < rows.length && button('下一页', to(end)),
            end < last && button('末页', to(last))
          )
        : buttons(
            start > 0 && button('上一页', to(start - size)),
            end < rows.length && button('下一页', to(end))
          ))
  ]
}

const pageSize = 1600
export const lastPart = (page: Page, text: string) =>
  ((page.part ?? 0) + 1) * pageSize >= Array.from(text).length
export function prose(s: Screen, page: Page, text: string): Block[] {
  if (!text.trim()) return [caption('暂无内容')]
  const chars = Array.from(text)
  const size = pageSize
  const count = Math.ceil(chars.length / size)
  const part = Math.min(page.part ?? 0, count - 1)
  const range = '第 ' + (part + 1) + ' / ' + count + ' 页'
  return [
    count > 1 && s.navigation !== 'chips' && caption(range),
    paragraph(chars.slice(part * size, (part + 1) * size).join('')),
    count > 1 &&
      routes(
        s,
        'prose',
        range,
        part > 0 && button('上一页', s.goto({ ...page, part: part - 1 })),
        part + 1 < count && button('下一页', s.goto({ ...page, part: part + 1 }))
      )
  ]
}

export function textSlice(text: string, chunk = 0, width = 600) {
  const pieces = Array.from(text)
  const offset = chunk * width
  if (offset > 0 && offset >= pieces.length) throw Error('选段已变化，请重新选择')
  return {
    total: Math.max(1, Math.ceil(pieces.length / width)),
    part: pieces.slice(offset, offset + width).join(''),
    start: pieces.slice(0, offset).join('').length
  }
}
export function replaceSlice(
  text: string,
  chunk: number | undefined,
  value: string,
  limit: number,
  width = 600
) {
  const { start, part } = textSlice(text, chunk, width)
  const next = (text.slice(0, start) + value + text.slice(start + part.length)).trim()
  if (!next || next.length > limit) throw Error('内容须在 1 至 ' + limit + ' 个字符内')
  return next
}
export function chunks(s: Screen, p: Page & { chunk?: number }, total: number): Block[] {
  const index = p.chunk ?? 0
  const move = (chunk: number) => s.goto({ ...p, chunk } as Page)
  return total <= 1
    ? []
    : [
        caption('仅替换第 ' + (index + 1) + ' / ' + total + ' 部分，其他文字保留。'),
        routes(
          s,
          'chunk',
          '分段编辑',
          index > 0 && button('上一部分', move(index - 1)),
          index + 1 < total && button('下一部分', move(index + 1))
        )
      ]
}
