import type { View } from '../../knowledge/graph.js'
import type { compare } from '../../project/changes.js'
import {
  button,
  buttons,
  caption,
  frame,
  heading,
  note,
  pages,
  prose,
  row,
  type Page,
  type Screen
} from './ui.js'

export const fieldNames: Record<string, string> = {
  world: '世界名',
  branch: '分支',
  actions: '行动',
  horizon: '时刻',
  entities: '档案',
  relations: '关系',
  passages: '正文',
  script: '剧本',
  works: '作品',
  storyAnchors: '锚点',
  gates: '长期规则',
  claims: '陈述与证据',
  goals: '目标',
  promises: '伏笔',
  domains: '规则域',
  rules: '规则',
  assets: '素材',
  beats: '剧情节点',
  scriptDecisions: '补建核对',
  extensions: '扩展设定'
}
const labels: Record<string, string> = {
  ...fieldNames,
  events: '实际结果',
  waiting: '等待中的行动',
  trust: '信任变化',
  impact: '受影响内容',
  review: '推演检查',
  title: '标题',
  actor: '行动者',
  at: '时刻',
  id: '编号',
  until: '期限',
  after: '前置',
  goal: '目标',
  priority: '优先级',
  choice: '选择',
  expects: '预期',
  needs: '条件',
  sets: '写入状态',
  uses: '使用',
  messages: '消息',
  onFailure: '失败后果',
  fragment: '事件内容',
  from: '起点',
  to: '目标',
  name: '名称',
  summary: '简介',
  profile: '资料',
  text: '正文内容',
  chapter: '章名',
  version: '版本',
  event: '来源事件',
  units: '场次',
  result: '成稿',
  style: '文风',
  selection: '取材记录',
  blocks: '内容',
  issues: '问题',
  disclosed: '已披露',
  kind: '类型',
  status: '状态',
  detail: '细节',
  via: '途径',
  memory: '记忆',
  believes: '相信的内容',
  delay: '延迟',
  note: '备注',
  uri: '素材地址',
  history: '历史正文',
  steps: '步骤',
  facets: '片段',
  evidence: '证据',
  picks: '取材片段',
  reports: '取材消息',
  sources: '来源',
  requires: '前置披露',
  spec: '交付规格'
}
type Context = Extract<Page, { kind: 'review' } | { kind: 'journal'; step: 'item' }>
type Tree = { name: string; left?: unknown; right?: unknown; from?: number; to?: number; passage?: boolean }
type Dictionary = Record<string, unknown>
const dict = (x: unknown): x is Dictionary => !!x && typeof x === 'object' && !Array.isArray(x)
const shown = (x: unknown) =>
  x === undefined ? '未设置' : typeof x === 'string' ? x || '（空字符串）' : JSON.stringify(x, null, 2)
const different = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b)
function keyOf(v: unknown) {
  if (!dict(v)) return
  if (typeof v.id === 'string') return JSON.stringify([v.kind, v.id])
  if (typeof v.mediaId === 'string') return JSON.stringify([v.mediaId, v.revision ?? 1])
  if (typeof v.event === 'string' && 'reason' in v) return JSON.stringify([v.event])
}
function nameOf(v: unknown, i: number) {
  if (dict(v)) {
    const title = [v.title, v.name, dict(v.fragment) && v.fragment.title, v.question, v.id, v.event].find(
      (x) => typeof x === 'string' && x
    )
    if (typeof title === 'string') return title
  }
  return '第 ' + (i + 1) + ' 项'
}
function sequence(left: unknown[], right: unknown[], passages: boolean) {
  const out: Tree[] = []
  const title = (item: unknown, i: number) => {
    if (!passages || !dict(item) || typeof item.text !== 'string') return { name: nameOf(item, i) }
    const chapter = typeof item.chapter === 'string' && item.chapter.trim()
    return { name: '第 ' + (i + 1) + ' 段 · ' + (chapter || '未分章'), passage: true }
  }
  const a = left.map(keyOf),
    b = right.map(keyOf)
  const stable =
    !a.includes(undefined) &&
    !b.includes(undefined) &&
    new Set(a).size === a.length &&
    new Set(b).size === b.length
  const old = new Map(a.map((key, i) => [stable ? key : i, i]))
  for (const [i, item] of right.entries()) {
    const key = stable ? b[i] : i
    const previous = old.get(key)
    old.delete(key)
    const before = previous === undefined ? undefined : left[previous]
    if (previous !== i || different(before, item))
      out.push({
        ...title(item, i),
        left: before,
        right: item,
        from: previous === undefined ? undefined : previous + 1,
        to: i + 1
      })
  }
  for (const i of old.values()) out.push({ ...title(left[i], i), left: left[i], from: i + 1 })
  return out
}

function children(t: Tree): Tree[] {
  const { left, right } = t
  if ((left === undefined || Array.isArray(left)) && (right === undefined || Array.isArray(right)))
    return sequence(left ?? [], right ?? [], t.name === 'passages')
  if ((left === undefined || dict(left)) && (right === undefined || dict(right))) {
    const a = left ?? {},
      b = right ?? {}
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]
    if (t.passage) keys.sort((a, b) => Number(a === 'version') - Number(b === 'version'))
    return keys.flatMap((key) => {
      const x = Object.hasOwn(a, key) ? a[key] : undefined
      const y = Object.hasOwn(b, key) ? b[key] : undefined
      if (!different(x, y)) return []
      return [{ name: key, left: x, right: y }]
    })
  }
  return []
}
const moved = (node: Tree) => !!node.from && !!node.to && node.from !== node.to
const position = (node: Tree) =>
  moved(node)
    ? '第 ' + node.from + ' 项 → 第 ' + node.to + ' 项'
    : node.from || node.to
      ? '第 ' + (node.to ?? node.from) + ' 项'
      : ''
function preview(t: Tree) {
  if (moved(t)) return position(t)
  const v = t.right ?? t.left
  if (Array.isArray(v))
    return (
      '原 ' +
      (Array.isArray(t.left) ? t.left.length : 0) +
      ' 项 · 现 ' +
      (Array.isArray(t.right) ? t.right.length : 0) +
      ' 项'
    )
  if (dict(v)) return position(t) || '展开字段'
  if (t.name === 'uri') return '地址有变化'
  if (t.name === 'version' && (typeof t.left === 'string' || typeof t.right === 'string'))
    return '点按核对版本号'
  return shown(t.left) + ' → ' + shown(t.right)
}
const label = (key: string) => (Object.hasOwn(labels, key) ? labels[key] : key)
// Array entries are authored titles or identifiers. Never translate a
// character named "title" as if it were a field of the project schema.
const display = (node: Tree) => (node.from || node.to ? node.name : label(node.name))
function snapshot(v: View, diff: ReturnType<typeof compare>, side: 'before' | 'after') {
  return {
    ...v.project,
    events: v.events,
    waiting: v.waiting,
    review: v.review,
    trust: diff.trust.flatMap((x) => (x[side] ? [x[side]] : [])),
    impact: diff.impact[side]
  }
}
// The path contains only server-issued indexes. Reconstruct both sides from
// the same authorized snapshots for every page, including historical steps.
export function changeView(
  s: Screen,
  p: Context,
  before: View,
  after: View,
  diff: ReturnType<typeof compare>
) {
  const path = p.path ?? []
  let node: Tree = {
    name: '逐项对照',
    left: snapshot(before, diff, 'before'),
    right: snapshot(after, diff, 'after')
  }
  const trail: string[] = []
  for (const i of path) {
    const next = children(node)[i]
    if (!next) return frame(s, '逐项对照', note('记录有变化，请重新选择。'))
    node = next
    trail.push(display(node))
  }
  const raw = !!p.raw
  const at = position(node)
  const items = raw ? [] : children(node)
  const context = trail.length
    ? caption(trail.join(' › '))
    : caption('仅列有变化的内容。点开条目核对字段与顺序。')
  const link = (index: number) => s.goto({ ...p, path: [...path, index], offset: 0, part: 0, raw: false })
  const title = display(node)
  if (items.length) {
    return frame(
      s,
      title,
      context,
      !!at && heading(at),
      ...pages(
        s,
        p,
        items,
        (x, i) =>
          row(
            display(x),
            preview(x),
            link(i),
            'diff',
            x.left === undefined ? '新增' : x.right === undefined ? '移除' : moved(x) ? '移位' : '变更'
          ),
        '没有字段变化。'
      ),
      path.length > 0 &&
        JSON.stringify([node.left, node.right]).length < 48000 &&
        buttons(button('查看完整内容', s.goto({ ...p, raw: true, part: 0, offset: 0 })))
    )
  }
  if (!path.length) return frame(s, title, note('没有字段变化。'))
  const body = (at ? at + '\n\n' : '') + '原稿\n' + shown(node.left) + '\n\n当前稿\n' + shown(node.right)
  return frame(s, title, context, ...prose(s, p, body))
}
