import { review, taskReviewItems, type preflightTask } from '../../application/tasks.js'
import { sessionStep, type Target } from './journal.js'
import {
  button,
  buttons,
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
  type Screen,
  type Page,
  type Flow,
  type Effect
} from './ui.js'

type Report = ReturnType<typeof review>
type Check = ReturnType<typeof preflightTask>
const topics = { offstage: '场外与未动线', relations: '关系与态度', effects: '事实与消息' }
export type ProofPage = { kind: 'proof'; target: Target } & (
  | { step: 'summary' | 'retain' }
  | { step: 'consequences'; reviewed: boolean; index?: number }
  | { step: 'quotes'; selected: number[]; index?: number }
  | { step: 'evidence' | 'submit'; ticket?: string }
)
export type ProofCommand = { op: 'proof'; target: Target } & (
  | { step: 'preflight' }
  | { step: 'submit'; ticket?: string }
  | { step: 'confirm'; selected: number[] }
  | { step: 'retain'; token: string }
)
function check(s: Desk, t: Target) {
  const item = sessionStep(s, t)
  if (!item || item.step !== item.latest || item.base !== s.base || item.proposal) return
  return review(s.db, s.book, t.task, t.step, true)
}
function summary(r: Report) {
  const v = r.validation
  const missing = r.changes.incomplete ?? []
  const cues = r.consequences
  const lines = [
    r.followPause && '跟随已暂停　' + r.followPause,
    r.historyChange && '影响已有时段的 ' + r.historyChange.count + ' 个事件。请核对是否需要补叙。',
    cues &&
      (cues.samples?.length || cues.reviewed) &&
      '剧情后果　' +
        cues.pending +
        ' 项待判断 · ' +
        cues.dependencies +
        ' 组前置变化 · ' +
        (cues.reviewed ?? 0) +
        ' 项已判断',
    ...(cues?.samples ?? []).map(
      (c) =>
        '建议核对　' +
        [c.name ?? c.ref, c.role, c.reason !== c.role && c.reason, c.key, c.text].filter(Boolean).join(' · ')
    ),
    ...missing.map((e) => '待补资料　' + e.ref + ' · ' + e.fields.join('、')),
    ...(v.production ?? []).map((i) => '作品　' + i.reason),
    !v.results.length && '尚无程序验收条件，仅核对结构。',
    v.claims?.total && v.claims.total + ' 条陈述待复核',
    ...v.results.filter((t) => !t.ok).map((t) => '未通过　' + (t.reason || t.check.kind)),
    v.stale.length && '待更新的正文引用　' + v.stale.length + ' 处',
    v.anchors?.filter((a) => a.blocked).length && '有锁定锚点未通过，请返回核对。',
    v.responses?.length && '消息回应仍需核对　' + v.responses.length + ' 处',
    v.follow && '手稿跟随　' + v.follow.remaining + ' 场待补',
    v.follow?.next,
    v.journey?.next
  ]
  return lines.filter(Boolean).join('\n\n')
}
function evidence(c: NonNullable<Report['preflight']>) {
  const d = c.details
  return [
    c.recordOnly && '只记录经过的事件　' + c.recordOnly + ' 个',
    ...d.moments.map((e) => 'T' + e.at + '　' + e.title),
    ...d.evidence.map((e) => '后果 T' + e.at + '　' + e.detail),
    ...d.deliveries.map((e) => '送达 T' + e.at + '　' + e.name + ' · ' + e.via),
    ...d.untimed.map((r) => '初始关系　' + r.source + ' → ' + r.target + ' · ' + r.label),
    ...d.threads.map((t) => '待核对故事线　' + t.name + ' · ' + (t.question || t.next || '')),
    ...d.outside.map((e) =>
      ['场外人物　' + e.name, e.lastSeen != null && '上次出现 T' + e.lastSeen, e.goal]
        .filter(Boolean)
        .join(' · ')
    ),
    ...d.goals.map((g) => '目标　' + g.name + ' · T' + g.at + ' 至 T' + g.until + '　' + g.target.join('、')),
    ...d.signals.map(
      (s) => '待回应 T' + s.basis.delivered + '　' + s.name + ' · ' + (s.summary || s.basis.via)
    ),
    ...d.promises.map((title) => '可回收伏笔　' + title)
  ]
    .filter(Boolean)
    .join('\n\n')
}
export function proofView(s: Screen, p: Extract<Page, { kind: 'proof' }>) {
  const { target } = p
  const r = check(s, target)
  if (!r) return frame(s, '校验草稿', note('已送审、已更新或已过期。请从创作记录打开最新一步。', 'warn'))
  if (r.acceptance.paused) return frame(s, '校验草稿', note('作者已暂停写入，请在创作任务中恢复。', 'warn'))
  const resume = () => button('引用草稿修订', s.action({ op: 'resume', ...target }))
  const request = (ticket?: string) => s.goto({ kind: 'proof', step: 'submit', target, ticket })
  if (p.step === 'consequences') {
    const rows = taskReviewItems(s.db, s.book, s.session, target.task, target.step, p.reviewed)
    const title = p.reviewed ? '已判断理由' : '待核对项'
    const item = p.index === undefined ? undefined : rows[p.index]
    if (item) {
      const detail = [
        [item.name ?? item.ref, item.role, item.key].filter(Boolean).join(' · '),
        ['T' + item.at, item.beat, item.step, item.event].filter(Boolean).join(' · '),
        item.reason !== item.role && item.reason,
        item.text,
        item.recorded?.length && '本事件已改变（最多三项）　' + item.recorded.join('、'),
        item.prior &&
          '事前状态　' +
            item.prior.key +
            '　' +
            (item.previousValue !== undefined ? String(item.previousValue ?? '未知') + ' → ' : '') +
            String(item.prior.value ?? '未知'),
        item.reviewed && '判断理由　' + item.reviewed
      ]
        .filter(Boolean)
        .join('\n\n')
      return frame(s, title, ...prose(s, p, detail))
    }
    return frame(
      s,
      title,
      caption(p.reviewed ? '仅显示当前证据仍有效的判断。' : '逐场列出待判断项和前置状态变化。'),
      ...pages(
        s,
        p,
        rows,
        (r, index) =>
          row(
            [r.name ?? r.ref, r.role].join(' · '),
            r.reviewed ?? r.text ?? r.reason,
            s.goto({ ...p, index }),
            'document',
            'T' + r.at
          ),
        '暂无记录。'
      )
    )
  }
  if (p.step === 'summary') {
    const ready = r.status === 'validated'
    const detail = summary(r)
    return frame(
      s,
      '校验与送审',
      heading(r.objective),
      caption('第 ' + r.step + ' 步 · 基于 v' + r.base + ' · T' + r.changes.from + ' → T' + r.changes.to),
      note(
        ready ? '本步校验通过。送审后仍需确认采纳，才会改动正史。' : '草稿待修订，请先核对未通过的项目。',
        ready ? 'info' : 'warn'
      ),
      ...(detail ? prose(s, p, detail) : []),
      (!!r.consequences?.samples?.length || !!r.consequences?.reviewed) &&
        buttons(
          !!r.consequences.samples?.length &&
            button('查看待核对项', s.goto({ kind: 'proof', step: 'consequences', target, reviewed: false })),
          !!r.consequences.reviewed &&
            button('查看已判断理由', s.goto({ kind: 'proof', step: 'consequences', target, reviewed: true }))
        ),
      !!r.writingTargets?.length &&
        buttons(button('草稿作品与授权', s.goto({ kind: 'studio', step: 'library', draft: target }))),
      !!r.suggestions &&
        buttons(button('核对候选引文', s.goto({ kind: 'proof', target, step: 'quotes', selected: [] }))),
      !!r.confirmation && buttons(button('复核原稿依据', s.goto({ kind: 'proof', target, step: 'retain' }))),
      buttons(
        resume(),
        ready &&
          (r.preflight
            ? button('复核剧情', s.action({ op: 'proof', step: 'preflight', target }))
            : button('准备送审', request()))
      )
    )
  }
  if (p.step === 'retain' && r.confirmation) {
    const { token, changes, units } = r.confirmation
    const body = [
      ...units.map((u) => (u.title || u.work) + ' · 第 ' + u.number + ' 场'),
      ...(changes ?? []).flatMap((c) => [
        c.title,
        ...c.fields.map((f) => f.label + '\n原　' + f.before + '\n现　' + f.after)
      ])
    ].join('\n\n')
    return frame(
      s,
      '复核原稿依据',
      note('历史有调整，相关场次的结果、可见材料和原稿一致。确认保留后另存一步，仍需送审。'),
      ...prose(s, p, body),
      buttons(button('确认保留原稿', s.action({ op: 'proof', target, step: 'retain', token })))
    )
  }
  if (p.step === 'quotes' && r.suggestions) {
    const { rows, title } = r.suggestions
    const index = p.index
    const active = index === undefined ? undefined : rows[index]
    if (active && index !== undefined) {
      return frame(
        s,
        '核对引文',
        caption(title + ' · T' + active.at),
        ...prose(
          s,
          p,
          '可见依据\n' +
            active.source +
            '\n\n成稿　' +
            (active.link.shot ? '镜头 ' + active.link.shot : '第 ' + active.link.row + ' 行') +
            '\n' +
            active.link.quote
        ),
        buttons(
          button(
            p.selected.includes(index) ? '取消选择' : '选用此处',
            s.goto({ ...p, index: undefined, part: 0, selected: toggleItem(p.selected, index) })
          )
        )
      )
    }
    return frame(
      s,
      '候选引文',
      caption(title + ' · 已选 ' + p.selected.length + ' / ' + rows.length),
      note('核对可见依据和成稿原句后选择。只把选中的引文记入下一步草稿。'),
      ...pages(
        s,
        p,
        rows,
        (r, index) =>
          row(
            r.link.quote,
            r.source,
            s.goto({ ...p, index }),
            'bookmark',
            p.selected.includes(index) ? '已选' : 'T' + r.at
          ),
        '无候选引文。'
      ),
      !!p.selected.length &&
        buttons(
          button('确认所选引文', s.action({ op: 'proof', step: 'confirm', target, selected: p.selected }))
        )
    )
  }
  if (p.step === 'evidence' && r.preflight) {
    const c = r.preflight
    return frame(
      s,
      '剧情复核',
      caption('T' + c.from + ' → T' + c.to + ' · ' + c.events + ' 个新事件'),
      note(
        '场外 ' +
          c.offstage +
          ' · 故事线进展 ' +
          c.progressed +
          ' · 关系变化 ' +
          c.relations +
          ' · 状态变化 ' +
          c.effects +
          ' · 消息送达 ' +
          c.delivered
      ),
      ...prose(s, p, evidence(c) || '暂无可列出的明细。'),
      buttons(resume(), button('填写复核意见', request(p.ticket)))
    )
  }
  if (p.step === 'submit' && r.status === 'validated' && (!r.preflight || p.ticket)) {
    const required = r.preflight?.required ?? []
    const send = s.action({ op: 'proof', step: 'submit', target, ticket: p.ticket })
    return frame(
      s,
      '送审草稿',
      heading(r.objective),
      caption('第 ' + r.step + ' 步 · 基于 v' + r.base),
      !!r.suggestions && note('尚未选用的候选引文会被略过。如需保留，请先返回核对。', 'warn'),
      required.length
        ? note('请分别结合人物、时间或行动说明为何维持原状。若有遗漏，先返回修订。')
        : note('本稿无需补充复核说明。'),
      required.length
        ? form(send, '确认送审', ...required.map((k) => field(s.path(k), topics[k], 250, true)))
        : buttons(button('确认送审', send))
    )
  }
  return frame(s, '校验草稿', note('请返回创作记录，重新核对草稿。'))
}
export function proofAction(f: Flow, c: ProofCommand): Effect {
  const { target } = c
  const r = check(f, target)
  if (!r) throw Error('草稿已更新，请重新核对')
  if (r.acceptance.paused) throw Error('作者已暂停写入。')
  const input = { book: f.book, ...target }
  if (c.step === 'preflight') {
    const result = f.run({ ...input, op: 'taskPreflight' }) as Check
    return f.go({ kind: 'proof', target, step: 'evidence', ticket: result.preflight })
  }
  if (c.step === 'submit') {
    const notes = Object.fromEntries((r.preflight?.required ?? []).map((k) => [k, f.read(k, 250, true)]))
    const { request } = f.run({ ...input, op: 'taskSubmit', preflight: c.ticket, ...notes }) as {
      request: string
    }
    return f.finish('已提交待审稿', { kind: 'review', request })
  }
  const next = f.run({
    ...input,
    ...(c.step === 'confirm'
      ? { op: 'confirmQuotes', selected: c.selected }
      : { op: 'reaffirmTask', token: c.token })
  }) as { step: number }
  return f.finish('已另存第 ' + next.step + ' 步', {
    kind: 'journal',
    step: 'item',
    source: { task: target.task, step: next.step }
  })
}
