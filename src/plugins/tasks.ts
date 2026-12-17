import type { Domain } from '../services/registry.js'
export const tasks: Domain = {
  id: 'tasks',
  panels: [{ id: 'tasks', title: '任务', order: 70 }],
  context({ base, tasks }) {
    const recent = tasks
      .slice(0, 3)
      .map((t) =>
        t.status === 'accepted'
          ? 'accepted'
          : t.base !== base
            ? 'stale'
            : (t.status ?? (t.passed ? 'validated' : 'blocked'))
      )
    return recent.length ? [{ priority: 95, text: '最近任务状态（新到旧）' + recent.join('、') + '。' }] : []
  }
}
