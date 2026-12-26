import { randomUUID } from 'node:crypto'
import { applyBatch } from '../../application/operations.js'
import type { Project } from '../../project/model.js'
import { clip, type Desk, type Flow } from './ui.js'

export function current(f: Desk) {
  const head = f.db.head(f.book)
  if (!head || head.base + 1 !== f.base) throw Error('正史已变化，请重新打开')
  return head
}

// Go authors use the same audited submission paths as the Web workbench.
// A successful form submission always opens a review, never a canon update.
function propose(
  f: Flow,
  label: string,
  action: { op: 'propose'; project: Project } | { op: 'production'; changes: object[] }
) {
  const request = randomUUID()
  f.run({ ...action, book: f.book, base: f.base, label: clip(label, 96), request })
  return f.finish('已提交待审稿', { kind: 'review', request })
}
export const proposeProject = (f: Flow, label: string, project: Project) =>
  propose(f, label, { op: 'propose', project })
export const proposeProduction = (f: Flow, label: string, changes: object[]) =>
  propose(f, label, { op: 'production', changes })

export function proposeEdits(f: Flow, label: string, changes: object[]) {
  const { registry } = f.db
  const ops = changes.map((change) => registry.parser('op').parse(change))
  const updated = applyBatch(current(f).project, ops, randomUUID(), registry)
  return proposeProject(f, label, updated.project)
}
