import { randomUUID } from 'node:crypto'
import type { z } from 'zod'
import { createSketch, sketchInput } from '../../application/sketch.js'
import type { explorePaths } from '../../application/worldlines.js'
import { recipe, lineDetails } from '../../application/lineage.js'
import { previewLine } from './lines.js'
import {
  button,
  buttons,
  routes,
  caption,
  field,
  form,
  frame,
  heading,
  integer,
  list,
  note,
  pages,
  pairs,
  prose,
  row,
  type Screen,
  type Page,
  type Flow
} from './ui.js'

type Node = z.infer<typeof sketchInput>['nodes'][number]
type Draft = {
  kind: 'sketch'
  nodes: Node[]
  step?: 'edit' | 'actor' | 'strength' | 'link'
  pending?: Partial<Node>
}
type Result = { kind: 'report'; source: string; task: string; path?: number; frame?: number }
export type SketchPage = Draft | Result
export type SketchCommand = { op: 'sketch' } & (
  | { step: 'add'; draft: Draft }
  | { step: 'save'; nodes: Node[]; source: string }
  | { step: 'pick'; source: string; task: string; attempt: string; path: number }
)
const strengths = { guided: '引导', preferred: '偏好', exploratory: '探索', locked: '锁定' }
const states = { met: '达成', pending: '待验证', unknown: '未知', violated: '未满足', dormant: '未触发' }
type Report = ReturnType<typeof explorePaths> & { attempt: string; draft: string; repair?: string }
type Lane = Pick<Report['paths'][number], 'id' | 'events' | 'totalEvents'> &
  Partial<Pick<Report['paths'][number], 'anchors'>>
type Frame = { at: number; paths: Lane[]; firstDifference: number | null }
const summary = (p: Lane) =>
  [
    p.id + ' · ' + p.totalEvents + ' 条新事件',
    ...p.events.map(
      (e) =>
        'T' + e.at + '　' + e.title + ' · ' + { success: '成功', expired: '过期', failed: '受阻' }[e.status]
    ),
    ...(p.anchors || []).map((a) => a.title + '　' + states[a.state])
  ].join('\n')

export function sketchView(s: Screen, page: Extract<Page, SketchPage>) {
  if (page.kind === 'report') return result(s, page)
  const v = s.db.head(s.book)
  if (!v) return frame(s, '规划推演', note('先采纳首稿，再从正史规划。'))
  const source = v.request
  const { nodes, pending = {}, step } = page
  const edit = (change: Partial<Node> = {}) =>
    s.goto({ kind: 'sketch', nodes, step: 'edit', pending: { ...pending, ...change } })
  const name = (id?: string) =>
    id && (v.project.entities?.find((e) => e.kind === 'character' && e.id === id)?.name || id)
  const strength = pending.strength ?? 'guided'
  const parent = nodes.find((n) => n.key === pending.parent)
  const event = v.events.find((e) => e.id === pending.after)
  const parentTitle = parent?.title || event?.fragment?.title || event?.id || '无'
  const earliest = (parent?.at ?? v.through) + 1
  if (step === 'actor')
    return frame(
      s,
      '选择行动人',
      buttons(button('不限人物', edit({ actor: undefined }))),
      ...pages(
        s,
        page,
        lineDetails(s.db, s.book, source).people,
        (id) => row(name(id)!, id, edit({ actor: id }), 'user'),
        '没有可指定的人物。'
      )
    )
  if (step === 'strength')
    return frame(
      s,
      '目标强度',
      note('锁定目标未满足时，不能把该走向保存为世界线。'),
      list(
        (Object.keys(strengths) as Node['strength'][]).map((key) =>
          row(strengths[key], undefined, edit({ strength: key }), key === strength ? 'check' : undefined)
        )
      )
    )
  if (step === 'link') {
    const options = [
      ...nodes
        .slice()
        .reverse()
        .map((n) => ({ title: n.title, at: n.at, parent: n.key, after: undefined })),
      ...v.events
        .filter((e) => e.status === 'success')
        .reverse()
        .map((e) => ({ title: e.fragment?.title || e.id, at: e.at, parent: undefined, after: e.id }))
    ]
    return frame(
      s,
      '接续目标或事件',
      buttons(button('无前置条件', edit({ parent: undefined, after: undefined }))),
      ...pages(
        s,
        page,
        options,
        (n) =>
          row(
            n.title,
            n.parent ? '规划目标' : '已发生',
            edit({ parent: n.parent, after: n.after }),
            'history',
            'T' + n.at
          ),
        '本版没有可接续的事件。'
      )
    )
  }
  if (step === 'edit')
    return frame(
      s,
      '添加推演目标',
      caption('先选择人物、前置条件和强度，再填写目标。'),
      list([
        row('行动人', name(pending.actor) || '不限人物', s.goto({ ...page, step: 'actor' }), 'user'),
        row('接续', parentTitle, s.goto({ ...page, step: 'link' }), 'history'),
        row('目标强度', strengths[strength], s.goto({ ...page, step: 'strength' }), 'bookmark')
      ]),
      form(
        s.action({ op: 'sketch', step: 'add', draft: page }),
        '加入草图',
        field(s.path('title'), '要发生的事', 150, true, '例如　小满归还纸条'),
        field(s.path('at'), '目标时刻（最早 T' + earliest + '）', 6, false, String(earliest))
      ),
      buttons(button('取消添加', s.goto({ kind: 'sketch', nodes })))
    )
  const prev = s.db.sketch(s.session, s.book, source)
  return frame(
    s,
    '规划推演',
    caption(s.branch + ' v' + s.base + ' · T' + v.through + '　已规划 ' + nodes.length + ' / 16'),
    !!prev &&
      !nodes.length &&
      list([
        row(
          '最近一次推演',
          prev.plan.nodes[0].title,
          s.goto({ kind: 'report', source, task: prev.task }),
          'history',
          prev.report ? '已有结果' : '查看进度'
        )
      ]),
    !nodes.length && note('为未来的情节标记目标。保存后可让对话中的智能体试演多种走向，原线保持不变。'),
    !!nodes.length &&
      list(
        nodes.map((n) =>
          row(
            'T' + n.at + '　' + n.title,
            [
              name(n.actor),
              strengths[n.strength],
              n.parent && '接续 ' + nodes.find((a) => a.key === n.parent)?.title,
              n.after && '接续 ' + n.after
            ]
              .filter(Boolean)
              .join(' · ')
          )
        )
      ),
    buttons(
      nodes.length < 16 && button('添加目标', edit()),
      nodes.length > 0 && button('撤销末项', s.goto({ kind: 'sketch', nodes: nodes.slice(0, -1) }))
    ),
    !!nodes.length &&
      form(
        s.action({ op: 'sketch', step: 'save', source, nodes }),
        '保存推演草图',
        field(s.path('intent'), '创作意图（可选）', 650)
      )
  )
}

function result(s: Screen, page: Extract<Page, { kind: 'report' }>) {
  const { db, book, session } = s
  const { source, task, path, frame: index } = page
  const saved = db.sketch(session, book, source, task)
  if (!saved || db.head(book)?.request !== source)
    return frame(s, '推演', note('此草图不属于当前会话或已过期。'))
  const report = saved.report as Report | null
  const frames: Frame[] = saved.replay?.frames ?? []
  const progress = report ? null : db.sketchProgress(session, book, source, task)
  const prompt =
    '请按本会话推演草图中的要求试演。先调用 world_read 读取以下引用，按返回的目标和规则进行，先不改稿、不送审。\n' +
    JSON.stringify({ line: book, base: s.base, sketch: task }) +
    '\n'
  const send = button('引用到对话试演', s.action({ op: 'insert', text: prompt }))
  const snapshot: Frame | undefined = index !== undefined ? frames[index] : progress?.progress
  if (snapshot)
    return frame(
      s,
      index !== undefined ? '走向回放' : '正在试演',
      caption(
        'T' +
          snapshot.at +
          (snapshot.firstDifference != null ? ' · 首次分歧 T' + snapshot.firstDifference : '')
      ),
      index !== undefined &&
        frames.length > 1 &&
        routes(
          s,
          'replay',
          '推演回放',
          index > 0 && button('上一步', s.goto({ ...page, frame: index - 1, part: 0 })),
          index + 1 < frames.length && button('下一步', s.goto({ ...page, frame: index + 1, part: 0 }))
        ),
      ...prose(s, page, snapshot.paths.map(summary).join('\n\n'))
    )
  if (!report)
    return frame(
      s,
      '推演草图',
      heading(saved.plan.nodes[0].title),
      caption('截至 T' + saved.plan.until),
      note(
        progress?.failure
          ? '本次推演未完成。可重新引用草图再试。'
          : '草图已保存，填入对话后需手动发送。返回这里可查看推演进度。'
      ),
      buttons(send, button('刷新结果', s.goto(page))),
      list(
        (saved.plan.nodes as Node[]).map((n) =>
          row(n.title, strengths[n.strength], undefined, undefined, 'T' + n.at)
        )
      )
    )
  if (path !== undefined && report.paths[path]) {
    const p = report.paths[path]
    const details = [
      summary(p),
      pairs(p.facts),
      ...p.blockers.map((x) => x.title + '　' + x.hint),
      ...p.waiting.map((w) => '等待　' + w.id),
      ...p.stale.map((x) => '正文引用需要修复　' + x)
    ]
      .filter(Boolean)
      .join('\n')
    return frame(
      s,
      p.id,
      ...prose(s, page, details),
      p.valid
        ? form(
            s.action({ op: 'sketch', step: 'pick', source, task, attempt: report.attempt, path }),
            '预览新分支',
            field(s.path('name'), '新世界线名称', 80, true)
          )
        : note('这一走向尚未通过校验，不能创建新线。', 'warn')
    )
  }
  return frame(
    s,
    '推演结果',
    caption(
      'T' +
        report.from +
        ' → T' +
        report.until +
        '　' +
        (report.firstDifference === null ? '无事件分歧' : '首次分歧 T' + report.firstDifference)
    ),
    !!report.repair && note('仍有路径或目标需要核对。可以重新引用草图试演。', 'warn'),
    !!report.differentMinds.length && caption('认知有差异　' + report.differentMinds.join('、')),
    list(
      report.paths.map((p, path) =>
        row(
          p.id,
          p.totalEvents + ' 条新事件',
          s.goto({ ...page, path }),
          'fork',
          p.valid ? '可分岔' : '需修订'
        )
      )
    ),
    buttons(!!frames.length && button('回放分歧', s.goto({ ...page, frame: 0 })), send)
  )
}

export function sketchAction(f: Flow, cmd: SketchCommand) {
  const source = f.db.head(f.book)
  if (!source) throw Error('请先采纳首稿')
  if (cmd.step === 'add') {
    const { nodes, pending = {} } = cmd.draft
    const min = (nodes.find((x) => x.key === pending.parent)?.at ?? source.through) + 1
    const node = {
      ...pending,
      key: randomUUID(),
      title: f.read('title', 150, true),
      strength: pending.strength ?? 'guided',
      at: integer(f.read('at', 6), min, 999999, min)
    }
    return f.go({ kind: 'sketch', nodes: [...nodes, node] })
  }
  if (source.request !== cmd.source) throw Error('请重新选择推演起点')
  if (cmd.step === 'save') {
    const saved = createSketch(f.db, f.session, f.book, {
      source: cmd.source,
      nodes: cmd.nodes,
      intent: f.read('intent', 650)
    })
    return f.finish('草图已保存', { kind: 'report', source: cmd.source, task: saved.task })
  }
  const latest = f.db.sketch(f.session, f.book, cmd.source, cmd.task)?.report as Report | null
  const path = latest?.paths[cmd.path]
  if (!path?.valid || !latest || latest.attempt !== cmd.attempt) throw Error('试演结果已更新，请重新核对')
  return previewLine(
    f,
    recipe.parse({
      ...path.recipe,
      name: f.read('name', 80, true),
      source: cmd.source,
      draft: cmd.task + '@1'
    }),
    cmd.attempt
  )
}
