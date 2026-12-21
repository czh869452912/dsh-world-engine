// One explicit author action starts one bounded DSH turn. The agent can
// save several steps, but only submit the combined draft for review.
export function writingRequest({ book, base, through, count, split, direction }) {
  const auto = count > 1
  const pacing = {
    continue: '接续末章，所有 chapter.append 都省略 chapter。',
    new: '另起一章，首场填新 chapter，其余场省略 chapter。',
    natural: '先接末章，通常一章约 2500–4000 字，到自然转折再换 chapter。'
  }
  const check = { kind: 'scenes', after: through, count }
  return [
    auto ? '自动推进故事，共写 ' + count + ' 场连贯的正文。' : '沿用当前设定续写一场完整正文。',
    auto && '自主选择走向，后一场承接前一场的后果，每场约 800–1200 字。合成一稿送审，不逐场询问。',
    pacing[split] + '按场推进，保留原文和人物知情边界。',
    '先 world_read() 核对 line=' + book + '、base=' + base + '、horizon=' + through + '，若已变化请停下。',
    '新稿带上 line、base' +
      (auto ? ' 和 checks:' + JSON.stringify([check]) : '') +
      '。每场用独立 id 的 chapter.append。分步时沿用最新 draft，完成后一次送审。',
    direction.trim() && '本轮方向与限制（优先遵循）\n' + direction.trim()
  ]
    .filter(Boolean)
    .join('\n')
}
