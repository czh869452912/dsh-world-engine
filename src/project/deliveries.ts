import type { View } from '../knowledge/graph.js'
import { changes } from './changes.js'

// Author-facing comparison. Re-evaluate the delivery boundary even for events
// present in both versions. A silent tick can deliver an older message.
function deliveries(view: View) {
  return view.events.flatMap((e) =>
    e.messages.map((m, i) => {
      const at = e.at + (m.delay ?? 0)
      const delivered = at <= view.through
      return {
        id: JSON.stringify([e.id, i]),
        source: e.id,
        at,
        actor: m.to,
        via: m.via,
        delivered,
        ...(delivered && { note: m.memory?.note, beliefs: m.believes })
      }
    })
  )
}
export function deliveryChanges(before: View, after: View) {
  return changes(deliveries(before), deliveries(after))
    .map(({ before, after }) => {
      const m = (after ?? before)!
      return {
        ...m,
        state: !after ? '移除' : !after.delivered ? '在途' : before?.delivered ? '变更' : '送达'
      }
    })
    .sort((a, b) => a.at - b.at)
}
