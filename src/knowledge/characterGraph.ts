import { observe, mind } from '../engine/index.js'
import type { Graph, View, Node } from './graph.js'
import { resolveActor } from './scope.js'
import { historyLens } from '../project/history.js'
import { scriptIndex } from '../project/script.js'

const localTypes = new Set(['observation', 'belief', 'trust', 'attitude', 'perception'])

export function assertCharacterRefs(refs: string[]) {
  if (refs.some((ref) => !localTypes.has(ref.split(':', 1)[0])))
    throw Error('人物视角只支持本人的 observation、belief、trust、attitude、perception 引用。')
}

// This projection is built independently of the author graph. Its local row
// numbers, search text and counts depend only on material the actor perceived.
export function characterGraph(v: View, actor: string, at = v.through): Graph {
  actor = resolveActor(v, actor)
  const log = { ...v, world: v.project.world, branch: v.project.branch }
  const state = mind(log, actor, at)
  const nodes = new Map<string, Node>()
  const add = (type: string, key: string, title: string, data: object, summary: string, time?: number) => {
    const ref = type + ':' + key
    nodes.set(ref, { ref, type, title, data, summary, at: time })
  }
  const times = new Map<string, number>()
  observe(log, actor, at).forEach((o, i) => {
    for (const key of Object.keys(o.beliefs)) times.set(key, o.at)
    add(
      'observation',
      String(i + 1),
      o.via,
      o,
      o.fragment?.detail ?? o.memory?.note ?? JSON.stringify(o.beliefs),
      o.at
    )
  })
  for (const [key, value] of Object.entries(state.beliefs))
    add('belief', key, key, { value }, String(value), times.get(key))
  for (const entry of state.trust) add('trust', entry.person, entry.person, entry, String(entry.score))
  for (const [i, entry] of (state.relations ?? []).entries())
    add('attitude', String(i + 1), entry.person, entry, entry.aspect + ' · ' + entry.value, entry.at)
  if (v.project.beats?.some((b) => b.history))
    historyLens(scriptIndex(v), actor, at).forEach((f, i) =>
      add('perception', String(i + 1), f.via, f, f.text, f.at)
    )
  return { nodes, links: new Map(), at }
}
