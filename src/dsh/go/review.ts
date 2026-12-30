import { changeView, fieldNames } from './changes.js'
import { inspectWork } from '../../engine/index.js'
import type { Outcome } from '../../engine/index.js'
import type { View } from '../../knowledge/graph.js'
import { assessAnchors, changedGates, changedLocks, conditionLabel } from '../../project/anchors.js'
import type { StoryAnchor } from '../../project/model.js'
import { changes, compare } from '../../project/changes.js'
import { claimLabels } from '../../project/claims.js'
import { deliveryChanges } from '../../project/deliveries.js'
import { settingChanges } from '../../project/settingChanges.js'
import {
  atlasButton,
  button,
  buttons,
  shortcuts,
  caption,
  field,
  form,
  frame,
  heading,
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

const topics: Record<string, string> = { offstage: '场外', relations: '关系', effects: '事实与消息' }
export function reviewRecord(s: Desk, request: string) {
  const notes = s.db.reviewNotes(request)
  return (
    notes &&
    Object.entries(notes)
      .filter(([key, value]) => topics[key] && value)
      .map(([key, value]) => topics[key] + '　' + value)
      .join('\n')
  )
}

export function submission(s: Desk, request: string) {
  const record = s.pending.find((item) => item.request === request)
  if (!record || (record.call && s.db.submitted(s.book, s.session, record.call) !== request)) return
  const item = s.db.read(request)
  if (item.book !== s.book || item.status !== 'pending') return
  const target = s.db.revisionTarget(s.book, request)
  const revision =
    target && s.db.sessionTasks(s.book, s.session, target.task, target.step).length ? target : undefined
  return { item, call: record.call ?? undefined, revision }
}

const categories = {
  beat: '剧本',
  decision: '取舍',
  work: '作品',
  unit: '场次',
  use: '引文',
  report: '取材'
}
const anchorText = (a: StoryAnchor) =>
  [
    a.title,
    { locked: '锁定', guided: '引导', preferred: '偏好', exploratory: '探索' }[a.strength],
    conditionLabel(a),
    a.tracks?.join('、')
  ]
    .filter(Boolean)
    .join(' · ')
const outcome = (e?: Outcome) =>
  e &&
  [
    'T' + e.at,
    { success: '成功', failed: '受阻', expired: '过期' }[e.status],
    e.fragment?.title || e.id,
    e.fragment?.detail,
    e.fragment?.offstage && '场外'
  ]
    .filter(Boolean)
    .join(' · ')

function clueDetails(view: View) {
  const p = view.project
  if (!p.promises.length) return new Map<string, { title: string; text: string }>()
  const { checks } = inspectWork({ ...p, id: p.world }, { ...view, world: p.world, branch: p.branch })
  return new Map(
    p.promises.map((q, i) => {
      const check = checks[i]
      const ref = (pos: number, quote?: string) =>
        pos > 0 ? '第 ' + pos + ' 段　' + quote : pos < 0 ? '原句待复核' : '待补'
      const text = [
        q.question + ' · ' + view.review.promises[i].state,
        '回收窗口　第 ' + q.earliest + ' 至 ' + q.due + ' 段',
        '铺垫　' + ref(check.seed, q.seed.quote),
        ...q.evidence.map((e, j) => '证据 ' + (j + 1) + '　' + ref(check.evidence[j], e?.quote)),
        q.payoff && '回收　' + ref(check.payoff, q.payoff.quote)
      ]
        .filter(Boolean)
        .join('\n')
      return [q.id ?? '@' + i, { title: q.question, text }]
    })
  )
}
export function differences(before: View, after: View) {
  const diff = compare(before, after)
  const rows: { kind: string; title: string; text: string }[] = []
  const add = (kind: string, title: string, old?: string, next?: string) => {
    const text = [old && '原稿\n' + old, next && '提案\n' + next].filter(Boolean).join('\n\n')
    rows.push({ kind, title, text: text || '此项的结构或顺序发生变化，可在「逐项对照」查看字段。' })
  }
  const locks = changedLocks(before.project, after.project)
  for (const c of changes(before.project.claims ?? [], after.project.claims ?? [])) {
    const item = (c.after ?? c.before)!
    add(
      '陈述 · ' + claimLabels[item.status],
      item.text.slice(0, 80),
      c.before && JSON.stringify(c.before, null, 2),
      c.after ? JSON.stringify(c.after, null, 2) : '移除此陈述'
    )
  }
  for (const old of changedGates(before.project, after.project)) {
    const next = after.project.gates?.find((x) => x.id === old.id)
    add('长期规则', old.title, JSON.stringify(old), next ? JSON.stringify(next) : '移除此规则')
  }
  for (const g of after.project.gates ?? [])
    if (!before.project.gates?.some((x) => x.id === g.id))
      add('新增长期规则', g.title, undefined, JSON.stringify(g.check))
  for (const old of locks) {
    const next = after.project.storyAnchors?.find((x) => x.id === old.id)
    add('锁定锚点', old.title, anchorText(old), next ? anchorText(next) : '移除此锚点')
  }
  for (const p of diff.passages) {
    const moved = p.before && p.after && p.before.chapter !== p.after.chapter
    const content = (v: typeof p.before) =>
      v && (moved ? '章名　' + (v.chapter || '正文') + '\n' + v.text : v.text)
    add('正文', (p.after ?? p.before)!.chapter || '未分章', content(p.before), content(p.after))
  }
  for (const x of settingChanges(before.project, after.project)) {
    if (x.type === '锚点' && locks.some((a) => x.id === 'anchor:' + a.id)) continue
    const lines = (x.fields ?? []).map((f) => f.key + '　' + (f.before ?? '—') + ' → ' + (f.after ?? '—'))
    const description = [x.detail, ...lines].filter(Boolean).join('\n')
    add(
      x.change + x.type,
      x.title,
      x.change === '移除' ? description : x.previous,
      x.change === '移除' ? undefined : description
    )
  }
  for (const x of diff.production)
    add(categories[x.kind], x.title || x.beat || x.work || categories[x.kind], x.before, x.after)
  for (const x of diff.events) {
    const e = (x.after ?? x.before)!
    add(
      e.fragment?.offstage ? '场外事件' : '事件',
      e.fragment?.title || e.id,
      outcome(x.before),
      outcome(x.after)
    )
  }
  for (const x of diff.planned) add('未来安排', x.title, undefined, '计划于 T' + x.at + ' 发生，尚未推演。')
  const oldClues = clueDetails(before),
    newClues = clueDetails(after)
  for (const id of new Set([...oldClues.keys(), ...newClues.keys()])) {
    const prev = oldClues.get(id),
      next = newClues.get(id)
    if (prev?.text !== next?.text) add('伏笔', (next ?? prev)!.title, prev?.text, next?.text ?? '移除伏笔')
  }
  for (const x of deliveryChanges(before, after))
    rows.push({
      kind: '消息' + x.state,
      title: x.actor,
      text: ['T' + x.at, x.source, x.note].filter(Boolean).join(' · ')
    })
  for (const { id, from, to } of diff.passageOrder) {
    const passage = after.project.passages[to - 1]
    add(
      '正文调序',
      passage?.chapter ?? id,
      '第 ' + from + ' 段',
      '第 ' + to + ' 段\n' + (passage?.text ?? '')
    )
  }
  for (const x of diff.trust) {
    const v = (x.after ?? x.before)!
    add('信任变化', v.actor + ' → ' + v.person, x.before?.score.toString(), x.after?.score.toString())
  }
  for (const x of diff.waiting)
    add(
      '等待条件',
      x.id,
      x.before && JSON.stringify(x.before, null, 2),
      x.after && JSON.stringify(x.after, null, 2)
    )
  return { raw: diff, rows, fields: diff.fields.map((key) => fieldNames[key] ?? key) }
}

type ReviewPage = Extract<Page, { kind: 'review' | 'confirm' }>

export function review(s: Screen, page: ReviewPage) {
  const request = page.request
  const record = submission(s, request)
  if (!record)
    return frame(
      s,
      '送审记录',
      note('这份稿件已处理或不属于当前会话。'),
      buttons(button('待审列表', s.goto({ kind: 'queue' })))
    )
  const { item, revision } = record
  const merge = s.db.versions.review(request)
  const mergeInfo =
    !!merge &&
    note(
      '合并 ' +
        merge.source +
        ' · ' +
        merge.incoming.slice(0, 10) +
        ' → ' +
        merge.branch +
        '。采纳会更新本机 Git 分支，远端需另行推送。'
    )
  const baseline = s.db.baseline(item)
  const locks = changedLocks(baseline.project, item.project)
  const gates = changedGates(baseline.project, item.project)
  const stale = item.base !== s.base
  const blocked = assessAnchors(item).filter((x) => x.blocked)
  const checks = s.db.deliveryChecks(item)
  const failed = checks.filter((v) => !v.ok)
  const canApprove = !stale && !blocked.length && !item.review.stale.length && !failed.length
  const canRevise = !stale && !!revision
  const info =
    s.title +
    ' · ' +
    s.branch +
    (item.base ? '　基于 v' + item.base : '　首稿') +
    '　T' +
    baseline.through +
    (baseline.through === item.through ? '' : ' → T' + item.through)
  if (page.kind === 'confirm') {
    const verdict = page.verdict
    if ((verdict === 'approve' && !canApprove) || (verdict === 'revise' && !canRevise))
      return frame(s, '审阅', note('稿件状态已变化，请返回重新核对。', 'warn'))
    const approve = verdict === 'approve'
    const title = approve ? '确认采纳' : verdict === 'revise' ? '退回并修订' : '确认退回'
    const locked = approve && (locks.length > 0 || gates.length > 0)
    return frame(
      s,
      title,
      heading(item.label),
      caption(info),
      mergeInfo,
      note(
        approve
          ? '采纳后将生成正史 v' + (s.base + 1) + '，同一基线的其他稿件将过期。'
          : verdict === 'revise'
            ? '退回后会将原稿引用放入输入框。可以继续补充要求，发送后才会修订。'
            : '本稿将从待审列表移除，正史保持不变。',
        approve ? 'warn' : 'info'
      ),
      locked &&
        !!locks.length &&
        note('将变更 ' + locks.length + ' 项已锁定锚点。请先核对变更明细。', 'warn'),
      locked && !!gates.length && note('将变更长期规则　' + gates.map((g) => g.title).join('、'), 'warn'),
      form(
        s.action({ op: 'decide', request, verdict, ...(verdict === 'revise' && { revision }) }),
        title,
        field(s.path('note'), '审阅意见（可选）', 800),
        ...(locked
          ? [
              field(
                s.path('locks'),
                gates.length ? '输入“确认变更条件”以授权' : '输入“确认变更锚点”以授权',
                12,
                true
              )
            ]
          : [])
      )
    )
  }
  const diff = differences(baseline, item)
  if (page.path) return changeView(s, page, baseline, item, diff.raw)
  if (page.detail !== undefined && diff.rows[page.detail]) {
    const detail = diff.rows[page.detail]
    return frame(s, detail.title, caption(detail.kind + '　' + info), ...prose(s, page, detail.text))
  }
  const notes = reviewRecord(s, request)
  if (notes && page.detail === -1) return frame(s, '剧情复核意见', caption(info), ...prose(s, page, notes))
  const pause = s.db.pauseReason(request)
  const confirm = (verdict: 'approve' | 'revise' | 'reject') => s.goto({ kind: 'confirm', verdict, request })
  const readable =
    item.project.passages.length ||
    item.project.beats?.length ||
    item.project.works?.some((w) => w.units.length)
  return frame(
    s,
    item.label,
    caption(info),
    mergeInfo,
    stale && note('当前正史已到 v' + s.base + '。本稿可以查阅或退回，无法采纳。', 'warn'),
    !!failed.length &&
      note(
        failed.length +
          ' 项验收未通过 · ' +
          (failed[0].reason ?? failed[0].check.kind) +
          '。核对来源或退回修订。',
        'bad'
      ),
    !!blocked.length && note('违反已锁定锚点　' + blocked.map((x) => x.title).join('、'), 'bad'),
    !!locks.length && note('涉及已锁定锚点　' + locks.map((x) => x.title).join('、'), 'warn'),
    !!gates.length && note('涉及长期规则　' + gates.map((x) => x.title).join('、'), 'warn'),
    !!item.review.stale.length && note('正文引用需要修复，请退回修订。', 'bad'),
    !!pause && note('暂缓原因　' + String(pause)),
    !!notes && buttons(button('查看复核意见', s.goto({ kind: 'review', request, detail: -1 }))),
    heading('变更摘要 · ' + diff.rows.length + ' 项'),
    caption('涉及' + (diff.fields.join('、') || '推演记录') + '。点按条目查看详情。'),
    ...pages(
      s,
      page,
      diff.rows,
      (x, detail) => row(x.title, x.kind, s.goto({ ...page, detail }), 'diff'),
      '没有可列出的摘要。可点「逐项对照」核对具体字段与顺序。',
      5
    ),
    routes(
      s,
      'review',
      '核对稿件',
      button('逐项对照', s.goto({ ...page, path: [], offset: 0, part: 0 })),
      button('剧情演进', s.goto({ kind: 'movement', origin: { source: { request } } })),
      !!readable &&
        button(
          s.navigation === 'chips' ? '通读' : s.bindRoutes ? '通读本稿' : '通读待审稿',
          s.goto({ kind: 'reader', source: { request } })
        )
    ),
    disclosure(
      s,
      item.project.assets.length ? '图谱与书稿素材' : '查看图谱',
      shortcuts(
        s,
        button('待审稿图谱', s.goto({ kind: 'atlas', origin: { source: { request } } })),
        atlasButton(s, '关系图谱', { origin: { source: { request } } })
      ),
      !!item.project.assets.length &&
        shortcuts(s, button('查看书稿素材', s.goto({ kind: 'media', step: 'list', request }), 'gallery'))
    ),
    s.navigation === 'chips' && (canApprove || canRevise)
      ? routes(
          s,
          'decision',
          '审阅决定 · 下一步确认',
          canApprove && button('采纳本稿', confirm('approve')),
          button('退回', confirm('reject')),
          canRevise && button('退回并修订', confirm('revise'))
        )
      : buttons(
          canApprove && button('采纳本稿', confirm('approve'), 'check'),
          button('退回', confirm('reject'), 'reply')
        ),
    s.navigation !== 'chips' && canRevise && buttons(button('退回并修订', confirm('revise'), 'edit'))
  )
}
