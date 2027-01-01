import React, { useRef, useState } from 'react'
import { tip } from './NodePreview.jsx'
const states = {
  met: '已达成',
  violated: '未满足',
  dormant: '前置未发生',
  pending: '等待中',
  unknown: '待核对'
}
const strengths = { guided: '引导', preferred: '偏好', exploratory: '探索', locked: '锁定' }
const colors = ['var(--mark)', 'var(--gold)', 'var(--org)', 'var(--blue)']
const curve = (a, b) =>
  'M' +
  a.x +
  ' ' +
  a.y +
  ' C' +
  (a.x + (b.x - a.x) * 0.48) +
  ' ' +
  a.y +
  ' ' +
  (b.x - (b.x - a.x) * 0.48) +
  ' ' +
  b.y +
  ' ' +
  b.x +
  ' ' +
  b.y
export function futureLayout(sketch, focus, width) {
  const paths = sketch.report?.paths ?? []
  // Group simultaneous non-anchor outcomes into one inspectable event stop.
  const targets = new Set(sketch.nodes.map((n) => 'beat-' + n.key))
  const extra = new Set(paths.flatMap((p) => p.events.filter((e) => !targets.has(e.id)).map((e) => e.at)))
  const rows = [
    ...sketch.nodes,
    ...[...extra].map((at) => ({ at, key: 'events-' + at, automatic: true }))
  ].sort((a, b) => a.at - b.at)
  const split = sketch.report?.firstDifference ?? Infinity
  const end = Math.max(focus.time, ...rows.map((n) => n.at))
  const gap = Math.max(166, Math.min(260, (width * 0.79 - 118) / (rows.length + 1)))
  const marks = []
  let x = focus.x + gap
  for (const n of rows) {
    const common =
      n.at < split &&
      paths.every(
        (p) =>
          p.anchors.find((a) => a.id === 'goal-' + n.key)?.state ===
          paths[0].anchors.find((a) => a.id === 'goal-' + n.key)?.state
      )
    const lanes = common || !paths.length ? [-1] : paths.map((_, i) => i)
    for (const lane of lanes) {
      const path = paths[lane < 0 ? 0 : lane]
      const outcomes = n.automatic ? path.events.filter((e) => e.at === n.at && !targets.has(e.id)) : []
      const hit = path?.anchors.find((a) => a.id === 'goal-' + n.key)
      marks.push({
        n,
        x,
        y: focus.y + (lane < 0 ? 0 : (lane - (paths.length - 1) / 2) * 118),
        lane,
        path,
        hit,
        outcomes
      })
    }
    x += gap
  }
  // Divergent actions may exist even when every authored checkpoint matches.
  const tails = paths.map((path, i) => ({
    path,
    x: x + 6,
    y: focus.y + (i - (paths.length - 1) / 2) * 118,
    lane: i
  }))
  return { marks, tails, end, gap, x, width: x + 135 }
}
export function Futures({ layout, sketch: s, focus, zoom, inspect }) {
  const { marks, tails, gap } = layout
  const [drag, setDrag] = useState(null)
  const ref = useRef()
  const quick = (key, from) => {
    s.pick(key, from)
    inspect()
  }
  const previous = (m) => {
    const before = marks.filter((p) => p.x < m.x && (p.lane === m.lane || p.lane === -1))
    return before.at(-1) ?? focus
  }
  const color = (m) => (m.lane < 0 ? 'var(--mark)' : colors[m.lane])
  const shared = marks.filter(
    (m) =>
      m.lane === 0 &&
      !m.n.automatic &&
      tails.length > 1 &&
      tails.every(
        ({ path }) => path.valid && path.anchors.some((a) => a.id === 'goal-' + m.n.key && a.state === 'met')
      )
  )
  return (
    <g className="dwForward">
      <path
        d={'M' + (focus.x + 80) + ' 10V' + (focus.y * 2 - 10)}
        stroke="var(--accent)"
        strokeDasharray="2 5"
        opacity=".45"
      />
      {[...marks, ...tails].map((m, i) => {
        const prev = previous(m)
        const reached = !s.progress || (m.n && m.n.at <= s.progress.at)
        const active = reached && (m.lane === -1 || m.lane === s.path)
        const d = curve(prev, m)
        return (
          <g key={i} fill="none" stroke={color(m)} opacity={active ? 1 : reached ? 0.66 : 0.34}>
            <path data-rail={active ? color(m) : undefined} d={d} strokeWidth="13" opacity=".08" />
            <path d={d} strokeWidth="5" opacity=".15" />
            <path
              d={d}
              strokeWidth={active ? 2.5 : 1.5}
              pathLength="1"
              className={s.progress && reached ? 'dwDraw' : ''}
              strokeDasharray={s.report && reached ? '' : '0.03 0.025'}
            />
            {active && (
              <path className="dwMoving" d={d} stroke="var(--ink)" strokeDasharray="3 110" strokeWidth="2" />
            )}
          </g>
        )
      })}
      {shared.map((m) => (
        <g key={'shared-' + m.n.key} pointerEvents="none" fill="var(--gold)">
          <path
            d={'M' + (m.x + 73) + ' ' + m.y + 'v' + 118 * (tails.length - 1)}
            fill="none"
            stroke="currentColor"
            strokeDasharray="4 5"
          />
          <text x={m.x} y={m.y + 65} fontSize="12" textAnchor="middle">
            ◆ 共同结果
          </text>
        </g>
      ))}
      {!s.report &&
        marks.map((m, i) => {
          const from = marks.find((p) => p.n.key === m.n.parent)
          if (!from) return null
          const h = focus.y - 86 - (i % 3) * 16
          return (
            <g key={m.n.key} stroke="var(--accent)" fill="none">
              <path
                d={
                  'M' +
                  from.x +
                  ' ' +
                  (from.y - 41) +
                  ' C' +
                  from.x +
                  ' ' +
                  h +
                  ' ' +
                  m.x +
                  ' ' +
                  h +
                  ' ' +
                  m.x +
                  ' ' +
                  (m.y - 41)
                }
              />
              <path d={'M' + (m.x - 4) + ' ' + (m.y - 49) + 'l4 8 4 -8'} />
            </g>
          )
        })}
      {marks.map((m) => {
        const { n, lane, hit } = m
        if (n.automatic) {
          if (!m.outcomes.length) return null
          const title = m.outcomes[0].title
          return (
            <foreignObject key={n.key + lane} x={m.x - 75} y={m.y - 45} width="150" height="90">
              <button
                className="dwBeat dwStop"
                style={{ color: color(m) }}
                onClick={() => {
                  if (lane >= 0) s.show(lane)
                  inspect()
                }}
                {...tip(
                  '推演事件　T' + n.at,
                  title,
                  ...m.outcomes.map((e) =>
                    [e.actor, e.title, e.status === 'success' ? '成功' : '未成功'].filter(Boolean).join(' · ')
                  )
                )}
              >
                <strong>{title}</strong>
                <i />
                <span>
                  T{n.at}　{m.outcomes.length > 1 ? m.outcomes.length + ' 件事' : '事件'}
                </span>
              </button>
            </foreignObject>
          )
        }
        const chosen =
          (s.progress ? n.at === s.progress.at : n.key === s.selected) && (lane === -1 || lane === s.path)
        const parent =
          s.nodes.find((p) => p.key === n.parent)?.title ?? s.events.find((e) => e.id === n.after)?.title
        const event = m.path?.events.find((e) => e.id === 'beat-' + n.key)
        const name = n.title || '未命名锚点'
        const shift = drag?.key === n.key ? drag.delta : 0
        return (
          <g
            key={n.key + lane}
            transform={'translate(' + (m.x + shift) + ' ' + m.y + ')'}
            style={{ color: color(m) }}
          >
            {chosen && (
              <>
                <circle
                  r="25"
                  stroke="currentColor"
                  fill="none"
                  strokeDasharray="15 5 2 3"
                  className="dwOrbit"
                />
                <circle r="35" stroke="currentColor" strokeWidth="8" opacity=".08" fill="none" />
              </>
            )}
            <foreignObject x="-79" y="-46" width="158" height="101">
              <button
                className="dwBeat"
                data-beat-key={n.key}
                data-included={s.subset.has(n.key)}
                disabled={s.busy}
                aria-label={s.report ? (lane < 0 ? '共同节点' : m.path.id) + ' ' + name : '选择锚点 ' + name}
                data-hit={hit?.state ?? (s.progress ? 'waiting' : undefined)}
                aria-pressed={chosen}
                {...tip(
                  (lane < 0 ? '规划锚点' : m.path.id) + '　T' + n.at,
                  name,
                  (n.actor ?? '人物不限') + ' · ' + strengths[n.strength],
                  parent && '前置 · ' + parent,
                  hit && states[hit.state],
                  event?.title
                )}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const key = e.dataTransfer.getData('application/x-world-node')
                  if (key && !s.report) quick(n.key, key)
                }}
                onPointerDown={(e) => {
                  if (s.report || s.link || e.button !== 0) return
                  ref.current = { x: e.clientX, key: n.key }
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  if (ref.current?.key === n.key && e.buttons)
                    setDrag({ key: n.key, delta: (e.clientX - ref.current.x) / zoom })
                }}
                onPointerCancel={() => {
                  ref.current = null
                  setDrag(null)
                }}
                onPointerUp={(e) => {
                  if (ref.current?.key === n.key) {
                    const delta = Math.round((e.clientX - ref.current.x) / (zoom * gap))
                    ref.current = null
                    setDrag(null)
                    if (delta) s.move(n.key, delta)
                  }
                }}
                onClick={(e) => {
                  if (e.shiftKey && !s.report) {
                    s.boxSelect(
                      s.subset.has(n.key) ? [...s.subset].filter((k) => k !== n.key) : [...s.subset, n.key]
                    )
                    return
                  }
                  if (lane >= 0) s.show(lane)
                  quick(n.key)
                }}
              >
                <strong>{name}</strong>
                <i />
                <span>
                  T{n.at}　
                  {hit ? states[hit.state] : s.progress ? '待推演' : n.actor || strengths[n.strength]}
                </span>
              </button>
            </foreignObject>
            {!s.report && (
              <foreignObject x="-42" y="55" width="84" height="32">
                <button
                  className="dwConnect"
                  disabled={s.busy}
                  aria-pressed={s.link === n.key}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('application/x-world-node', n.key)}
                  aria-label={'从' + name + '连线'}
                  onClick={() => s.connect(s.link === n.key ? null : n.key)}
                >
                  {s.link === n.key ? '取消' : '连线 ↗'}
                </button>
              </foreignObject>
            )}
          </g>
        )
      })}
      {tails.map(({ path: p, lane: i, x, y }) => (
        <foreignObject x={x - 70} y={y - 28} width="164" height="62" key={p.id}>
          <button
            className="dwOutcome"
            style={{ color: colors[i] }}
            aria-pressed={i === s.path}
            {...tip(
              '候选路径　' + (i + 1),
              p.id,
              s.replaying
                ? '回看至 T' + s.progress.at
                : s.progress
                  ? '正在推演至 T' + s.progress.until
                  : p.valid
                    ? '校验通过'
                    : '校验受阻',
              ...p.events.slice(-4).map((e) => 'T' + e.at + ' · ' + e.title)
            )}
            onClick={() => {
              s.show(i)
              inspect()
            }}
          >
            <b>{p.id}</b>
            <span>
              {s.progress
                ? 'T' + s.progress.at + ' · ' + p.totalEvents + ' 件事'
                : p.anchors.filter((a) => a.state === 'met').length + ' / ' + p.anchors.length + ' 达成'}
            </span>
          </button>
        </foreignObject>
      ))}
      {!s.report && (
        <foreignObject x={layout.x - 63} y={focus.y - 22} width="130" height="46">
          <button
            disabled={s.busy || s.nodes.length >= 16}
            className="dwConnect"
            onClick={() => {
              s.add()
              inspect()
            }}
          >
            ＋ 添加锚点
          </button>
        </foreignObject>
      )}
    </g>
  )
}
