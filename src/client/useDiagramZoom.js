import { useCallback, useLayoutEffect, useRef } from 'react'

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function touches(list) {
  const [a, b] = list
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
    distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  }
}

// The fitted SVG may be smaller than the scrollport and centered by margins.
// Measure its actual bounds on both sides of a zoom, including any wrapping
// of the controls above it. Trackpad panning stays native on both axes.
function anchor(el, move) {
  const svg = el.querySelector('svg')
  const { width, height } = svg.getBoundingClientRect()
  const view = el.getBoundingClientRect()
  // Native scroll cannot go below zero. Give a centered, narrow drawing
  // just enough extra margin to keep the same point under the fingers.
  function gutter(offset, size, viewport) {
    const base = Math.max(0, (viewport - size) / 2)
    const space = Math.max(offset, viewport - size - offset)
    return space > base + 0.5 ? Math.min(viewport / 2, space) + 'px' : ''
  }
  svg.style.marginInline = gutter(move.x - view.left - el.clientLeft - move.u * width, width, el.clientWidth)
  svg.style.marginBlock =
    height >= el.clientHeight
      ? gutter(move.y - view.top - el.clientTop - move.v * height, height, el.clientHeight)
      : ''
  const box = svg.getBoundingClientRect()
  el.scrollBy({
    left: box.left + move.u * box.width - move.x,
    top: box.top + move.v * box.height - move.y,
    behavior: 'instant'
  })
}

export function useDiagramZoom(port, zoom, scale, min = 0.12, max = 6, relative = false) {
  const pending = useRef(null)
  const current = useRef(zoom)
  useLayoutEffect(() => {
    current.current = zoom
    if (!pending.current) {
      const svg = port.current.querySelector('svg')
      svg.style.marginInline = ''
      svg.style.marginBlock = ''
    }
  }, [port, zoom])

  useLayoutEffect(() => {
    const el = port.current
    let frame = 0
    let pinch = null
    let focus = null
    const point = (x, y) => {
      const svg = el.querySelector('svg')
      const box = svg.getBoundingClientRect()
      if (!box.width || !box.height) return
      return {
        u: (x - box.left) / box.width,
        v: (y - box.top) / box.height,
        level:
          pending.current?.level ??
          (current.current || (relative ? 1 : box.width / svg.viewBox.baseVal.width))
      }
    }
    const queue = (origin, factor, x, y) => {
      if (!origin || !Number.isFinite(factor) || factor <= 0) return
      const level = clamp(origin.level * factor, min, max)
      pending.current = { ...origin, x, y, level }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const move = pending.current
        if (!move) return
        if (move.level === current.current) {
          anchor(el, move)
          pending.current = null
        }
        scale(move.level)
      })
    }
    // Chromium and Firefox expose precision-trackpad pinch as Ctrl+wheel.
    // A non-passive listener on this plot alone leaves page zoom elsewhere.
    const wheel = (e) => {
      if (!(e.ctrlKey || e.metaKey) || !e.deltaY) {
        focus = null
        return
      }
      e.preventDefault()
      if (pinch) return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
      const factor = Math.exp(-clamp(e.deltaY * unit, -50, 50) * 0.009)
      const { clientX: x, clientY: y, timeStamp: at } = e
      // Keep a continuous burst anchored in SVG coordinates, even when
      // several wheel packets arrive before a React render. Re-reading a
      // rounded scroll position for every packet accumulates visible drift.
      if (!focus || at - focus.at > 200 || Math.abs(x - focus.x) > 3 || Math.abs(y - focus.y) > 3) {
        const origin = point(x, y)
        if (!origin) return
        focus = { ...origin, x, y, at }
      }
      focus.at = at
      queue(focus, factor, x, y)
      focus.level = pending.current.level
    }
    // Safari sends a cumulative scale from the beginning of the gesture.
    const gesture = (e) => {
      e.preventDefault()
      if (pinch?.touch) return
      focus = null
      if (e.type === 'gestureend') {
        pinch = null
        return
      }
      const r = el.getBoundingClientRect()
      const x = e.clientX || r.left + r.width / 2,
        y = e.clientY || r.top + r.height / 2
      if (e.type === 'gesturestart') pinch = point(x, y)
      else if (pinch) queue(pinch, e.scale, x, y)
    }
    const touch = (e) => {
      if (e.touches.length !== 2 || e.type === 'touchcancel') {
        if (pinch?.touch) pinch = null
        return
      }
      e.preventDefault()
      focus = null
      const { x, y, distance } = touches(e.touches)
      if (!pinch?.touch || e.type === 'touchstart') {
        const origin = point(x, y)
        if (origin && distance) pinch = { ...origin, touch: distance }
      } else queue(pinch, distance / pinch.touch, x, y)
    }
    const events = {
      wheel,
      gesturestart: gesture,
      gesturechange: gesture,
      gestureend: gesture,
      touchstart: touch,
      touchmove: touch,
      touchend: touch,
      touchcancel: touch
    }
    for (const [type, listen] of Object.entries(events)) el.addEventListener(type, listen, { passive: false })
    return () => {
      cancelAnimationFrame(frame)
      pending.current = null
      for (const [type, listen] of Object.entries(events)) el.removeEventListener(type, listen)
    }
  }, [port, scale, min, max, relative])

  // Gesture zoom takes precedence over the plot's normal recentering effect.
  return useCallback(() => {
    const move = pending.current
    if (!move) return false
    anchor(port.current, move)
    // A newer request can be waiting for the next animation frame.
    // Anchor this intermediate size too, without losing that request.
    if (move.level === zoom) pending.current = null
    return true
  }, [port, zoom])
}
