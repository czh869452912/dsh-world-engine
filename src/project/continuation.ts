// Both Web and DSH Go prepare an editable request without sending a message.
export type Split = 'continue' | 'new' | 'natural'
export function writingRequest({
  book,
  base,
  through,
  count,
  split = 'continue',
  work = 'main',
  isolated = false,
  direction = ''
}: {
  book: string
  base: number
  through: number
  count: number
  split?: Split
  work?: string
  isolated?: boolean
  direction?: string
}) {
  const auto = count > 1
  const pacing = {
    continue: '接续末章，各场都省略 chapter。',
    new: '另起一章，首个新增场填新 chapter，补写旧场和其余场省略 chapter。',
    natural: '先接末章，通常一章约 2500–4000 字，到自然转折再换 chapter。'
  }
  const separate = work !== 'main'
  const check = { kind: 'scenes', after: through, count, ...(separate && { work }) }
  return [
    !count
      ? '持续推进故事并写正文，按情节自然分场。用 world_edit 顶层 milestones 记录本轮要呈现的变化与停笔处，逐项核对 reached。'
      : auto
        ? '自动推进故事，共写 ' + count + ' 场连贯的正文。'
        : '沿用当前设定续写一场完整正文。',
    auto && '自主选择走向，后一场承接前一场的后果，每场约 800–1200 字。合成一稿送审，不逐场询问。',
    (separate ? '主稿 work=' + JSON.stringify(work) + '，按该作品场次接续，不传 chapter。' : pacing[split]) +
      '按场推进，保留原文和人物知情边界。',
    '先 world_read() 核对 line=' + book + '、base=' + base + '、horizon=' + through + '，若已变化请停下。',
    (count ? '新稿带上 line、base 和 checks:' + JSON.stringify([check]) : '新稿带上 line、base') +
      '。先用 beat.put 的 history.kind=scene 连写场内动作、原话和反应，有依据再推进场外线。advance 核对后果。' +
      (isolated
        ? '按 validation.follow 用 writeView:true 调用独立视角子智能体。' +
          (!separate && split !== 'continue'
            ? '原手稿 main 另起新章时在 writeView 同级给 chapter，勿传给其他卷。'
            : '')
        : '用 work.plan 按视角选 picks 并指定停笔处。按写稿简报和作品文风用 work.write 写正文。') +
      '分步沿用最新 draft，完成后一次送审。',
    direction.trim() && '本轮方向与限制（优先遵循）\n' + direction.trim()
  ]
    .filter(Boolean)
    .join('\n')
}
