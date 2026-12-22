// Author preferences are scoped to a DSH conversation, not to a world,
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
    hint: '先理清人物、势力与规则，需要时也能写场景。',
    guide:
      '优先梳理档案、关系与冲突，核对既有 ID。明确的多重归属分条记录。仅完善设定时保持原时刻，作者想看具体情节时可直接写。'
  },
  story: {
    title: '故事推进',
    hint: '接着末章写到一个转折，随剧情补充设定。',
    guide:
      '续写时先核对明暗线的选择与后果，再按作品视角和声线写足一个完整场景，呈现行动、转折与余波，可参考 800–1500 字。随剧情补档案，不因次要设定反复询问。'
  },
  auto: {
    title: '自动推进',
    hint: '让故事连续发展，默认约 3 场合成一稿，模型用量较高。',
    guide:
      '收到推进请求后自主选路，通常连写约 3 场完整正文，每场可参考 800–1200 字。后一场承接前一场的后果。多步沿用最新 draft，不逐场询问，最后合并送审。重大取舍可停在分岔处。单独讨论、整理设定或改稿时不额外续写。'
  }
}

export function modeGuide(mode: WritingMode) {
  const { title, guide } = writingModes[mode]
  return '当前创作倾向「' + title + '」。' + guide + '本轮明确要求优先，只讨论时不建稿。'
}
