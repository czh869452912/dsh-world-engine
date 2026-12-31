// Writing mode is scoped to a DSH conversation, not to a world,
// a revision, or a character. Only static text enters the host context.
export const modeIds = ['general', 'setting', 'story', 'auto', 'analysis'] as const
export type WritingMode = (typeof modeIds)[number]
export const writingModes = {
  general: {
    title: '通用',
    hint: '随对话切换讨论、设定、写作和修订。',
    guide: '可在同一轮结合设定、写作与修订。'
  },
  analysis: {
    title: '作品解析',
    hint: '从原文重建世界、明暗线和伏笔，核对证据与矛盾。',
    guide:
      '用宿主的只读工具读取作者指定的原作，标注版本和位置。没有原文访问能力时说明缺口。按需抽取世界观及演变、时间线、人物所知、明暗线和伏笔。用 claim.put 区分原文、转述、推测与反证，about 可挂同场多条陈述。已启用 sources 时，可查 capabilities:["source.quotes"] 的原著版本，按行号验引文。锚点用来核对结果，场外假设用 world_simulate 的 rewind、paths 检验。区分矛盾、缺证与多种解释，未经确认的支线保留为推测。长期任务在 world_edit 记 checkpoint，压缩后 world_read({resume:true}) 核对目标与缺项。'
  },
  setting: {
    title: '设定优先',
    hint: '先理清人物、势力与规则，再按需设计剧情。',
    guide:
      '优先梳理档案、关系与冲突，核对既有 ID。明确的多重归属分条记录。仅完善设定时保持原时刻，设计情节用剧本。给人读的介绍另写在 summary。写人物可抓住他怎样对待一个熟人，写地方可从当地人眼中的一件寻常事带出规矩。保留出处与口吻，新想法先列备选。'
  },
  story: {
    title: '故事推进',
    hint: '按自然节奏展开当前剧情，可连续写多场。',
    guide:
      '按作者要求和当前冲突安排一场或多场，不限制场数。时间、地点、视角或行动目标改变时自然切场，动作、原话和回应依次展开。让有动机、知情和行动机会的场外人物自主行动。要求小说或开启手稿跟随时，按作品视角和声线写完整场景，可参考 800–1500 字。随剧情补档案。'
  },
  auto: {
    title: '自动推进',
    hint: '持续推进到指定目标，跨场跟进明暗线。模型用量较高，可随时停止。',
    guide:
      '收到故事推进请求，用 world_edit 顶层 milestones 按序保留作者要经历的变化和终点，方向开放时定一个可观察的阶段结果。持续推进，不预设场数，不把目标压成场数。诱因、尝试、受挫、再选择和结果可跨多场，转时、换地或换视角才自然切场。每场用完整现场，边写边核对场外人物的动机、刚得知的消息和行动机会，条件成熟时主动建立并推进有后果的支线。按 validation.journey 以实际行动记 reached，未完成沿用最新 draft 继续。达成后合稿复核送审。重大分岔、作者要求暂停或只留草稿时用 hold 记录原因。单独讨论、设定或改稿不额外推进。'
  }
}

export function modeGuide(mode: WritingMode) {
  const { title, guide } = writingModes[mode]
  return '当前创作倾向「' + title + '」。' + guide + '本轮明确要求优先，只讨论时不建稿。'
}

// Manuscript follow is an author grant for the current conversation and
// world line. Freeze a copy in each new creative task, outside canon.
export const perspectives = ['character', 'external', 'narrator', 'global'] as const
export type Perspective = { perspective: (typeof perspectives)[number]; actor?: string }
export type SettingGrant = {
  ref: string
  field?: string
  from: number
  until?: number
  stamp?: string
  related?: true
}
export type FollowView = Perspective & {
  work: string
  title?: string
  paused?: boolean
  isolated?: boolean
  voice?: string
  references?: SettingGrant[]
  range?: 'new'
  since?: number
  includeSide?: boolean
}
export type AuthorSettings = Perspective & {
  offstage?: boolean
  complete?: boolean
  follow: boolean
  primary?: string
  views?: FollowView[]
}
export const defaultSettings: AuthorSettings = { follow: false, perspective: 'external' }
export function pointOfView(settings: Perspective) {
  return settings.perspective === 'character' ? { pov: settings.actor! } : { view: settings.perspective }
}
// Legacy settings already target the original passage ledger. Present them
// as one card without modifying the book or any frozen task on load.
export function viewCards(s: AuthorSettings = defaultSettings): FollowView[] {
  if (s.views) return s.views
  return s.follow ? [{ work: 'main', perspective: s.perspective, ...(s.actor && { actor: s.actor }) }] : []
}
export function activeViews(s: AuthorSettings = defaultSettings) {
  return s.follow
    ? viewCards(s)
        .filter((v) => !v.paused)
        .sort((a, b) => Number(b.work === s.primary) - Number(a.work === s.primary))
    : []
}
export const perspectiveNames = {
  character: '人物限知',
  external: '外部观察',
  narrator: '讲述者',
  global: '全局视角'
}
