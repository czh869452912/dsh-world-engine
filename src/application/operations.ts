import { assessAnchors } from '../project/anchors.js'
import { responseProblems } from '../project/responses.js'
import { evaluate, type Project } from '../project/schema.js'
import { defaults } from '../plugins/index.js'
import { entityBlockers } from '../project/removal.js'
import { verifyRelationBatches } from '../project/relationBatch.js'
import type { Command, Check } from '../services/registry.js'
export type { Command, Check }
export const command = defaults.parser('op')
export const check = defaults.parser('kind')
export function applyBatch(source: Project, ops: Command[], version: string, registry = defaults) {
  const view = evaluate(editProject(source, ops, version, registry), registry)
  verifyRelationBatches(view, ops)
  return view
}
export function editProject(source: Project, ops: Command[], version: string, registry = defaults) {
  const p = structuredClone(source)
  const removed = new Set<string>()
  for (const op of ops) {
    registry.command(op.op).run(p, op, version)
    if (op.op === 'remove' && op.type === 'entity') removed.add(String(op.id).trim())
  }
  // Check the final draft, so corrections can be made in either order and a
  // later command in the batch cannot quietly recreate an implicit node.
  if (removed.size) {
    for (const e of p.entities ?? []) removed.delete(e.kind + ':' + e.id)
    const blockers = entityBlockers(p, removed, registry, source)
    if (blockers.length) {
      const ref = blockers[0].ref
      throw Error(
        '无法删除 ' +
          ref +
          '，仍有引用。用 world_read({removal:"' +
          ref +
          '"}) 核对来源，修订时带 draft。同批修正后重试，勿改名作废。' +
          blockers
            .slice(0, 6)
            .map((b) => b.source + ' · ' + b.field)
            .join('、')
      )
    }
  }
  return p
}
export function validate(view: ReturnType<typeof evaluate>, checks: Check[], registry = defaults) {
  const results = checks.map((c) => ({ check: c, ...registry.check(c.kind).run(view, c) }))
  const anchors = assessAnchors(view)
  const problems = responseProblems(view)
  return {
    ...(problems.length && { responses: problems }),
    ...(anchors.length && { anchors }),
    ok:
      !anchors.some((r) => r.blocked) &&
      !problems.length &&
      !view.review.stale.length &&
      results.every((r) => r.ok),
    stale: view.review.stale,
    results
  }
}
