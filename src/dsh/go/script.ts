import { randomUUID } from 'node:crypto'
import { scriptCoverage } from '../../project/coverage.js'
import { historyState, storyText } from '../../project/history.js'
import { scriptIndex, scriptTimeline } from '../../project/script.js'
import { storyTracks } from '../../project/threads.js'
import { current, proposeProduction } from './proposals.js'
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
  prose,
  row,
  type Flow,
  type Page,
  type Screen
} from './ui.js'
import { reference } from './reader.js'

const status = { deferred: '暂缓', uncertain: '存疑', archived: '归档' }
type Decision = { step: 'decision'; event: string; status: keyof typeof status }
type Summary = { title: string; intent: string; choice: string; stakes: string; trigger?: string }
type Note = { step: 'note'; event: string; thread: string; summary: Summary; affected?: string }
export type ScriptPage = { kind: 'script' } & (
  | { step: 'overview' | 'missing' | 'deferred' | 'events' | 'beats' | 'summaries' }
  | { step: 'beat'; beat: string }
  | { step: 'event' | 'threads'; event: string }
  | { step: 'summary'; event: string; thread: string }
  | Decision
  | Note
)
export type ScriptCommand = { op: 'script' } & (
  | { step: 'require'; enabled: boolean }
  | { step: 'summary'; event: string; thread: string }
  | Decision
  | Note
)
export function scriptView(s: Screen, p: Extract<Page, { kind: 'script' }>) {
  const head = current(s),
    project = head.project
  const coverage = scriptCoverage(head)
  const index = scriptIndex(head)
  const events = index.events
  const event = (id: string) => s.goto({ kind: 'script', step: 'event', event: id })
  const open = (beat: string) => s.goto({ kind: 'script', step: 'beat', beat })
  if (p.step === 'overview') {
    const required = s.db.sceneRequired(s.session, s.book, s.base)
    return frame(
      s,
      '剧本管理',
      caption('正史 v' + s.base + ' · ' + index.beats.size + ' 个节点 · ' + events.size + ' 个事件'),
      list([
        row('剧本节点', '查看现场、来源与改编场次', s.goto({ kind: 'script', step: 'beats' }), 'document'),
        row(
          '待补现场',
          '简记、阶段稿与旧格式',
          s.goto({ kind: 'script', step: 'summaries' }),
          'edit',
          String(coverage.summaries.length)
        ),
        row(
          '未入剧本',
          '需要进一步处理的事件',
          s.goto({ kind: 'script', step: 'missing' }),
          'pending',
          String(coverage.missing.length)
        ),
        row(
          '已标记事件',
          '暂缓、存疑和归档',
          s.goto({ kind: 'script', step: 'deferred' }),
          'bookmark',
          String(coverage.deferred.length)
        ),
        row('从事件建节点', '浏览已发生事件', s.goto({ kind: 'script', step: 'events' }), 'history')
      ]),
      heading('对话送审要求'),
      note('适用于本会话当前正史版本的创作任务。开启后要求完整现场，简记或阶段稿不能替代。'),
      buttons(
        button(
          required ? '取消完整现场要求' : '要求完整现场',
          s.action({ op: 'script', step: 'require', enabled: !required })
        )
      )
    )
  }
  if (p.step === 'beats' || p.step === 'summaries') {
    const summary = p.step === 'summaries'
    const ids = new Set(coverage.summaries.map((x) => x.beat))
    return frame(
      s,
      summary ? '待补现场' : '剧本节点',
      ...pages(
        s,
        p,
        scriptTimeline(index).filter(({ beat }) => !summary || ids.has(beat.id)),
        ({ beat, at }) =>
          row(
            beat.title ?? beat.id,
            'T' + at + ' · ' + beat.choice,
            open(beat.id),
            'document',
            historyState(beat, index)?.state ?? '旧格式'
          ),
        '没有符合条件的节点。'
      )
    )
  }
  if (p.step === 'beat') {
    const b = index.beats.get(p.beat)
    if (!b) return frame(s, '剧本节点', note('请重新选择节点。'))
    const state = historyState(b, index)
    const names = new Map(project.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
    const units =
      project.works?.flatMap((w) =>
        w.units.flatMap((u, i) => (u.beats.includes(b.id) ? [{ w, u, i }] : []))
      ) ?? []
    return frame(
      s,
      b.title ?? b.id,
      caption(
        (state?.state ?? '旧格式') + ' · ' + b.threads.map((k) => names.get('thread:' + k) ?? k).join('、')
      ),
      !!state?.gaps.length && note(state.gaps.join(' · '), 'warn'),
      buttons(
        button(
          b.history?.kind === 'scene' ? '编辑现场' : '补全现场',
          s.action({ op: 'stage', step: 'open', beat: b.id })
        )
      ),
      ...prose(
        s,
        p,
        [
          storyText(b, (k) => names.get(k)),
          '目标　' + b.intent,
          '选择　' + b.choice,
          '代价　' + b.stakes,
          b.trigger && '触发　' + b.trigger,
          b.turn && '转折　' + [b.turn.before, b.turn.evidence, b.turn.after].join(' → ')
        ]
          .filter(Boolean)
          .join('\n\n')
      ),
      heading('来源事件'),
      list(
        b.sources.map((ref) => {
          const id = ref.slice(6)
          const e = events.get(id)
          return row(e?.fragment?.title ?? id, e ? 'T' + e.at : '待决', e ? event(id) : undefined, 'history')
        })
      ),
      heading('改编场次'),
      ...pages(
        s,
        p,
        units,
        ({ w, u, i }) =>
          row(
            w.title + ' · 第 ' + (i + 1) + ' 场',
            u.goal,
            s.goto({ kind: 'studio', step: 'scene', work: w.id, unit: u.id })
          ),
        '暂无改编。'
      ),
      buttons(
        button(
          '引用剧本节点',
          reference(
            s,
            b.history ? { script: true, beat: b.id } : { refs: ['beat:' + b.id] },
            '请用 world_read 复核这个剧本节点与来源，保留已确认的事件结果。'
          )
        )
      )
    )
  }
  if (p.step === 'missing' || p.step === 'deferred' || p.step === 'events') {
    const rows =
      p.step === 'missing'
        ? coverage.missing.map((x) => x.event)
        : p.step === 'deferred'
          ? coverage.deferred.map((x) => x.event)
          : [...events.keys()]
    const marked = new Map(coverage.deferred.map((x) => [x.event, x]))
    return frame(
      s,
      p.step === 'missing' ? '未入剧本' : p.step === 'deferred' ? '已标记事件' : '从事件建节点',
      ...pages(
        s,
        p,
        rows.reverse(),
        (id) => {
          const e = events.get(id)!,
            d = marked.get(id)
          return row(
            e.fragment?.title ?? id,
            d?.reason ?? e.fragment?.detail ?? e.choice,
            event(id),
            'history',
            d ? status[d.status] : 'T' + e.at
          )
        },
        '没有符合条件的事件。'
      )
    )
  }
  if (!('event' in p)) throw Error('请重新选择事件。')
  const id = p.event,
    e = events.get(id)
  if (!e) return frame(s, '事件', note('请重新选择已发生的事件。'))
  const tracks = storyTracks(head)
  const linked = tracks.beats.get(id) ?? []
  const marked = coverage.deferred.find((d) => d.event === id)
  const title = e.fragment?.title ?? id
  if (p.step === 'event')
    return frame(
      s,
      title,
      caption('T' + e.at + ' · ' + { success: '成功', failed: '受阻', expired: '过期' }[e.status]),
      ...prose(
        s,
        p,
        [e.fragment?.detail, e.choice, marked && status[marked.status] + '　' + marked.reason]
          .filter(Boolean)
          .join('\n\n')
      ),
      buttons(
        button('查看事件', s.goto({ kind: 'events', event: id })),
        button('编写现场', s.action({ op: 'stage', step: 'open', event: id })),
        button('补建简记', s.goto({ kind: 'script', step: 'threads', event: id }))
      ),
      ...(linked.length
        ? pages(s, p, linked, (b) => row(b.title ?? b.id, b.choice, open(b.id), 'document'), '')
        : []),
      !linked.length &&
        buttons(
          ...(Object.keys(status) as Decision['status'][]).map((key) =>
            button(status[key], s.goto({ kind: 'script', step: 'decision', event: id, status: key }))
          )
        )
    )
  if (p.step === 'decision')
    return frame(
      s,
      status[p.status] + ' · ' + title,
      note('此标记不修改事件。补建节点时会自动清除。'),
      form(
        s.action({ op: 'script', step: 'decision', event: id, status: p.status }),
        '送审标记',
        field(s.path('reason'), '处理原因', 760, true)
      )
    )
  if (p.step === 'threads') {
    const select = (thread: string) => s.goto({ kind: 'script', step: 'summary', event: id, thread })
    return frame(
      s,
      '选择故事线',
      caption(title),
      buttons(button('正文', select('正文'))),
      ...pages(s, p, tracks.declarations, (t) => row(t.name, t.id, select(t.id)), '还没有登记其他故事线。')
    )
  }
  if (p.step === 'summary')
    return frame(
      s,
      '简记 · ' + title,
      note('先填写剧情取舍。下一步记录经过，不会重新执行事件。'),
      form(
        s.action({ op: 'script', step: 'summary', event: id, thread: p.thread }),
        '填写经过',
        field(s.path('title'), '节点标题', 110, true, undefined, title.length <= 110 ? title : undefined),
        field(s.path('intent'), '目标', 160, true),
        field(s.path('choice'), '选择', 160, true),
        field(s.path('stakes'), '代价', 160, true),
        ...(!e.actor ? [field(s.path('trigger'), '外力触发', 140, true)] : [])
      )
    )
  if (p.step === 'note') {
    if (!e.actor && !p.affected)
      return frame(
        s,
        '外力事件',
        note('请选择受影响的角色。'),
        ...pages(
          s,
          p,
          (project.entities ?? []).filter((x) => x.kind === 'character'),
          (x) => row(x.name, x.id, s.goto({ ...p, affected: x.id })),
          '请先登记受影响的角色。'
        )
      )
    return frame(
      s,
      '记录经过',
      caption(p.summary.title + ' · T' + e.at),
      form(
        s.action({
          op: 'script',
          step: 'note',
          event: id,
          thread: p.thread,
          summary: p.summary,
          affected: p.affected
        }),
        '送审简记',
        field(
          s.path('text'),
          '经过',
          650,
          true,
          undefined,
          e.fragment?.detail && e.fragment.detail.length <= 650 ? e.fragment.detail : undefined
        ),
        ...(p.affected ? [field(s.path('role'), '角色分工', 100, true)] : [])
      )
    )
  }
  throw Error('请重新选择事件。')
}
export function scriptAction(f: Flow, c: ScriptCommand) {
  if (c.step === 'require') {
    f.run({ op: 'requireScene', book: f.book, base: f.base, enabled: c.enabled })
    return {
      ...f.go({ kind: 'script', step: 'overview' }),
      toast: c.enabled ? '已要求完整现场' : '已取消要求'
    }
  }
  if (c.step === 'decision')
    return proposeProduction(f, status[c.status] + '事件 · ' + c.event, [
      { op: 'script.defer', event: c.event, status: c.status, reason: f.read('reason', 760, true) }
    ])
  if (c.step === 'summary') {
    const summary = {
      title: f.read('title', 110, true),
      intent: f.read('intent', 160, true),
      choice: f.read('choice', 160, true),
      stakes: f.read('stakes', 160, true),
      trigger: f.read('trigger', 140) || undefined
    }
    return f.go({ kind: 'script', step: 'note', event: c.event, thread: c.thread, summary })
  }
  return proposeProduction(f, '补建简记 · ' + c.summary.title, [
    {
      op: 'beat.put',
      id: 'beat-' + randomUUID().slice(0, 10),
      threads: [c.thread],
      sources: ['event:' + c.event],
      ...c.summary,
      ...(c.affected && { cast: [{ ref: 'character:' + c.affected, role: f.read('role', 100, true) }] }),
      history: { format: 1, kind: 'note', text: f.read('text', 650, true) }
    }
  ])
}
