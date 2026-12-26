import { preflightTask } from '../dist/application/tasks.js'

// Explicitly play the author-side review step in scenarios that advance time.
export function reviewed(check) {
  const notes = {
    offstage: '场外人物仍在等待下一次可以行动的机会。',
    relations: '本场只沿用既有分工，尚无关系转折。',
    effects: '场内短暂的动作没有留下新的事实或递送消息。'
  }
  return { preflight: check.preflight, ...Object.fromEntries(check.required.map((key) => [key, notes[key]])) }
}
export function checkedTask(db, book, task, step) {
  return reviewed(preflightTask(db, book, task, step))
}
export async function checked(call, draft, ...session) {
  const { preflightReport } = await call('world_read', { draft, preflight: true }, ...session)
  return { draft, ...reviewed(preflightReport) }
}
