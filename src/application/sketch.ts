import { randomUUID } from 'node:crypto'
import { sketchInput, sketchPlan } from '../project/sketchPlan.js'
import type { Library } from '../project/store.js'
import { editTask } from './tasks.js'

export { sketchInput }

export function createSketch(db: Library, session: string, book: string, input: unknown) {
  const plan = sketchInput.parse(input),
    head = db.head(book)
  if (!head || head.request !== plan.source) throw Error('请从当前正史最新版规划')
  const task = randomUUID()
  const { anchors, base, saved } = sketchPlan(head, plan, task)
  db.saveSketch(session, book, plan.source, task, JSON.stringify(saved), () => {
    editTask(
      db,
      book,
      {
        task,
        step: 0,
        base,
        objective: ('世界线推演 · ' + plan.nodes[0].title).slice(0, 200),
        operations: anchors.map((item) => ({ op: 'anchor.put', item }))
      },
      true
    )
  })
  return db.sketch(session, book, plan.source, task)!
}
