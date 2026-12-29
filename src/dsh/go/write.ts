import { addRow, order } from './rows.js'
import { filmMarkdown } from '../../project/film.js'
import {
  filmView,
  filmAction,
  filmOutput,
  filmTitle,
  filmTools,
  filmControl,
  type FilmPage,
  type FilmCommand
} from './film.js'
import { sceneGaps } from '../../project/delivery.js'
import { shotView, shotAction, type ShotPage, type ShotCommand } from './shot.js'
import { quoteText, usageEvidence } from '../../project/historyReview.js'
import { scriptIndex, readableBlocks, matchesPages, unitById, unitSources } from '../../project/script.js'
import { currentBasis, writingBrief } from '../../project/works.js'
import type { Blocks } from '../../services/outputs.js'
import type { Work, Unit } from '../../project/model.js'
import type { Target } from './journal.js'
import { materialLabels, type Scene } from './studio.js'
import { describe } from './fields.js'
import { productionSource, productionStep, proposeProduction } from './proposals.js'
import {
  button,
  buttons,
  routes,
  caption,
  chunks,
  field,
  form,
  frame,
  heading,
  lastPart,
  note,
  pages,
  prose,
  replaceSlice,
  row,
  textSlice,
  toggleItem,
  type Desk,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Source = Scene & { draft?: Target }
export type WriteEdit = Source & { rows: Blocks; origins: number[]; disclosed: number[]; chapter?: string }
type TextEdit = { step: 'text'; index: number; key: 'text' | 'caption'; chunk?: number; append?: boolean }
export type WritePage = { kind: 'write' } & (
  | { step: 'main' | 'materials' | 'chapter' | 'preview' | 'check' }
  | { step: 'reports'; index?: number }
  | { step: 'item' | 'delete'; index: number }
  | FilmPage
  | ShotPage
  | TextEdit
)
export type WriteCommand = { op: 'write' } & (
  | ({ step: 'open' } & Source)
  | { step: 'up' | 'down' | 'delete' | 'report'; index: number }
  | { step: 'chapter' }
  | FilmCommand
  | ShotCommand
  | { step: 'save'; draft: boolean }
  | TextEdit
)
export const writing: WritePage = { kind: 'write', step: 'main' }
export const writingItem = (index: number): WritePage => ({ kind: 'write', step: 'item', index })

function source(s: Desk, c: Source) {
  const view = productionSource(s, c.draft)
  const { work, unit } = unitById(view.project, c.work, c.unit)
  const index = scriptIndex(view)
  const valid = currentBasis(work, unit, index)
  const approved = valid && matchesPages(unit, index.pageVersions)
  return { view, work, unit, index, valid, approved }
}
function open(f: Flow, c: Source) {
  const { view, index, work, unit, approved } = source(f, c)
  writingBrief(view, f.db.registry, work.id, unit.id, index)
  const rows = structuredClone(readableBlocks(view.project, work, unit))
  f.edits.write = {
    work: work.id,
    unit: unit.id,
    draft: c.draft,
    rows,
    origins: rows.map((_, i) => i + 1),
    disclosed: approved ? [...(unit.result?.disclosed ?? [])] : []
  }
  return f.go(writing)
}
function citations(data: ReturnType<typeof source>, edit: WriteEdit) {
  const { view, index, work, unit, valid } = data
  const prior = usageEvidence(view.project, work, unit, index.pages)
  const entries = prior.map((e) => {
    const i = edit.origins.indexOf(e.link.row)
    const block = edit.rows[i]
    const keep =
      valid &&
      e.located &&
      !e.expired &&
      block &&
      block.shot?.id === e.link.shot &&
      quoteText(block).includes(e.link.quote)
    return { quote: e.link.quote, old: e.link.row, link: keep ? { ...e.link, row: i + 1 } : undefined }
  })
  return { entries, uses: entries.flatMap((e) => (e.link ? [e.link] : [])) }
}
function output(work: Work, rows: Blocks) {
  if (work.module === 'novel') return { paragraphs: rows.map((r) => r.text) }
  if (work.module === 'comic') return { output: rows.map((r) => ({ image: r.text, dialogue: r.caption })) }
  return { output: filmOutput(work, rows) }
}
function review(work: Work, unit: Unit, edit: WriteEdit) {
  if (!edit.rows.length) return ['请先添加内容。']
  const result = { version: 'preview', basis: 'preview', blocks: edit.rows }
  return sceneGaps(work, { ...unit, result })
}
const itemName = (w: Work, i: number, b?: Blocks[number]) =>
  (b && filmTitle(b, i)) || '第 ' + (i + 1) + (w.module === 'comic' ? ' 格' : ' 段')
const fullText = (work: Work, unit: Unit, rows: Blocks) =>
  ['screenplay', 'storyboard'].includes(work.module)
    ? filmMarkdown(rows, unit.spec?.fps, true)
    : rows
        .map((b, i) =>
          [work.module === 'comic' && itemName(work, i), b.text, b.caption].filter(Boolean).join('\n')
        )
        .join('\n\n')

export function writeView(s: Screen, p: Extract<Page, { kind: 'write' }>) {
  const edit = s.edits.write
  if (!edit) return frame(s, '场次写稿', note('已退出编辑，请重新打开场次。'))
  let data
  try {
    data = source(s, edit)
  } catch {
    return frame(s, '场次写稿', note('草稿已更新，请重新打开。', 'warn'))
  }
  const { view, work, unit, index, approved } = data
  const rows = edit.rows
  const comic = work.module === 'comic',
    film = ['screenplay', 'storyboard'].includes(work.module)
  if (p.step === 'film') return filmView(s, p, edit, work, unit)
  if (p.step === 'shot') return shotView(s, p, edit, work, unit)
  const reports = unitSources(unit, index).reports
  const textLink = (i: number, key: 'text' | 'caption' = 'text', append?: boolean) =>
    s.goto({ kind: 'write', step: 'text', index: i, key, append })
  const done = () => button('回到本场', s.goto(writing))
  if (p.step === 'main')
    return frame(
      s,
      '场次写稿',
      caption(
        work.title +
          ' · ' +
          unit.id +
          ' · ' +
          (edit.draft ? '任务第 ' + edit.draft.step + ' 步' : '正史 v' + s.base)
      ),
      note('未送审的修改暂存在当前会话，退出编辑会清除。'),
      !!unit.result && !approved && note('旧稿的依据或段落有过调整。请重新核对原文、消息和引文。', 'warn'),
      routes(
        s,
        'context',
        '写稿依据',
        button('核对材料', s.goto({ kind: 'write', step: 'materials' })),
        !!reports.length &&
          button('读者消息 ' + edit.disclosed.length, s.goto({ kind: 'write', step: 'reports' })),
        work.id === 'main' && button('章名', s.goto({ kind: 'write', step: 'chapter' }))
      ),
      film
        ? filmControl(s, work, edit)
        : routes(
            s,
            'draft',
            '本场内容',
            rows.length < 100 && button(comic ? '添加画格' : '添加段落', textLink(rows.length)),
            !!rows.length && button('整场预览', s.goto({ kind: 'write', step: 'preview' }))
          ),
      ...pages(
        s,
        p,
        rows,
        (b, i) => row(itemName(work, i, b), b.text, s.goto(writingItem(i)), 'edit'),
        '请先核对本场材料和停笔位置。'
      )
    )
  if (p.step === 'materials')
    return frame(
      s,
      '核对材料',
      ...prose(s, p, describe(writingBrief(view, s.db.registry, work.id, unit.id, index), materialLabels)),
      buttons(done())
    )
  if (p.step === 'chapter')
    return frame(
      s,
      '章名',
      note('留空时沿用已有章名或接续前文。填写后将用于本场全部段落。'),
      form(
        s.action({ op: 'write', step: 'chapter' }),
        '暂存章名',
        field(s.path('chapter'), '章名', 200, false, undefined, edit.chapter)
      )
    )
  if (p.step === 'reports') {
    if (p.index !== undefined)
      return frame(
        s,
        '消息 ' + (p.index + 1),
        ...prose(s, p, describe(reports[p.index], materialLabels)),
        buttons(
          button(
            edit.disclosed.includes(p.index) ? '取消披露' : '标记已披露',
            s.action({ op: 'write', step: 'report', index: p.index })
          )
        )
      )
    return frame(
      s,
      '读者消息',
      note('只选择正文中已经让读者得知的消息。'),
      ...pages(
        s,
        p,
        reports,
        (r, i) =>
          row(
            '消息 ' + (i + 1) + ' · T' + r.at,
            r.note ?? r.detail ?? r.via,
            s.goto({ kind: 'write', step: 'reports', index: i }),
            'read',
            edit.disclosed.includes(i) ? '已披露' : undefined
          ),
        '没有可选消息。'
      ),
      buttons(done())
    )
  }
  if (p.step === 'preview') {
    const text = fullText(work, unit, rows)
    return frame(
      s,
      '整场预览',
      caption(work.title + ' · ' + (edit.chapter ?? unit.id)),
      ...prose(s, p, text),
      routes(s, 'check', '交稿前检查', done(), button('检查交稿', s.goto({ kind: 'write', step: 'check' })))
    )
  }
  if (p.step === 'check') {
    const { entries, uses } = citations(data, edit)
    const gaps = review(work, unit, edit)
    const content = [
      ...gaps,
      ...entries.map(
        (e) => (e.link ? '保留到第 ' + e.link.row + ' 处' : '移除第 ' + e.old + ' 处引文') + '　' + e.quote
      ),
      ...edit.disclosed.map((i) => '披露消息 ' + (i + 1) + '\n' + describe(reports[i], materialLabels))
    ].join('\n\n')
    const send = (draft: boolean) => s.action({ op: 'write', step: 'save', draft })
    return frame(
      s,
      '检查交稿',
      caption(
        rows.length + ' 项 · 保留 ' + uses.length + ' 条引文 · 披露 ' + edit.disclosed.length + ' 条消息'
      ),
      note(unit.result ? '将替换本场成稿。请核对顺序、原句、引文和披露。' : '请核对内容和读者知道的消息。'),
      entries.length > uses.length && note('部分旧引文已失效，请在提交前核对。', 'warn'),
      ...prose(s, p, content || '结构检查通过。'),
      buttons(done()),
      lastPart(p, content) &&
        buttons(
          button(edit.draft ? '保存阶段稿' : '送审阶段稿', send(true)),
          !gaps.length && button(edit.draft ? '保存正式稿' : '送审正式稿', send(false))
        )
    )
  }

  if (!('index' in p)) throw Error('请重新选择稿件')
  const i = p.index,
    block = rows[i]
  const label = itemName(work, i, block)
  if (p.step === 'text') {
    const text = block?.[p.key] ?? ''
    const { part, total } = textSlice(p.append ? '' : text, p.chunk)
    const title = film
      ? p.key === 'caption'
        ? '声音'
        : '内容'
      : p.key === 'caption'
        ? '画格对白'
        : comic
          ? '画面'
          : '段落正文'
    const required = p.key === 'text' || !!p.append
    return frame(
      s,
      label,
      caption((p.append ? '续写 · ' : '') + title),
      ...chunks(s, p, total),
      form(
        s.action({ op: 'write', step: 'text', index: i, key: p.key, chunk: p.chunk, append: p.append }),
        '暂存内容',
        field(s.path('text'), title, 760, required, undefined, part)
      )
    )
  }
  if (!block) return frame(s, '本场', buttons(done()))
  if (p.step === 'delete')
    return frame(
      s,
      '移除' + label,
      note('仅从这次编辑中移除，送审且采纳后才生效。', 'warn'),
      ...prose(s, p, quoteText(block)),
      buttons(button('确认移除', s.action({ op: 'write', step: 'delete', index: i })))
    )
  if (film) return filmTools(s, p, edit, work, unit, i, label)
  return frame(
    s,
    label,
    ...prose(s, p, quoteText(block)),
    routes(
      s,
      'text',
      '内容编辑',
      button(comic ? '编辑画面' : '编辑段落', textLink(i)),
      button('末尾续写', textLink(i, 'text', true)),
      comic && button('编辑对白', textLink(i, 'caption'))
    ),
    buttons(
      i > 0 && button('上移', s.action({ op: 'write', step: 'up', index: i })),
      i + 1 < rows.length && button('下移', s.action({ op: 'write', step: 'down', index: i })),
      button('移除', s.goto({ kind: 'write', step: 'delete', index: i }))
    ),
    buttons(done())
  )
}
export function writeAction(f: Flow, c: WriteCommand) {
  if (c.step === 'open') return open(f, c)
  const edit = f.edits.write
  if (!edit) throw Error('请重新打开稿件')
  const data = source(f, edit)
  const { unit, work } = data
  if (c.step === 'film') return filmAction(f, c, edit, work, unit)
  if (c.step === 'shot') return shotAction(f, c, edit, work, unit)
  if (c.step === 'save') {
    const issues = review(work, unit, edit)
    if (!c.draft && issues.length) throw Error(issues[0])
    const { uses } = citations(data, edit)
    if (work.module === 'screenplay' && edit.rows.length < 3) throw Error('请至少添加一条可表演内容')
    const ops = [
      {
        op: 'work.write',
        work: work.id,
        unit: unit.id,
        chapter: edit.chapter,
        ...output(work, edit.rows),
        ...(uses.length && { uses }),
        ...(unit.reports?.length && { disclosed: edit.disclosed }),
        ...(c.draft && { draft: true })
      }
    ]
    const label = (c.draft ? '阶段稿' : '写稿') + ' · ' + work.title + ' · ' + unit.id
    return edit.draft ? productionStep(f, label, ops, edit.draft) : proposeProduction(f, label, ops)
  }
  if (c.step === 'chapter') {
    edit.chapter = f.read('chapter', 200) || undefined
    return f.go(writing)
  }
  const i = c.index
  if (c.step === 'report') {
    edit.disclosed = toggleItem(edit.disclosed, i).sort((a, b) => a - b)
    return f.go({ kind: 'write', step: 'reports' })
  }
  if (c.step === 'text') {
    const block = edit.rows[i]
    const old = block?.[c.key] ?? ''
    const value = f.read('text', 760, c.key === 'text' || !!c.append, true)
    const max = c.key === 'caption' ? 1200 : 20000
    const next = c.append
      ? (old + value).trim()
      : !value.trim() && old.length <= 600
        ? ''
        : replaceSlice(old, c.chunk, value, max)
    if (next.length > max) throw Error('请拆分内容，每项至多 ' + max + ' 个字符')
    if (!block) addRow(edit, { text: next })
    else if (c.key === 'caption') block.caption = next || undefined
    else block.text = next
    return f.go(writingItem(i))
  }
  order(edit, i, c.step === 'delete' ? undefined : c.step === 'up' ? i - 1 : i + 1)
  return f.go(writing)
}
