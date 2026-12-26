import React, { useMemo, useEffect, useRef, useState } from 'react'
import { arrange } from './network.js'
import { groupLayout, kindOf, relationKind } from './clusters.js'
import { wireLabels, wireRoutes } from './freeRoutes.js'
import { symbols, tones, short, activate } from './networkMarks.js'
import { WireKey, toneOf, titleOf } from './WireKey.jsx'
import { useDiagramZoom } from './useDiagramZoom.js'

export function Field({
  nodes,
  edges,
  center,
  delta,
  select,
  card,
  pick,
  edge,
  zoom,
  scale,
  memory,
  groups,
  dense
}) {
  const layout = useRef(memory?.layout),
    port = useRef(null),
    pan = useRef(memory?.pan)
  const drag = useRef()
  const restorePinch = useDiagramZoom(port, zoom, scale, dense ? 0.12 : 0.6, dense ? 6 : 10, !dense)
  const [compact, narrow] = useState(memory?.layout?.compact ?? false)
  React.useLayoutEffect(() => {
    const el = port.current
    const size = () => narrow(el.clientWidth < 480)
    size()
    const watcher = new ResizeObserver(size)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [])
  const field = useMemo(
    () =>
      groups
        ? groupLayout(groups, compact)
        : arrange(
            nodes,
            edges,
            center,
            layout.current?.center === center && !layout.current.grouped && layout.current.compact === compact
              ? layout.current.positions
              : null,
            compact
          ),
    [nodes, edges, center, compact, groups]
  )
  const [hover, highlight] = useState('')
  const routes = useMemo(() => wireRoutes(field, edges), [field, edges])
  const wires = useMemo(
    () =>
      edges.map((e) => ({
        edge: e,
        kind: relationKind(e),
        a: field.nodes.get(e.from),
        b: field.nodes.get(e.to),
        route: routes.get(e.key)
      })),
    [field, edges, routes]
  )
  const [accent, emphasize] = useState(memory?.freeAccent ?? '')
  const [probe, trace] = useState('')
  const light = field.nodes.has(hover) ? hover : ''
  const reading = !light && wires.find((w) => w.edge.key === probe)
  const selected = wires.find((w) => w.edge.key === edge)
  const category = useMemo(
    () => (dense && !selected ? wires.filter((w) => w.kind === accent) : []),
    [wires, accent, dense, selected]
  )
  const focused = useMemo(() => {
    if (reading) return [reading]
    if (light)
      return (category.length ? category : wires).filter((w) => w.a.ref === light || w.b.ref === light)
    return selected ? [selected] : category
  }, [reading, light, wires, category, selected])
  const lit = new Set(focused.flatMap((w) => [w.a.ref, w.b.ref]))
  if (light) lit.add(light)
  const bright = new Set(focused)
  const labels = useMemo(() => {
    if (field.center && compact) return new Map()
    if (!focused.length && edges.length > 6 && !field.center && !dense) return new Map()
    return wireLabels(field, focused.length ? focused : wires, !!focused.length)
  }, [wires, focused, dense, field, compact, edges])
  const { w, h } = field
  useEffect(() => {
    layout.current = {
      center,
      compact,
      grouped: !!groups,
      positions: new Map([...field.nodes].map(([k, p]) => [k, { x: p.x / w, y: p.y / h }]))
    }
    if (memory) memory.layout = layout.current
  }, [field, memory])
  React.useLayoutEffect(() => {
    const el = port.current
    if (restorePinch()) return
    const { x, y } = (zoom || dense) && pan.current?.center === center ? pan.current : { x: 0.5, y: 0.5 }
    el.scrollLeft = x * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = y * el.scrollHeight - el.clientHeight / 2
    if (!zoom && !dense) {
      pan.current = null
      if (memory) memory.pan = null
    }
  }, [zoom, center, w, h, dense, restorePinch])
  return (
    <>
      {dense && (
        <WireKey
          count={nodes.length}
          selected={category.length ? accent : ''}
          actual={edges.filter((e) => !e.hint).length}
          wires={wires}
          mark={(value) => {
            if (memory) memory.freeAccent = value
            emphasize(value)
            if (edge) pick('')
          }}
        >
          点图例高亮 · 悬停看关系 · 点线看沿革
        </WireKey>
      )}
      <div className="dwFreeStage">
        <div
          className="dwNetField"
          ref={port}
          onScroll={({ currentTarget: el }) => {
            if (!zoom && !dense) return
            pan.current = {
              center,
              x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
              y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight
            }
            if (memory) memory.pan = pan.current
          }}
          data-zoom={!!zoom || dense}
          data-star={!!field.center}
          onPointerDown={(e) => {
            if (e.button || e.pointerType === 'touch' || e.target.closest('[role=button]')) return
            const p = e.currentTarget
            p.setPointerCapture(e.pointerId)
            drag.current = [p.scrollLeft + e.clientX, p.scrollTop + e.clientY]
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              e.currentTarget.scrollLeft = drag.current[0] - e.clientX
              e.currentTarget.scrollTop = drag.current[1] - e.clientY
            }
          }}
        >
          <svg
            aria-label="实体关系图"
            viewBox={'0 0 ' + w + ' ' + h}
            style={{
              width: dense
                ? zoom
                  ? w * zoom + 'px'
                  : 'clamp(' +
                    w * 0.78 +
                    'px,min(100%,calc(var(--field-limit) * ' +
                    w / h +
                    ')),' +
                    w * 1.24 +
                    'px)'
                : field.center
                  ? 'min(' + (zoom || 1) * 100 + '%, ' + w * (zoom || 1) + 'px)'
                  : 'min(' +
                    (zoom || 1) * 100 +
                    '%, calc(var(--field-limit) * ' +
                    (w / h) * (zoom || 1) +
                    '))'
            }}
          >
            {field.frames?.map(({ hub, left, top, width, height, small }, i) => (
              <g
                aria-hidden="true"
                key={hub}
                transform={'translate(' + (left + 5) + ' ' + (top + 5) + ')'}
                pointerEvents="none"
              >
                <rect width={width - 10} height={height - 10} stroke="var(--edge)" fill="var(--wash)" />
                <path
                  d={'M0 12V0H12M' + (width - 22) + ' ' + (height - 10) + 'h12v-12'}
                  fill="none"
                  stroke="var(--org)"
                  strokeWidth={2}
                />
                {!small && (
                  <text
                    x={(width - 10) / 2}
                    y="20"
                    textAnchor="middle"
                    fill="var(--org)"
                    fontSize="11"
                    fontFamily="var(--mono)"
                  >
                    SECTOR / {String(i + 1).padStart(2, '0')}
                  </text>
                )}
              </g>
            ))}
            {wires.map((wire) => {
              const {
                edge: e,
                route: { path },
                kind,
                a,
                b
              } = wire
              const active = bright.has(wire)
              const hot = delta.changed.has(e.key)
              const color = dense
                ? toneOf(kind)
                : hot
                  ? 'var(--accent)'
                  : e.hint
                    ? 'var(--rule)'
                    : 'var(--mark)'
              const cross = groups && (!a.cluster || a.cluster !== b.cluster)
              const opacity = active
                ? 1
                : lit.size
                  ? 0.12
                  : e.hint
                    ? dense
                      ? 0.34
                      : 0.6
                    : cross
                      ? 0.46
                      : dense
                        ? 0.8
                        : 1
              const title = titleOf(wire)
              return (
                <g
                  key={e.key}
                  className="dwFreeWire"
                  data-kind={kind}
                  data-emphasis={active}
                  {...activate(() => pick(e.key))}
                  aria-pressed={edge === e.key}
                  aria-label={title}
                  onMouseEnter={() => trace(e.key)}
                  onMouseLeave={() => trace('')}
                  onFocus={() => trace(e.key)}
                  onBlur={() => trace('')}
                  opacity={opacity}
                >
                  <title>{title}</title>
                  <path d={path} fill="none" stroke="transparent" strokeWidth={dense ? 9 : 14} />
                  {dense && !e.hint && (
                    <path d={path} stroke="var(--plot)" strokeWidth={5} fill="none" pointerEvents="none" />
                  )}
                  <path
                    key={e.signature}
                    className={hot ? 'dwNewLink' : ''}
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth={active ? 2.8 : e.hint ? 1.3 : hot ? 2.3 : dense ? 1.6 : 2}
                    strokeDasharray={e.hint ? '5 4' : undefined}
                  />
                </g>
              )
            })}
            {focused.length <= 2 &&
              focused.map(({ edge: e, route }) => (
                <path
                  key={e.key}
                  d={route.path}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={2.8}
                  pointerEvents="none"
                  strokeDasharray={e.hint ? '5 4' : undefined}
                />
              ))}
            {wires.map((wire) => {
              const place = labels.get(wire.edge.key)
              if (!place) return null
              const color = dense ? toneOf(wire.kind) : 'var(--ink)'
              return (
                <text
                  key={wire.edge.key}
                  className="dwFreeLabel"
                  textAnchor="middle"
                  x={place.x}
                  y={place.y + 4}
                  fill={color}
                  fontSize="12"
                  fontWeight={focused.length ? 650 : 500}
                  stroke="var(--plot)"
                  strokeWidth={5}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {short(wire.edge.current[0].label, 7)}
                </text>
              )
            })}
            {[...field.nodes.values()].map((n) => {
              const org = n.ref.startsWith('faction:'),
                active = center === n.ref,
                hot = delta.added.has(n.ref) || delta.touched.has(n.ref)
              const kind = kindOf(n.ref)
              const tone = 'var(--' + tones[kind] + ')'
              const color = active ? 'var(--ink)' : hot ? 'var(--accent)' : tone
              return (
                <g
                  key={n.ref}
                  {...activate((e) => (active || e.shiftKey ? card(n.ref) : select(n.ref)))}
                  aria-label={(active ? '查看档案 · ' : '聚焦') + n.name}
                  aria-pressed={active}
                  onMouseEnter={() => highlight(n.ref)}
                  onMouseLeave={() => highlight('')}
                  onFocus={() => highlight(n.ref)}
                  onBlur={() => highlight('')}
                  opacity={lit.size && !lit.has(n.ref) ? 0.38 : 1}
                  style={{ transform: 'translate(' + n.x + 'px,' + n.y + 'px)' }}
                  className="dwNetNode"
                >
                  <title>
                    {n.name} · {active ? '查看档案' : '点击聚焦，按住 Shift 点击直接查看档案'}
                  </title>
                  <rect
                    x="-48"
                    y="-16"
                    width="96"
                    height="32"
                    rx={org ? 1 : 9}
                    fill={
                      active || ((reading || selected) && lit.has(n.ref))
                        ? 'var(--focus-fill)'
                        : 'var(--card)'
                    }
                    stroke={color}
                    strokeWidth={active || hot ? 2 : 1}
                  />
                  <text x="-36" y="4" fill={tone} textAnchor="middle" fontSize="12">
                    {active ? '↗' : symbols[kind]}
                  </text>
                  {hot && <circle className="dwPulseNode" r="5" cx="42" cy="-13" fill="var(--accent)" />}
                  <text x="6" y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--ink)">
                    {short(n.name.split(/[（(]/)[0])}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
        {reading && (
          <div className="dwFrameTip">
            <span>{titleOf(reading)}</span>
          </div>
        )}
      </div>
    </>
  )
}
