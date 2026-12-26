import React, { useLayoutEffect, useRef, useState } from 'react'
import { reveal, scrollPort } from './usePagePosition.js'

// Keep the host's scroll surface. A book can have thousands of variable-height
// scenes. Only render nearby groups, remembering their measured space on Back.
export function ReadingStream({
  items,
  memory,
  scope,
  current,
  jump,
  onRead,
  children,
  size = 8,
  estimatedHeight = 340
}) {
  const root = useRef(null)
  const group = Math.max(0, Math.floor(items.findIndex((x) => x.id === current) / size))
  const count = Math.ceil(items.length / size)
  const virtual = count > (size === 1 ? 1 : 4)
  const [state] = useState(() =>
    memory.stream?.scope === scope ? memory.stream : { scope, heights: {}, near: [group] }
  )
  const [near, setNear] = useState(() => new Set(state.near))
  const latest = useRef({})
  const lastJump = useRef()
  const jumpPosition = useRef()
  useLayoutEffect(() => {
    memory.stream = state
    latest.current = { onRead, current }
  })
  useLayoutEffect(() => {
    const el = root.current
    const body = el.closest('.dwBody')
    const port = scrollPort(body)
    if (!port) return
    const nav = body.querySelector('.dwNavigation')
    const region = el.closest('.dwReadingLayout')
    const measure = () => region?.style.setProperty('--reading-top', (nav?.offsetHeight ?? 0) + 8 + 'px')
    measure()
    const resize = new ResizeObserver(measure)
    if (nav) resize.observe(nav)
    let observer
    if (virtual) {
      observer = new IntersectionObserver(
        (entries) => {
          setNear((previous) => {
            const next = new Set(previous)
            for (const { target, isIntersecting } of entries) {
              const i = Number(target.dataset.group)
              if (isIntersecting) next.add(i)
              else if (!target.contains(document.activeElement)) next.delete(i)
            }
            state.near = [...next]
            return next
          })
        },
        { root: port, rootMargin: '1250px 0px' }
      )
      for (const block of el.children) observer.observe(block)
    }
    // The reading cursor follows a scene only as it reaches the top, so
    // incidental focus on a button does not page or reposition the document.
    let frame
    const track = () => {
      frame = undefined
      if (!latest.current.onRead) return
      // At the end of a book the chosen scene can fit on screen without
      // reaching the top. Don't immediately select the preceding scene.
      if (jumpPosition.current === port.scrollTop) return
      jumpPosition.current = undefined
      const y = port.getBoundingClientRect().top + (nav?.offsetHeight ?? 0) + 40
      const nodes = el.querySelectorAll('[data-read-id]')
      for (const node of nodes) {
        const box = node.getBoundingClientRect()
        if (box.bottom <= y) continue
        if (box.top <= y && node.dataset.readId !== latest.current.current)
          latest.current.onRead(node.dataset.readId)
        break
      }
    }
    const scroll = () => {
      frame ??= requestAnimationFrame(track)
    }
    if (latest.current.onRead) port.addEventListener('scroll', scroll, { passive: true })
    return () => {
      observer?.disconnect()
      resize.disconnect()
      port.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
    }
  }, [state, count])
  useLayoutEffect(() => {
    if (!jump || jump === lastJump.current) return
    // On a new page the workspace restores its scroll position in the
    // parent's layout effect. Apply explicit cross-links after that reset.
    const frame = requestAnimationFrame(() => {
      const node = [...root.current.querySelectorAll('[data-read-id]')].find(
        (el) => el.dataset.readId === jump.id
      )
      if (!node) return
      lastJump.current = jump
      reveal(node, 'start')
      jumpPosition.current = scrollPort(node.closest('.dwBody'))?.scrollTop
    })
    return () => cancelAnimationFrame(frame)
  }, [jump])
  return (
    <div className="dwReadingStream" ref={root}>
      {Array.from({ length: count }, (_, i) => {
        const first = i * size
        const visible = !virtual || near.has(i) || (current !== undefined && i === group)
        return (
          <ReadingGroup
            key={i}
            {...{ i, state, visible, virtual }}
            placeholder={state.heights[i] ?? Math.min(size, items.length - first) * estimatedHeight}
          >
            {visible &&
              items.slice(first, first + size).map((item, n) => (
                <div key={item.id} data-read-id={item.id}>
                  {children(item, first + n, state.heights[i])}
                </div>
              ))}
          </ReadingGroup>
        )
      })}
    </div>
  )
}

function ReadingGroup({ i, state, visible, virtual, placeholder, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!visible || !virtual) return
    const el = ref.current
    const measure = () => {
      if (el.offsetHeight) state.heights[i] = el.offsetHeight
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible, virtual, state, i])
  return (
    <div ref={ref} data-group={i} style={visible ? undefined : { height: placeholder }}>
      {children}
    </div>
  )
}

// Open panels are identified by revision + stable object ID, never by list
// position. A collapsed panel need not build its expensive links or forms.
export function ReadingDetails({ memory, id, title, children, className, expanded = false }) {
  const [open, set] = useState(() => memory?.panels?.[id] ?? expanded)
  return (
    <details
      className={className}
      open={open}
      onToggle={(e) => {
        const value = e.currentTarget.open
        if (memory) (memory.panels ??= {})[id] = value
        set(value)
      }}
    >
      <summary>{title}</summary>
      {open && children}
    </details>
  )
}
