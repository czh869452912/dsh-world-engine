import { randomUUID } from 'node:crypto'
import { candidate, editTask } from '../../application/tasks.js'
import { sessionStep, type Target } from './journal.js'
import { applyBatch } from '../../application/operations.js'
import { changedBasis, productionIssues } from '../../project/productionReview.js'
import { readableBlocks, matchesPages } from '../../project/script.js'
import { unitTitle } from '../../project/chronology.js'
import { isDeepStrictEqual } from 'node:util'
import type { Project } from '../../project/model.js'
import {
  clip,
  button,
  buttons,
  caption,
  frame,
  heading,
  note,
  prose,
  type Desk,
  type Flow,
  type Page,
  type Screen
} from './ui.js'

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

// Multi-step repairs must keep the author's existing checks and never
// auto-accept fresh provenance for an old result.
export function productionSource(f: Desk, draft?: Target) {
  if (draft) {
    const row = sessionStep(f, draft)
    if (!row || row.latest !== draft.step || row.base !== f.base || row.proposal)
      throw Error('草稿已变，请重新选择最新一步')
    return candidate(f.db, f.book, draft.task, draft.step)
  }
  return current(f)
}
export function productionStep(f: Flow, label: string, operations: object[], draft?: Target) {
  productionSource(f, draft)
  const { task, step } = editTask(
    f.db,
    f.book,
    {
      base: f.base,
      ...(draft ?? { task: randomUUID(), step: 0, objective: clip(label, 150) }),
      operations
    },
    true,
    f.session
  )
  return f.finish('已保存草稿，请核对关联内容', { kind: 'proof', step: 'summary', target: { task, step } })
}

type Affected = { work: string; unit: string }
type Impact = { label: string; changes: object[]; units: Affected[] }
export type ImpactPage = { kind: 'impact'; index: number } & Impact
export type ImpactCommand = { op: 'impact' } & Impact

function scene(project: Project, ref: Affected) {
  const work = project.works?.find((w) => w.id === ref.work)
  const unit = work?.units.find((u) => u.id === ref.unit)
  if (!work || !unit) throw Error('场次已变化，请重新核对')
  return { work, unit, blocks: readableBlocks(project, work, unit) }
}
export function impactView(s: Screen, p: Extract<Page, { kind: 'impact' }>) {
  const { project } = current(s)
  const { changes, label, units, index } = p
  const { work, unit, blocks } = scene(project, units[index])
  const title = unitTitle(unit, new Map(project.beats?.map((b) => [b.id, b])))
  return frame(
    s,
    '核对关联原稿',
    heading(label),
    note(
      '此变更会改变已写场次的依据。请逐场核对原稿是否仍然成立。若需要改写，请返回并在对话里一起修订。',
      'warn'
    ),
    caption(work.title + ' · ' + title + '　' + (index + 1) + ' / ' + units.length),
    ...prose(s, p, blocks.map((b) => b.text).join('\n\n')),
    buttons(
      index + 1 < units.length
        ? button('保留此场并核对下一场', s.goto({ ...p, index: index + 1, part: 0 }))
        : button('保留原稿并提交待审', s.action({ op: 'impact', changes, label, units }))
    )
  )
}

// A successful in-story change can invalidate the source of an already
// written scene. Rebind only explicitly reviewed, unchanged prose. The
// normal production and quote validators still run on the combined proposal.
export function impactAction(f: Flow, c: ImpactCommand) {
  const source = current(f).project
  const { registry } = f.db
  const writes = c.units.map((ref) => {
    const { unit, blocks } = scene(source, ref)
    return {
      op: 'work.write',
      ...ref,
      paragraphs: blocks.map((b) => b.text),
      uses: unit.result?.uses,
      disclosed: unit.result?.disclosed,
      draft: unit.result?.draft
    }
  })
  const ops = [...c.changes, ...writes].map((x) => registry.parser('op').parse(x))
  const updated = applyBatch(source, ops, randomUUID(), registry)
  if (
    !isDeepStrictEqual(updated.project.passages, source.passages) ||
    c.units.some((ref) => !isDeepStrictEqual(scene(updated.project, ref).blocks, scene(source, ref).blocks))
  )
    throw Error('无法原样保留正文，请在对话里核对关联场次')
  if (productionIssues(updated).length) throw Error('还需要修订关联场次，请在对话中一起处理')
  return proposeProject(f, c.label, updated.project)
}
export function proposeEdits(f: Flow, label: string, changes: object[]) {
  const { registry } = f.db
  const ops = changes.map((change) => registry.parser('op').parse(change))
  const source = current(f).project
  const updated = applyBatch(source, ops, randomUUID(), registry)
  const issues = updated.project.beats?.some((b) => b.history) ? productionIssues(updated) : []
  if (issues.length) {
    const versions = new Map(source.passages.map((p) => [p.id, p.version]))
    const units: Affected[] = []
    for (const issue of issues) {
      if (!issue.work || !issue.unit || issue.reason !== changedBasis || units.length >= 20)
        throw Error('需在对话中一并核对稿件。' + issue.reason)
      const ref = { work: issue.work, unit: issue.unit }
      const { work, unit, blocks } = scene(source, ref)
      if (!work.prose || !unit.result || !matchesPages(unit, versions) || !blocks.length)
        throw Error('涉及旧稿或非小说场次，请在对话中一起修订')
      units.push(ref)
    }
    return f.go({ kind: 'impact', index: 0, changes, label, units })
  }
  return proposeProject(f, label, updated.project)
}
