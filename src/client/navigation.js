// Each destination has one stable parent. Dynamic domains join the same index.
export const sections = [
  ['activity', '概览'],
  ['manuscript', '手稿'],
  ['atlas', '探索'],
  ['review', '审阅']
]
export const tabs = {
  activity: [],
  manuscript: [
    ['manuscript', '正文'],
    ['promises', '伏笔']
  ],
  atlas: [
    ['atlas', '图谱'],
    ['network', '关系'],
    ['threads', '暗线'],
    ['timeline', '时间线'],
    ['catalog', '资料库']
  ],
  review: [
    ['review', '提案'],
    ['tasks', '任务'],
    ['history', '记录']
  ]
}
export function sectionOf(id, placement) {
  if (placement === 'diagnostics') return 'review'
  if (id === 'activity') return id
  return Object.keys(tabs).find((k) => tabs[k].some((x) => x[0] === id)) ?? 'atlas'
}
export function destinations(data) {
  const groups = [
    [
      '观察与追踪',
      [
        ['activity', '概览', '当前进度、人物动向与待办'],
        ['network', '关系图谱', '六类实体、势力交叉表与实时草稿'],
        ['threads', '暗线进度', '并行演进、场外行动、补叙与关联场景'],
        ['atlas', '事件图谱', '三维星图、局部关联与人物所知'],
        ['timeline', '时间线', '正文与场外行动、消息和来源']
      ]
    ],
    [
      '创作与资料',
      [
        ['manuscript', '手稿', '分章阅读、选段、编辑与导出'],
        ['promises', '伏笔', '铺垫、回收与逾期'],
        ['catalog', '资料库', '实体档案、人物卡、地点、势力、设定与参考素材'],
        ['people', '人物视角', '认知、信任和收到的消息']
      ]
    ],
    [
      '世界线',
      data.lines.length
        ? [
            ['desk', '观测台', '版本回看、暗线补叙和关系快照'],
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
        ['history', '记录', '追踪调用、版本与决定']
      ]
    ]
  ]
  const assigned = new Set(groups.flatMap(([, rows]) => rows.map((r) => r[0])))
  for (const [title, placements] of [
    ['世界专题', ['timeline', 'attention', 'catalog']],
    ['诊断', ['diagnostics']]
  ]) {
    groups.push([
      title,
      data.panels
        .filter((p) => !assigned.has(p.id) && placements.includes(p.placement) && p.rows?.length)
        .map((p) => [p.id, p.title, p.rows.length + ' 条记录'])
    ])
  }
  return groups.filter(([, rows]) => rows.length)
}
