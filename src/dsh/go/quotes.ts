import { currentBasis } from '../../project/works.js'
import { matchesPages, readableBlocks, scriptIndex, unitById, unitSources } from '../../project/script.js'
import { quoteText, usageEvidence } from '../../project/historyReview.js'
import { quoteLabel } from '../../project/history.js'
import type { Unit } from '../../project/model.js'
import { productionSource, productionStep, proposeProduction } from './proposals.js'
import type { Target } from './journal.js'
import { materialLabels, type Scene } from './studio.js'
import { describe } from './fields.js'
import {
  button,
  buttons,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  note,
  pages,
  prose,
  row,
  toggleItem,
  type Desk,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

type Link = NonNullable<NonNullable<Unit['result']>['uses']>[number]
type TargetScene = Scene & { draft?: Target }
export type QuotesEdit = TargetScene & { links: Link[]; disclosed: number[] }
type Place = { pick: number; old?: number }
type Quote = Place & { row: number }
export type QuotesPage = { kind: 'quotes' } & (
  | { step: 'main' | 'picks' | 'expired' | 'review' }
  | { step: 'link'; index: number }
  | { step: 'reports'; index?: number }
  | ({ step: 'location' } & Place)
  | ({ step: 'quote' } & Quote)
)
export type QuotesCommand = { op: 'quotes' } & (
  | ({ step: 'open' } & TargetScene)
  | { step: 'remove' | 'report'; index: number }
  | { step: 'save' }
  | ({ step: 'add'; whole?: boolean; literal?: boolean } & Quote)
)
const main: QuotesPage = { kind: 'quotes', step: 'main' }
const locate = (pick: number, old?: number): QuotesPage => ({ kind: 'quotes', step: 'location', pick, old })
function source(s: Desk, target: TargetScene) {
  const view = productionSource(s, target.draft)
  const { work, unit } = unitById(view.project, target.work, target.unit)
  const index = scriptIndex(view)
  if (!unit.result || !currentBasis(work, unit, index)) throw Error('请先按新编排核对整场原稿。')
  const { facets, reports } = unitSources(unit, index)
  const used = usageEvidence(view.project, work, unit, index.pages)
  const expired = used.filter((e) => !e.located || e.expired)
  const rows = readableBlocks(view.project, work, unit)
  const matching = matchesPages(unit, index.pageVersions)
  return { work, unit, facets, reports, used, expired, rows, matching }
}
const label = (link: Link) => '片段 ' + (link.pick + 1) + ' · ' + (link.shot ?? '第 ' + link.row + ' 处')
export function quotesView(s: Screen, p: Extract<Page, { kind: 'quotes' }>) {
  const edit = s.edits.quotes
  if (!edit) return frame(s, '核对取材', note('请重新打开本场引文。'))
  let data
  try {
    data = source(s, edit)
  } catch {
    return frame(s, '核对取材', note('请从本场最新一步重新核对材料。'))
  }
  const { facets, reports, used, expired, rows, matching, work, unit } = data
  const { links, disclosed } = edit
  const done = () => buttons(button('回到清单', s.goto(main)))
  if (p.step === 'main')
    return frame(
      s,
      '核对引文与披露',
      caption(work.title + ' · ' + unit.id + ' · ' + links.length + ' 条引文'),
      !!unit.result?.draft && note('阶段稿的披露尚不向读者生效。'),
      !matching && note('原段落已修改。请重新核对已披露的消息和失效引文。', 'warn'),
      !!expired.length &&
        buttons(button('待重新定位 ' + expired.length + ' 条', s.goto({ kind: 'quotes', step: 'expired' }))),
      routes(
        s,
        'quotes',
        '引文与披露',
        !!facets.length && button('添加引文', s.goto({ kind: 'quotes', step: 'picks' })),
        !!reports.length &&
          button('消息披露 ' + disclosed.length, s.goto({ kind: 'quotes', step: 'reports' }))
      ),
      ...pages(
        s,
        p,
        links,
        (v, index) => row(label(v), v.quote, s.goto({ kind: 'quotes', step: 'link', index })),
        '新清单还没有引文。'
      ),
      buttons(button('核对新清单', s.goto({ kind: 'quotes', step: 'review' })))
    )
  if (p.step === 'expired')
    return frame(
      s,
      '待重新定位',
      note('旧引文已暂停，不会自动进入新清单。选择位置后需要再次核对原文。'),
      ...pages(
        s,
        p,
        expired,
        ({ link }, i) =>
          row(label(link), link.quote, facets[link.pick] ? s.goto(locate(link.pick, i)) : undefined),
        '没有待处理的引文。'
      ),
      done()
    )
  if (p.step === 'link') {
    const v = links[p.index]
    if (!v) return frame(s, '核对取材', done())
    return frame(
      s,
      label(v),
      heading('取材及原句'),
      ...prose(s, p, facets[v.pick].facet.text + '\n\n' + v.quote),
      buttons(button('移出清单', s.action({ op: 'quotes', step: 'remove', index: p.index }))),
      done()
    )
  }
  if (p.step === 'picks')
    return frame(
      s,
      '选择取材片段',
      ...pages(
        s,
        p,
        facets,
        (v, i) =>
          row(
            '片段 ' + (i + 1) + ' · T' + v.at,
            v.facet.text,
            s.goto(locate(i)),
            'document',
            quoteLabel(v.facet, !!unit.pov)
          ),
        '本场还没有选取片段。'
      )
    )
  if (p.step === 'reports') {
    if (p.index !== undefined) {
      const index = p.index
      return frame(
        s,
        '消息 ' + (index + 1),
        ...prose(s, p, describe(reports[index], materialLabels)),
        buttons(
          button(
            disclosed.includes(index) ? '取消披露' : '标记已披露',
            s.action({ op: 'quotes', step: 'report', index })
          )
        )
      )
    }
    return frame(
      s,
      '消息披露',
      note('只标记读者已经从这场成稿中得知的消息。'),
      ...pages(
        s,
        p,
        reports,
        (r, index) =>
          row(
            '消息 ' + (index + 1) + ' · T' + r.at,
            r.note ?? r.detail ?? describe(r.believes),
            s.goto({ ...p, index }),
            'read',
            disclosed.includes(index) ? '已披露' : '未披露'
          ),
        '本场没有消息。'
      ),
      done()
    )
  }
  if (p.step === 'location')
    return frame(
      s,
      '选择成稿位置',
      ...prose(s, p, facets[p.pick].facet.text),
      ...pages(
        s,
        p,
        rows,
        (b, i) =>
          row(
            b.shot?.id ?? '第 ' + (i + 1) + ' 处',
            quoteText(b),
            s.goto({ kind: 'quotes', step: 'quote', pick: p.pick, row: i + 1, old: p.old })
          ),
        '本场没有成稿。'
      )
    )
  if (p.step === 'quote') {
    const text = quoteText(rows[p.row - 1])
    const point = facets[p.pick].facet
    const original = p.old !== undefined ? expired[p.old]?.link.quote : undefined
    const cmd = { op: 'quotes' as const, step: 'add' as const, pick: p.pick, row: p.row }
    return frame(
      s,
      '核对成稿原句',
      note(point.text),
      ...prose(s, p, text),
      form(
        s.action(cmd),
        '加入清单',
        field(
          s.path('quote'),
          '成稿原句',
          760,
          true,
          undefined,
          original && original.length <= 760 ? original : undefined
        )
      ),
      (text.length <= 1200 || text.includes(point.text)) &&
        buttons(
          text.length <= 1200 && button('引用本处全文', s.action({ ...cmd, whole: true })),
          text.includes(point.text) && button('引用片段原话', s.action({ ...cmd, literal: true }))
        )
    )
  }
  const changed =
    JSON.stringify(links) !== JSON.stringify(used.map((e) => e.link)) ||
    JSON.stringify(disclosed) !== JSON.stringify(unit.result?.disclosed ?? []) ||
    !matching
  const text = [
    ...links.map((x) => label(x) + '\n' + x.quote),
    ...disclosed.map((i) => '披露消息 ' + (i + 1) + '\n' + describe(reports[i], materialLabels))
  ].join('\n\n')
  return frame(
    s,
    '核对新清单',
    note('将以此清单替换原有引文和消息披露，保留成稿原文。未重新定位的旧引文会移除。', 'warn'),
    ...prose(s, p, text || '不保留本场引文或消息披露。'),
    changed
      ? buttons(
          button(edit.draft ? '保存到草稿' : '送审引文与披露', s.action({ op: 'quotes', step: 'save' }))
        )
      : caption('清单未变。'),
    done()
  )
}
export function quotesAction(f: Flow, c: QuotesCommand) {
  if (c.step === 'open') {
    const { used, matching, unit } = source(f, c)
    f.edits.quotes = {
      work: c.work,
      unit: c.unit,
      draft: c.draft,
      links: used.filter((x) => x.located && !x.expired).map((x) => x.link),
      disclosed: matching ? [...(unit.result?.disclosed ?? [])] : []
    }
    return f.go(main)
  }
  const edit = f.edits.quotes
  if (!edit) throw Error('请重新打开本场引文。')
  const { facets, rows } = source(f, edit)
  if (c.step === 'save') {
    const ops = [
      { op: 'work.write', work: edit.work, unit: edit.unit, uses: edit.links, disclosed: edit.disclosed }
    ]
    const label = '核对取材引文与披露 · ' + edit.unit
    return edit.draft ? productionStep(f, label, ops, edit.draft) : proposeProduction(f, label, ops)
  }
  if (c.step === 'report') {
    edit.disclosed = toggleItem(edit.disclosed, c.index).sort((a, b) => a - b)
    return f.go({ kind: 'quotes', step: 'reports' })
  }
  if (c.step === 'remove') edit.links.splice(c.index, 1)
  if (c.step === 'add') {
    const block = rows[c.row - 1]
    const text = quoteText(block)
    const pt = facets[c.pick].facet
    const quote = (c.literal ? pt.text : c.whole ? text : f.read('quote', 760, true, true)).trim()
    if (!quote || !text.includes(quote)) throw Error('所选成稿中没有这句原文')
    if (pt.verbatim && !quote.includes(pt.text)) throw Error('逐字对白须使用整句原话')
    if (edit.links.length >= 128) throw Error('本场至多 128 条引文')
    if (edit.links.some((l) => l.row === c.row && l.pick === c.pick && l.quote === quote))
      throw Error('这条引文已在清单中')
    edit.links.push({ pick: c.pick, row: c.row, quote, ...(block.shot && { shot: block.shot.id }) })
  }
  return f.go(main)
}
