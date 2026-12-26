import { randomUUID } from 'node:crypto'
import { chaptersOf, continuationTitle, mergeChapter } from '../../project/chapters.js'
import { unitTitle } from '../../project/chronology.js'
import { scriptIndex } from '../../project/script.js'
import { current, proposeProduction, proposeProject } from './proposals.js'
import {
  button,
  buttons,
  caption,
  field,
  form,
  frame,
  heading,
  integer,
  note,
  pages,
  prose,
  row,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Passage = { passage: string; chunk?: number }
export type ManuscriptPage = { kind: 'manuscript' } & (
  | { step: 'chapters'; start?: number }
  | { step: 'find'; query?: string }
  | { step: 'append' }
  | { step: 'change'; start: number }
  | { step: 'write'; unit?: string; passage?: string; chunk?: number }
  | ({ step: 'pin' } & Passage)
)
export type ManuscriptCommand = { op: 'manuscript' } & (
  | { step: 'search' }
  | { step: 'write'; unit?: string; passage?: string; chunk?: number }
  | { step: 'merge'; start: number }
  | { step: 'rename'; start: number }
  | ({ step: 'pin' | 'clear' } & Passage)
)

const width = 600
function slice(text: string, chunk = 0) {
  const pieces = Array.from(text)
  const offset = chunk * width
  if (offset > 0 && offset >= pieces.length) throw Error('选段已变化，请重新选择')
  return {
    total: Math.max(1, Math.ceil(pieces.length / width)),
    part: pieces.slice(offset, offset + width).join(''),
    start: pieces.slice(0, offset).join('').length
  }
}
function headingFor(value: string) {
  return value.length <= 100 ? value : undefined
}

export function manuscriptView(s: Screen, p: Extract<Page, { kind: 'manuscript' }>) {
  const head = current(s)
  const { passages, works } = head.project
  const open = (item: number) => s.goto({ kind: 'reader', section: 'main', item })
  const append = () => s.goto({ kind: 'manuscript', step: 'append' })
  if (p.step === 'find') {
    const key = p.query?.toLocaleLowerCase()
    const entries = key
      ? passages.flatMap((v, i) => {
          const at = v.text.toLocaleLowerCase().indexOf(key)
          if (at < 0 && !v.chapter?.toLocaleLowerCase().includes(key)) return []
          const first = Math.max(0, at - 18)
          const from = first > 0 && /[\udc00-\udfff]/.test(v.text[first]) ? first - 1 : first
          return [
            { i, title: v.chapter || '正文', preview: (from ? '…' : '') + v.text.slice(from, from + 196) }
          ]
        })
      : []
    return frame(
      s,
      '查找正文',
      form(
        s.action({ op: 'manuscript', step: 'search' }),
        '查找段落',
        field(s.path('query'), '章名或原文', 80, true, undefined, p.query)
      ),
      !!p.query && caption('“' + p.query + '” · 共 ' + entries.length + ' 段'),
      ...(key
        ? pages(
            s,
            p,
            entries,
            (x) => row('第 ' + (x.i + 1) + ' 段 · ' + x.title, x.preview, open(x.i), 'book'),
            '没有匹配的段落。'
          )
        : [])
    )
  }
  if (p.step === 'chapters' || p.step === 'change') {
    const groups = chaptersOf(passages)
    const chapter = groups.find((x) => x.start === p.start)
    if (!chapter)
      return frame(
        s,
        '按章阅读',
        caption(groups.length + ' 章 · ' + passages.length + ' 段'),
        ...pages(
          s,
          p,
          groups,
          (c) =>
            row(
              c.title,
              c.items.length + ' 段 · ' + c.characters + ' 字',
              s.goto({ kind: 'manuscript', step: 'chapters', start: c.start }),
              'book'
            ),
          '还没有手稿正文。'
        )
      )
    if (p.step === 'change') {
      const previous = groups[groups.indexOf(chapter) - 1]
      return frame(
        s,
        '整理章节',
        heading(chapter.title),
        caption('范围　第 ' + (chapter.start + 1) + ' 至 ' + (chapter.start + chapter.items.length) + ' 段'),
        note('只调整章名，保留段落、引用版本和对应场景。相邻同名章节会自动合并。'),
        form(
          s.action({ op: 'manuscript', step: 'rename', start: chapter.start }),
          '提交改名待审',
          field(s.path('title'), '新章名', 90, true, chapter.title)
        ),
        previous && note('上一章　' + previous.title),
        !!previous &&
          buttons(
            button('并入上一章待审', s.action({ op: 'manuscript', step: 'merge', start: chapter.start }))
          )
      )
    }
    return frame(
      s,
      chapter.title,
      caption(chapter.items.length + ' 段 · ' + chapter.characters + ' 字'),
      buttons(
        button('从本章开头读', open(chapter.start)),
        button('整理章节', s.goto({ kind: 'manuscript', step: 'change', start: chapter.start }))
      ),
      ...pages(
        s,
        p,
        chapter.items,
        (v, i) => row('第 ' + (chapter.start + i + 1) + ' 段', v.text, open(chapter.start + i)),
        '本章暂无正文。'
      )
    )
  }
  const units = works?.find((w) => w.id === 'main')?.units ?? []
  const scripted = s.db.registry.domains.some((d) => d.id === 'script')
  if (p.step === 'append') {
    const index = scriptIndex(head)
    if (!scripted)
      return frame(s, '追加正文', buttons(button('新写一段', s.goto({ kind: 'manuscript', step: 'write' }))))
    return frame(
      s,
      '选择手稿场次',
      note('新段落会接在所选场次的正文后面，保留原有段落。'),
      ...pages(
        s,
        p,
        [...units].reverse(),
        (u, i) =>
          row(
            '第 ' + (units.length - i) + ' 场 · ' + unitTitle(u, index.beats),
            (u.result?.pages?.length ?? 0) + ' 段',
            s.goto({ kind: 'manuscript', step: 'write', unit: u.id }),
            'book'
          ),
        '还没有可用场次。请先在剧本中编排手稿，或引用到对话请助手编排。'
      ),
      !units.length && buttons(button('回到剧本', s.goto({ kind: 'reader', section: 'script' })))
    )
  }
  const v = passages.find((x) => x.id === p.passage)
  if (p.step === 'pin') {
    if (!v) return frame(s, '选段', note('段落已变化，请重新选择。'))
    const focus = s.db.focus(s.book, s.session)
    const selected = focus && focus.base === s.base && focus.passage === v.id
    return frame(
      s,
      '指定选段',
      caption(v.chapter || '正文'),
      ...prose(s, p, v.text),
      selected && note('已指定　' + v.text.slice(focus.start, focus.end)),
      selected && buttons(button('取消指定', s.action({ op: 'manuscript', step: 'clear', passage: v.id }))),
      form(
        s.action({ op: 'manuscript', step: 'pin', passage: v.id }),
        '指定并引用',
        field(s.path('quote'), '原文片段（留空选整段）', 480),
        field(s.path('occurrence'), '重复时选择第几处', 6, false, '唯一匹配时无需填写')
      ),
      caption('仅指定当前会话的选段，替换此前的选段或节点。引用会填入输入框，核对后再发送。')
    )
  }
  const unit = units.find((u) => u.id === p.unit)
  const { total, part } = slice(v?.text ?? '', p.chunk)
  const index = p.chunk ?? 0
  const chapter = v ? v.chapter || '正文' : continuationTitle(passages)
  const chunk = (i: number) => s.goto({ ...p, chunk: i })
  return frame(
    s,
    v ? '修改段落' : '追加正文',
    caption('正史 v' + s.base + ' · ' + (unit ? unitTitle(unit, scriptIndex(head).beats) : chapter)),
    total > 1 &&
      note('编辑第 ' + (index + 1) + ' / ' + total + ' 部分，保留本段其余文字。切换前请先提交所做修改。'),
    total > 1 &&
      buttons(
        index > 0 && button('上一部分', chunk(index - 1)),
        index + 1 < total && button('下一部分', chunk(index + 1))
      ),
    form(
      s.action({ op: 'manuscript', step: 'write', unit: p.unit, passage: p.passage, chunk: index }),
      '提交正文待审',
      field(s.path('chapter'), '章名', 100, false, '留空沿用原章名', headingFor(chapter)),
      field(s.path('text'), '正文', 760, true, '写下这一段', part)
    ),
    v &&
      buttons(
        button('指定选段', s.goto({ kind: 'manuscript', step: 'pin', passage: v.id })),
        button('追加正文', append())
      )
  )
}

export function manuscriptAction(f: Flow, c: ManuscriptCommand) {
  const head = current(f)
  const { project } = head
  const items = project.passages
  if (c.step === 'search') return f.go({ kind: 'manuscript', step: 'find', query: f.read('query', 80, true) })
  if (c.step === 'merge' || c.step === 'rename') {
    const chapter = chaptersOf(items).find((x) => x.start === c.start)
    if (!chapter) throw Error('章节已变化，请重新选择')
    if (c.step === 'merge')
      return proposeProject(f, '合并章节 · ' + chapter.title, mergeChapter(project, chapter))
    const title = f.read('title', 90, true)
    if (title === chapter.title) throw Error('章名没有变化')
    for (const v of chapter.items) v.chapter = title
    return proposeProject(f, '修改章名 · ' + title, project)
  }

  const v = items.find((x) => x.id === c.passage)
  if (c.step === 'pin' || c.step === 'clear') {
    if (!v) throw Error('段落已失效')
    if (c.step === 'clear') {
      const focus = f.db.focus(f.book, f.session)
      if (focus?.passage !== v.id || focus.base !== f.base) throw Error('选段已变化')
      f.db.setFocus(f.book, null, f.session)
      return { toast: '已取消指定', refresh: true }
    }
    const quote = f.read('quote', 480, false, true) || v.text
    if (!quote.trim()) throw Error('请指定非空原文')
    const raw = f.read('occurrence', 6)
    const n = integer(raw, 1, 999999, 1)
    let at = -1
    for (let i = 0; i < n; i++) {
      at = v.text.indexOf(quote, at + 1)
      if (at < 0) throw Error('没有找到该处原文，请核对选段')
    }
    if (!raw && v.text.indexOf(quote, at + 1) >= 0) throw Error('有多处相同原文，请指定第几处')
    const selection = { base: f.base, passage: v.id, start: at, end: at + quote.length }
    f.run({ op: 'pin', book: f.book, ...selection })
    return {
      insert:
        '请用 world_read({selected:true}) 核对以下选段和版本，再按我的要求处理。\n' +
        JSON.stringify({ line: f.book, ...selection }) +
        '\n',
      toast: '已指定选段，核对后发送',
      refresh: true
    }
  }
  if (c.step !== 'write') throw Error('请重新选择操作')
  if (c.passage && !v) throw Error('段落已失效')
  const chapter = f.read('chapter', 100) || (v ? v.chapter || '正文' : continuationTitle(items))
  const text = f.read('text', 760, true, true)
  if (v) {
    const { start, part } = slice(v.text, c.chunk)
    const result = v.text.slice(0, start) + text + v.text.slice(start + part.length)
    if (result === v.text && chapter === (v.chapter || '正文')) throw Error('正文和章名没有变化')
    if (result !== v.text) {
      v.text = result
      v.version = randomUUID()
    }
    if (v.chapter || chapter !== '正文') v.chapter = chapter
    return proposeProject(f, '修改正文 · ' + chapter, project)
  }
  if (c.unit)
    return proposeProduction(f, '追加正文 · ' + chapter, [
      { op: 'work.write', unit: c.unit, append: true, chapter, paragraphs: [text] }
    ])
  if (f.db.registry.domains.some((d) => d.id === 'script')) throw Error('请先选择手稿场次')
  const id = randomUUID(),
    event = 'scene-' + id
  project.actions.push({
    id: event,
    at: project.horizon,
    fragment: { title: chapter, track: '正文', detail: '创作场景' }
  })
  items.push({ id, text, event, version: randomUUID(), chapter, reveals: [] })
  return proposeProject(f, '追加正文 · ' + chapter, project)
}
