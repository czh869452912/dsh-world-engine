import type { Context } from '@deepseek-ai/cordis'
import { NativeToolRegistry } from '@deepseek-ai/dsh-tools/pipeline'

// tools.restrict only filters inherited tools. Hosts can also register tools
// directly in the child scope (e.g. CUA in rc.3), so filter the live root.
export function restrictChild(ctx: Context, name: string, text: string, tools: string[]) {
  const root = new NativeToolRegistry()
  const allowed = new Set(tools)
  ctx.tools.setRoot({
    register: root.register.bind(root),
    include: root.include.bind(root),
    get: (key, scope) => (allowed.has(key) ? root.get(key, scope) : undefined),
    getAll: (scope) => root.getAll(scope).filter((tool) => allowed.has(tool.name))
  })
  ctx.systemPrompt.suppressRuntimeContext()
  ctx.systemPrompt.section({ name, order: 0, complete: true, interpolate: false, text })
}
