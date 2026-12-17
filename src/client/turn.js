// Attach receipts to the turn that actually produced them. This runs during
// history replay too, independently of whether the tool group is expanded.
export const turnKey = 'world-submissions'
export function resultOf(block) {
  try {
    return JSON.parse(
      block.content
        .filter((v) => v.type === 'text')
        .map((v) => v.text)
        .join('')
    )
  } catch {
    return null
  }
}
export const submissions = {
  kind: turnKey,
  match(event) {
    if (event.type === 'turn/start') return { id: String(event.data.turn), role: 'start' }
    if ((event.type === 'tool/call' && event.data.name === 'world_submit') || event.type === 'tool/result')
      return { id: String(event.data.turn), role: 'update' }
    return null
  },
  start(_, { event }) {
    return { turn: event.data.turn, calls: [], receipts: [] }
  },
  update({ state }, { event }) {
    if (event.type === 'tool/call') return { ...state, calls: [...state.calls, String(event.data.callId)] }
    const message = event.data.message
    const call = String(message?.source?.callId)
    if (!state.calls.includes(call) || message.isError) return state
    const value = resultOf(message)
    if (value && typeof value.request !== 'string') return state
    const request = value?.request
    if (state.receipts.some((r) => r.call === call || (request && request === r.request))) return state
    return { ...state, receipts: [...state.receipts, { call, request, seq: event.seq }] }
  },
  buildLocationData({ state }, scope, previous) {
    if (scope !== 'turn' || !state?.receipts.length) return null
    if (previous?.value === state.receipts) return previous
    return { kind: 'turn', turn: state.turn, key: turnKey, value: state.receipts }
  }
}
