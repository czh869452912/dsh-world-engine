import { writingModes } from '../../project/preferences.js'
import { topics } from './overview.js'
import {
  panelTitle,
  clip,
  field,
  form,
  frame,
  list,
  pages,
  row,
  routes,
  button,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

export type DirectoryPage = { kind: 'directory'; query?: string }
export type DirectoryCommand = { op: 'directory' }
type Destination = [title: string, hint: string, page: Page, icon?: string, trailing?: string]

function sections(s: Screen): [string, Destination[]][] {
  const creation: Destination[] = []
  if (s.base)
    creation.push([
      '剧本与作品',
      '编排场次、交付检查、本场授权与文风',
      { kind: 'studio', step: 'library' },
      'document'
    ])
  creation.push(
    ['审阅稿件', '待审提案、对照差异、采纳与退回', { kind: 'queue' }, 'diff', s.pending.length + ' 份'],
    ['创作记录', '草稿任务、校验与送审', { kind: 'journal', step: 'tasks' }, 'history']
  )
  const explore: Destination[] = [
    ['档案与关系', '人物、地点、势力、字段和影音素材', { kind: 'people' }, 'team'],
    ['世界图谱', '关系图、势力、事件和资料库', { kind: 'atlas' }, 'fork'],
    ['故事线与事件', '明线、暗线和场外进展', { kind: 'events' }, 'history']
  ]
  if (s.base) {
    explore.unshift(['世界概览', '当前进展、将来安排和专题', { kind: 'overview', step: 'main' }, 'history'])
    explore.push(['伏笔与引文', '铺垫、证据和回收窗口', { kind: 'clues', step: 'list' }, 'bookmark'])
  }
  explore.push([
    '世界线与版本',
    '切换、回看、分岔、试演和推演',
    { kind: 'lines' },
    'fork',
    clip(s.branch, 12)
  ])
  return [
    ['创作与审阅', creation],
    ['探索世界', explore],
    [
      '设置与迁移',
      [
        ['创作倾向', '当前会话的写作模式', { kind: 'modes' }, 'settings', writingModes[s.mode].title],
        [
          '创作设置',
          '主稿、各卷视角、字段授权和跟随范围',
          { kind: 'settings', step: 'overview' },
          'settings'
        ],
        ['导出与迁移', '手稿、作品和完整工程备份', { kind: 'files', step: 'exports' }, 'book']
      ]
    ]
  ]
}

// Three columns on a 360 dp phone leave room for four CJK characters.
// Keep full names and descriptions in the searchable directory.
const compact: Record<string, string> = {
  剧本与作品: '剧本作品',
  档案与关系: '档案关系',
  故事线与事件: '故事线',
  伏笔与引文: '伏笔引文',
  世界线与版本: '世界线',
  导出与迁移: '导出迁移'
}
const shortName = (name: string) => (Object.hasOwn(compact, name) ? compact[name] : name)

// The 320 dp app sheet leaves 232 dp after its two nested insets.
// Outlined controls can fit at most 11 CJK characters across three buttons.
const narrow: Record<string, string> = { 剧本与作品: '作品库', 世界概览: '概览', 创作倾向: '倾向' }
const chipName = (name: string) => (Object.hasOwn(narrow, name) ? narrow[name] : shortName(name))

export function homeSections(s: Screen) {
  if (s.bindRoutes)
    return sections(s).map(([title, items], i) =>
      routes(
        s,
        'section' + i,
        (s.navigation === 'chips' ? '0' + (i + 1) + '   ' : '') +
          (i === 2 ? title + ' · ' + writingModes[s.mode].title : title),
        ...items.map(([name, , page]) =>
          button(s.navigation === 'chips' ? chipName(name) : shortName(name), s.goto(page))
        )
      )
    )
  return sections(s).flatMap(([title, items], i) => [
    panelTitle(title, i + 1),
    list(items.map(([name, , page, icon, trailing]) => row(name, undefined, s.goto(page), icon, trailing)))
  ])
}

function destinations(s: Screen): Destination[] {
  const rows = sections(s).flatMap(([, items]) => items)
  rows.push(
    ['同步工程', '私有 Git 仓库、订阅链接与完整工程推送', { kind: 'sync', step: 'project' }, 'book'],
    ...(s.base
      ? [
          [
            '工作分支',
            '保存 Git 版本、推送分支、获取更新与合并',
            { kind: 'sync', step: 'branch' },
            'fork'
          ] as Destination
        ]
      : []),
    ['继续创作', '准备续写、完善设定和梳理暗线的要求', { kind: 'compose' }],
    ['阅读作品', '手稿、世界剧本与改编作品', { kind: 'reader' }],
    ['送审记录', '查看历史稿件和反馈意见', { kind: 'journal', step: 'entries' }],
    ['操作记录', '查看当前会话的调用轨迹', { kind: 'overview', step: 'trace' }]
  )
  const head = s.db.head(s.book)
  // Keep the destination pinned to the exact item named in this result.
  // The user can still reach any other draft from the review/history list.
  const draft = s.draft
  const pending = s.pending.find((p) => p.base === s.base)
  if (draft?.passed && !draft.proposal)
    rows.push([
      '剧情演进',
      '在写草稿 · 第 ' + draft.step + ' 步 · 场内外与原文变化',
      { kind: 'movement', origin: { source: { task: draft.task, step: draft.step } } }
    ])
  else if (pending)
    rows.push([
      '剧情演进',
      '待审稿 · ' + pending.label,
      { kind: 'movement', origin: { source: { request: pending.request } } }
    ])
  else if (head && (head.base > 0 || s.db.startingPoint(s.book)))
    rows.push([
      '剧情演进',
      '正史 v' + s.base + ' · 场内外与原文变化',
      { kind: 'movement', origin: { version: head.request } }
    ])
  if (!head) return rows
  const source = head.request
  rows.push(
    ['续写范围', '指定场数、目标与分章方式', { kind: 'continue' }],
    ['世界剧本', '阅读剧本节点和步骤', { kind: 'reader', section: 'script' }],
    ['剧本管理', '补建、暂缓、现场和简记', { kind: 'script', step: 'overview' }],
    ['新建作品', '小说、漫画、影视剧本与分镜', { kind: 'profile', step: 'medium' }],
    ['本地试样', '试写与重放记录', { kind: 'samples', step: 'library' }],
    ['手稿正文', '阅读、整理章节、修改段落或指定选段', { kind: 'reader', section: 'main' }],
    ['查找正文', '按原文检索手稿', { kind: 'manuscript', step: 'find' }],
    ['追加正文', '向手稿或指定场次添加段落', { kind: 'manuscript', step: 'append' }],
    ['新建档案', '人物、地点、物品、势力、故事线与世界观', { kind: 'dossier', step: 'types' }],
    ['故事线进展', '暗线与明线的已发生事件和将来安排', { kind: 'story', step: 'ledger' }],
    ['查找事件', '按时间、人物或内容检索与追踪后果', { kind: 'story', step: 'lookup' }],
    ['关系核对', '分层总览、关系沿革与待核实提及', { kind: 'connections' }],
    ['关系变化', '对照本版或指定的两个时刻', { kind: 'connections', mode: 'changes' }],
    ['势力交叉表', '跨势力人物、多重归属和往来', { kind: 'connections', mode: 'matrix' }],
    ['独立档案', '没有生效关系的档案和名称提及', { kind: 'connections', mode: 'independent' }],
    ['故事锚点', '引导、偏好、探索和锁定条件', { kind: 'anchors', step: 'list' }],
    ['回看时刻', '按读者、人物所知或作者全景观测', { kind: 'observe', source }],
    ['对照版本', '比较当前正史与历史版本', { kind: 'compare', source }],
    ['规划推演', '多节点推演草图与分支结果', { kind: 'sketch', nodes: [] }],
    ['分岔', '从当前版本开辟另一条世界线', { kind: 'plan', source, operation: 'fork' }],
    ['试演', '尝试两种走向并对照后果', { kind: 'plan', source, operation: 'trial' }],
    ['将来安排', '当前尚未推演的行动', { kind: 'overview', step: 'future' }],
    ['信任变化', '回溯人物态度变化及消息来源', { kind: 'overview', step: 'trust' }],
    ['世界专题', '浏览当前世界的专题和诊断', { kind: 'overview', step: 'topics' }]
  )
  if (s.db.lines(s.book).length > 1)
    rows.push(
      ['共同章节', '保留两条世界线', { kind: 'plan', source, operation: 'parallel' }],
      ['跨线相遇', '选择来访者与记忆', { kind: 'plan', source, operation: 'meeting' }]
    )
  for (const topic of topics(s, head))
    rows.push([
      topic.title,
      '世界专题 · ' + topic.rows!.length + ' 项',
      { kind: 'overview', step: 'topic', source: topic.source, id: topic.id }
    ])
  return rows
}

export function directoryView(s: Screen, p: Extract<Page, DirectoryPage>) {
  const term = (p.query ?? '').toLowerCase()
  const rank = ([name, hint]: Destination) =>
    !term || name.toLowerCase() === term || shortName(name) === term || chipName(name) === term
      ? 0
      : name.toLowerCase().includes(term) || shortName(name).includes(term) || chipName(name).includes(term)
        ? 1
        : hint.toLowerCase().includes(term)
          ? 2
          : 3
  const matches = destinations(s)
    .filter((r) => rank(r) < 3)
    .sort((a, b) => rank(a) - rank(b))
  return frame(
    s,
    '功能索引',
    form(
      s.action({ op: 'directory' }),
      '查找功能',
      field(s.path('query'), '功能名称或关键词', 48, false, '例如 暗线、分镜、推演', p.query)
    ),
    ...pages(
      s,
      p,
      matches,
      ([title, hint, page, icon]) => row(title, hint, s.goto(page), icon ?? 'document'),
      '没有找到相关功能。清空关键词可查看全部。'
    )
  )
}
export function directoryAction(f: Flow, _c: DirectoryCommand) {
  return f.go({ kind: 'directory', query: f.read('query', 48) })
}
