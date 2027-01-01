import { unitTitle } from '../project/chronology.ts'
import { sourceId } from '../project/sourceIndex.ts'
import React, { useLayoutEffect, useRef } from 'react'
import { viewCards, perspectiveNames } from '../project/preferences.ts'
import { assessDelivery } from '../project/delivery.ts'
import { ReadingTools } from './Manuscript.jsx'
import { downloadWork } from './workDownload.js'
import { reveal } from './usePagePosition.js'

// The original paragraph ledger and independent novel volumes retain
// separate identities. Switching the default reader never copies content.
export function VolumeChoice({ head, settings, id, choose, disabled }) {
  const items = new Map(head.project.works?.filter((w) => w.prose).map((w) => [w.id, w.title]))
  if (!items.has('main') && head.project.passages.length) items.set('main', '原手稿')
  for (const view of viewCards(settings)) {
    if (!items.has(view.work)) items.set(view.work, view.title ?? perspectiveNames[view.perspective])
  }
  if (!items.size || (items.size === 1 && id === 'main')) return null
  return (
    <div className="dwVolumeChoice">
      <span className="dwReadCode" aria-hidden="true">
        POV
      </span>
      <select
        aria-label="切换手稿视角"
        value={id}
        disabled={disabled}
        onChange={(e) => choose(e.target.value)}
      >
        {[...items].map(([key, title]) => (
          <option key={key} value={key}>
            {title}
            {key === (settings?.primary ?? 'main') ? ' · 主稿' : ''}
          </option>
        ))}
      </select>
    </div>
  )
}

export function ViewReader({
  id,
  head,
  settings,
  action,
  go,
  selection,
  preferences,
  size,
  resize,
  reading,
  read
}) {
  const root = useRef(null)
  const w = head.project.works?.find((w) => w.id === id && w.prose)
  const v = viewCards(settings).find((v) => v.work === id)
  const units = w?.units ?? []
  const beats = new Map(head.project.beats?.map((b) => [b.id, b]))
  const events = new Map(head.events.map((e) => [e.id, e.at]))
  const time = (u) => {
    const at =
      u.at ??
      Math.max(
        ...u.beats.flatMap((id) => (beats.get(id)?.sources ?? []).map((s) => events.get(sourceId(s)) ?? -1))
      )
    return at < 0 ? '' : 'T' + at + (u.tellingAt != null ? ' · 叙述 T' + u.tellingAt : '')
  }
  const focus = selection?.unit ?? units.find((u) => u.beats.includes(selection?.beat))?.id
  const pos = units.findIndex((u) => u.id === focus)
  useLayoutEffect(() => {
    if (pos >= 0) {
      const frame = requestAnimationFrame(() =>
        reveal(root.current?.querySelector('[data-volume-position="' + pos + '"]'), 'start')
      )
      return () => cancelAnimationFrame(frame)
    }
  }, [id, pos])
  if (!w || !units.some((u) => u.result))
    return (
      <div className="dwScene">
        <h3>{w?.title ?? v?.title ?? '视角手稿'}</h3>
        <p>当前视角还没有已采纳的正文。</p>
        <button onClick={preferences}>查看跟随范围</button>
      </div>
    )
  const delivery = assessDelivery(w)
  return (
    <section ref={root} className="dwVolumeReader" aria-label="视角手稿">
      <div className="line">
        <ReadingTools {...{ size, resize, reading, read }} />
        {!reading && (
          <button onClick={() => downloadWork(action, head, w.id, w.title, !delivery.complete)}>
            导出本稿
          </button>
        )}
      </div>
      <h2>{w.title}</h2>
      {units.map((u, i) => (
        <article key={u.id} data-volume-position={i}>
          {!reading && (
            <header>
              <small>
                第 {i + 1} 场　{time(u)}　{unitTitle(u, beats)}
              </small>
              <button
                data-return-key={'volume-' + u.id}
                onClick={() =>
                  go('production', u.beats[0], { selection: { work: id, unit: u.id, beat: u.beats[0] } })
                }
              >
                取材 ↗
              </button>
            </header>
          )}
          {u.result?.draft && <small>阶段稿</small>}
          {u.result?.blocks?.map(({ text }, j) => (
            <p key={j} style={{ fontSize: size }}>
              {text}
            </p>
          )) ?? <small>待写</small>}
        </article>
      ))}
    </section>
  )
}
