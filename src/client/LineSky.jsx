import React, { useRef, useEffect, useState } from 'react'
import { field } from '../studio/field.ts'
import { el, hint, btn, title, panel } from '../studio/ui.ts'

// Keep the underlying map mounted, including scroll, focus, and zoom. The
// overlay gets no mutation, composer, or write-target switching callbacks.
export function LineSky({ snapshot, send, book, close, returnTo, cameras }) {
  const dialog = useRef()
  const host = useRef()
  const [data, setData] = useState()
  const [error, fail] = useState('')
  const [query, search] = useState('')
  const { request, time, caption, event } = snapshot
  useEffect(() => {
    const d = dialog.current
    d.showModal()
    let alive = true
    send({ op: 'lineSky', book, request, time }).then(
      (v) => {
        if (alive && v.request === request && v.time === time) setData(v)
      },
      (e) => {
        if (alive) fail(String(e))
      }
    )
    return () => {
      alive = false
      d.close()
    }
  }, [request, time, book])
  useEffect(() => {
    if (!data) return
    const { entries, catalog } = data
    const key = JSON.stringify([request, time, event])
    if (!cameras.has(key)) cameras.set(key, { sky: true, selected: event })
    const camera = cameras.get(key)
    const side = panel()
    function locate(entry, restore = false) {
      sky.show(entry, restore)
      if (!entry) return
      camera.selected = entry.event.id
      side.replaceChildren(
        hint('事件　/　T' + entry.at),
        title(entry.name),
        el('p', 'prose', entry.text),
        btn('在剧情谱系定位 ↗', () => returnTo(entry.event.id, entry.at))
      )
    }
    const sky = field(entries, camera, locate, undefined, undefined, undefined, undefined, catalog, query)
    locate(entries.find((e) => e.event.id === camera.selected) ?? entries.at(-1), true)
    host.current.replaceChildren(sky.root, el('div', 'dwInspector', sky.tray, side))
    return sky.dispose
  }, [data, query])
  return (
    <dialog
      className="dwLineSky"
      ref={dialog}
      aria-label="路线星图"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="dwLineTop">
        <strong>
          {caption}　·　T{time}　<small>只读星图</small>
        </strong>
        <button onClick={close}>返回剧情谱系</button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>正在读取所选版本…</p>
      ) : (
        <div className="atlas">
          <input
            type="search"
            aria-label="定位路线中的对象"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="搜索人物、事件或物品"
          />
          <div className="cols dwMapGrid" ref={host} />
        </div>
      )}
    </dialog>
  )
}
