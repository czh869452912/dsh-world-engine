// Writing mode is scoped to a DSH conversation, not to a world,
// a revision, or a character. Only static text enters the host context.
export const modeIds = ['general', 'setting', 'story', 'auto'] as const
export type WritingMode = (typeof modeIds)[number]
export const writingModes = {
  general: {
    title: '通用',
    hint: '随对话切换讨论、设定、写作和修订。',
    guide: '可在同一轮结合设定、写作与修订。'
  },
  setting: {
    title: '设定优先',
    hint: '先理清人物、势力与规则，再按需设计剧情。',
    guide:
      '优先梳理档案、关系与冲突，核对既有 ID。明确的多重归属分条记录。仅完善设定时保持原时刻，设计情节用剧本。'
  },
  story: {
    title: '故事推进',
    hint: '推进明暗线剧本到一个转折，按需写作品。',
    guide:
      '把转折写成可复演的场，动作、原话和回应依次展开。核对场外人物所知与行动机会，不强造暗线。要求小说或开启手稿跟随时，按作品视角和声线写完整场景，可参考 800–1500 字。随剧情补档案。'
  },
  auto: {
    title: '自动推进',
    hint: '让故事连续发展，默认约 3 场合成一稿，模型用量较高。',
    guide:
      '收到推进请求后自主选路，通常连写约 3 场剧本，按场推进，一场内写足动作与回应，后一场承接前一场的后果。要求小说或开启手稿跟随时写正文，每场可参考 800–1200 字。沿用最新 draft，合并送审。重大取舍可停在分岔处。单独讨论、整理设定或改稿时不额外续写。'
  }
}

export function modeGuide(mode: WritingMode) {
  const { title, guide } = writingModes[mode]
  return '当前创作倾向「' + title + '」。' + guide + '本轮明确要求优先，只讨论时不建稿。'
}

// Manuscript follow is an author grant for the current conversation and
// world line. Freeze a copy in each new creative task, outside canon.
export type AuthorSettings = {
  complete?: boolean
  follow: boolean
  perspective: 'external' | 'narrator' | 'character'
  actor?: string
}
export const defaultSettings: AuthorSettings = { follow: false, perspective: 'external' }
export function pointOfView(settings: AuthorSettings) {
  return settings.perspective === 'character' ? { pov: settings.actor! } : { view: settings.perspective }
}
