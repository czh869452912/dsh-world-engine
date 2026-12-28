import type { Check, Registry, Verdict } from '../services/registry.js'
import type { View } from '../knowledge/graph.js'
import { digest } from './digest.js'

// Keep the check inputs, not a promise to trust a past "passed" flag. A
// missing provider is an unchecked condition even if it passed on another PC.
export const gateVersion = 'world-checks/1'
// Only these checks are independent per target. Never reinterpret an
// aggregate such as work.delivery by running it on a truncated unit list.
export function manifestKey(kind: string) {
  if (kind === 'coverage') return 'refs'
  if (kind === 'claim.evidence' || kind === 'source.quotes') return 'ids'
}
// Paged manifests always refer to the immutable original. Never run a
// check on the shortened definition.
export function compactChecks<T extends Verdict & { check: Check }>(
  items: T[],
  owner: { draft: string } | { request: string }
) {
  return items.map((item, index) => {
    const key = manifestKey(item.check.kind)
    if (!key) return item
    const { [key]: values, ...check } = item.check
    if (!Array.isArray(values) || values.length <= 20) return item
    return { ...item, check: { ...check, count: values.length }, read: { ...owner, check: index } }
  })
}

export function checkResults(view: View, checks: Check[], registry: Registry) {
  return checks.map((check): Verdict & { check: Check } => {
    try {
      const verdict = registry.check(check.kind).run(view, check)
      if (typeof verdict.ok !== 'boolean') throw Error('检查器未返回结论')
      return { ...verdict, check }
    } catch {
      return {
        check,
        ok: false,
        state: 'unverified',
        reason: '无法执行检查 ' + check.kind + '，请核对规则版本及输入'
      }
    }
  })
}

export function projectResults(view: View, registry: Registry) {
  const gates = view.project.gates ?? []
  return checkResults(
    view,
    gates.map((g) => g.check),
    registry
  ).map((r, i) => ({
    ...r,
    gate: { id: gates[i].id, title: gates[i].title }
  }))
}

// Keep the simulation result small even when a check pins thousands of refs.
// A partially complete draft can have several viable paths before delivery.
export function trialChecks(view: View, checks: Check[] | undefined, registry: Registry) {
  if (!checks?.length) return {}
  const results = checkResults(view, checks, registry)
  const items = results.map(({ check, ok, reason, actual, state, evidence }, index) => ({
    index,
    kind: check.kind,
    ok,
    ...(typeof actual === 'number' || typeof actual === 'boolean'
      ? { actual }
      : typeof actual === 'string'
        ? { actual: actual.slice(0, 160) }
        : {}),
    ...(typeof state === 'string' && { state: state.slice(0, 80) }),
    ...(typeof evidence === 'string' && { evidence: evidence.slice(0, 160) }),
    ...(reason && { reason: reason.slice(0, 240) })
  }))
  return { taskChecks: { ok: items.every((r) => r.ok), items } }
}

export function requireProjectChecks(view: View, registry: Registry) {
  const failed = projectResults(view, registry).find((r) => !r.ok)
  if (failed)
    throw Error('长期规则未通过 · ' + failed.gate.title + ' · ' + (failed.reason ?? failed.check.kind))
}

export function gateReceipt(view: View, checks: Check[]) {
  const rules = view.project.gates?.length ? { checks, gates: view.project.gates } : checks
  return { version: gateVersion, candidate: digest(view.project), rules: digest(rules) }
}

export function requireTaskChecks(view: View, checks: Check[], registry: Registry) {
  const failed = checkResults(view, checks, registry).find((r) => !r.ok)
  if (failed) throw Error('验收未通过 · ' + failed.check.kind + (failed.reason ? ' · ' + failed.reason : ''))
}
