import { tick, type Log } from './model.js'

export interface Passage {
  id: string
  version: string
  text: string
  event: string
  /** An explicitly documented unsuccessful attempt. Legacy passages require success. */
  outcome?: 'failed' | 'expired'
  reveals: string[]
}
export interface Anchor {
  passage: string
  version: string
  quote: string
}
export interface PromiseRecord {
  question: string
  seed: Anchor
  evidence: (Anchor | null)[]
  payoff?: Anchor
  earliest: number
  due: number
}
export interface Work {
  id: string
  world: string
  branch: string
  passages: Passage[]
  promises: PromiseRecord[]
}

/** Cut is a count in publication order, independent of story time. */
export function readWork(work: Work, log: Log, cut = work.passages.length) {
  return inspectWork(work, log, cut).review
}

/** Detailed anchor checks are for the author only. Keep readWork's public shape unchanged. */
export function inspectWork(work: Work, log: Log, cut = work.passages.length) {
  if (work.world !== log.world || work.branch !== log.branch) throw Error('Wrong world edition')
  if (tick(cut) > work.passages.length) throw Error('Invalid cut')
  const status = new Map(log.events.map((e) => [e.id, e.status]))
  const matches = (p: Passage) => status.get(p.event) === (p.outcome ?? 'success')
  const published = work.passages.slice(0, cut)
  const positions = new Map(work.passages.map((p, i) => [p.id, i + 1]))
  if (positions.size !== work.passages.length) throw Error('Duplicate passage')
  const stale = published.filter((p) => !matches(p)).map((p) => p.id)
  const valid = published.filter(matches)
  function check(a: Anchor) {
    const pos = positions.get(a.passage)
    if (pos === undefined) return -1
    if (pos > cut) return 0
    const p = published[pos - 1]
    return matches(p) && p.version === a.version && a.quote.trim() && p.text.includes(a.quote) ? pos : -1
  }
  const checks: { index: number; seed: number; evidence: number[]; payoff: number }[] = []
  const promises = work.promises.flatMap((p, index) => {
    const seed = check(p.seed)
    if (!seed) return []
    const evidence = p.evidence.map((a) => (a ? check(a) : 0))
    const payoff = p.payoff ? check(p.payoff) : 0
    checks.push({ index, seed, evidence, payoff })
    const anchors = [p.seed, ...p.evidence, ...(p.payoff ? [p.payoff] : [])].flatMap((a) =>
      a && check(a) > 0 ? [published[check(a) - 1].event] : []
    )
    const broken =
      seed < 0 ||
      evidence.some((i) => i < 0) ||
      payoff < 0 ||
      (payoff > 0 && (payoff < p.earliest || payoff <= seed || evidence.some((i) => i === 0 || i > payoff)))
    const state = broken
      ? '待复核'
      : payoff
        ? '已回收'
        : evidence.every((i) => i > 0) && cut >= p.earliest
          ? '可回收'
          : cut >= p.due
            ? '待跟进'
            : '已埋设'
    return [{ title: p.question, state, anchors, overdue: cut >= p.due && state !== '已回收' }]
  })
  return {
    checks,
    review: { work: work.id, cut, stale, disclosed: [...new Set(valid.flatMap((p) => p.reveals))], promises }
  }
}
