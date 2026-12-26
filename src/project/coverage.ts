import type { View } from '../knowledge/graph.js'
import type { Project } from './model.js'
import { storyTracks } from './threads.js'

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

// Author only. An origin links an event to a scene; a thread links it to a
// storyline. Neither of those is a reference from a beat to this exact event.
export function scriptCoverage(v: View) {
  const tracks = storyTracks(v)
  const decisions = new Set(v.project.scriptDecisions?.map((d) => d.event))
  const missing = v.events.flatMap((e) => {
    if (e.at > v.through || decisions.has(e.id) || tracks.beats.has(e.id)) return []
    if (!tracks.prose.has(e.id) && !e.fragment && (!tracks.hidden(e) || e.routine)) return []
    if (e.routine && !e.fragment?.offstage && !tracks.resolve(e.fragment?.track) && !tracks.prose.has(e.id))
      return []
    return [{ event: e.id, at: e.at, title: e.fragment?.title, threads: tracks.lanes(e), status: e.status }]
  })
  const summaries = (v.project.beats ?? []).flatMap((b) =>
    b.history?.kind === 'scene' && !b.history.stage
      ? []
      : [{ beat: b.id, version: b.version, kind: b.history?.stage ?? b.history?.kind ?? 'legacy' }]
  )
  return { missing, unbound: unboundScenes(v.project), summaries, deferred: v.project.scriptDecisions ?? [] }
}
export function coverageCounts(v: View) {
  const c = scriptCoverage(v)
  return {
    unbound: c.unbound.length,
    missing: c.missing.length,
    summaries: c.summaries.length,
    deferred: c.deferred.length
  }
}
