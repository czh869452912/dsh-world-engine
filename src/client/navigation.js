// Each destination has one stable parent. Dynamic domains join the same index.
export const sections = [
  ['activity', '概览'],
  ['production', '创作'],
  ['atlas', '探索'],
  ['review', '审阅']
]
export const tabs = {
  activity: [],
  production: [
    ['production', '剧本与作品'],
    ['manuscript', '手稿'],
    ['promises', '伏笔']
  ],
  atlas: [
    ['atlas', '三维星图'],
    ['network', '关系'],
    ['threads', '故事线'],
    ['timeline', '时间线'],
    ['catalog', '资料库']
  ],
  review: [
    ['review', '提案'],
    ['tasks', '任务'],
    ['history', '记录']
  ]
}
const parents = new Map(sections.flatMap(([group]) => tabs[group].map(([id]) => [id, group])))
export function parentTab(id, placement) {
  if (parents.has(id) || id === 'activity') return id
  if (placement === 'diagnostics') return 'history'
  if (placement === 'timeline' || placement === 'attention') return 'timeline'
  return 'catalog'
}
export function sectionOf(id, placement) {
  if (id === 'activity') return id
  return parents.get(parentTab(id, placement))
}
export function landingPage(section, hasEvents) {
  return section === 'atlas' && !hasEvents ? 'network' : section
}

export const deskPages = ['desk', 'fork', 'parallel', 'meeting', 'sketch', 'compare']
export const networkViews = [
  ['factions', '势力框图'],
  ['types', '类型框图'],
  ['graph', '连线图'],
  ['overview', '分层总览'],
  ['matrix', '势力交叉表']
]
const labels = new Map([
  ...sections,
  ...Object.values(tabs).flat(),
  ['atlas', '三维星图'],
  ['network', '关系图谱'],
  ['threads', '故事线进度'],
  ['people', '人物视角']
])

export function routeTitle(screen, panels) {
  if (!screen) return ''
  const { id, object, memory } = screen
  if (id === 'catalog' && object) return memory.title ?? '资料详情'
  if (id === 'production' && memory.title) return memory.title
  if (id === 'review' && object) return '稿件详情'
  if (id === 'network' && memory.wide) return '关系沙盘'
  return labels.get(id) ?? panels.find((p) => p.id === id)?.title ?? '专题'
}

export function destinations(data) {
  const groups = [
    [
      '观察与追踪',
      [
        ['activity', '概览', '当前进度、人物动向与待办'],
        ['network', '关系图谱', '六类实体、势力交叉表与实时草稿'],
        ['threads', '故事线进度', '明线、暗线、多线交汇、剧本与场外行动'],
        ['atlas', '三维星图', '全景、章节、档案、局部关联与人物所知'],
        ['timeline', '时间线', '故事轨迹、场外行动、消息和来源']
      ]
    ],
    [
      '创作与资料',
      [
        ['production', '剧本与作品', '读剧本、分镜和漫画，引用场次，核对剧情依据'],
        ['manuscript', '手稿', '分章阅读、选段、编辑与导出'],
        ['promises', '伏笔', '铺垫、回收与逾期'],
        ['catalog', '资料库', '实体档案、人物卡、地点、势力与参考素材'],
        ['people', '人物视角', '认知、信任和收到的消息']
      ]
    ],
    [
      '世界线',
      data.lines.length
        ? [
            ['desk', '世界线观测台', '剧情谱系、分支与收束、版本回看和关系快照'],
            ['sketch', '规划推演', '设计未来、比较候选路径'],
            ['fork', '从此分岔', '选取旧版本，创建独立世界线'],
            ...(data.lines.reduce((n, l) => n + l.versions.length, 0) > 1
              ? [['compare', '版本对照', '查看改写与角色认知差异']]
              : []),
            ...(data.lines.length > 1
              ? [
                  ['parallel', '共同章节', '保留两条世界线'],
                  ['meeting', '跨线相遇', '选择来访者与记忆']
                ]
              : [])
          ]
        : []
    ],
    [
      '审阅与恢复',
      [
        ['review', '提案', '查看差异、采纳或退回'],
        ['tasks', '任务', '恢复草稿、查看校验和送审'],
        ['history', '记录', '追踪调用、版本与决定'],
        ['syncProject', '同步工程', '推送到私有 Git 仓库，复制订阅链接或检查更新'],
        ['exportProject', '导出工程', '备份全部世界线和草稿，在新会话导入工程']
      ]
    ]
  ]
  const assigned = new Set([...deskPages, ...groups.flatMap(([, rows]) => rows.map((r) => r[0]))])
  for (const [title, placements] of [
    ['世界专题', ['timeline', 'attention', 'catalog']],
    ['诊断', ['diagnostics']]
  ]) {
    groups.push([
      title,
      data.panels
        .filter((p) => !assigned.has(p.id) && placements.includes(p.placement) && (p.count ?? p.rows?.length))
        .map((p) => [p.id, p.title, (p.count ?? p.rows.length) + ' 条记录'])
    ])
  }
  return groups.filter(([, rows]) => rows.length)
}

// The first visible result is the Enter target. Prefer a named page over a
// match in another page's description, even when that group comes first.
const aliases = {
  manuscript: ['正文', '写作', '续写范围'],
  production: ['剧本', '改编', '文风', '作品', '漫画', '分镜'],
  network: ['关系沙盘', ...networkViews.map(([, label]) => label)],
  threads: ['暗线', '明线', '多线', '故事线'],
  timeline: ['故事轨迹'],
  catalog: ['实体档案', '全部资料', '档案'],
  desk: ['世界线', '观测台', '世界线观测'],
  review: ['审阅', '待审', '审核'],
  history: ['版本记录', '调用轨迹']
}
export function findDestinations(groups, query) {
  const term = query.trim().toLowerCase()
  if (!term) return groups
  const score = (group, [id, name, description]) => {
    const titles = [name, ...(Object.hasOwn(aliases, id) ? aliases[id] : [])].map((v) => v.toLowerCase())
    if (titles.includes(term)) return 0
    if (titles.some((v) => v.includes(term))) return 1
    if (description.toLowerCase().includes(term)) return 2
    return group.toLowerCase().includes(term) ? 3 : Infinity
  }
  return groups
    .map(([title, rows]) => {
      const hits = rows
        .map((row) => ({ row, rank: score(title, row) }))
        .filter((v) => Number.isFinite(v.rank))
        .sort((a, b) => a.rank - b.rank)
      return { title, hits }
    })
    .filter(({ hits }) => hits.length)
    .sort((a, b) => a.hits[0].rank - b.hits[0].rank)
    .map(({ title, hits }) => [title, hits.map((v) => v.row)])
}
