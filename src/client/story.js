import { participants } from './characters.js'
import { beatsBySource } from '../project/evidence.ts'

// This is an author's index. An action's private fragment must never enter
// the corresponding character's beliefs or the reader projection.
export function storyIndex(head) {
  const { project: p, events, through } = head
  const people = participants(head)
  const beats = beatsBySource(p)
  const acts = new Map(),
    received = new Map()
  const upcoming = []
  for (const e of events) {
    if (e.at > through) continue
    if (e.actor) acts.set(e.actor, e)
    for (const m of e.messages) {
      const at = e.at + (m.delay ?? 0)
      if (at > through) {
        upcoming.push({ at, title: m.via, actor: m.to, source: e.id, kind: '送达' })
      } else if (at >= (received.get(m.to)?.at ?? 0)) {
        received.set(m.to, { at, via: m.via, source: e.id, note: m.memory?.note })
      }
    }
  }
  for (const a of p.actions)
    if (a.at > through)
      upcoming.push({
        at: a.at,
        title: beats.get(a.id)?.[0].title ?? a.fragment?.title ?? a.id,
        actor: a.actor,
        kind: '安排',
        source: a.id
      })
  const cast = people
    .map((id) => {
      const action = acts.get(id)
      const message = received.get(id)
      return {
        id,
        action,
        title: action && beats.get(action.id)?.[0].title,
        message,
        time: Math.max(action?.at ?? -1, message?.at ?? -1)
      }
    })
    .sort((a, b) => b.time - a.time)
  return {
    cast,
    chapters: p.passages.filter((v, i, all) => !i || v.chapter !== all[i - 1].chapter).length,
    characters: p.passages.reduce((n, v) => n + Array.from(v.text).length, 0),
    open: head.review.promises.filter((q) => q.state !== '已回收').length,
    entities: p.entities ?? [],
    upcoming: upcoming.sort((a, b) => a.at - b.at)
  }
}
export function trackNames(project) {
  const labels = new Map(
    (project.entities ?? []).filter((e) => e.kind === 'thread').map((e) => [e.id, e.name])
  )
  return (key) => labels.get(key) ?? (key === '正文' && project.beats?.length ? '明线' : key)
}
