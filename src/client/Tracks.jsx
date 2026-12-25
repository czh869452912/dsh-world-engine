import { trackNames } from './story.js'
import { usePageState } from './usePagePosition.js'
import React, { useRef, useState, useLayoutEffect } from 'react'
import { storyTracks } from '../project/threads.ts'

const palette = ['var(--accent)', 'var(--mark)', 'var(--org)', 'var(--gold)', 'var(--rose)', 'var(--blue)']

export function Tracks({
  head,
  showEvent,
  compact = false,
  scripted = false,
  track = '',
  select,
  selected,
  onChoose,
  time,
  memory
}) {
  const [cursor, set] = usePageState(memory, 'cursor', null)
  const root = useRef(null)
  const [columns, resize] = useState(6)
  useLayoutEffect(() => {
    if (!root.current) return
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.max(2, Math.floor(entry.contentRect.width / 28)))
    )
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [!!head.events.length])
  const trackName = trackNames(head.project)
  const label = (id) => (scripted && id === '正文' ? '明线' : trackName(id))
  const tracks = head.project.passages && storyTracks(head)
  const title = (e) =>
    tracks?.beats?.get(e.id)?.[0]?.title || e.title || e.fragment?.title || e.decision?.rule || e.id
  const keys = (e) => (tracks ? tracks.lanes(e) : (e.tracks ?? [e.track]))
  const lane = (e) => (keys(e).includes(track) ? track : keys(e)[0])
  const groups = new Map()
  for (const e of head.events) {
    for (const key of keys(e)) {
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(e)
    }
  }
  const all = [...groups].sort((a, b) => b[1].at(-1).at - a[1].at(-1).at)
  const events = groups.get(track) ?? head.events
  const focus =
    events.find((e) => e.id === (onChoose ? selected : cursor)) ??
    events.find((e) => e.id === selected) ??
    (time == null ? events.at(-1) : events.findLast((e) => e.at <= time))
  const choose = (e) => (onChoose ? onChoose(e.id) : set(e.id))
  if (!focus)
    return events.length && time != null ? (
      <div className="dwTrackBar">
        <small>T{time} · 此时尚无剧情事件</small>
        <button onClick={() => choose(events[0])}>首个事件 · T{events[0].at} ›</button>
      </div>
    ) : null
  const current = events.indexOf(focus)
  const rows = compact ? all.slice(0, 4) : all
  if (compact && !rows.some(([key]) => key === lane(focus))) rows[3] = [lane(focus), groups.get(lane(focus))]
  const through = Math.max(1, head.through)
  const steps = Math.min(columns - 1, through)
  const slot = (e) => Math.round((e.at / through) * steps)
  const position = (e) => (100 * slot(e)) / steps + '%'
  const sources = new Set([...focus.causes, ...focus.informedBy])
  if (focus.fragment?.origin) sources.add(focus.fragment.origin)
  for (const e of head.events) if (e.fragment?.origin === focus.id) sources.add(e.id)
  const pins = []
  const lanes = rows.map(([key, list], i) => {
    const buckets = new Map()
    for (const e of list) {
      const x = slot(e)
      if (!buckets.has(x)) buckets.set(x, [])
      buckets.get(x).push(e)
      if (sources.has(e.id)) pins.push([x, i])
    }
    return { key, list, buckets }
  })
  const from = rows.findIndex(([key]) => key === lane(focus))
  return (
    <section className="dwChart" aria-label="故事脉络">
      <div className="dwFlex">
        <strong>故事脉络</strong>
        <small>
          {all.length} 条线 · {head.events.length} 个事件
        </small>
      </div>
      <div className="dwScope">
        <div className="dwMeasure" ref={root}>
          <div className="dwNeedle" style={{ left: position(focus) }} />
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${steps} ${rows.length}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {pins.map(([x, i], j) => {
              const mid = x === slot(focus) ? x + (x === steps ? -0.55 : 0.55) : (x + slot(focus)) / 2
              return (
                <path
                  key={j}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  stroke="var(--cursor)"
                  strokeWidth="1.6"
                  d={`M${x} ${i + 0.5} C${mid} ${i + 0.5} ${mid} ${from + 0.5} ${slot(focus)} ${from + 0.5}`}
                />
              )
            })}
          </svg>
        </div>
        {lanes.map(({ key, list, buckets }, i) => (
          <div className="dwLane" key={key} style={{ '--lane': palette[i % palette.length] }}>
            <button
              className="dwLaneTitle"
              aria-pressed={track === key}
              title={'筛选故事线 · ' + label(key)}
              onClick={() => select(key)}
            >
              {label(key)}
            </button>
            <div className="dwRail">
              {[...buckets].map(([x, items]) => {
                const active = items.includes(focus)
                const next = active ? items[(items.indexOf(focus) + 1) % items.length] : items.at(-1)
                const text =
                  label(key) +
                  ' T' +
                  next.at +
                  ' ' +
                  title(next) +
                  (items.length > 1 ? ' · 循环查看 ' + items.length + ' 个事件' : '')
                return (
                  <button
                    key={x}
                    className="dwPoint"
                    title={text}
                    aria-label={text}
                    aria-pressed={active}
                    disabled={!!track && key !== track}
                    style={{ left: position(next) }}
                    onClick={() => choose(next)}
                  >
                    <i className={items.some((e) => sources.has(e.id)) ? 'dwSource' : ''}>
                      {items.length > 1 ? items.length : ''}
                    </i>
                  </button>
                )
              })}
            </div>
            <small>{list.length}</small>
          </div>
        ))}
      </div>
      <div className="dwScale">
        <span>T0</span>
        {head.through > 1 && (
          <span style={{ left: position({ at: Math.floor(head.through / 2) }) }}>
            T{Math.floor(head.through / 2)}
          </span>
        )}
        {head.through > 0 && <span>T{head.through}</span>}
      </div>
      <div className="dwTransport">
        <button aria-label="上一事件" disabled={current === 0} onClick={() => choose(events[current - 1])}>
          ‹
        </button>
        <button
          className="dwReadout"
          data-return-key="readout"
          aria-live="polite"
          onClick={() => showEvent(focus.id)}
        >
          <b>T{focus.at}</b>
          <span>{title(focus)}</span>↗
        </button>
        <button
          aria-label="下一事件"
          disabled={current === events.length - 1}
          onClick={() => choose(events[current + 1])}
        >
          ›
        </button>
      </div>
    </section>
  )
}
