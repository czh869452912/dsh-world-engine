import { impact } from '../engine/index.js'
import { assetTarget } from './media.js'
import { orderedProfile } from './dossier.js'
import type { evaluate } from './schema.js'
import { sourceId } from './evidence.js'

type Snapshot = ReturnType<typeof evaluate>
type Change = { id: string }

/** Trace explicit evidence on both sides. A changed cause can warrant review
 * even if an existing downstream event still has the same successful outcome. */
export function revisionImpact(before: Snapshot, after: Snapshot, events: Change[], passages: Change[]) {
  const roots = new Set(events.map((c) => c.id))
  const edited = new Set(passages.map((c) => c.id))
  const oldBeats = new Map(before.project.beats?.map((b) => [b.id, JSON.stringify(b)]))
  const newBeats = new Map(after.project.beats?.map((b) => [b.id, JSON.stringify(b)]))
  const updated = new Set(
    [...oldBeats.keys(), ...newBeats.keys()].filter((id) => oldBeats.get(id) !== newBeats.get(id))
  )
  const entities = (v: Snapshot) =>
    new Map(
      (v.project.entities ?? []).map((e) => [
        e.kind + ':' + e.id,
        JSON.stringify([e.name, e.aliases, e.summary, orderedProfile(e.profile)])
      ])
    )
  const old = entities(before),
    next = entities(after)
  const revisions = new Set([...old.keys(), ...next.keys()].filter((key) => old.get(key) !== next.get(key)))
  const prior = new Map(before.project.passages.map((p, i) => [p.id, i]))
  after.project.passages.forEach((p, i) => {
    if (prior.has(p.id) && prior.get(p.id) !== i) edited.add(p.id)
  })
  function scan(view: Snapshot) {
    const log = { ...view, world: view.project.world, branch: view.project.branch }
    const graph = impact(
      log,
      view.events.filter((e) => roots.has(e.id)).map((e) => e.id)
    )
    const affected = new Set(graph.affected)
    const beats = new Set(
      view.project.beats
        ?.filter((b) => updated.has(b.id) || b.sources.some((ref) => affected.has(sourceId(ref))))
        .map((b) => b.id)
    )
    const units = (view.project.works ?? []).flatMap((w) =>
      w.units.flatMap((u) =>
        u.beats.some((id) => beats.has(id)) ? [{ work: w.id, unit: u.id, pages: u.result?.pages ?? [] }] : []
      )
    )
    const linked = new Set(units.flatMap((u) => u.pages))
    const refs = view.project.passages.flatMap((p, i) => {
      const evidence = affected.has(p.event) || linked.has(p.id)
      return evidence || edited.has(p.id)
        ? [{ passage: p.id, position: i + 1, event: p.event, evidence, edited: edited.has(p.id) }]
        : []
    })
    const ids = new Set(refs.map((r) => r.passage))
    const promises = view.project.promises.flatMap((p, index) => {
      const anchors = [p.seed, ...p.evidence, p.payoff].flatMap((a, i) =>
        a && ids.has(a.passage)
          ? [
              {
                passage: a.passage,
                quote: a.quote,
                role: i === 0 ? 'seed' : i === p.evidence.length + 1 ? 'payoff' : 'evidence'
              }
            ]
          : []
      )
      return anchors.length ? [{ index, question: p.question, anchors }] : []
    })
    const people = new Set<string>(),
      threads = new Set<string>()
    for (const beat of view.project.beats ?? [])
      if (beats.has(beat.id)) {
        for (const t of beat.threads) threads.add(t)
        for (const c of beat.cast ?? []) if (c.ref.startsWith('character:')) people.add(c.ref.slice(10))
      }
    for (const e of view.events)
      if (affected.has(e.id)) {
        if (e.fragment) threads.add(e.fragment.track)
        if (e.actor) people.add(e.actor)
        for (const n of e.fragment?.relation?.slice(0, 2) ?? []) people.add(n)
        for (const m of e.messages) people.add(m.to)
      }
    const chapters = new Set(view.project.passages.filter((p) => ids.has(p.id)).map((p) => p.chapter))
    const assets = view.project.assets.flatMap((asset) => {
      const links = asset.links?.filter((l) => {
        if (revisions.has(assetTarget(l))) return true
        switch (l.kind) {
          case 'passage':
            return ids.has(l.id)
          case 'event':
            return affected.has(l.id)
          case 'thread':
            return threads.has(l.id)
          case 'person':
          case 'character':
            return people.has(l.id)
          case 'chapter':
            return chapters.has(l.id)
          default:
            return false
        }
      })
      return links?.length
        ? [{ name: asset.name, mediaId: asset.mediaId, revision: asset.revision, links }]
        : []
    })
    return { ...graph, passages: refs, promises, assets, ...(beats.size && { beats: [...beats], units }) }
  }
  return { before: scan(before), after: scan(after) }
}
