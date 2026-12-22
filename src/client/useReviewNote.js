import { useMemo, useRef, useSyncExternalStore } from 'react'

// A pending decision can be opened in the chat, sidebar and full view.
// Scope drafts to the lifetime of the DSH session. Nothing is persisted
// or sent to the server until the author explicitly makes a decision.
const sessions = new WeakMap()

export function useReviewNote(scope, book, request) {
  const local = useRef({})
  const owner = scope ?? local.current
  const field = useMemo(() => {
    if (!sessions.has(owner)) sessions.set(owner, new Map())
    const drafts = sessions.get(owner)
    const key = book && request && JSON.stringify([book, request])
    return {
      get: () => drafts.get(key)?.text ?? '',
      subscribe(notify) {
        if (!key) return () => {}
        const draft = drafts.get(key) ?? { text: '', listeners: new Set() }
        drafts.set(key, draft)
        draft.listeners.add(notify)
        return () => {
          draft.listeners.delete(notify)
          if (!draft.listeners.size && !draft.text) drafts.delete(key)
        }
      },
      write(text) {
        const draft = drafts.get(key)
        if (!draft || draft.text === text) return
        draft.text = text
        for (const notify of draft.listeners) notify()
        if (!draft.listeners.size && !text) drafts.delete(key)
      }
    }
  }, [owner, book, request])
  return [useSyncExternalStore(field.subscribe, field.get), field.write]
}
