import type { View } from '../knowledge/graph.js'
import type { Issue } from '../engine/index.js'
import type { Command } from '../services/registry.js'

// Explain the kernel's actual verdict. Never infer facts from the prose or
// turn a suggested correction into an operation.
const guidance: Record<Issue['kind'], string> = {
  belief: '核对行动时已送达的消息和 expects。人物可以隐瞒真实想法。',
  prerequisite: '先检查前置行动是否成功，后续行动应安排在更晚时刻。',
  unknown: '在更早的时刻建立所需事实，或考虑其他行动。',
  mismatch: '核对实际条件与资源，先满足前提或选择替代行动。',
  busy: '核对占用来源，考虑错开时刻或换用其他资源。',
  deadline: '检查截止前未满足的条件。',
  interrupted: '检查中断来源，考虑改道或重新安排。'
}
export function blockers(view: View, changes: Command[]) {
  const ids = new Set(
    changes.filter((op) => op.op === 'event.put').map((op) => (op.item as { id: string }).id)
  )
  const actions = new Map(view.project.actions.map((a) => [a.id, a]))
  const events = new Map(view.events.map((e) => [e.id, e]))
  const waiting = new Map(view.waiting.map((w) => [w.id, w]))
  return [...ids]
    .flatMap((id) => {
      const a = actions.get(id)
      const event = events.get(id)
      if (!a || event?.status === 'success') return []
      const issues = event?.issues ?? waiting.get(id)?.issues ?? []
      return issues.slice(0, 3).map((issue) => {
        const origin = issue.kind === 'belief' && issue.source ? events.get(issue.source) : undefined
        const index = origin?.messages.findIndex(
          (m) =>
            m.to === a.actor &&
            origin.at + (m.delay ?? 0) <= view.through &&
            Object.hasOwn(m.believes ?? {}, issue.key) &&
            m.believes?.[issue.key] === issue.actual
        )
        const message = origin && index !== undefined && index >= 0 ? origin.messages[index] : undefined
        return {
          id,
          actor: a.actor,
          title: a.fragment?.title ?? id,
          planned: a.at,
          ...issue,
          ...(message &&
            origin && {
              basis: {
                source: origin.id,
                index,
                via: message.via,
                delivered: origin.at + (message.delay ?? 0)
              }
            }),
          hint: guidance[issue.kind]
        }
      })
    })
    .sort(
      (a, b) => Number(a.kind === 'prerequisite') - Number(b.kind === 'prerequisite') || a.planned - b.planned
    )
    .slice(0, 8)
}
