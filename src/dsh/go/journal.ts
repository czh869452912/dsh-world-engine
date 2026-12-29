import { freshStatus } from '../../application/recovery.js'
import { changeView } from './changes.js'
import { candidate } from '../../application/tasks.js'
import { differences, reviewRecord } from './review.js'
import {
  button,
  buttons,
  routes,
  caption,
  frame,
  heading,
  note,
  pages,
  prose,
  row,
  type Desk,
  type Screen,
  type Page,
  type Source
} from './ui.js'

export type JournalPage = { kind: 'journal' } & (
  | { step: 'tasks' | 'entries' }
  | { step: 'steps'; task: string }
  | { step: 'item'; source: Source; detail?: number; prior?: boolean; path?: number[]; raw?: boolean }
)
export type Target = { task: string; step: number }
type Task = ReturnType<Desk['db']['sessionTasks']>[number]
export function sessionStep(s: Desk, t: Target) {
  return s.db.sessionTasks(s.book, s.session, t.task, t.step)[0]
}
const labels = { accepted: '已采纳', rejected: '已退回', pending: '待审' }
const status = (s: Desk, t: Task) => {
  if (t.status === 'accepted') return labels.accepted
  if (t.base !== s.base) return '已过期'
  if (t.step !== t.latest) return t.status ? labels[t.status] : t.passed ? '保存时通过' : '保存时待修订'
  if (s.db.access.paused(s.book, t.task)) return '已暂停'
  const check = freshStatus(s.db, s.book, t.task, t.step, t.status ?? (t.passed ? 'validated' : 'blocked'))
  if (t.status === 'pending' && check.verified === false) return '待审 · 受阻'
  return t.status ? labels[t.status] : check.status === 'validated' ? '校验通过' : '待修订'
}
const at = (version: number) => (version ? '基于 v' + version : '首稿')

export function journalView(s: Screen, p: Extract<Page, { kind: 'journal' }>) {
  const { db, book, session } = s
  const item = (source: Source) => s.goto({ kind: 'journal', step: 'item', source })
  const steps = (task: string) => s.goto({ kind: 'journal', step: 'steps', task })
  if (p.step === 'tasks' || p.step === 'steps') {
    const history = p.step === 'steps'
    const tasks = db.sessionTasks(book, session, history ? p.task : undefined)
    return frame(
      s,
      history ? '草稿步骤' : '创作记录',
      caption(s.branch + ' · 仅本会话 · ' + tasks.length + (history ? ' 个步骤' : ' 项任务')),
      !history &&
        routes(
          s,
          'logs',
          '更多记录',
          button('送审记录', s.goto({ kind: 'journal', step: 'entries' })),
          button('操作记录', s.goto({ kind: 'overview', step: 'trace' }))
        ),
      ...pages(
        s,
        p,
        tasks,
        (t) =>
          row(
            history ? '第 ' + t.step + ' 步' : t.objective,
            [at(t.base), history ? t.objective : '第 ' + t.step + ' 步', t.step !== t.latest && '历史步骤']
              .filter(Boolean)
              .join(' · '),
            item({ task: t.task, step: t.step }),
            'history',
            status(s, t)
          ),
        history ? '这项任务已不可用。' : '尚无模型创作的草稿。手工修改的稿件可以在送审记录里查看。'
      )
    )
  }
  if (p.step === 'entries')
    return frame(
      s,
      '送审记录',
      caption('仅当前会话和世界线，含面板提交的稿件。'),
      ...pages(
        s,
        p,
        db.sessionEntries(book, session),
        (e) => row(e.label, at(e.base), item({ request: e.request }), 'diff', labels[e.status]),
        '还没有送审记录。'
      )
    )
  if (p.step !== 'item') return frame(s, '创作记录', note('请重新选择。'))
  const { source } = p
  const task = 'task' in source ? sessionStep(s, source) : undefined
  const entry = 'request' in source ? db.sessionEntries(book, session, false, source.request)[0] : undefined
  const meta = task ?? entry
  if (!meta) return frame(s, '创作记录', note('记录已变化，请重新打开。'))
  const request = task?.proposal ?? entry?.request
  const after = task ? candidate(db, book, task.task, task.step) : db.read(entry!.request)
  const previous = task && task.step > 1 && sessionStep(s, { task: task.task, step: task.step - 1 })
  const before =
    p.prior && previous
      ? candidate(db, book, previous.task, previous.step)
      : db.baseline({ book, base: meta.base })
  const diff = differences(before, after)
  if (p.path) return changeView(s, p, before, after, diff.raw)
  const detail = p.detail !== undefined ? diff.rows[p.detail] : undefined
  const desc = task ? '第 ' + task.step + ' 步 · ' + status(s, task) : labels[entry!.status]
  if (detail) return frame(s, detail.title, caption(desc + ' · ' + detail.kind), ...prose(s, p, detail.text))
  const summary = (p.prior ? '与上一步对照' : '与原正史对照') + ' · ' + diff.rows.length + ' 项'
  const feedback = request && db.feedback(request)
  const notes = request && reviewRecord(s, request)
  const current = task && task.step === task.latest && task.base === s.base
  const reviewed = request && s.pending.some((e) => e.request === request)
  const visible = after.project.passages.length || after.project.beats?.length || after.project.works?.length
  return frame(
    s,
    task?.objective ?? entry!.label,
    caption(desc + ' · ' + at(meta.base) + ' · T' + after.through),
    meta.base !== s.base && meta.status !== 'accepted' && note('这份记录基于旧版正史，仅供回看。', 'warn'),
    meta.status === 'accepted' && note('已采纳为 v' + (meta.base + 1) + '。'),
    !!feedback && heading('审阅意见'),
    ...(feedback || notes ? prose(s, p, [feedback, notes].filter(Boolean).join('\n\n')) : []),
    (!!task || !!visible) &&
      routes(
        s,
        'task',
        '回看稿件',
        !!task && button('全部步骤', steps(task.task)),
        !!visible && button('通读这份稿件', s.goto({ kind: 'reader', source, archive: true }))
      ),
    !!reviewed && buttons(button('打开审阅', s.goto({ kind: 'review', request: request! }))),
    !!current &&
      !request &&
      buttons(
        button(
          '校验与送审',
          s.goto({ kind: 'proof', step: 'summary', target: { task: task.task, step: task.step } })
        )
      ),
    !!current &&
      (!request || task.status === 'rejected') &&
      buttons(button('引用草稿修订', s.action({ op: 'resume', task: task.task, step: task.step }))),
    !s.bindRoutes && heading(summary),
    routes(
      s,
      'compare',
      summary,
      button('逐项对照', s.goto({ ...p, path: [], offset: 0, part: 0 })),
      button(
        '剧情演进',
        s.goto({ kind: 'movement', origin: { source, archive: true }, prior: !!p.prior && !!previous })
      ),
      button('本稿图谱', s.goto({ kind: 'atlas', origin: { source, archive: true } }))
    ),
    !!previous &&
      buttons(button(p.prior ? '对照原正史' : '对照上一步', s.goto({ ...p, prior: !p.prior, offset: 0 }))),
    ...pages(
      s,
      p,
      diff.rows,
      (x, detail) => row(x.title, x.kind, s.goto({ ...p, detail, part: 0 }), 'diff'),
      '没有可列出的内容变化。',
      6
    )
  )
}
