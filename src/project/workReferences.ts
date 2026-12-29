import { z } from 'zod'
import { arrangement, uses, type Project, type Unit } from './model.js'
import type { Blocks } from '../services/outputs.js'
import { stepsOf } from './history.js'
import { quoteText } from './historyReview.js'

// Only the operation accepts abbreviated inputs. The project, receipts and
// downstream checks keep using the same complete, versioned references.
const pick = arrangement.shape.picks.unwrap().element
export const pickInputs = z
  .array(
    z.preprocess(
      (value) => (typeof value === 'string' ? { facet: value } : value),
      pick.partial({ beat: true, step: true })
    )
  )
  .min(1)
  .max(64)
export const useInputs = z
  .array(
    z.preprocess(
      (value) => (typeof value === 'string' ? { quote: value } : value),
      uses.element.partial({ pick: true, row: true })
    )
  )
  .max(128)

export const defaultDirection = {
  goal: '通过可见细节展开这一场',
  stop: '到达本场最后一个可披露的动作或回应'
}

type Location = { work: string; unit: string }
export class WorkReferenceError extends Error {
  constructor(
    message: string,
    readonly target: Location,
    readonly field: string,
    readonly candidates: unknown[]
  ) {
    super(
      target.work +
        '/' +
        target.unit +
        ' · ' +
        field +
        ' ' +
        message +
        (candidates.length ? '，候选 ' + JSON.stringify(candidates).slice(0, 300) : '')
    )
  }
}

export function resolvePicks(p: Project, ids: string[], input: z.infer<typeof pickInputs>, target: Location) {
  if (input.every((r) => r.beat && r.step)) return input
  const selected = new Set(ids)
  const available = (p.beats ?? []).filter((b) => selected.has(b.id))
  return input.map(({ beat, step, facet }, i) => {
    if (beat && step) return { beat, step, facet }
    const candidates: z.infer<typeof pick>[] = []
    for (const b of available) {
      if (beat && b.id !== beat) continue
      for (const s of stepsOf(b)) {
        if (step && s.id !== step) continue
        if (s.facets?.some((f) => f.id === facet)) candidates.push({ beat: b.id, step: s.id, facet })
        if (candidates.length === 4) break
      }
      if (candidates.length === 4) break
    }
    if (candidates.length !== 1)
      throw new WorkReferenceError(
        '无法唯一定位片段，请给完整的 beat、step、facet',
        target,
        'picks.' + i,
        candidates
      )
    return candidates[0]
  })
}

export function resolveUses(
  input: z.infer<typeof useInputs>,
  work: string,
  unit: Unit,
  content: Blocks
): z.infer<typeof uses> {
  const target = { work, unit: unit.id }
  const count = unit.picks?.length ?? 0
  let texts: string[] | undefined
  return input.map((link, i) => {
    let { pick, row, shot } = link
    if (pick === undefined) {
      if (count !== 1)
        throw new WorkReferenceError(
          '请按本场 picks 的下标明确指定 pick，从 0 计',
          target,
          'uses.' + i + '.pick',
          Array.from({ length: count }, (_, n) => n)
        )
      pick = 0
    }
    if (row === undefined) {
      texts ??= content.map(quoteText)
      const matches = texts.flatMap((text, n) =>
        (shot === undefined || content[n].shot?.id === shot) && text.includes(link.quote)
          ? [n + 1]
          : []
      )
      if (matches.length !== 1)
        throw new WorkReferenceError(
          matches.length ? '原句跨行重复，请指定 row，从 1 计' : '找不到该原句，请核对本场成稿和镜号',
          target,
          'uses.' + i + '.row',
          matches
        )
      row = matches[0]
      shot ??= content[row - 1].shot?.id
    }
    return { pick, row, quote: link.quote, ...(shot && { shot }) }
  })
}
