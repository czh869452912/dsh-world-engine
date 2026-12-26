import { Component, useEffect, useRef, useState } from 'react'
import { scrollPort } from './usePagePosition.js'
import { sceneDirectory } from './History.jsx'

// Pages are bound to one immutable save. Publish them together, keeping
// the previous step readable only within the same book, version and task.
export function useScriptDraft(data, send, enabled) {
  const { book, head } = data
  const base = head.base + 1
  const live = enabled && data.liveDraft
  const { task, step } = live || {}
  const rpc = useRef(send)
  const [result, set] = useState(null)
  const [retry, reload] = useState(0)
  useEffect(() => {
    rpc.current = send
  }, [send])
  useEffect(() => {
    if (!task) {
      set(null)
      return
    }
    let active = true
    async function load() {
      const params = { op: 'draftPreview', section: 'script', book, base, task, step }
      let page, offset, names
      const scenes = []
      do {
        const { draft } = await rpc.current({ ...params, offset })
        if (!active) return
        if (!draft) {
          set(null)
          return
        }
        if (!offset) names = draft.names
        scenes.push(...draft.scenes)
        page = draft
        offset = page.next
      } while (offset !== undefined)
      set({ book, base, task, step, names, scenes, total: page.total, paused: page.paused })
    }
    load().catch((error) => {
      if (active) set({ book, base, task, step, error: String(error) })
    })
    return () => {
      active = false
    }
  }, [book, base, task, step, retry])
  const draft = task && result?.book === book && result.base === base && result.task === task ? result : null
  const loading = !!task && draft?.step !== step
  const state = loading ? '更新中' : live?.proposal ? '待审' : draft?.paused ? '已暂停' : '变更中'
  return { draft, state, loading, refresh: () => reload((n) => n + 1) }
}

// Keep canon and the author-only overlay separate. In particular, don't
// provide a synthetic project to the lens, the work editor or citations.
export function scriptReading(p, accepted, draft) {
  const marked = new Map()
  if (!draft?.total) return { timeline: accepted, marked }
  const originals = new Map(accepted.map((row) => [row.beat.id, row]))
  const remaining = new Set()
  const usage = new Map()
  const pageIndex = new Map()
  const timeline = draft.scenes.map((row) => {
    if (typeof row === 'string') {
      remaining.add(row)
      return originals.get(row)
    }
    const { beat, at, info, uses } = row
    const original = originals.get(beat.id)
    remaining.add(beat.id)
    marked.set(beat.id, { change: original ? '改写' : '新增', original, info })
    const steps = new Map()
    for (const { step, w, e, position } of uses ?? []) {
      const lines = steps.get(step) ?? []
      lines.push({ w, e })
      steps.set(step, lines)
      if (position != null) pageIndex.set(e.page, position)
    }
    usage.set(beat.id, steps)
    return { beat, at }
  })
  // Keep a removed scene with its preceding surviving neighbour. The
  // preview shows its original text until the proposal is decided.
  const removed = new Map()
  let previous
  for (const row of accepted) {
    const id = row.beat.id
    if (remaining.has(id)) previous = id
    else {
      marked.set(id, { change: '移除' })
      const list = removed.get(previous) ?? []
      list.push(row)
      removed.set(previous, list)
    }
  }
  const entities = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e]))
  for (const e of draft.names ?? []) entities.set(e.kind + ':' + e.id, e)
  const directory = {
    ...sceneDirectory({ entities: [...entities.values()], beats: timeline.map((r) => r.beat) }),
    usage,
    pageIndex
  }
  return {
    timeline: removed.size
      ? [
          ...(removed.get(undefined) ?? []),
          ...timeline.flatMap((row) => [row, ...(removed.get(row.beat.id) ?? [])])
        ]
      : timeline,
    marked,
    directory
  }
}

// Read the visible line before React changes the DOM. A save can add an
// entire scene above it, or add citations to earlier lines in the same scene.
// Layout effects alone only see the new geometry.
export class ScriptAnchor extends Component {
  getSnapshotBeforeUpdate(previous) {
    if (previous.revision === this.props.revision) return null
    const stream = this.props.container.current?.querySelector('.dwReadingStream')
    const body = stream?.closest('.dwBody')
    const port = scrollPort(body)
    if (!port?.scrollTop || !stream) return null
    const box = port.getBoundingClientRect()
    const start = box.top + (body.querySelector('.dwNavigation')?.offsetHeight ?? 0) + 8
    if (stream.getBoundingClientRect().top > start + 8) return null
    const y = start + (box.bottom - start) * 0.4
    const visible = (node) => {
      const rect = node.getBoundingClientRect()
      return rect.top <= y && rect.bottom > y
    }
    const cards = [...stream.querySelectorAll('[data-read-id]')]
    const card = cards.find(visible)
    if (!card) return null
    const focused = document.activeElement?.closest('details[open]')?.closest('.dwHistoryRow')
    const row =
      focused &&
      card.contains(focused) &&
      focused.getBoundingClientRect().bottom > start &&
      focused.getBoundingClientRect().top < box.bottom
        ? focused
        : card.getBoundingClientRect().top >= start - 1
          ? null
          : [...card.querySelectorAll('.dwHistoryRow,.dwHistoryBoundary,.dwSceneRecord')].find(visible)
    const line = row ?? card
    return { port, stream, line, id: card.dataset.readId, top: line.getBoundingClientRect().top }
  }
  componentDidUpdate(previous, state, snapshot) {
    if (!snapshot) return
    const { port, stream, line, id, top } = snapshot
    // A different virtual reading group may now own the same line.
    const card =
      !line.isConnected && [...stream.querySelectorAll('[data-read-id]')].find((n) => n.dataset.readId === id)
    const anchor = line.isConnected
      ? line
      : card &&
        (line.dataset.stepId
          ? [...card.querySelectorAll('[data-step-id]')].find((n) => n.dataset.stepId === line.dataset.stepId)
          : line.dataset.readId && card)
    if (anchor) port.scrollTop += anchor.getBoundingClientRect().top - top
  }
  render() {
    return this.props.children
  }
}
