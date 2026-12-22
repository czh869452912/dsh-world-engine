import { z } from 'zod'
import { mind, observe, snapshot, readWork } from '../engine/index.js'
import type { Library } from '../project/store.js'
import { id, type Unit } from '../project/model.js'
import type { View } from './graph.js'
import { visibleEntries } from './selection.js'
import { passageTimes } from '../project/chapters.js'
import { sourceId } from '../project/evidence.js'
import { matchesPages } from '../project/script.js'

export const observation = z
  .object({
    request: id,
    at: z.number().int().nonnegative(),
    cut: z.number().int().nonnegative(),
    mode: z.enum(['reader', 'author', 'character']),
    actor: id.optional(),
    work: id.optional(),
    query: z.string().max(400).optional()
  })
  .strict()

function disclosedLog(v: View, actor: string, at: number, units: Unit[], legacy = new Set<string>()) {
  const allowed = new Map<string, Set<number>>()
  for (const u of units)
    if (u.pov === actor)
      for (const position of u.result?.disclosed ?? []) {
        const r = u.reports![position]
        const id = sourceId(r.source)
        const set = allowed.get(id) ?? new Set<number>()
        set.add(r.index)
        allowed.set(id, set)
      }
  const events = v.events.flatMap((e) => {
    if (e.at > at) return []
    if (legacy.has(e.id)) return [e]
    if (!allowed.has(e.id)) return []
    const messages = e.messages.flatMap((m, i) => {
      if (!allowed.get(e.id)!.has(i) || m.to !== actor || e.at + (m.delay ?? 0) > at) return []
      const note = [m.memory?.note, m.fragment?.detail].filter(Boolean).join(' · ')
      return [
        { to: actor, via: m.via, delay: m.delay, believes: m.believes, ...(note && { memory: { note } }) }
      ]
    })
    return [{ ...e, messages }]
  })
  return { world: v.project.world, branch: v.project.branch, through: v.through, events }
}

export function scopedRead(db: Library, book: string, input: unknown) {
  const scope = observation.parse(input)
  const v = db.ancestor(book, scope.request)
  const { at, cut, mode, actor, query = '' } = scope
  const { project: p } = v
  if (at > v.through) throw Error('超出版本范围')
  const stamp = { line: v.book, revision: v.base + 1, at, cut, mode }
  const timeById = new Map(v.events.map((e) => [e.id, e.at]))
  if (scope.work && scope.work !== 'main') {
    if (mode === 'author') throw Error('其他作品只支持读者或人物回看')
    if (mode === 'character' && !actor) throw Error('请指定人物')
    const work = p.works?.find((w) => w.id === scope.work)
    const published = work?.units.filter((u) => u.result)
    if (!work || !published || cut > published.length) throw Error('超出作品范围')
    const beats = new Map(p.beats?.map((b) => [b.id, b]))
    const units = published.slice(0, cut).flatMap((u, i) => {
      const when =
        u.at ??
        Math.max(
          ...u.beats.flatMap((id) =>
            beats.get(id)!.sources.map((ref) => timeById.get(sourceId(ref)) ?? Infinity)
          )
        )
      return when <= at ? [{ number: i + 1, at: when, u }] : []
    })
    if (mode === 'reader')
      return {
        ...stamp,
        units: units.flatMap(({ number, at, u }) => {
          const blocks = u
            .result!.blocks!.map(({ covers: _, ...b }) => b)
            .filter((b) => {
              const part = b.part,
                shot = b.shot
              const labels =
                part?.type === 'heading'
                  ? [part.scene, part.setting, part.time, ...part.cast]
                  : part?.type === 'dialogue'
                    ? [part.speaker, part.cue]
                    : []
              return [
                b.text,
                b.caption,
                ...labels,
                shot?.id,
                shot?.camera,
                shot?.framing,
                shot?.blocking,
                shot?.cut,
                ...(shot?.dialogue?.flatMap((d) => [d.speaker, d.line, d.cue]) ?? []),
                ...(shot?.poses?.map((k) => k.pose) ?? [])
              ].some((s) => s?.includes(query))
            })
          return blocks.length ? [{ number, at, blocks }] : []
        })
      }
    const log = disclosedLog(
      v,
      actor!,
      at,
      units.map((item) => item.u)
    )
    return {
      ...stamp,
      actor,
      mind: mind(log, actor!, at),
      observations: observe(log, actor!, at).filter((o) => JSON.stringify(o).includes(query))
    }
  }
  if (cut > p.passages.length) throw Error('超出版本范围')
  const times = passageTimes(v)
  const prefix = p.passages.slice(0, cut)
  // Disclosure order is independent of event order. Never index the unseen suffix.
  const visible = prefix.filter((t) => (times.get(t.id) ?? Infinity) <= at)
  const passages = prefix.flatMap((t, i) => {
    const when = times.get(t.id)
    if (when === undefined || when > at || ![t.chapter, t.text].some((x) => x?.includes(query))) return []
    return [{ number: i + 1, chapter: t.chapter, text: t.text, at: when }]
  })
  if (mode === 'reader') return { ...stamp, passages }
  const log = { ...v, world: p.world, branch: p.branch }
  if (mode === 'character') {
    if (!actor) throw Error('请指定人物')
    // Restrict the character's knowledge to reports from explicitly disclosed events.
    const known = new Set(visible.flatMap((t) => t.reveals))
    const shown = new Map(visible.map((t) => [t.id, t.version]))
    const units =
      p.works?.find((w) => w.id === 'main')?.units.filter((u) => u.result?.pages && matchesPages(u, shown)) ??
      []
    const limited = disclosedLog(v, actor, at, units, known)
    return {
      ...stamp,
      actor,
      mind: mind(limited, actor, at),
      observations: observe(limited, actor, at).filter((o) => JSON.stringify(o).includes(query))
    }
  }
  return {
    ...stamp,
    passages,
    events: visibleEntries(v, at, '')
      .filter((e) => [e.name, e.track, e.text, e.event?.actor].some((x) => x?.includes(query)))
      .map((e) => ({ at: e.at, title: e.name, actor: e.event?.actor, text: e.text, track: e.track })),
    facts: Object.fromEntries([...snapshot(log, at)].map(([k, x]) => [k, x.value])),
    promises: readWork({ ...p, id: p.world }, log, cut).promises.filter(
      (promise) =>
        promise.anchors.every((id) => (timeById.get(id) ?? Infinity) <= at) && promise.title.includes(query)
    )
  }
}
