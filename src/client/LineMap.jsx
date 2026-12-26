import { sceneConsequences } from '../knowledge/eventScenes.ts'
import { SpatialField } from './SpatialField.jsx'
import { Tracks } from './Tracks.jsx'
import { Network } from './Network.jsx'
import { Futures, futureLayout } from './Futures.jsx'
import { tip } from './NodePreview.jsx'
import { useDiagramZoom } from './useDiagramZoom.js'
import React, { useRef, useState, useEffect, useMemo } from 'react'
import { names } from './Insights.jsx'
const label = { trial: '试演', fork: '分岔', meeting: '交汇', parallel: '共同章节' }
const state = { met: '达成', pending: '等待中', violated: '未满足', unknown: '待核对', dormant: '未激活' }
const eventTip = (e) =>
  tip(
    e.kind + '　T' + e.at,
    e.title,
    e.actor && '人物 · ' + (e.scene?.actor ?? e.recipient ?? e.actor),
    e.detail,
    e.status && e.status !== 'success' ? '未成功' : '',
    Object.entries(e.sets ?? {})
      .map(([k, v]) => k + ' · ' + v)
      .join('　')
  )
const anchorTip = (a) =>
  tip(
    '故事锚点　' + state[a.state],
    a.title,
    a.condition,
    a.when != null ? '达成时刻 T' + a.when : '检查期限 T' + a.end,
    a.evidence && '依据 · ' + a.evidence
  )
const short = (s) => (Array.from(s).length > 8 ? Array.from(s).slice(0, 7).join('') + '…' : s)
const amber = 'var(--accent)',
  ice = 'var(--mark)',
  joint = 'var(--org)'
function geometry(lines, width, active) {
  const nodes = [],
    index = new Map(),
    tracks = [],
    pairs = new Map(),
    joints = []
  // Collapse the pre-story editions into a setting card. Keep every request as
  // an addressable branch parent and preserve the selected revision for reading.
  let low = 0,
    high = 0,
    depth = 0
  lines.forEach((line, i) => {
    let parents = (line.origin?.parents ?? []).map((k) => index.get(k)).filter(Boolean)
    const lane = !i
      ? 0
      : parents.length > 1
        ? ++high
        : parents[0]?.lane < 0
          ? --low
          : parents[0]?.lane > 0
            ? ++high
            : high >= -low
              ? --low
              : ++high
    const start = line.versions.findIndex((v) => v.events || v.cut)
    const setup = line.versions.slice(0, start < 0 ? line.versions.length : start)
    const representative = setup.find((v) => v.request === active) ?? setup.at(-1)
    const visible = representative ? [representative, ...line.versions.slice(setup.length)] : line.versions
    visible.forEach((v, j) => {
      const col = parents.length ? Math.max(...parents.map((n) => n.col)) + 1 : 0
      const node = {
        ...v,
        line,
        lane,
        col,
        i,
        last: j === visible.length - 1,
        setup: v === representative ? setup.length : 0
      }
      depth = Math.max(depth, col)
      nodes.push(node)
      index.set(v.request, node)
      if (node.setup) for (const entry of setup) index.set(entry.request, node)
      for (const parent of parents) tracks.push({ parent, node })
      if (!j && line.origin?.kind === 'parallel') {
        const key = line.origin.event
        if (pairs.has(key)) joints.push([pairs.get(key), node])
        else pairs.set(key, node)
      }
      parents = [node]
    })
  })
  const w = Math.max(540, width, 230 + depth * 172)
  const h = Math.max(lines.length === 1 ? 124 : 292, lines.length * 80 + 48)
  for (const n of nodes) {
    n.x = depth ? 116 + ((w - 255) * n.col) / depth : w * 0.59
    n.y = ((n.lane - low + 0.5) * (h - 40)) / lines.length + 20
  }
  return { w, h, nodes, tracks, joints }
}
function Stream({ from, to, color, highlighted = false }) {
  const dx = to.x - from.x
  const path = (i) =>
    'M' +
    from.x +
    ' ' +
    from.y +
    ' C' +
    (from.x + dx * 0.53) +
    ' ' +
    (from.y + i * 5) +
    ' ' +
    (to.x - dx * 0.53) +
    ' ' +
    (to.y - i * 5) +
    ' ' +
    to.x +
    ' ' +
    to.y
  return (
    <g stroke={color} fill="none" strokeLinecap="round">
      {highlighted && (
        <path
          d={path(0)}
          className="dwLightTrail"
          strokeWidth="6"
          strokeDasharray="1 80"
          stroke="var(--flare)"
        />
      )}
      <path d={path(0)} strokeWidth="11" opacity=".065" />
      {[-4, -2, 2, 4].map((i) => (
        <path key={i} d={path(i)} strokeWidth=".7" opacity=".36" />
      ))}
      <path data-rail={highlighted ? color : undefined} d={path(0)} strokeWidth="2.4" />
      <path className="dwMoving" d={path(0)} stroke="var(--ink)" strokeWidth="1.3" strokeDasharray="11 145" />
    </g>
  )
}
function Braid({ sketch, compact, fold, lines, active, book, choose, locked, compare, design, children }) {
  const [brush, setBrush] = useState(null)
  const canvas = useRef(),
    drag = useRef(),
    [width, resize] = useState(700),
    [zoom, scale] = useState(1)
  const restorePinch = useDiagramZoom(canvas, zoom, scale, 0.65, 2)
  useEffect(() => {
    const ro = new ResizeObserver((entries) => resize(entries[0].contentRect.width))
    ro.observe(canvas.current)
    return () => ro.disconnect()
  }, [])
  const { nodes, tracks, joints, w, h } = useMemo(
    () => geometry(lines, width, active),
    [lines, width, active]
  )
  const focus = nodes.find((n) => n.request === active) ?? nodes[0]
  const future = sketch && futureLayout(sketch, { ...focus, y: Math.max(h, 540) / 2 }, width)
  const height = sketch ? Math.max(h, 540) : h
  const origin = sketch ? { ...focus, y: height / 2 } : focus
  const horizon = sketch ? Math.max(w, future.width) : w
  const trace = new Set([focus.request])
  for (let i = tracks.length - 1; i >= 0; i--)
    if (trace.has(tracks[i].node.request)) trace.add(tracks[i].parent.request)
  const tint = (n) => (trace.has(n.request) ? amber : n.line.origin?.kind === 'meeting' ? joint : ice)
  const center = () => {
    const el = canvas.current
    const follow =
      sketch?.progress &&
      future?.marks
        .filter((m) => m.n.at <= sketch.progress.at && (m.lane === -1 || m.lane === sketch.path))
        .at(-1)
    const mark =
      follow ||
      future?.marks.find((m) => m.n.key === sketch.selected && (m.lane === -1 || m.lane === sketch.path))
    const fits = future && (future.width - focus.x) * zoom < width * 0.84
    const left = !future
      ? focus.x * zoom - el.clientWidth / 2
      : fits
        ? focus.x * zoom - width * 0.19
        : (mark ?? focus).x * zoom - width * 0.45
    const top = (mark?.y ?? origin.y) * zoom - el.clientHeight / 2
    el.scrollTo({ left, top, behavior: future ? 'instant' : 'auto' })
  }
  React.useLayoutEffect(() => {
    if (!restorePinch()) center()
  }, [
    active,
    width,
    restorePinch,
    lines.length,
    !!sketch,
    sketch?.selected,
    !!sketch?.report,
    sketch?.path,
    sketch?.progress?.at
  ])
  const enter = (n) => {
    if (!locked) choose(n)
  }
  return (
    <div className="dwBraid">
      <div className="dwMapHud">
        <span>
          <b>01</b>　
          {sketch
            ? sketch.progress
              ? (sketch.replaying ? '回看推演 · T' : '实时推演 · T') + sketch.progress.at
              : sketch.report
                ? '候选路径'
                : sketch.retrying
                  ? '等待 Agent'
                  : '规划推演'
            : '版本谱系'}
          　<em>{sketch ? 'FORECAST' : 'LINEAGE'}</em>
        </span>
        <div>
          {sketch && !sketch.report && (
            <>
              <button disabled={sketch.busy || !sketch.undo} onClick={sketch.undo}>
                撤销
              </button>
              <button disabled={sketch.busy || !sketch.redo} onClick={sketch.redo}>
                重做
              </button>
            </>
          )}
          {!!sketch?.subset.size && !sketch.report && (
            <>
              <button
                disabled={sketch.busy || sketch.nodes.length === sketch.subset.size}
                onClick={() => {
                  sketch.narrow()
                  fold(false)
                }}
              >
                仅保留选中及前置 · {sketch.subset.size}
              </button>
              <button onClick={() => sketch.boxSelect([])}>取消框选</button>
            </>
          )}
          <button onClick={() => fold(!compact)}>{compact ? '展开详情' : '收起详情'}</button>
          {design && (
            <button className="dwSketchBtn" onClick={design}>
              ＋ 规划推演
            </button>
          )}
          <button aria-label="缩小谱系" onClick={() => scale(Math.max(0.65, zoom - 0.15))}>
            −
          </button>
          <button onClick={() => scale(1)}>{Math.round(zoom * 100)}%</button>
          <button aria-label="放大谱系" onClick={() => scale(Math.min(2, zoom + 0.15))}>
            ＋
          </button>
          <button onClick={center}>◎ 定位</button>
        </div>
      </div>
      <div className="dwLineViewport">
        <SpatialField port={canvas} />
        {brush && (
          <div
            className="dwBrush"
            style={{
              left: Math.min(brush.x, brush.x2) - canvas.current.getBoundingClientRect().left,
              top: Math.min(brush.y, brush.y2) - canvas.current.getBoundingClientRect().top,
              width: Math.abs(brush.x - brush.x2),
              height: Math.abs(brush.y - brush.y2)
            }}
          />
        )}
        <div
          ref={canvas}
          className="dwMapPort"
          data-scale={zoom < 0.9 ? 'far' : zoom > 1.1 ? 'near' : 'normal'}
          tabIndex={0}
          aria-label="拖动浏览版本谱系"
          title="双指滑动平移，捏合缩放。也可按住 Ctrl 滚动"
          onPointerDown={(e) => {
            if (e.target.closest('[role=button],button') || e.button !== 0 || e.pointerType === 'touch')
              return
            const p = e.currentTarget
            p.setPointerCapture(e.pointerId)
            if (e.shiftKey && sketch && !sketch.report && !sketch.busy) {
              setBrush({ x: e.clientX, y: e.clientY, x2: e.clientX, y2: e.clientY })
              return
            }
            drag.current = [p.scrollLeft + e.clientX, p.scrollTop + e.clientY]
          }}
          onPointerUp={(e) => {
            if (!brush || !sketch) return
            const targets = [...e.currentTarget.querySelectorAll('[data-beat-key]')].filter((el) => {
              const r = el.getBoundingClientRect(),
                x = r.left + r.width / 2,
                y = r.top + r.height / 2
              return (brush.x - x) * (e.clientX - x) <= 0 && (brush.y - y) * (e.clientY - y) <= 0
            })
            sketch.boxSelect(targets.map((el) => el.dataset.beatKey))
            setBrush(null)
          }}
          onLostPointerCapture={() => {
            drag.current = null
            setBrush(null)
          }}
          onPointerMove={(e) => {
            if (brush) {
              setBrush({ ...brush, x2: e.clientX, y2: e.clientY })
              return
            }
            if (drag.current) {
              const p = e.currentTarget
              p.scrollLeft = drag.current[0] - e.clientX
              p.scrollTop = drag.current[1] - e.clientY
            }
          }}
        >
          <svg
            role="group"
            aria-label="世界线谱系图"
            onDoubleClick={(e) => {
              if (e.target.closest('button,[role=button]')) return
              if (design) design()
              else if (sketch && !sketch.report) {
                sketch.add()
                fold(false)
              }
            }}
            width={horizon * zoom}
            height={height * zoom}
            viewBox={'0 0 ' + horizon + ' ' + height}
          >
            {Array.from({ length: Math.floor(horizon / 12) }, (_, i) => (
              <path key={i} stroke="var(--rule)" opacity=".4" d={'M' + i * 12 + ' 0 v' + (i % 5 ? 3 : 8)} />
            ))}
            <g transform={'translate(0 ' + (origin.y - focus.y) + ')'} className={sketch ? 'dwPast' : ''}>
              {nodes
                .filter((n) => n.last)
                .map((n) => (
                  <path
                    key={n.request}
                    d={'M0 ' + n.y + ' H' + w}
                    stroke="var(--rule)"
                    opacity=".16"
                    strokeDasharray="2 5"
                  />
                ))}
              <Stream from={{ x: -8, y: nodes[0].y }} to={nodes[0]} color={amber} />
              {tracks.map(({ parent: p, node: n }) => (
                <Stream
                  key={p.request + n.request}
                  from={p}
                  to={n}
                  highlighted={trace.has(n.request)}
                  color={tint(n)}
                />
              ))}
              {joints.map(([a, b]) => (
                <path
                  key={a.request}
                  d={'M' + a.x + ' ' + a.y + ' l-36 0 V' + b.y + ' H' + b.x}
                  fill="none"
                  stroke={joint}
                  strokeDasharray="4 5"
                />
              ))}
              {nodes
                .filter((n) => n.last)
                .map((n) => (
                  <g key={n.request} stroke={tint(n)}>
                    <Stream from={n} to={{ x: n.x + 98, y: n.y }} color={tint(n)} />
                    <path d={'M' + (n.x + 98) + ' ' + n.y + ' l-5 -5 m5 5 l-5 5'} fill="none" />
                  </g>
                ))}
              {nodes.map((n) => {
                const selected = n === focus,
                  color = tint(n)
                const name = n.line.name + ' v' + n.revision + ' · T' + n.time
                if (n.setup)
                  return (
                    <g
                      key={n.request}
                      transform={'translate(' + n.x + ' ' + n.y + ')'}
                      role="button"
                      aria-label={n.line.name + ' · 初始设定 v' + n.revision}
                      aria-pressed={selected}
                      tabIndex={locked ? -1 : 0}
                      style={{ cursor: 'pointer' }}
                      onClick={() => enter(n)}
                      onKeyDown={(e) => {
                        if (['Enter', ' '].includes(e.key)) {
                          e.preventDefault()
                          enter(n)
                        }
                      }}
                      {...tip(
                        n.line.name + ' · 设定版本',
                        'v' + n.revision + ' · ' + n.entities + ' 项设定',
                        '在起点版本中逐版回看'
                      )}
                    >
                      <rect
                        x="-69"
                        y="-30"
                        width="138"
                        height="60"
                        rx="6"
                        fill="var(--card)"
                        stroke={selected ? amber : 'var(--rule)'}
                      />
                      <text textAnchor="middle" y="-6" fontSize="14" fill={color}>
                        {short(n.line.name)} · 设定
                      </text>
                      <text textAnchor="middle" y="15" fontSize="12" fill="var(--mute)">
                        {n.setup} 版 · {n.entities} 项
                      </text>
                    </g>
                  )
                return (
                  <g
                    key={n.request}
                    className="dwPoint"
                    data-current={selected}
                    transform={'translate(' + n.x + ' ' + n.y + ')'}
                    {...tip(
                      (label[n.line.origin?.kind] ?? '起始线') + '　v' + n.revision + ' / T' + n.time,
                      n.line.name,
                      n.label + ' · ' + n.cut + ' 段正文',
                      tracks
                        .filter((t) => t.node === n)
                        .map((t) => '来源　' + t.parent.line.name + ' v' + t.parent.revision)
                        .join('　'),
                      n.line.origin?.note
                    )}
                    aria-label={name}
                    role="button"
                    aria-disabled={locked}
                    aria-pressed={selected}
                    tabIndex={locked ? -1 : 0}
                    onClick={() => enter(n)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        enter(n)
                      }
                    }}
                  >
                    <rect x="-21" y="-32" width="145" height="64" fill="transparent" />
                    {selected && (
                      <>
                        <circle r="27" fill={color} opacity=".11" />
                        <circle
                          className="dwOrbit"
                          r="22"
                          fill="none"
                          stroke={color}
                          strokeDasharray="20 5 3 7"
                        />
                      </>
                    )}
                    <circle
                      className="dwPointRing"
                      r={selected ? 12 : 8}
                      stroke={color}
                      strokeWidth="1.5"
                      fill="var(--card)"
                    />
                    {n.line.origin?.kind === 'meeting' && n.revision === 1 ? (
                      <path d="M0 -6 L6 0 0 6 -6 0 Z" fill={color} />
                    ) : (
                      <circle r={selected ? 6 : 3} fill={color} />
                    )}
                    <text
                      x="18"
                      y="-13"
                      fill={selected ? color : 'var(--ink)'}
                      fontSize="14"
                      fontWeight="650"
                    >
                      {short(n.line.name)}
                    </text>
                    {(zoom >= 0.9 || selected) && (
                      <text x="18" y="21" fill="var(--mute)" fontSize="12">
                        v{n.revision} · T{n.time}
                      </text>
                    )}
                    {zoom > 1.1 && (
                      <text x="18" y="35" fill="var(--mute)" fontSize="10">
                        {n.cut} 段 · {short(n.label)}
                      </text>
                    )}
                    {n.last && (
                      <text x="-19" y="-15" textAnchor="end" fontSize="11" fill={color}>
                        {book === n.line.book ? '创作线' : (label[n.line.origin?.kind] ?? '起始线')}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
            {sketch && (
              <Futures
                sketch={sketch}
                focus={origin}
                layout={future}
                zoom={zoom}
                inspect={() => fold(false)}
              />
            )}
            {design && (
              <g
                className="dwPoint"
                tabIndex={0}
                role="button"
                aria-label="在世界线上添加锚点"
                onClick={design}
                onKeyDown={(e) => {
                  if (['Enter', ' '].includes(e.key)) {
                    e.preventDefault()
                    design()
                  }
                }}
                transform={'translate(' + (focus.x + 109) + ' ' + focus.y + ')'}
              >
                <circle className="dwPointRing" r="12" stroke={amber} fill="var(--card)" />
                <path d="M-6 0 H6 M0 -6 V6" stroke={amber} strokeWidth="2" />
              </g>
            )}
          </svg>
        </div>
      </div>
      <div data-detail={zoom > 1.1 ? 'expanded' : zoom < 0.9 ? 'mini' : 'normal'}>{children}</div>
      {sketch ? (
        <div className="dwSignalKey">
          <span>
            ◉ {focus.line.name} · T{focus.time} 正史
          </span>
          <span>
            ◆{' '}
            {sketch.replaying
              ? '推演回看'
              : sketch.progress
                ? '正在推演'
                : sketch.report
                  ? '候选锚点'
                  : '未来锚点'}
          </span>
          <em>
            {sketch.report
              ? '点选候选路径查看差异'
              : sketch.link
                ? '选择更晚的目标锚点'
                : '拖动调整时刻 · Shift 框选 · 双击添加'}
          </em>
        </div>
      ) : (
        <div className="dwSignalKey">
          <span>◉ 所选路径</span>
          <span>○ 其他分支</span>
          {!!joints.length && <span>┄ 共同章节</span>}
          <span className="dwTimeKey">● 事件　▣ 收信　◆ 锚点</span>
          <em>{locked ? '预览期间锁定版本' : compare ? '选择对方版本' : '点选版本追踪 · 拖动平移'}</em>
        </div>
      )}
    </div>
  )
}
// The version axis is topological. This second ruler uses actual story times,
// including multiple distinct occurrences at one instant.
function Ruler({ ticks, anchors, focus, onFocus, time: cursor }) {
  const points = [...ticks, ...anchors.map((a) => ({ ...a, kind: '锚点', at: a.when ?? a.end }))].sort(
    (a, b) => a.at - b.at
  )
  const groups = new Map()
  for (const p of points) {
    if (!groups.has(p.at)) groups.set(p.at, [])
    groups.get(p.at).push(p)
  }
  if (!points.length) return null
  return (
    <div className="dwRuler" role="group" aria-label="事件和锚点时序">
      {[...groups].map(([time, items]) => (
        <div className="dwMoment" key={time} aria-current={time === cursor ? 'time' : undefined}>
          <span>T{time}</span>
          <div>
            {items.map((p) => (
              <button
                key={p.kind + p.id}
                data-kind={p.kind}
                aria-pressed={p.kind === focus?.kind && focus.id === p.id}
                aria-label={'T' + time + ' ' + p.kind + ' ' + p.title}
                {...(p.kind === '锚点' ? anchorTip(p) : eventTip(p))}
                onClick={() => onFocus(p)}
              >
                {p.kind === '锚点' ? '◆' : p.kind === '收信' ? '▣' : '●'}
                <span className="dwZoomLabel">
                  {p.actor ? (p.scene?.actor ?? p.recipient ?? p.actor) + ' · ' : ''}
                  {short(p.title)}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
export function LineMap({
  initial = {},
  sketch,
  compact,
  fold,
  lines,
  active,
  book,
  choose,
  locked,
  compare,
  projection,
  caption,
  error,
  onFocus,
  focus,
  seek,
  design,
  through,
  time,
  backfill,
  navigate
}) {
  const [entity, track] = useState('')
  const spans = useRef()
  const events = projection?.events ?? [],
    receipts = projection?.receipts ?? [],
    anchors = projection?.anchors ?? []
  const entities = projection?.entities ?? []
  const ticks = [
    ...events.map((e) => ({ ...e, kind: '事件' })),
    ...receipts.map((e) => ({ ...e, kind: '收信' }))
  ]
    .filter((e) => !entity || e.refs.includes(entity))
    .sort((a, b) => a.at - b.at)
  const selectEntity = (ref) => {
    track(ref)
    onFocus(null)
    if (spans.current) spans.current.scrollLeft = 0
  }
  useEffect(() => {
    if (!focus) return
    for (const box of [spans.current, spans.current?.closest('.dwNavMap')?.querySelector('.dwRuler')]) {
      const el = box?.querySelector('[aria-pressed=true]')
      if (el)
        box.scrollLeft +=
          el.getBoundingClientRect().left -
          box.getBoundingClientRect().left -
          box.clientWidth / 2 +
          el.clientWidth / 2
    }
  }, [focus])
  const selected = entities.find((n) => n.ref === entity)
  const [display, show] = useState(initial.network ? 'network' : 'threads')
  const memory = useRef({ focus: initial.focus, pinned: initial.pinned })
  const point = (id) => {
    const item = events.find((e) => e.id === id)
    if (!item) return
    if (entity && !item.refs.includes(entity)) track('')
    onFocus({ ...item, kind: '事件' })
  }
  const setup = projection && !events.length
  const social = setup || display === 'network'
  const projected = {
    through,
    project: {
      entities: entities
        .filter((e) => e.type === 'thread')
        .map((e) => ({ kind: e.type, id: e.ref.slice(7), name: e.title }))
    },
    events: events.map((e) => ({
      ...e,
      fragment: { track: e.track, title: e.title, origin: e.origin },
      informedBy: e.informedBy ?? []
    }))
  }
  return (
    <div className="dwNavMap" data-network={!!(social && !sketch)}>
      <Braid {...{ sketch, compact, fold, lines, active, book, choose, locked, compare, design }}>
        {!sketch && <Ruler {...{ ticks, anchors, focus, onFocus, time }} />}
      </Braid>
      {!sketch && projection && (
        <>
          <div className="dwTrackBar" style={{ marginTop: 10 }}>
            {setup ? (
              <strong>设定阶段 · 尚无剧情事件</strong>
            ) : (
              <>
                <button aria-pressed={!social} onClick={() => show('threads')}>
                  故事线 · {events.length} 件事
                </button>
                <button aria-pressed={social} onClick={() => show('network')}>
                  关系快照 · T{time ?? through}
                </button>
              </>
            )}
            <small>作者视角 · {events.filter((e) => e.offstage).length} 个场外事件</small>
          </div>
          {!social && (
            <Tracks
              head={projected}
              scripted={events.some((e) => e.beats?.length)}
              time={time}
              selected={
                focus?.kind === '事件' && focus.at === time
                  ? focus.id
                  : events.findLast((e) => e.at <= time)?.id
              }
              onChoose={point}
              showEvent={(id) => {
                point(id)
                show('network')
              }}
              select={(track) => point(events.findLast((e) => (e.tracks ?? [e.track]).includes(track)).id)}
            />
          )}
          {social && (
            <Network
              memory={memory.current}
              map={projection.network}
              time={time}
              onTime={(at) => seek?.(at ?? through)}
              caption={caption}
            />
          )}
        </>
      )}
      {!sketch && projection && focus && (
        <EventDetail
          {...{
            focus,
            events,
            entities,
            onFocus,
            point,
            selectEntity,
            through,
            time,
            seek,
            show,
            navigate,
            backfill
          }}
        />
      )}
      <div className="dwTrackBox" hidden={!!sketch}>
        <div className="dwTrackBar">
          <strong>02　实体轨迹</strong>
          <select aria-label="追踪实体" value={entity} onChange={(e) => selectEntity(e.target.value)}>
            <option value="">全部事件和收信</option>
            {entity && !selected && <option value={entity}>{entity} · 此版未出现</option>}
            {entities.map((n) => (
              <option key={n.ref} value={n.ref}>
                {names[n.type] ?? n.type} · {n.title}
              </option>
            ))}
          </select>
        </div>
        {error ? (
          <p role="alert">{error}</p>
        ) : !projection ? (
          <p>读取版本…</p>
        ) : (
          <>
            <div className="dwTickFlow" ref={spans} key={active}>
              {ticks.map((e) => (
                <button
                  aria-pressed={focus?.kind === e.kind && focus.id === e.id}
                  {...eventTip(e)}
                  key={e.kind + e.id}
                  onClick={() => onFocus(e)}
                >
                  <small>
                    T{e.at}　{e.kind}
                  </small>
                  <i />
                  <strong>{e.title}</strong>
                </button>
              ))}
              {!ticks.length && (
                <small>
                  {setup ? '故事开始后可在这里追踪行动和收信。' : '这一版没有相关事件或收信记录。'}
                </small>
              )}
            </div>
            <div className="dwPins">
              <strong>03　故事锚点</strong>
              {anchors.map((a) => (
                <button
                  key={a.id}
                  {...anchorTip(a)}
                  data-state={a.state}
                  aria-pressed={focus?.kind === '锚点' && focus.id === a.id}
                  onClick={() => onFocus({ ...a, kind: '锚点', at: a.when ?? a.end })}
                >
                  ◆ {a.title}　<small>{state[a.state]}</small>
                </button>
              ))}
              {!anchors.length && <small>此版未设置锚点</small>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function EventDetail({
  focus,
  events,
  entities,
  onFocus,
  point,
  selectEntity,
  through,
  time,
  seek,
  show,
  navigate,
  backfill
}) {
  const scene = focus.scene
  const changes = scene ? sceneConsequences(scene, Math.min(time, focus.at)) : []
  const labels = new Map(entities.map((n) => [n.ref, n.title]))
  const links = events.flatMap((e) => {
    const text =
      e.id === (focus.source ?? focus.evidence)
        ? '追溯依据'
        : e.id === focus.origin
          ? '对应场景'
          : e.origin === focus.id
            ? '同期暗线'
            : focus.informedBy?.includes(e.id)
              ? '消息来源'
              : focus.causes?.includes(e.id)
                ? '前因'
                : focus.kind === '事件' && e.informedBy?.includes(focus.id)
                  ? '知情后行动'
                  : focus.kind === '事件' && e.causes?.includes(focus.id)
                    ? '直接影响'
                    : null
    return text ? [{ e, text }] : []
  })
  const places = scene?.credits.filter((c) => c.role === '场地') ?? []
  const subtitle = [
    scene?.tracks?.join(' / ') ?? focus.track,
    scene?.actor ?? focus.recipient,
    ...places.map((c) => c.name),
    focus.status && focus.status !== 'success' ? '未成功' : null
  ]
    .filter(Boolean)
    .join('　·　')
  const moments = scene?.moments ?? []
  const credit = new Map(scene?.credits.map((c) => [c.ref, c]))
  return (
    <div className="dwEvidence" role="region" aria-label="节点详情">
      <button style={{ float: 'right' }} onClick={() => onFocus(null)} aria-label="收起节点详情">
        ×
      </button>
      <small>
        {focus.kind}　T{focus.at}　{subtitle}
      </small>
      <div className="dwEventTitleRow">
        <strong>{focus.title}</strong>
        <div className="dwEventLinks">
          {navigate && moments[0] && (
            <button onClick={() => navigate('production', moments[0].beat)}>阅读剧本 ↗</button>
          )}
          {navigate && focus.kind === '事件' && (
            <button onClick={() => navigate('atlas', focus.id, focus.at)}>在星图定位 ↗</button>
          )}
          {seek && focus.at <= through && (
            <button
              onClick={() => {
                seek(focus.at)
                show('network')
              }}
            >
              查看当时关系
            </button>
          )}
          {seek && focus.at <= through && focus.at !== time && (
            <button onClick={() => seek(focus.at)}>回看 T{focus.at} ↗</button>
          )}
        </div>
      </div>
      <div className="dwEventNarrative">
        <div>
          <p>{focus.condition ?? focus.detail}</p>
          {moments[0]?.end && <p className="dwEventEnding">{moments[0].end}</p>}
          {moments.slice(1).map((m) => (
            <details key={m.beat}>
              <summary>同一事件 · {m.title}</summary>
              <p>{m.action}</p>
              {navigate && <button onClick={() => navigate('production', m.beat)}>阅读这场 ↗</button>}
            </details>
          ))}
          {links.length > 0 && (
            <div className="dwEventLinks">
              {links.map(({ e, text }) => (
                <button key={e.id} onClick={() => point(e.id)}>
                  {text} · T{e.at} {e.title}
                </button>
              ))}
            </div>
          )}
          {focus.offstage && !links.length && <small>场外 · 尚未关联主场景</small>}
        </div>
        <div>
          {scene && (
            <>
              <b>此刻的变化</b>
              {changes.length ? (
                changes.map((text, i) => <p key={i}>{text}</p>)
              ) : (
                <p>未登记状态变化或消息送达。</p>
              )}
            </>
          )}
          {!scene &&
            Object.entries(focus.sets ?? {}).map(([k, v]) => (
              <p key={k}>
                {k} · {String(v)}
              </p>
            ))}
          {!!focus.refs?.length && (
            <div className="dwCredits">
              {focus.refs.map((ref) => {
                const name = labels.get(ref)
                const c = credit.get(ref)
                return (
                  name && (
                    <button key={ref} aria-label={'追踪 ' + name} onClick={() => selectEntity(ref)}>
                      {name}
                      {c ? ' · ' + c.role : ''}
                    </button>
                  )
                )
              })}
            </div>
          )}
        </div>
      </div>
      {focus.kind === '事件' && !moments.length && backfill && backfill(focus)}
    </div>
  )
}
