import { assessAnchors } from '../project/anchors.js'
import { responseProblems } from '../project/responses.js'
import { evaluate, type Project } from '../project/schema.js'
import { defaults } from '../plugins/index.js'
import type { Command, Check } from '../services/registry.js'
export type { Command, Check }
export const command = defaults.parser('op')
export const check = defaults.parser('kind')
export function applyBatch(source: Project, ops: Command[], version: string, registry = defaults) {
  return evaluate(editProject(source, ops, version, registry), registry)
}
export function editProject(source: Project, ops: Command[], version: string, registry = defaults) {
  const p = structuredClone(source)
  for (const op of ops) registry.command(op.op).run(p, op, version)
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
