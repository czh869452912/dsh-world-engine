import type { Check, Registry, Verdict } from '../services/registry.js'
import type { View } from '../knowledge/graph.js'
import { digest } from './digest.js'

// Keep the check inputs, not a promise to trust a past "passed" flag. A
// missing provider is an unchecked condition even if it passed on another PC.
export const gateVersion = 'world-checks/1'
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

export function gateReceipt(view: View, checks: Check[]) {
  return { version: gateVersion, candidate: digest(view.project), rules: digest(checks) }
}

export function requireTaskChecks(view: View, checks: Check[], registry: Registry) {
  const failed = checkResults(view, checks, registry).find((r) => !r.ok)
  if (failed) throw Error('验收未通过 · ' + failed.check.kind + (failed.reason ? ' · ' + failed.reason : ''))
}
