import type { Domain } from '../services/registry.js'
export const tasks: Domain = {
  id: 'tasks',
  panels: [{ id: 'tasks', title: '任务', order: 70 }],
  context({ base, tasks }) {
    // Each changed reminder is appended again by the host. While editing, the
    // tool receipt already carries the latest draft, validation and next step.
    const current = tasks.find((t) => t.base === base && (t.status === 'pending' || t.status === 'rejected'))
    if (!current) return []
    const text =
      current.status === 'pending'
        ? '本版有提案待审，勿重复送审。'
        : '本版有退回稿。修订时看 world_read() 的 drafts 和 feedback。'
    return [{ priority: 95, text }]
  }
}
