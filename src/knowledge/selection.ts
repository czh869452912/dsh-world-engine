import { observe } from '../engine/index.js'
import { authorSources } from '../project/receipts.js'
import { neighborhood, nodeRef, type Target, type Entry } from './neighborhood.js'
import type { View } from './graph.js'
import { eventLabel, eventScenes, sceneHeadline, sceneSummary } from './eventScenes.js'
import { atlasIndex } from './atlasIndex.js'
import type { Library } from '../project/store.js'

export type NodeFocus = { base: number; time: number; viewer: string; kind: Target['kind']; key: string }
export function visibleEntries(view: View, time: number, viewer: string): Entry[] {
  const scenes = viewer ? undefined : eventScenes(view, time)
  const sources = viewer ? undefined : authorSources(view.events, view.project)
  const log = { ...view, world: view.project.world, branch: view.project.branch }
  return viewer
    ? observe(log, viewer, time).map((o) => ({
        at: o.at,
        name: o.fragment?.title ?? o.via,
        track: o.fragment?.track ?? '消息',
        text: [o.memory?.note, o.fragment?.detail].filter(Boolean).join(' · ') || JSON.stringify(o.beliefs),
        positions: o.beliefs,
        relation: o.fragment?.relation
      }))
    : view.events
        .filter((e) => e.at <= time)
        .map((e) => {
          const scene = scenes!.get(e.id)!
          return {
            scene,
            at: e.at,
            name: sceneHeadline(scene, eventLabel(e)),
            track: scene.moments.length
              ? scene.tracks.join(' / ')
              : (e.fragment?.track ?? e.goal ?? scene.actor ?? '世界'),
            text: sceneSummary(scene, e.fragment?.detail),
            relation: e.fragment?.relation,
            recipients: [
              ...new Set(e.messages.filter((m) => e.at + (m.delay ?? 0) <= time).map((m) => m.to))
            ],
            event: {
              ...e,
              informedBy: sources!(e),
              messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= time)
            }
          }
        })
}

// A read-only author excursion. Do not send a whole foreign project, or
// even the original action's undelivered messages, to the panel.
export function lineSky(db: Library, book: string, request: string, time: number) {
  const view = db.ancestor(book, request)
  if (!Number.isSafeInteger(time) || time < 0 || time > view.through) throw Error('无效的星图时刻')
  const entries = visibleEntries(view, time, '').map(({ event, ...entry }) => ({
    ...entry,
    ...(event && {
      event: {
        id: event.id,
        at: event.at,
        status: event.status,
        actor: event.actor,
        sets: event.sets,
        causes: event.causes,
        informedBy: event.informedBy
      }
    })
  }))
  return { request, time, entries, catalog: atlasIndex(view, time, '') }
}

export function describeSelection(view: View & { base: number }, focus: NodeFocus) {
  const { time, viewer, kind, key, base } = focus
  if (view.base + 1 !== base) throw Error('正史已更新，请重新选择星图对象')
  if (!Number.isSafeInteger(time) || time < 0 || time > view.through) throw Error('无效的星图时刻')
  const entries = visibleEntries(view, time, viewer)
  const graph = neighborhood(entries, atlasIndex(view, time, viewer))
  const entry = viewer ? entries[Number(key)] : entries.find((e) => e.event?.id === key)
  if (kind === 'event' ? !entry : !graph.namesByKind[kind].has(key)) throw Error('该时刻和视角下找不到对象')
  const target: Target = kind === 'event' ? { kind, entry: entry! } : { kind, name: key }
  function summarize(t: Target) {
    if (t.kind === 'event') {
      const e = t.entry
      return {
        kind: t.kind,
        title: e.name,
        at: e.at,
        track: e.track,
        detail: e.text.slice(0, 320),
        relation: e.relation,
        ...(e.event && { ref: 'event:' + e.event.id, actor: e.event.actor, status: e.event.status })
      }
    }
    return {
      kind: t.kind,
      title: graph.title(t),
      ...(!viewer && { detail: graph.records.get(nodeRef(t.kind, t.name))?.summary?.slice(0, 320) }),
      location: t.kind === 'person' ? graph.here.get(t.name) : undefined,
      ...(!viewer && { ref: nodeRef(t.kind, t.name) })
    }
  }
  const links = graph.explore(target)
  return {
    base,
    horizon: time,
    viewer: viewer || null,
    selection: summarize(target),
    related: links.slice(0, 10).map((l) => ({ via: l.caption, ...summarize(l.target) })),
    total: links.length
  }
}
