import { randomUUID } from 'node:crypto'
import { inspectWork } from '../../engine/index.js'
import type { Project } from '../../project/model.js'
import { current, proposeEdits } from './proposals.js'
import { reference } from './reader.js'
import {
  button,
  buttons,
  shortcuts,
  routes,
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
  type Screen,
  type Flow,
  type Page
} from './ui.js'

type PromiseItem = Project['promises'][number]
type Slot = 'seed' | 'payoff' | number
type Edit = { slot: Slot; value: PromiseItem['seed'] }
type Draft = { index: number; edits?: Edit[] }
type Pick = Draft & { slot: Slot }
export type CluesPage = { kind: 'clues' } & (
  | { step: 'list' }
  | { step: 'new'; passage: string }
  | ({ step: 'detail' | 'window' } & Draft)
  | ({ step: 'choose' } & Pick)
  | ({ step: 'quote'; passage: string } & Pick)
  | { step: 'retained'; index?: number }
)
export type CluesCommand = { op: 'clues' } & (
  | { step: 'new'; passage: string }
  | ({ step: 'window' | 'defer' | 'remove' | 'save' } & Draft)
  | ({ step: 'locate' } & Pick)
  | ({ step: 'cite'; passage: string } & Pick)
)
const label = (s: Slot) => (typeof s === 'number' ? '证据 ' + (s + 1) : s === 'seed' ? '铺垫' : '回收')
function revise(q: PromiseItem, edits: Edit[] = []) {
  const item = { ...q, evidence: [...q.evidence] }
  for (const e of edits) {
    if (typeof e.slot === 'number') item.evidence[e.slot] = e.value
    else item[e.slot] = e.value
  }
  return item
}
const status = (n: number) => (n > 0 ? '第 ' + n + ' 段' : n === 0 ? '待补' : '需重选')
export function cluesView(s: Screen, p: Extract<Page, { kind: 'clues' }>) {
  const head = current(s)
  const { project } = head
  const { passages, promises } = project
  const read = (i: number) => s.goto({ kind: 'reader', section: 'main', item: i })
  if (p.step === 'retained') {
    const reminders = s.db.retainedQuotes(head.request)
    const r = p.index !== undefined && reminders[p.index]
    if (r) {
      const index = passages.findIndex((t) => t.id === r.page)
      const work = project.works?.find((w) => w.id === r.work)
      return frame(
        s,
        '旧引文核对',
        caption((work?.title || r.work) + ' · ' + (r.shot ? '镜头 ' + r.shot : '第 ' + r.row + ' 行')),
        note('这是旧稿的引用记录。请对照当前稿件重新核对，不能把它直接当作有效证据。', 'warn'),
        ...prose(s, p, [r.quote, r.source && '旧依据　' + r.source].filter(Boolean).join('\n\n')),
        shortcuts(
          s,
          index >= 0 && button('对照正文', read(index)),
          button(
            '引用到对话',
            reference(
              s,
              { scene: { work: r.work, unit: r.unit }, manuscript: true },
              '请核对本场旧引文及现稿取材。'
            ),
            'quote'
          )
        )
      )
    }
    return frame(
      s,
      '旧引文核对',
      ...pages(
        s,
        p,
        reminders,
        (r, index) =>
          row(r.quote, r.source, s.goto({ ...p, index }), 'bookmark', r.literal ? '仍有原句' : '原句已变'),
        '没有需要复核的旧引文。'
      )
    )
  }
  if (p.step === 'list') {
    const retained = s.db.retainedCount(head.request)
    return frame(
      s,
      '伏笔与引文',
      caption('当前手稿 ' + passages.length + ' 段 · ' + promises.length + ' 条伏笔'),
      note('从手稿的具体段落点「埋设伏笔」，再指定铺垫原句与回收窗口。'),
      routes(
        s,
        'cluePassage',
        '手稿与引文',
        button('前往手稿', s.goto({ kind: 'reader', section: 'main' })),
        !!retained && button('旧引文核对', s.goto({ kind: 'clues', step: 'retained' }))
      ),
      ...pages(
        s,
        p,
        promises,
        (q, index) => {
          const check = head.review.promises[index]
          return row(
            q.question,
            '第 ' + q.earliest + ' 至 ' + q.due + ' 段',
            s.goto({ kind: 'clues', step: 'detail', index }),
            'bookmark',
            check.state + (check.overdue ? ' · 已到期' : '')
          )
        },
        '还未埋设伏笔。'
      )
    )
  }
  const position = 'passage' in p ? passages.findIndex((t) => t.id === p.passage) : -1
  if (p.step === 'new') {
    const v = passages[position]
    return frame(
      s,
      '埋设伏笔',
      caption('第 ' + (position + 1) + ' 段 · ' + (v.chapter || '正文')),
      ...prose(s, p, v.text),
      form(
        s.action({ op: 'clues', step: 'new', passage: v.id }),
        '提交伏笔待审',
        field(s.path('question'), '悬而未决的问题', 100, true),
        field(s.path('quote'), '铺垫原句', 580, true, '逐字引用上方正文'),
        field(s.path('earliest'), '最早回收段序', 7, false, String(position + 2)),
        field(s.path('due'), '预计最迟段序', 7, true, '可填写尚未写到的段序'),
        field(s.path('slots'), '预留证据数量', 2, false, '0 – 20')
      )
    )
  }
  const { index, edits } = p
  const original = promises[index]
  if (!original) return frame(s, '伏笔', note('请重新选择伏笔。'))
  const item = revise(original, edits)
  const pick = (slot: Slot) => s.goto({ kind: 'clues', step: 'choose', index, edits, slot })
  if (p.step === 'window')
    return frame(
      s,
      '调整回收窗口',
      heading(item.question),
      form(
        s.action({ op: 'clues', step: 'window', index }),
        '提交窗口待审',
        field(s.path('earliest'), '最早回收段序', 7, true, undefined, String(item.earliest)),
        field(s.path('due'), '预计最迟段序', 7, true, undefined, String(item.due))
      )
    )
  if (p.step === 'choose') {
    const { slot } = p
    return frame(
      s,
      '选择' + label(slot) + '段落',
      caption(item.question),
      form(
        s.action({ op: 'clues', step: 'locate', index, edits, slot }),
        '跳至段落',
        field(s.path('number'), '段序', 7, true, '1 – ' + passages.length)
      ),
      ...pages(
        s,
        p,
        passages,
        (v, i) =>
          row(
            '第 ' + (i + 1) + ' 段',
            v.text,
            s.goto({ kind: 'clues', step: 'quote', index, edits, slot, passage: v.id }),
            'book'
          ),
        '没有正文。'
      )
    )
  }
  if (p.step === 'quote') {
    const page = passages[position]
    return frame(
      s,
      '指定' + label(p.slot) + '原句',
      caption(item.question + ' · 第 ' + (position + 1) + ' 段'),
      ...prose(s, p, page.text),
      form(
        s.action({ op: 'clues', step: 'cite', index, edits, slot: p.slot, passage: page.id }),
        '使用这句',
        field(s.path('quote'), '逐字引用', 760, true)
      )
    )
  }
  const all = promises.map((q, i) => (i === index ? item : q))
  const { review, checks } = inspectWork(
    { ...project, id: project.world, promises: all },
    { ...head, world: project.world, branch: project.branch }
  )
  const checked = review.promises[index]
  const check = checks[index]
  const rows: { slot: Slot; pos: number; quote?: string }[] = [
    { slot: 'seed', pos: check.seed, quote: item.seed.quote },
    ...item.evidence.map((v, i) => ({ slot: i, pos: check.evidence[i], quote: v?.quote })),
    { slot: 'payoff', pos: check.payoff, quote: item.payoff?.quote }
  ]
  const changed = !!edits?.length
  return frame(
    s,
    item.question,
    caption(
      checked.state +
        ' · 第 ' +
        item.earliest +
        ' 至 ' +
        item.due +
        ' 段' +
        (checked.overdue ? ' · 已到期' : '')
    ),
    changed && note('正在核对 ' + edits.length + ' 处改动。需重选的原句全部修复后，才能一起送审。'),
    caption('点按条目选择或重选原句。'),
    ...pages(
      s,
      p,
      rows,
      (r) =>
        row(
          label(r.slot),
          r.pos < 0 ? '段落或版本已变化，请核对原句' : r.quote,
          pick(r.slot),
          'bookmark',
          status(r.pos)
        ),
      '没有引用。'
    ),
    routes(
      s,
      'evidence',
      '伏笔工具',
      button('添加证据', pick(item.evidence.length)),
      !changed && button('调整回收窗口', s.goto({ kind: 'clues', step: 'window', index }))
    ),
    changed
      ? buttons(
          checked.state !== '待复核' &&
            button('提交引用待审', s.action({ op: 'clues', step: 'save', index, edits })),
          button('放弃修改', s.goto({ kind: 'clues', step: 'detail', index }))
        )
      : buttons(
          !!item.payoff && button('撤销回收待审', s.action({ op: 'clues', step: 'defer', index })),
          button('移除伏笔待审', s.action({ op: 'clues', step: 'remove', index }))
        ),
    check.seed > 0 &&
      buttons(
        button('阅读铺垫', read(check.seed - 1)),
        check.payoff > 0 && button('阅读回收', read(check.payoff - 1))
      )
  )
}

export function cluesAction(f: Flow, c: CluesCommand) {
  const { project } = current(f)
  const { passages, promises } = project
  const citation = (id: string, max: number) => {
    const page = passages.find((t) => t.id === id)
    const quote = f.read('quote', max, true, true)
    if (!page || !page.text.includes(quote)) throw Error('没有找到原句，请逐字核对当前段落')
    return { quote, passage: id, version: page.version }
  }
  if (c.step === 'new') {
    const seed = citation(c.passage, 580)
    const min = passages.findIndex((v) => v.id === seed.passage) + 2
    const earliest = integer(f.read('earliest', 7), min, 1000000, min)
    const due = integer(f.read('due', 7, true), earliest, 1000000, earliest)
    const evidence = Array.from({ length: integer(f.read('slots', 2), 0, 20, 0) }, () => null)
    const question = f.read('question', 100, true)
    return proposeEdits(f, '埋设伏笔 · ' + question, [
      { op: 'promise.put', item: { id: randomUUID(), question, seed, evidence, earliest, due } }
    ])
  }
  const { index, edits } = c
  const original = promises[index]
  if (!original) throw Error('请重新选择伏笔')
  const id = original.id ?? '@' + index
  if (c.step === 'locate') {
    const n = integer(f.read('number', 7, true), 1, passages.length, 1)
    return f.go({ kind: 'clues', step: 'quote', index, edits, slot: c.slot, passage: passages[n - 1].id })
  }
  if (c.step === 'cite') {
    const { slot } = c
    const value = citation(c.passage, 760)
    const changes = [...(edits ?? []).filter((e) => e.slot !== slot), { slot, value }]
    if (slot === 'payoff') {
      const item = revise(original, changes)
      const pos = passages.findIndex((v) => v.id === value.passage)
      if (pos + 1 < item.earliest || pos <= passages.findIndex((v) => v.id === item.seed.passage))
        throw Error('回收需在铺垫之后，且达到最早回收段序')
      if (item.evidence.some((e) => !e || passages.findIndex((v) => v.id === e.passage) > pos))
        throw Error('回收前请先补齐证据')
    }
    return f.go({ kind: 'clues', step: 'detail', index, edits: changes })
  }
  if (c.step === 'defer')
    return proposeEdits(f, '撤销回收 · ' + original.question, [{ op: 'promise.defer', id }])
  if (c.step === 'remove')
    return proposeEdits(f, '移除伏笔 · ' + original.question, [{ op: 'remove', type: 'promise', id }])
  const item = { ...revise(original, edits), id }
  if (c.step === 'window') {
    const min = passages.findIndex((v) => v.id === item.seed.passage) + 2
    item.earliest = integer(f.read('earliest', 7, true), min, 1000000, min)
    item.due = integer(f.read('due', 7, true), item.earliest, 1000000, item.earliest)
  }
  const ops: object[] = [{ op: 'promise.put', item }]
  if (item.payoff) ops.push({ op: 'promise.payoff', id, ...item.payoff })
  return proposeEdits(f, '调整伏笔 · ' + item.question, ops)
}
