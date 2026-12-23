import { describeSelection } from '../knowledge/selection.js'
import { passageTimes } from '../project/chapters.js'
import { contextContacts } from '../knowledge/related.js'
import { mind, observe, inspectWork } from '../engine/index.js'
import type { Library } from '../project/store.js'
import type { View } from '../knowledge/graph.js'
import { scriptIndex } from '../project/script.js'
import { historyLens } from '../project/history.js'

// Candidate perceptions describe experience. Only messages affect mind().
export function actorScene(v: View, base: number, actor: string, horizon: number) {
  const log = { ...v, world: v.project.world, branch: v.project.branch }
  const facets = v.project.beats?.some((b) => b.history) ? historyLens(scriptIndex(v), actor, horizon) : []
  return JSON.stringify({
    base,
    horizon,
    mind: mind(log, actor, horizon),
    observations: observe(log, actor, horizon),
    ...(facets.length && { facets })
  })
}
export function readScene(
  db: Library,
  book: string,
  session: string | undefined,
  { passage, base, actor, selected }: { passage?: string; base?: number; actor?: string; selected?: boolean }
) {
  const focus = selected ? db.focus(book, session) : undefined
  if (selected) {
    const node = db.nodeFocus(book, session)
    if (node) {
      if (passage !== undefined || actor !== undefined || base !== undefined)
        throw Error('请单独读取星图对象')
      return JSON.stringify(describeSelection(db.head(book)!, node))
    }
    if (!focus) throw Error('本书尚未指定 DSH 选段或星图对象')
    if (passage !== undefined || actor !== undefined || base !== undefined)
      throw Error('工作台选段不能与其他参数混用')
    passage = focus.passage
    base = focus.base
    actor = focus.actor ?? undefined
  }
  const head = db.workingHead(book)
  if (!head) return JSON.stringify({ base: 0 })
  if (base !== undefined && base !== head.base + 1) throw Error('正史已更新，请重新选择段落')
  const p = head.project
  const cut = passage === undefined ? p.passages.length : p.passages.findIndex((v) => v.id === passage) + 1
  if (passage !== undefined && !cut) throw Error('找不到指定的正史段落')
  const scene =
    passage === undefined
      ? undefined
      : head.events.find(
          (e) => e.id === p.passages[cut - 1].event && e.status === (p.passages[cut - 1].outcome ?? 'success')
        )
  if (passage !== undefined && !scene) throw Error('场景事件不可用')
  const horizon = passage === undefined ? p.horizon : passageTimes(head).get(passage)!
  const log = { ...head, world: p.world, branch: p.branch }
  if (actor !== undefined) return actorScene(head, head.base + 1, actor, horizon)
  const { review, checks } = inspectWork({ ...p, id: p.world }, log, cut)
  return JSON.stringify({
    world: p.world,
    horizon,
    cut,
    selection: focus
      ? {
          passage,
          start: focus.start,
          end: focus.end,
          quote: p.passages[cut - 1].text.slice(focus.start, focus.end)
        }
      : undefined,
    base: head.base + 1,
    passages: p.passages.slice(Math.max(0, cut - 4), cut),
    ...(!selected &&
      scene?.actor &&
      contextContacts(db.registry, head, ['character:' + scene.actor], horizon)),
    promises: review.promises.map((q, i) => {
      const index = checks[i].index,
        entry = p.promises[index]
      const seed = entry.seed
      const verified = checks[i].seed > 0
      return {
        ...q,
        id: entry.id ?? '@' + index,
        earliest: entry.earliest,
        due: entry.due,
        ...(q.state !== '已回收' &&
          verified && {
            seed: {
              passage: seed.passage,
              quote: seed.quote.slice(0, 120),
              truncated: seed.quote.length > 120
            }
          })
      }
    }),
    events: head.events
      .filter((e) => e.at <= horizon)
      .slice(-10)
      .map((e) => ({
        id: e.id,
        at: e.at,
        status: e.status,
        summary: e.fragment?.title,
        detail: e.fragment?.detail.slice(0, 120),
        changes: e.sets
      }))
  })
}
