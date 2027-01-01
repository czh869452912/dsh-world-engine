import type { Project } from '../project/model.js'
import type { Message, Outcome, Reports } from '../engine/index.js'

// Author projections use one pass over a fixed prefix. Preserve log order
// for simultaneous deliveries just like a single character's received().
export function reportsByActor(events: Outcome[], at: number, include: (m: Message) => boolean) {
  const actors = new Map<string, Reports>()
  for (const e of events) {
    if (e.at > at) continue
    for (const message of e.messages) {
      const delivered = e.at + (message.delay ?? 0)
      if (delivered > at || !include(message)) continue
      const reports = actors.get(message.to) ?? []
      reports.push({ delivered, message, source: e.id })
      actors.set(message.to, reports)
    }
  }
  for (const reports of actors.values()) reports.sort((a, b) => a.delivered - b.delivered)
  return actors
}

export function put<T>(items: T[], item: T, key: (v: T) => string) {
  const i = items.findIndex((v) => key(v) === key(item))
  if (i < 0) items.push(item)
  else items[i] = item
}
export const byId = (v: { id?: string }) => v.id ?? ''
export function removeById(list: { id?: string }[], id: string) {
  const i = list.findIndex((x) => x.id === id)
  if (i === -1) throw Error('删除对象不存在 ' + id)
  list.splice(i, 1)
}

export function removeDomain(p: Project, key: string) {
  if (!Object.hasOwn(p.domains, key)) throw Error('没有定义属性 ' + key)
  const anchor = p.storyAnchors?.find(({ condition: c }) =>
    c.kind === 'event' ? Object.hasOwn(c.sets ?? {}, key) : c.key === key
  )
  if (anchor) throw Error('属性仍被故事锚点引用，请先核对 anchor:' + anchor.id)
  delete p.domains[key]
}
