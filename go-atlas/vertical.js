// The page surrounding a Go WebView can win the vertical drag. Keep a
// direct tap alternative for long surfaces, without covering the drawing.
export function vertical(el, step) {
  const make = (direction) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = direction < 0 ? '↑' : '↓'
    b.onclick = () => step(direction)
    el.append(b)
    return b
  }
  const up = make(-1)
  const down = make(1)
  return (above, below, title = '图谱', sky = false) => {
    const hidden = !above && !below
    if (el.hidden !== hidden) el.hidden = hidden
    if (el.hidden) return
    const label = (button, title, enabled) => {
      if (button.title !== title) {
        button.title = title
        button.setAttribute('aria-label', title)
      }
      if (button.disabled === enabled) button.disabled = !enabled
    }
    label(up, sky ? '抬高星图仰角' : title + '向上翻', above)
    label(down, sky ? '降低星图仰角' : title + '向下翻', below)
  }
}

export function scrollSteps(port, sync, title, active = () => true) {
  const refresh = () => {
    if (!active()) return
    const h = port.clientHeight
    sync(h > 0 && port.scrollTop > 1, h > 0 && port.scrollTop + h + 1 < port.scrollHeight, title)
  }
  const resize = new ResizeObserver(refresh)
  resize.observe(port)
  const content = new MutationObserver(refresh)
  content.observe(port, { childList: true, subtree: true, characterData: true })
  port.addEventListener('scroll', refresh, { passive: true })
  return (direction) => {
    const head = port.querySelector('thead,.line')?.getBoundingClientRect().height ?? 0
    port.scrollTop += direction * Math.max(40, port.clientHeight - head - 30)
    refresh()
  }
}

export function verticalList(port, el, title) {
  const sync = vertical(el, (direction) => scroll(direction))
  const scroll = scrollSteps(port, sync, title)
}

// SliverFillRemaining grows behind the app bar when Flutter consumes a
// vertical swipe. Keep the original content safe area on this Android
// canvas. Do not compensate keyboard resize, rotation or desktop windows.
export function preserveTop() {
  if (!window.dshCanvas || !/Android/.test(navigator.userAgent)) return
  const sizes = new Map()
  function adjust() {
    const key = [screen.width, screen.height, innerWidth].join('/')
    if (!sizes.has(key)) sizes.set(key, innerHeight)
    const extra = innerHeight - sizes.get(key)
    const overlap = extra > 0 && extra <= 128 && innerHeight <= screen.height + 1 ? extra : 0
    document.documentElement.style.setProperty('--app-overlap', overlap + 'px')
  }
  adjust()
  window.addEventListener('resize', adjust)
}
