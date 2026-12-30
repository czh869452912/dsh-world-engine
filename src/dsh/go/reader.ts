import { filmMarkdown } from '../../project/film.js'
import { sessionStep } from './journal.js'
import { candidate } from '../../application/tasks.js'
import { unitTitle } from '../../project/chronology.js'
import { storyText } from '../../project/history.js'
import { readableBlocks, scriptIndex, scriptTimeline } from '../../project/script.js'
import {
  button,
  shortcuts,
  caption,
  frame,
  note,
  pages,
  prose,
  row,
  routes,
  disclosure,
  type Desk,
  type Page,
  type Screen
} from './ui.js'

export function reference(s: Screen, context: object, instruction: string) {
  const text = instruction + '\n' + JSON.stringify({ line: s.book, base: s.base, ...context }) + '\n'
  return s.action({ op: 'insert', text })
}

type Reading = Extract<Page, { kind: 'reader' }>

export function readingSnapshot(s: Desk, source: Reading['source'], archive?: boolean) {
  if (!source) return s.db.head(s.book)
  if (archive) {
    if ('request' in source) {
      if (s.db.sessionEntries(s.book, s.session, false, source.request).length)
        return s.db.read(source.request)
    } else if (s.db.sessionTasks(s.book, s.session, source.task, source.step).length)
      return candidate(s.db, s.book, source.task, source.step)
    return
  }
  if ('request' in source) {
    if (!s.pending.some((p) => p.request === source.request)) return
    const view = s.db.read(source.request)
    if (view.book === s.book && view.status === 'pending') return view
  } else {
    const r = sessionStep(s, source)
    if (r && r.latest === source.step && r.base === s.base && !r.proposal)
      return candidate(s.db, s.book, source.task, source.step)
  }
}

type Entry = { title: string; detail: string; read: () => string; context: object }

export function reader(s: Screen, page: Reading) {
  const { source, section, item } = page
  const view = readingSnapshot(s, source, page.archive)
  if (!view) return frame(s, '阅读', note(source ? '草稿已更新，请重新打开。' : '采纳首稿后可在这里阅读。'))
  const p = view.project
  const index = scriptIndex(view)
  const works = (p.works ?? []).filter((w) => w.id !== 'main')
  const origin = source
    ? page.archive
      ? 'request' in source
        ? '历史送审稿'
        : '历史草稿 · 第 ' + source.step + ' 步'
      : 'request' in source
        ? '待审稿'
        : '在写草稿'
    : '正史 v' + s.base
  const sections = [
    { id: 'script', title: '世界剧本', detail: index.beats.size + ' 个节点', icon: 'document' },
    { id: 'main', title: '手稿正文', detail: p.passages.length + ' 段', icon: 'book' },
    ...works.map((w) => ({
      id: 'work/' + w.id,
      title: w.title,
      detail: w.units.length + ' 场',
      icon: 'read'
    }))
  ]
  const selected = sections.find((x) => x.id === section)
  if (!selected)
    return frame(
      s,
      origin + ' · 阅读',
      caption(s.title + '　' + s.branch + '　T' + view.through),
      !!source &&
        routes(
          s,
          'draft',
          '本稿工具',
          button('本稿图谱', s.goto({ kind: 'atlas', origin: { source, archive: page.archive } })),
          button('剧情演进', s.goto({ kind: 'movement', origin: { source, archive: page.archive } }))
        ),
      ...pages(
        s,
        page,
        sections,
        (x) =>
          row(
            x.title,
            x.detail,
            s.goto({ kind: 'reader', source, archive: page.archive, section: x.id }),
            x.icon
          ),
        '暂无作品'
      )
    )
  let entries: Entry[]
  if (section === 'script') {
    const names = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
    entries = scriptTimeline(index).map(({ beat, at }) => ({
      title: beat.title || beat.id,
      detail: 'T' + at + '　' + beat.threads.map((id) => names.get('thread:' + id) ?? id).join('、'),
      read: () => storyText(beat, (ref) => names.get(ref)) || beat.choice,
      context: beat.history ? { script: true, beat: beat.id } : { refs: ['beat:' + beat.id] }
    }))
  } else if (section === 'main') {
    entries = p.passages.map((passage, i) => ({
      title: i + 1 + '　' + (passage.chapter || '正文'),
      detail: passage.text,
      read: () => passage.text,
      context: { passage: passage.id }
    }))
  } else {
    const work = works.find((w) => 'work/' + w.id === section)!
    entries = work.units.map((u, i) => ({
      title: i + 1 + '　' + unitTitle(u, index.beats),
      detail: u.result ? u.result.blocks?.[0]?.text || '已有成稿' : '尚未成稿',
      read: () => {
        const rows = readableBlocks(p, work, u)
        if (work.module === 'screenplay' || work.module === 'storyboard')
          return filmMarkdown(rows, u.spec?.fps, true)
        return rows
          .map((b, pos) =>
            [work.module === 'comic' && '第 ' + (pos + 1) + ' 格', b.text, b.caption]
              .filter(Boolean)
              .join('\n')
          )
          .join('\n\n')
      },
      context: { scene: { work: work.id, unit: u.id }, manuscript: true }
    }))
  }
  const open = (i: number) => s.goto({ ...page, item: i, part: 0 })
  if (item === undefined || !entries[item]) {
    return frame(
      s,
      selected.title,
      caption(origin + '　' + s.title),
      // A single row already opens the only entry. Keep both legacy shortcuts
      // on older clients, but never send duplicate values to a selector.
      entries.length > (s.bindRoutes ? 1 : 0) &&
        routes(
          s,
          'read',
          '快速阅读',
          button('从头阅读', open(0)),
          button('读最新一节', open(entries.length - 1))
        ),
      section === 'main' &&
        !source &&
        routes(
          s,
          'manuscript',
          '正文工具',
          !!entries.length && button('按章阅读', s.goto({ kind: 'manuscript', step: 'chapters' })),
          !!entries.length && button('查找正文', s.goto({ kind: 'manuscript', step: 'find' })),
          button('追加正文', s.goto({ kind: 'manuscript', step: 'append' }))
        ),
      ...pages(
        s,
        page,
        entries,
        (e, i) => row(e.title, e.detail, open(i)),
        '暂时没有内容。可回到会话继续创作。'
      )
    )
  }
  const current = entries[item]
  return frame(
    s,
    current.title,
    caption(
      [origin, selected.title, item + 1 + ' / ' + entries.length, section === 'script' && current.detail]
        .filter(Boolean)
        .join('　')
    ),
    ...prose(s, page, current.read()),
    routes(
      s,
      'turn',
      '阅读导航',
      item > 0 && button('上一节', open(item - 1)),
      button('回到目录', s.goto({ ...page, item: undefined, part: 0, offset: Math.floor(item / 8) * 8 })),
      item + 1 < entries.length && button('下一节', open(item + 1))
    ),
    !source &&
      shortcuts(
        s,
        button(
          '引用到对话',
          reference(s, current.context, '请先用 world_read 按以下参数读取原稿，再按我的要求处理。'),
          'quote'
        )
      ),
    !source &&
      section === 'script' &&
      shortcuts(
        s,
        button(
          '节点与改编',
          s.goto({ kind: 'script', step: 'beat', beat: scriptTimeline(index)[item].beat.id })
        )
      ),
    !source &&
      section?.startsWith('work/') &&
      shortcuts(
        s,
        button(
          '查看场次编排',
          s.goto({
            kind: 'studio',
            step: 'scene',
            work: section.slice(5),
            unit: works.find((w) => 'work/' + w.id === section)!.units[item].id
          })
        )
      ),
    section === 'main' &&
      !source &&
      disclosure(
        s,
        '修改、选段与伏笔',
        routes(
          s,
          'edit',
          '段落工具',
          button('修改段落', s.goto({ kind: 'manuscript', step: 'write', passage: p.passages[item].id })),
          button('指定选段', s.goto({ kind: 'manuscript', step: 'pin', passage: p.passages[item].id })),
          button('埋设伏笔', s.goto({ kind: 'clues', step: 'new', passage: p.passages[item].id }))
        )
      )
  )
}
