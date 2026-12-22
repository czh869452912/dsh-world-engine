import React, { useState } from 'react'
import { reference } from './composer.js'

// Context only. The author supplies the actual request in the native composer.
export function ReferenceButton({ ask, label, title, refs, at, context, guidance, disabled, primary }) {
  const [busy, lock] = useState(false)
  const [error, warn] = useState('')
  if (!ask) return null
  const cite = async () => {
    if (busy) return
    lock(true)
    warn('')
    try {
      await ask(
        reference(
          label,
          title,
          context ?? { refs, at },
          guidance ?? '先用 world_read({line,base,refs,at}) 核对引用。有指定时刻时仅使用当时的依据。'
        )
      )
    } catch (e) {
      warn(e.message || String(e))
    } finally {
      lock(false)
    }
  }
  return (
    <>
      <button
        type="button"
        className={primary ? 'primary' : undefined}
        disabled={disabled || busy}
        onClick={cite}
      >
        {busy ? '正在引用…' : '引用到对话'}
      </button>
      {error && <small role="alert">{error}</small>}
    </>
  )
}
