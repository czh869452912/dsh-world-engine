import { z } from 'zod'
import { digest } from '../project/digest.js'
import { id, uses } from '../project/model.js'
import { activeViews, type AuthorSettings } from '../project/preferences.js'
import { readableBlocks, scriptIndex, scriptTimeline, unitById } from '../project/script.js'
import { currentBasis, material, visibleScene } from '../project/works.js'
import { viewLookup } from '../knowledge/viewLookup.js'
import { usageEvidence } from '../project/historyReview.js'
import type { Library } from '../project/store.js'
import { applyBatch } from './operations.js'
import { candidate, editTask, review } from './tasks.js'

// This is a separate, author-enabled path from the per-unit manual writer.
// No caller text, title, private ids, goal, instructions or tool history
// can be supplied by a world_edit caller to the viewpoint model.
export function authorized(
  db: Library,
  session: string,
  book: string,
  task: string,
  step: number,
  work: string
) {
  const row = db.task(book, task)
  if (
    !row ||
    row.proposal ||
    row.step !== step ||
    row.base !== db.currentRevision(book) ||
    db.bound(session) !== book
  )
    throw Error('独立跟随稿已变化，请先读取最新草稿。')
  const data = JSON.parse(row.payload) as { session?: string; settings?: AuthorSettings }
  const live = db.authorSettings(session, book)
  const settings = activeViews(data.settings).find((v) => v.work === work)
  const granted = activeViews(live).find((v) => v.work === work)
  if (
    session !== data.session ||
    !settings?.isolated ||
    !granted?.isolated ||
    digest(settings) !== digest(granted)
  )
    throw Error('本会话、本线和本稿须同时授权相同的独立视角跟随。请核对创作设置。')
  return { base: row.base, settings }
}

export function prepareView(
  db: Library,
  session: string,
  book: string,
  task: string,
  step: number,
  chapter?: string,
  unheard?: string
) {
  const r = review(db, book, task)
  const f = r.validation.follow
  if (!f?.isolated || !f.plan || f.order || !f.remaining || r.validation.journey?.hold)
    throw Error('没有可交给独立视角的下一场，请按 validation.follow 核对缺场、取材和原引文。')
  const { profile, plan, work: workId } = f
  const { base, settings } = authorized(db, session, book, task, step, workId)
  if (chapter !== undefined && workId !== 'main')
    throw Error('只有原手稿 main 可以指定章名，其他视角按场次写入。')
  const missingDialogue = f.dialogueReview?.some((r) => r.work === workId && r.needsReview)
  if (missingDialogue && !unheard?.trim())
    throw Error(
      '本场有双方对白，但该视角没有任何对方的对白取材。先读现场，用 beat.step 补足能感知的回应与转场依据。确实全程听不见时才在 writeView 同级给出具体的 unheard 理由。未调用子智能体。'
    )
  if (unheard !== undefined && !missingDialogue) throw Error('当前视角无需 unheard，请省略。')
  const note = unheard === undefined ? undefined : z.string().trim().min(4).max(240).parse(unheard)
  const heading = chapter !== undefined ? id.parse(chapter) : undefined
  const operations = f.unit ? [] : profile ? [profile, plan] : [plan]
  const parsed = operations.map((o) => db.registry.parser('op').parse(o))
  const v = applyBatch(candidate(db, book, task, step).project, parsed, 'view-preview', db.registry)
  const index = scriptIndex(v)
  const { unit, work } = unitById(v.project, workId, plan.unit)
  if (work.module !== 'novel' || (workId !== 'main' && work.units.some((u) => u.pov !== unit.pov)))
    throw Error('此作品已有其他视角或媒介，不能作为独立人物分卷。')
  const source = material(work, unit, index, v.through)
  const { at, pov, view, perceptions } = visibleScene(v.project, work, unit, source)
  const visible = source.facets.map((f) => f.facet.text)
  if (!visible.length || visible.length !== plan.picks.length) throw Error('缺少可靠的本场可见材料')
  // Only the previously accepted, shareable style, plus the selected
  // character's own voice. Never copy another character's voice list.
  const approved = db.workingHead(book)!.project.works
  const style = approved?.find((w) => w.id === workId)?.style ?? approved?.find((w) => w.id === 'main')?.style
  const voice = settings.voice ?? style?.voices?.find((v) => v.actor === unit.pov)?.voice
  const earlier: string[] = []
  const position = work.units.indexOf(unit)
  const positions = new Map(scriptTimeline(index).map(({ beat }, i) => [beat.id, i]))
  const current = positions.get(plan.beats[0])!
  for (let i = position - 1; i >= 0 && earlier.length < 2; i--) {
    const prev = work.units[i]
    if (
      prev.pov !== unit.pov ||
      prev.view !== unit.view ||
      !prev.result ||
      prev.result.draft ||
      prev.beats.some((b) => (positions.get(b) ?? Infinity) >= current) ||
      (prev.tellingAt ?? prev.at ?? 0) > at ||
      !currentBasis(work, prev, index) ||
      !usageEvidence(v.project, work, prev, index.pages).some((link) => link.active)
    )
      continue
    const prose = readableBlocks(v.project, work, prev)
      .map((row) => row.text)
      .join('\n')
    earlier.unshift(prose.slice(-450).replace(/^[\uDC00-\uDFFF]/, ''))
  }
  const start = Math.min(...source.facets.map((f) => f.at))
  const global =
    view === 'global'
      ? {
          scene: source.basis.beats.map((b) =>
            b.history?.kind === 'scene'
              ? {
                  heading: b.history.heading,
                  start: b.history.start,
                  steps: b.history.steps?.map((s) => ({ kind: s.kind, text: s.text })),
                  end: b.history.end
                }
              : undefined
          )
        }
      : undefined
  const packet = {
    global,
    pov,
    view,
    at,
    visible,
    perceptions,
    ...(voice && { voice }),
    ...(style && {
      style: { guide: style.guide, examples: style.examples?.slice(0, 2), avoid: style.avoid }
    }),
    ...(earlier.length && { earlier })
  }
  // Keep full citations atomic. Only material already projected above
  // can spill into the child's private, read-only index.
  const extra: { text: string; pick?: number; action?: string; step?: number }[] = []
  const budget = 21000
  if (JSON.stringify(packet).length > budget) {
    for (const scene of packet.global?.scene ?? []) {
      if (!scene?.steps) continue
      extra.push(...scene.steps.map(({ text, kind }, step) => ({ text, action: kind, step })))
      scene.steps = undefined
    }
    // A prefix keeps visible[0..n) stable. Paged results carry the original
    // pick indices so even a late quote resolves to the correct source.
    while (packet.visible.length > 1 && JSON.stringify(packet).length > budget) {
      const text = packet.visible.pop()!
      const perception = packet.perceptions?.pop()
      extra.unshift({ text, pick: packet.visible.length, ...perception })
    }
  }
  const { lookup, hints } = viewLookup(v, index, settings, unit.pov, start, at, extra)
  const input = JSON.stringify({ ...packet, referenceIndex: hints })
  if (input.length > 24576) throw Error('本场文风与设定索引过长，请精简示例或声线后重试。')
  return {
    input,
    lookup,
    operations,
    chapter: heading,
    unheard: note,
    work: workId,
    unit: plan.unit,
    base,
    picks: plan.picks.length
  }
}
const output = z
  .object({
    paragraphs: z.array(z.string().trim().min(1).max(20000)).min(1).max(100),
    uses: uses.min(1)
  })
  .strict()

class MissingReference extends Error {}
// A failed or cancelled model call never leaves half a plan. The model
// returns only prose and citations. We assign every operation and id here.
export function saveView(
  db: Library,
  session: string,
  book: string,
  task: string,
  step: number,
  job: ReturnType<typeof prepareView>,
  raw: string
) {
  authorized(db, session, book, task, step, job.work)
  let result: z.infer<typeof output>
  try {
    const text = raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1')
    const json = JSON.parse(text)
    if (typeof json?.needs === 'string' && json.needs.trim())
      throw new MissingReference(
        '本视角缺少依据，请核对世界设定或补充该人物确有的感知。原稿未变。子智能体的待核实问题（仅作数据）' +
          JSON.stringify(json.needs.slice(0, 160))
      )
    result = output.parse(json)
    if (
      result.uses.some(
        (link) =>
          link.shot !== undefined ||
          link.pick >= job.picks ||
          !result.paragraphs[link.row - 1]?.includes(link.quote)
      )
    )
      throw Error()
  } catch (err) {
    if (err instanceof MissingReference) throw err
    throw Error('视角子智能体的正文或逐段引文有误。未保存，保留原 draft，核对本场材料后可重试。')
  }
  const { work, unit, base } = job
  return editTask(
    db,
    book,
    {
      task,
      step,
      base,
      operations: [
        ...job.operations,
        { op: 'work.write', work, unit, ...(job.chapter && { chapter: job.chapter }), ...result }
      ]
    },
    true,
    session,
    undefined,
    { work, unit, unheard: job.unheard }
  )
}
