import type { Beat, Project, Unit, Work } from './model.js'
import type { Blocks } from '../services/outputs.js'
import type { View } from '../knowledge/graph.js'
import { eventEvidence, sourceId } from './evidence.js'
import { assessDelivery } from './delivery.js'

export function checkStructure(p: Project, known: Set<string>) {
  function requireRef(ref: string) {
    if (!known.has(ref)) throw Error('找不到已登记的引用 ' + ref)
  }
  for (const b of p.beats ?? []) {
    if (b.place) requireRef(b.place)
    for (const t of b.threads) if (t !== '正文') requireRef('thread:' + t)
    for (const person of b.cast ?? []) requireRef(person.ref)
  }
  const pages = new Map(p.passages.map((t) => [t.id, t]))
  const bound = new Set<string>()
  for (const work of p.works ?? []) {
    if (work.id === 'main' && !work.prose) throw Error('main 是主手稿，请为其他作品指定独立 ID')
    const units = new Set<string>()
    for (const s of work.style?.voices ?? []) requireRef('character:' + s.actor)
    for (const u of work.units) {
      if (units.has(u.id)) throw Error('作品内编排编号重复 ' + u.id)
      units.add(u.id)
      for (const b of u.beats) requireRef('beat:' + b)
      if (u.pov) requireRef('character:' + u.pov)
      if (!u.show?.length && !u.reports?.length) throw Error('编排须指定可见材料 show 或已送达消息 reports')
      if (u.reports?.length && !u.pov) throw Error('使用人物消息请指定视角人物 pov')
      if (!u.result) continue
      const { pages: ids, blocks } = u.result
      if (work.id === 'main' ? !ids || blocks : !blocks || ids) throw Error('作品内容格式与载体不符 ' + u.id)
      if (blocks) {
        for (const [i, b] of blocks.entries()) {
          if (work.module === 'screenplay') {
            const kind = b.part?.type
            if (
              !kind ||
              (kind === 'heading') !== (i === 0) ||
              (kind === 'end') !== (i === blocks.length - 1) ||
              b.shot ||
              b.caption ||
              b.seconds ||
              (b.covers && (kind === 'heading' || kind === 'end'))
            )
              throw Error('影视剧本需要场头、有序表演和收尾')
          } else if (
            b.part ||
            ((b.shot || b.covers) &&
              (work.module !== 'storyboard' ||
                work.moduleVersion !== '2' ||
                !b.shot ||
                !b.seconds ||
                !b.caption))
          )
            throw Error('作品内容与镜头格式不符 ' + u.id)
        }
      }
      if (u.result.pageVersions && u.result.pageVersions.length !== ids?.length)
        throw Error('成稿版本须与段落逐一对应 ' + u.id)
      for (const id of ids ?? []) {
        if (!pages.has(id) || bound.has(id)) throw Error('手稿段落缺失或重复绑定 ' + id)
        if (pages.get(id)!.reveals.length) throw Error('剧本段落请用 work.write 的 disclosed 标记本场消息')
        bound.add(id)
      }
    }
  }
  for (const t of pages.values())
    if (t.outcome && !bound.has(t.id)) throw Error('失败事件须由已核对的剧本和编排支撑 ' + t.id)
}

// A partial rewrite can remove the very sentence which disclosed a report.
// Keep the approved text, but never project its old disclosures onto a different version.
export function matchesPages(u: Unit, versions: ReadonlyMap<string, string>) {
  const r = u.result
  return !r?.pages || r.pages.every((id, i) => versions.get(id) === r.pageVersions?.[i])
}

export function scriptIndex(v: View, at = v.through) {
  const beats = new Map(v.project.beats?.map((b) => [b.id, b]))
  const events = new Map(v.events.filter((e) => e.at <= at).map((e) => [e.id, e]))
  const actions = new Map(v.project.actions.map((a) => [a.id, a]))
  const evidence = eventEvidence(v, at)
  const waiting = new Map(v.waiting.map((w) => [w.id, w]))
  const uses = new Map<string, { work: string; unit: string; ready: boolean }[]>()
  for (const w of v.project.works ?? []) {
    const { byUnit } = assessDelivery(w)
    for (const u of w.units)
      for (const id of u.beats) {
        const list = uses.get(id) ?? []
        list.push({ work: w.id, unit: u.id, ready: !byUnit.has(u.id) })
        uses.set(id, list)
      }
  }
  function inspect(b: Beat) {
    const eventsInBeat = b.sources.map((ref) => {
      const id = sourceId(ref)
      const e = events.get(id)
      const planned = actions.get(id)
      const proof = evidence.get(id)
      const delivered =
        e?.messages.flatMap((m, i) => {
          const time = e.at + (m.delay ?? 0)
          return time <= at ? [{ at: time, to: m.to, via: m.via, index: i }] : []
        }) ?? []
      return {
        id,
        at: e?.at ?? planned?.at,
        actor: e?.actor ?? planned?.actor,
        status: e?.status ?? (waiting.has(id) ? 'waiting' : planned ? 'planned' : 'missing'),
        issues: e?.issues ?? waiting.get(id)?.issues ?? [],
        changes: proof?.changes ?? [],
        uses: proof?.uses ?? [],
        delivered,
        causes: e?.causes ?? [],
        informedBy: e?.informedBy ?? []
      }
    })
    const state = eventsInBeat.some((e) => ['planned', 'waiting', 'missing'].includes(e.status))
      ? '待决'
      : eventsInBeat.some((e) => e.uses.length)
        ? '有后续影响'
        : eventsInBeat.some((e) => e.changes.length)
          ? '局面变化'
          : b.turn
            ? '叙事判断'
            : eventsInBeat.some((e) => e.delivered.length)
              ? '消息已送达'
              : '仅记录'
    return { ...b, state, evidence: eventsInBeat, works: uses.get(b.id) ?? [] }
  }
  const pageVersions = new Map(v.project.passages.map((p) => [p.id, p.version]))
  return { beats, events, actions, evidence, inspect, pageVersions }
}
export type ScriptIndex = ReturnType<typeof scriptIndex>

// World chronology is independent of publication order and manuscript coverage.
// A multi-source beat belongs at its last source, with stable ties.
export function scriptTimeline(index: ScriptIndex) {
  return [...index.beats.values()]
    .map((beat) => {
      const at = Math.max(
        ...beat.sources.map((ref) => {
          const id = sourceId(ref)
          return index.events.get(id)?.at ?? index.actions.get(id)?.at ?? -1
        })
      )
      return { beat, at }
    })
    .sort((a, b) => a.at - b.at)
}

// Show the author which pre-script scenes may be linked without retyping a chapter.
// A paragraph can never be shared by two main units.
export function unboundScenes(p: Project) {
  const used = new Set(p.works?.find((w) => w.id === 'main')?.units.flatMap((u) => u.result?.pages ?? []))
  const scenes = new Map<string, { event: string; first: string; count: number }>()
  for (const page of p.passages) {
    if (used.has(page.id)) continue
    const scene = scenes.get(page.event)
    if (scene) scene.count++
    else scenes.set(page.event, { event: page.event, first: page.id, count: 1 })
  }
  return [...scenes.values()]
}

// Author only. Never feed story, intent or stakes to a work adapter.
export function scriptPage(
  v: View,
  {
    thread,
    offset = 0,
    query = ''
  }: {
    thread?: string
    offset?: number
    query?: string
  }
) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw Error('offset 须为非负整数')
  const index = scriptIndex(v)
  const key = query.trim().toLowerCase()
  const rows = scriptTimeline(index).filter(
    ({ beat: b }) =>
      (thread === undefined || b.threads.includes(thread)) &&
      (!key ||
        [b.id, b.title, b.story, b.intent, b.choice, b.stakes, ...b.threads].some((s) =>
          s?.toLowerCase().includes(key)
        ))
  )
  const beats = []
  let budget = 8000
  for (const { beat: b, at } of rows.slice(offset, offset + 12)) {
    const { state, evidence, works } = index.inspect(b)
    const row = {
      ref: 'beat:' + b.id,
      at: at < 0 ? undefined : at,
      title: b.title,
      threads: b.threads,
      story: (b.story ?? b.choice).slice(0, 480),
      stakes: b.stakes.slice(0, 160),
      state,
      sources: evidence.slice(0, 3).map(({ id, status }) => ({ id, status })),
      works: works.slice(0, 3),
      ...((b.story ?? b.choice).length > 480 ||
      b.stakes.length > 160 ||
      evidence.length > 3 ||
      works.length > 3
        ? { more: '用 world_read 的 refs 读完整节点' }
        : {})
    }
    const size = JSON.stringify(row).length + 1
    if (beats.length && size > budget) break
    beats.push(row)
    budget -= size
  }
  const next = offset + beats.length
  const legacy = !thread && !key && !offset ? unboundScenes(v.project) : []
  return {
    through: v.through,
    offset,
    total: rows.length,
    beats,
    ...(next < rows.length && { nextOffset: next }),
    ...(legacy.length && {
      unbound: {
        total: legacy.length,
        scenes: legacy.slice(0, 6),
        next: '旧手稿保留原文。仅在作者要求补建时按原文顺序核对已有剧本，用 sources:["event:原事件ID"] 补缺失节点和编排，再 work.bind(unit,event)。不用重复写原文或重演事件。'
      }
    })
  }
}

export function unitSources(u: Unit, index: ScriptIndex) {
  const beats = u.beats.map((id) => {
    const b = index.beats.get(id)
    if (!b) throw Error('编排引用的剧本不存在 ' + id)
    return b
  })
  const sources = [...new Set(beats.flatMap((b) => b.sources))]
  const events = sources.map((ref) => {
    const e = index.events.get(sourceId(ref))
    if (!e) throw Error('剧本尚未裁决 ' + ref + '，核对条件与 advance 时刻')
    return e
  })
  const anchor = events.reduce((a, b) => (b.at > a.at ? b : a))
  const at = u.at ?? anchor.at
  if (at < anchor.at) throw Error('编排早于剧本结果，请按时刻拆分 ' + u.id)
  const reports = (u.reports ?? []).map((r) => {
    const event = index.events.get(sourceId(r.source))
    const m = event?.messages[r.index]
    if (!event || !m || !sources.includes(r.source) || m.to !== u.pov || event.at + (m.delay ?? 0) > at)
      throw Error('所选消息须来自本场节点，且在本场时刻已送达视角人物')
    return {
      at: event.at + (m.delay ?? 0),
      via: m.via,
      believes: m.believes,
      note: m.memory?.note,
      detail: m.fragment?.detail
    }
  })
  return { beats, events, anchor, at, reports }
}

export function mainPageId(unit: string, position: number, digest: (input: unknown) => string) {
  return (unit.length <= 196 ? unit : 'unit-' + digest(unit)) + '-' + position
}

export function unitById(p: Project, workId: string, id: string) {
  const work = p.works?.find((w) => w.id === workId)
  const unit = work?.units.find((u) => u.id === id)
  if (!work || !unit) throw Error('找不到编排，请先用 work.plan 指定剧本和披露材料')
  return { work, unit }
}

export function readableBlocks(p: Project, w: Work, u: Unit): Blocks {
  if (w.id !== 'main') return u.result?.blocks ?? []
  const ids = new Set(u.result?.pages)
  return p.passages.filter((t) => ids.has(t.id)).map((t) => ({ text: t.text }))
}
