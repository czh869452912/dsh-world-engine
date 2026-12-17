import { useEffect, useState } from 'react'

// A late reply must never replace a different book's data. Keep a stable
// picture during successive saves only while the canonical base is the same.
export function useProjection(op, data, send) {
  const [result, set] = useState(null)
  const { book, stamp } = data
  const base = data.head.base + 1
  useEffect(() => {
    let active = true
    send({ op, book, base }).then(
      (value) => {
        if (active) set({ book, base, value })
      },
      (e) => {
        if (active) set({ book, base, error: String(e) })
      }
    )
    return () => {
      active = false
    }
  }, [op, book, base, stamp])
  return result?.book === book && result?.base === base ? result : {}
}
