import { el, select } from './ui.js'

// Stops are derived from the active perspective. No lookup of hidden world events during a character replay.
export function stops(times: number[], end: number) {
  return [...new Set([0, ...times.filter((t) => t >= 0 && t <= end), end])].sort((a, b) => a - b)
}

export function playback(range: HTMLInputElement, getTimes: () => number[], jump: (at: number) => void) {
  const controls = el('div', 'dwPlayback')
  const key = (title: string, text: string) => {
    const node = el('button', '', text) as HTMLButtonElement
    node.type = 'button'
    node.title = title
    node.setAttribute('aria-label', title)
    return node
  }
  const prev = key('上一时刻', '‹'),
    next = key('下一时刻', '›'),
    toggle = key('播放演进', '▶ 播放')
  const speed = select(
    [
      ['1500', '0.5×'],
      ['750', '1×'],
      ['375', '2×']
    ],
    '750'
  )
  speed.setAttribute('aria-label', '回放速度')
  controls.append(prev, toggle, next, speed)
  let timer: number | undefined
  const end = Number(range.max)
  let timeline: number[] = []
  function sync() {
    prev.disabled = range.valueAsNumber <= 0
    next.disabled = range.valueAsNumber >= end
    toggle.disabled = !end
    const running = timer !== undefined
    toggle.textContent = running ? 'Ⅱ 暂停' : '▶ 播放'
    toggle.title = running ? '暂停演进' : '播放演进'
    toggle.setAttribute('aria-label', toggle.title)
    toggle.setAttribute('aria-pressed', String(running))
  }
  function pause() {
    window.clearTimeout(timer)
    timer = undefined
    sync()
  }
  function seek(t: number) {
    range.value = String(t)
    jump(t)
    if (t === end) pause()
    else sync()
  }
  function schedule() {
    timer = window.setTimeout(() => {
      if (!range.isConnected || document.hidden) {
        pause()
        return
      }
      const t = timeline.find((t) => t > range.valueAsNumber)
      if (t === undefined) {
        pause()
        return
      }
      seek(t)
      if (timer !== undefined) schedule()
    }, Number(speed.value))
    sync()
  }
  toggle.onclick = () => {
    if (timer !== undefined) {
      pause()
      return
    }
    timeline = stops(getTimes(), end)
    if (range.valueAsNumber >= end) seek(0)
    schedule()
  }
  prev.onclick = () => {
    pause()
    seek(
      stops(getTimes(), end)
        .reverse()
        .find((t) => t < range.valueAsNumber) ?? 0
    )
  }
  next.onclick = () => {
    pause()
    seek(stops(getTimes(), end).find((t) => t > range.valueAsNumber) ?? end)
  }
  speed.onchange = () => {
    if (timer !== undefined) {
      pause()
      schedule()
    }
  }
  sync()
  return { controls, pause }
}
