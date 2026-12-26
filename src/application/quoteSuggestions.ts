import { z } from 'zod'
import type { View } from '../knowledge/graph.js'
import { readableBlocks, scriptIndex, unitById, unitSources } from '../project/script.js'
import { checkUses } from '../project/historyReview.js'

const suggestions = z
  .array(
    z
      .object({
        index: z.number().int().min(0).max(63),
        row: z.number().int().min(1).max(100),
        quote: z.string().trim().min(1).max(1200)
      })
      .strict()
  )
  .min(1)
  .max(128)

export type WriterSuggestions = { work: string; unit: string; quotes: unknown }

// A restricted writer can suggest a visible index, never a source ID or a
// disclosure decision. Check a hypothetical annotation without changing the
// draft. The author subsequently selects which rows to apply in a new step.
export function prepareSuggestions(view: View, input: WriterSuggestions) {
  const { work, unit } = unitById(view.project, input.work, input.unit)
  if (!unit.result) throw Error('缺少本场稿件')
  const index = scriptIndex(view)
  const { facets } = unitSources(unit, index)
  const blocks = readableBlocks(view.project, work, unit)
  const rows = suggestions.parse(input.quotes).map(({ index: pick, row, quote }) => {
    const f = facets[pick],
      block = blocks[row - 1]
    if (!f || !block) throw Error('候选引文须对应本场片段和成稿位置')
    return {
      link: { pick, row, quote, ...(block.shot && { shot: block.shot.id }) },
      at: f.at,
      via: f.facet.via,
      scope: f.facet.scope,
      source: f.facet.text
    }
  })
  checkUses(view.project, work, { ...unit, result: { ...unit.result, uses: rows.map((r) => r.link) } }, index)
  return { unit: unit.id, work: work.id, title: work.title, rows }
}
