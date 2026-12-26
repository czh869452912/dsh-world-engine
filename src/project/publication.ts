import type { Project, Unit, Work } from './model.js'

// A saved draft belongs to the author's manuscript, never the reader's prefix.
// Unbound passages from earlier books retain their original publication order.
export function publishedUnits(work: Work) {
  return work.units.filter((u) => u.result && !u.result.draft)
}

function draftPages(works: Project['works']) {
  return (
    works
      ?.find((w) => w.id === 'main')
      ?.units.flatMap((u) => (u.result?.draft ? (u.result.pages ?? []) : [])) ?? []
  )
}

export function publicationCounts(authorCut: number, works: Project['works']) {
  // checkStructure guarantees a single binding per page.
  const hidden = draftPages(works).length
  return hidden ? { cut: authorCut - hidden, authorCut } : { cut: authorCut }
}

export function publishedPages(p: Project) {
  const hidden = new Set(draftPages(p.works))
  return hidden.size ? p.passages.filter((t) => !hidden.has(t.id)) : p.passages
}

// Counts describe the complete publication, independently of a time filter.
export function readerChange(before: Project, after: Project, work: string) {
  const count = (p: Project) => {
    if (work === 'main') return publicationCounts(p.passages.length, p.works).cut
    const w = p.works?.find((item) => item.id === work)
    return w ? publishedUnits(w).length : 0
  }
  return { before: count(before), after: count(after) }
}

// A unit must have exactly the sequence a reader will see. Gaps *between*
// units may contain unbound legacy passages, gaps inside one unit cannot.
export function checkManuscriptOrder(p: Project) {
  const units = p.works?.find((w) => w.id === 'main')?.units
  if (!units?.length) return
  const positions = new Map(p.passages.map((page, i) => [page.id, i]))
  let last = -1
  for (const u of units) {
    for (const [row, id] of (u.result?.pages ?? []).entries()) {
      const pos = positions.get(id)
      if (pos === undefined || pos <= last || (row > 0 && pos !== last + 1))
        throw Error('主手稿段序须与编排一致且每场连续，请用 work.order 调整 · ' + u.id + ' / ' + id)
      last = pos
    }
  }
}

export function keepDraft(unit: Unit, change: { append?: unknown; replaceShot?: unknown; draft?: unknown }) {
  return !!change.draft || (!!unit.result?.draft && !!(change.append || change.replaceShot))
}
