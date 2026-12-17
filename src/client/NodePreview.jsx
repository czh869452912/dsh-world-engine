import React, { useEffect, useRef, useId } from 'react'

// One preview per dialog. Only attach information already in the author projection.
export function tip(category, title, ...rows) {
  return {
    'data-preview': JSON.stringify([
      category,
      title,
      ...rows.filter(Boolean).map((s) => String(s).slice(0, 240))
    ])
  }
}
export function NodePreview({ dialog }) {
  const id = useId(),
    ref = useRef()
  useEffect(() => {
    const box = ref.current,
      root = dialog.current
    let timer, leave, current
    const hide = () => {
      clearTimeout(timer)
      clearTimeout(leave)
      current?.removeAttribute('aria-describedby')
      current = null
      if (box.matches(':popover-open')) box.hidePopover()
    }
    const out = () => {
      clearTimeout(timer)
      // Focus and pointer can leave together. Never let a previous node's
      // dismissal timer close the preview of the next node.
      clearTimeout(leave)
      leave = setTimeout(hide, 140)
    }
    function open(el) {
      if (!root.contains(el) || current !== el) return
      const [type, title, ...rows] = JSON.parse(el.dataset.preview)
      box.replaceChildren(
        ...[type, title, ...rows].map((text, i) => {
          const line = document.createElement(i === 0 ? 'small' : i === 1 ? 'strong' : 'div')
          line.textContent = text
          return line
        })
      )
      el.setAttribute('aria-describedby', id)
      box.showPopover()
      const r = el.getBoundingClientRect(),
        w = box.offsetWidth,
        h = box.offsetHeight
      const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2))
      const y = r.top > h + 16 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)
      box.style.left = x + 'px'
      box.style.top = Math.max(8, y) + 'px'
    }
    function enter(e) {
      if (e.pointerType === 'touch' || e.buttons) return
      const target = e.target.closest('[data-preview]')
      if (!target) return
      clearTimeout(leave)
      if (current === target && box.matches(':popover-open')) return
      hide()
      current = target
      timer = setTimeout(() => open(target), e.type === 'focusin' ? 50 : 210)
    }
    function exit(e) {
      if (current?.contains(e.target) && !current.contains(e.relatedTarget)) out()
    }
    function key(e) {
      if (e.key === 'Escape' && box.matches(':popover-open')) {
        e.preventDefault()
        e.stopPropagation()
        hide()
      }
    }
    const events = [
      [root, 'pointerover', enter],
      [root, 'pointerout', exit],
      [root, 'focusin', enter],
      [root, 'focusout', exit],
      [root, 'pointerdown', hide],
      [root, 'dragstart', hide],
      [root, 'scroll', () => {
        // Layout can finish scrolling between pointerover and the delayed preview.
        if (box.matches(':popover-open') || !current?.matches(':hover,:focus-within')) hide()
      }],
      [window, 'resize', hide],
      [window, 'keydown', key],
      [box, 'pointerenter', () => clearTimeout(leave)],
      [box, 'pointerleave', out]
    ]
    events.forEach(([target, name, cb]) => target.addEventListener(name, cb, true))
    const observer = new MutationObserver(() => {
      if (current && !current.isConnected) hide()
    })
    observer.observe(root, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      hide()
      events.forEach(([target, name, cb]) => target.removeEventListener(name, cb, true))
    }
  }, [dialog, id])
  return <aside id={id} className="dwNodePreview" ref={ref} popover="manual" role="tooltip" />
}
