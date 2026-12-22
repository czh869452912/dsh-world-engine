import React, { useRef, useState } from 'react'
import { modeIds, writingModes } from '../project/preferences.ts'
import { useAppearance } from './Observatory.jsx'

export function ModePicker({ mode, save, running }) {
  const appearance = useAppearance()
  const menu = useRef(null)
  const trigger = useRef(null)
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const [expanded, show] = useState(false)
  const current = writingModes[mode || 'general']
  const toggle = () => {
    const panel = menu.current
    if (panel.matches(':popover-open')) return panel.hidePopover()
    panel.showPopover()
    const rect = trigger.current.getBoundingClientRect()
    const x = Math.min(rect.left, window.innerWidth - panel.offsetWidth - 10)
    const y = rect.top > panel.offsetHeight + 12 ? rect.top - panel.offsetHeight - 6 : rect.bottom + 6
    panel.style.left = Math.max(8, x) + 'px'
    panel.style.top = Math.max(8, Math.min(y, window.innerHeight - panel.offsetHeight - 10)) + 'px'
    panel.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true })
  }
  const choose = async (next) => {
    lock(true)
    fail('')
    try {
      if (mode !== next) await save(next)
      menu.current?.hidePopover()
      trigger.current?.focus({ preventScroll: true })
    } catch (e) {
      fail('未切换，' + String(e))
    } finally {
      lock(false)
    }
  }
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="dwModeTrigger"
        aria-expanded={expanded}
        aria-label={'创作倾向 · ' + current.title}
        title={current.hint}
        onClick={toggle}
        disabled={!mode || busy}
      >
        {current.title} <span aria-hidden="true">⌄</span>
      </button>
      <div
        ref={menu}
        className="dwModePicker"
        data-mode={appearance}
        popover="auto"
        role="group"
        aria-label="选择创作倾向"
        onToggle={(e) => show(e.currentTarget.matches(':popover-open'))}
      >
        <strong>创作倾向</strong>
        <p>{running ? '本轮结束后可以切换。' : '仅对本会话生效，随时可以用一句话改变方向。'}</p>
        {modeIds.map((id) => (
          <button
            type="button"
            key={id}
            disabled={busy || running}
            aria-pressed={mode === id}
            onClick={() => choose(id)}
          >
            <b>{writingModes[id].title}</b>
            <small>{writingModes[id].hint}</small>
          </button>
        ))}
        {error && <p role="alert">{error}</p>}
      </div>
    </>
  )
}
