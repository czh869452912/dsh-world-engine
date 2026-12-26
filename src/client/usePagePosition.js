import { useLayoutEffect, useRef, useState } from 'react'

// A screen owns its UI selections. No manuscript content or host state is
// copied when the user follows a link and later returns.
export function usePageState(memory, key, initial) {
  const [value, set] = useState(() => memory?.[key] ?? initial)
  useLayoutEffect(() => {
    if (memory) memory[key] = value
  }, [memory, key, value])
  return [value, set]
}

// DSH scrolls its conversation view, whereas the right pane scrolls inside
// the plugin. Neither the host's generated class names nor its DOM depth
// are part of the extension contract.
export function scrollPort(body) {
  for (let node = body?.parentElement; node; node = node.parentElement) {
    if (/^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return node
  }
  return body?.closest('.dwe')
}

export function reveal(el, align = 'nearest') {
  const body = el?.closest('.dwBody')
  const port = scrollPort(body)
  if (!port) return
  const nav = body.querySelector('.dwNavigation')
  const box = port.getBoundingClientRect()
  const target = el.getBoundingClientRect()
  const sceneBar = el.closest('.dwPaper')?.querySelector('.dwSceneJump')
  const top = box.top + nav.offsetHeight + 8 + (sceneBar?.offsetHeight ?? 0)
  const bottom = box.bottom - (body.dataset.surface === 'full' ? Math.max(175, innerHeight * 0.21) : 12)
  if (align === 'start' || target.top < top || target.bottom > bottom) {
    const delta =
      align === 'start' || target.top < top || target.height > bottom - top
        ? target.top - top
        : target.bottom - bottom
    port.scrollTop += delta
  }
}

export function usePagePosition(screen) {
  const root = useRef(null)
  const reset = () => scrollPort(root.current)?.scrollTo(0, 0)
  const position = () => {
    const body = root.current
    const source = document.activeElement?.closest('[data-return-key]')
    return {
      scroll: scrollPort(body)?.scrollTop ?? 0,
      keyboard: body?.contains(document.activeElement) && document.activeElement.matches(':focus-visible'),
      focus: body?.contains(source) ? source.dataset.returnKey : undefined
    }
  }
  useLayoutEffect(() => {
    const body = root.current
    const port = scrollPort(body)
    if (!port) return
    const y = screen.scroll ?? 0
    if (
      screen.keyboard &&
      !screen.focus &&
      !body.contains(document.activeElement) &&
      !body.querySelector('dialog[open]')
    ) {
      const active =
        body.querySelector('.dwPages [aria-pressed=true]') ?? body.querySelector('nav [aria-pressed=true]')
      active?.focus({ preventScroll: true })
    }
    // A detail page may appear after an asynchronous catalog/graph read.
    // Stop restoring on the first user interaction, including a touch drag.
    const restore = () => {
      port.scrollTop = y
      const target =
        screen.focus &&
        [...body.querySelectorAll('[data-return-key]')].find((el) => el.dataset.returnKey === screen.focus)
      target?.focus({ preventScroll: true })
      return port.scrollTop >= y - 1 && (!screen.focus || target)
    }
    if (restore()) return
    const observer = new ResizeObserver(() => {
      if (restore()) stop()
    })
    const events = ['wheel', 'pointerdown', 'keydown', 'touchstart']
    const stop = () => {
      observer.disconnect()
      for (const event of events) port.removeEventListener(event, stop, true)
    }
    for (const event of events) port.addEventListener(event, stop, { capture: true, passive: true })
    observer.observe(body)
    return stop
  }, [screen])
  return { root, reset, position }
}
