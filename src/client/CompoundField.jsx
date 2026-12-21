import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { templates } from '../project/dossier.ts'
import { compoundLayout } from './compound.js'
import { compoundRoutes, routeLabels } from './compoundRoutes.js'
import { symbols, tones, short, activate } from './networkMarks.js'

const kinds = {
  people: ['人物间', 'mark'],
  groups: ['势力间', 'org'],
  other: ['其他联系', 'rose'],
  member: ['明确隶属', 'gold'],
  hint: ['待核实', 'mute']
}
const ink = (tone) => 'var(--' + tone + ')'
const toneOf = (kind) => ink(kinds[kind][1])
const titleOf = (w) =>
  w.edge.current
    .map((r) => {
      const [a, b] = r.from === w.a.ref ? [w.a, w.b] : [w.b, w.a]
      return a.name + (w.edge.hint ? ' · ' : ' → ') + b.name + ' · ' + r.label
    })
    .join(' ／ ')

// The endpoint runs are horizontal. Keep arrowheads independent of SVG ids,
// as a review dialog and the underlying graph can be open at the same time.
function arrow([x, y], [other]) {
  const dir = Math.sign(other - x)
  const length = dir * Math.min(6, Math.abs(x - other))
  return 'M' + x + ' ' + y + 'l' + length + ' -3.2v6.4Z'
}
function Wire({ w, active, muted, pick, selected, hot, trace }) {
  const { edge, points, d, back, forward, kind } = w
  const color = toneOf(kind)
  const title = titleOf(w)
  return (
    <g
      className="dwFrameWire"
      data-kind={kind}
      data-emphasis={active}
      data-internal={w.internal}
      onMouseEnter={() => trace(edge.key)}
      onMouseLeave={() => trace('')}
      onFocus={() => trace(edge.key)}
      onBlur={() => trace('')}
      {...activate(() => pick(edge.key))}
      aria-label={title}
      aria-pressed={selected}
      opacity={active ? 1 : muted ? 0.12 : edge.hint ? 0.45 : 0.88}
    >
      <path d={d} fill="none" stroke="transparent" strokeWidth={6} />
      <path
        className="dwWireStroke"
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={active ? 3 : hot ? 2.2 : edge.hint ? 1.15 : 1.6}
        strokeDasharray={edge.hint ? '5 4' : undefined}
      />
      {forward && <path d={arrow(points.at(-1), points.at(-2))} fill={color} />}
      {back && <path d={arrow(points[0], points[1])} fill={color} />}
    </g>
  )
}

function FrameBox({ box }) {
  const { x, y, w, h, kind, total, offset, count } = box
  const color = ink(tones[kind])
  return (
    <g
      className="dwFrameBox"
      data-depth={box.depth}
      transform={'translate(' + x + ' ' + y + ')'}
      pointerEvents="none"
    >
      <rect
        width={w}
        height={h}
        rx={8}
        fill="var(--card)"
        stroke={color}
        strokeOpacity=".54"
        strokeDasharray={box.ref ? undefined : '4 3'}
      />
      <rect width={w} height={h} rx={8} fill={color} fillOpacity={box.depth ? 0.09 : 0.055} />
      {!box.ref && (
        <>
          <text x={13} y={23} fontSize={14} fontWeight={650} fill={color}>
            {templates[kind].title}
          </text>
          <text x={w - 12} y={23} textAnchor="end" fill="var(--mute)" fontSize={12}>
            {count === total ? count : offset + 1 + '–' + (offset + count) + ' / ' + total}
          </text>
        </>
      )}
    </g>
  )
}

function Badge({ n, hot, dim, active, select, card, pick, highlight, edge }) {
  const { name, kind, ref, role, w, h, header } = n
  const color = ink(tones[kind])
  const middle = h / 2
  const linkColor = role?.member ? toneOf('member') : toneOf('other')
  const end = w - 22
  const mini = w < 127
  const multiple = n.affiliations > 1
  const tagWidth = role
    ? mini
      ? role.member && !multiple
        ? 19
        : 30
      : Math.min(w < 150 ? 43 : 57, 14 + Number(role.member) * 11 + Array.from(role.label).length * 11)
    : 0
  const nameEnd = end - tagWidth
  const nameStart = nameEnd < 72 ? 6 : 21
  const count = multiple && !(mini && role)
  const roleText = !role
    ? ''
    : mini
      ? role.member
        ? '◆' + (multiple ? n.affiliations : '')
        : '关联'
      : (role.member ? '◆' : '') + short(role.label, Math.floor((tagWidth - 6) / 11) - Number(role.member))
  const title =
    name +
    (role ? ' · ' + (role.member ? '隶属 · ' : '联系 · ') + role.label : '') +
    (multiple ? ' · ' + n.affiliations + ' 个隶属势力' : '')
  return (
    <g
      className="dwFrameBadge"
      data-kind={kind}
      data-header={header}
      transform={'translate(' + n.x + ' ' + n.y + ')'}
      opacity={dim ? 0.32 : 1}
      onMouseEnter={() => highlight(ref)}
      onMouseLeave={() => highlight('')}
      onFocus={() => highlight(ref)}
      onBlur={() => highlight('')}
    >
      <rect
        width={w}
        height={h}
        rx={header ? 4 : 6}
        fill={active ? 'var(--focus-fill)' : 'var(--card)'}
        stroke={hot ? 'var(--accent)' : color}
        strokeOpacity={active || hot ? 1 : header ? 0.7 : 0.4}
        strokeWidth={active || hot ? 2 : 1}
      />
      <g {...activate((e) => (e.shiftKey ? card(ref) : select(ref)))} aria-label={'聚焦' + name}>
        <title>{title} · 聚焦，Shift 点击查看档案</title>
        <rect width={nameEnd} height={h} fill="transparent" rx={4} />
        {nameStart > 10 && (
          <text x={11} y={middle + 4} textAnchor="middle" fill={color} fontSize={12}>
            {symbols[kind]}
          </text>
        )}
        <text
          x={nameStart}
          y={middle + 4.5}
          fontWeight={header ? 700 : 550}
          fontSize={header ? 14 : 13}
          fill={header ? color : 'var(--ink)'}
        >
          {short(
            name,
            Math.max(1, Math.floor((nameEnd - nameStart - 1 - (count ? 19 : 0)) / (header ? 14 : 13)))
          )}
        </text>
        {count && (
          <text x={nameEnd - 4} y={middle + 4} textAnchor="end" fontSize={11} fill={toneOf('member')}>
            ×{n.affiliations}
          </text>
        )}
      </g>
      {role && (
        <g
          {...activate(() => pick(role.key))}
          className="dwFrameRole"
          data-member={role.member}
          aria-pressed={role.key === edge}
          aria-label={title}
        >
          <title>{title} · 查看关系沿革</title>
          <rect
            x={nameEnd}
            y={3}
            width={tagWidth}
            height={h - 6}
            rx={4}
            fill={linkColor}
            fillOpacity={role.key === edge ? 0.24 : 0.09}
          />
          <text x={end - tagWidth / 2} y={middle + 4} textAnchor="middle" fill={linkColor} fontSize={11}>
            {roleText}
          </text>
        </g>
      )}
      <g {...activate(() => card(ref))} aria-label={'查看档案 · ' + name}>
        <title>查看档案 · {name}</title>
        <rect x={end} width={22} height={h} rx={4} fill="transparent" />
        <text x={end + 11} y={middle + 4} textAnchor="middle" fontSize={14} fill={color}>
          ↗
        </text>
      </g>
    </g>
  )
}

export function FrameZoom({ zoom, scale }) {
  const step = (e, factor) => {
    const svg = e.currentTarget.closest('.dwNetwork').querySelector('.dwCompound svg')
    const ratio = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
    scale(Math.max(0.12, Math.min(6, ratio * factor)))
  }
  return (
    <div className="dwFrameZoom">
      <button disabled={zoom === 0.12} aria-label="缩小关系图" onClick={(e) => step(e, 0.8)}>
        −
      </button>
      <button
        aria-label="适配关系图"
        title="显示完整框图"
        onClick={({ currentTarget }) => {
          const svg = currentTarget.closest('.dwNetwork').querySelector('.dwCompound svg')
          const el = svg.parentElement,
            view = svg.viewBox.baseVal
          scale(
            Math.min(
              1.25,
              (el.clientWidth - 2) / view.width,
              (parseFloat(getComputedStyle(el).maxHeight) - 4) / view.height
            )
          )
        }}
      >
        全图
      </button>
      <button disabled={zoom === 6} aria-label="放大关系图" onClick={(e) => step(e, 1.25)}>
        ＋
      </button>
      <button aria-label="按原尺寸阅读关系图" onClick={() => scale(1)}>
        原寸
      </button>
      {zoom > 0 && (
        <button aria-label="恢复自动缩放" title="恢复自动缩放" onClick={() => scale(0)}>
          {Math.round(zoom * 100)}% ↺
        </button>
      )}
    </div>
  )
}

export function CompoundField({
  nodes,
  actual,
  edges,
  byType,
  strict,
  zoom,
  edge,
  pick,
  delta,
  memory,
  select,
  card
}) {
  const port = useRef(null),
    drag = useRef(null)
  const [size, setSize] = useState('normal'),
    [hover, highlight] = useState('')
  const compact = size === 'compact',
    slim = size === 'slim',
    wide = size === 'wide'
  const cache = useRef(memory?.frames ?? new Map())
  const [accent, emphasize] = useState(memory?.frameAccent ?? '')
  const [probe, trace] = useState('')
  const style = byType ? 'types' : strict ? 'strict' : 'factions'
  const key = style + '-' + size
  useLayoutEffect(() => {
    const el = port.current.closest('.dwNetwork')
    const resize = () =>
      setSize(
        el.clientWidth < 470
          ? 'slim'
          : el.clientWidth < 635
            ? 'compact'
            : el.clientWidth >= 1190
              ? 'wide'
              : 'normal'
      )
    resize()
    const watcher = new ResizeObserver(resize)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [])
  const layout = useMemo(
    () =>
      compoundLayout(nodes, edges, {
        byType,
        strict,
        compact,
        slim,
        wide,
        previous: cache.current.get(key)?.order
      }),
    [nodes, edges, byType, strict, compact, slim, wide, key]
  )
  const wires = useMemo(() => compoundRoutes(layout, edges), [layout, edges])
  const labels = useMemo(() => routeLabels(layout, wires), [layout, wires])
  const { w, h } = layout
  useLayoutEffect(() => {
    const el = port.current
    const cell = cache.current.get(key) ?? {}
    cell.order = layout.order
    cache.current.set(key, cell)
    if (memory) memory.frames = cache.current
    const cx = cell.cx ?? 0.5,
      cy = cell.cy
    el.scrollLeft = el.scrollWidth * cx - el.clientWidth / 2
    el.scrollTop = cy == null ? 0 : el.scrollHeight * cy - el.clientHeight / 2
  }, [layout, zoom, key, memory])
  const selection = wires.find((w) => w.edge.key === edge)
  const light = layout.nodes.has(hover) ? hover : ''
  const category = useMemo(() => wires.filter((w) => w.kind === accent), [wires, accent])
  const marked = !selection && category.length > 0
  const related = useMemo(() => {
    if (light) return (marked ? category : wires).filter((w) => w.a.ref === light || w.b.ref === light)
    return selection ? [selection] : category
  }, [wires, category, selection, light, marked])
  // Do not reposition the label under the cursor when inspecting a wire.
  const shown = useMemo(
    () => (light || related.length ? routeLabels(layout, related, true) : labels),
    [layout, light, related, labels]
  )
  const reading = !light && wires.find((w) => w.edge.key === probe)
  const focused = reading ? [reading] : related
  const active = new Set(focused)
  const lit = new Set(focused.flatMap((w) => [w.a.ref, w.b.ref]))
  if (light) lit.add(light)
  const front = useMemo(() => {
    const bright = new Set(related)
    return [...wires].reverse().sort((a, b) => Number(bright.has(a)) - Number(bright.has(b)))
  }, [wires, related])
  const preview = layout.nodes.get(light)
  const info = reading
    ? titleOf(reading)
    : preview
      ? preview.name +
        ' · ' +
        (marked ? kinds[accent][0] : '直接联系') +
        ' ' +
        related.length +
        ' 对' +
        (preview.role
          ? '　' +
            (preview.role.member ? '隶属' : '关联') +
            ' ' +
            layout.nodes.get(preview.role.parent).name +
            ' · ' +
            preview.role.label
          : '')
      : ''
  return (
    <>
      <div className="dwFrameKey">
        <b>
          图中 {nodes.length} 个对象　实线 {actual} 对
        </b>
        {Object.entries(kinds).map(([kind, [name, tone]]) => {
          const count = wires.filter((w) => w.kind === kind).length
          return (
            count > 0 && (
              <button
                key={kind}
                style={{ color: ink(tone) }}
                data-kind={kind}
                aria-label={'高亮' + name + ' ' + count + ' 对'}
                aria-pressed={marked && accent === kind}
                title={'在原图高亮' + name + '，再点一次还原'}
                onClick={() => {
                  const value = marked && accent === kind ? '' : kind
                  if (memory) memory.frameAccent = value
                  emphasize(value)
                  if (edge) pick('')
                }}
              >
                {name} {count}
              </button>
            )
          )
        })}
        <small>
          {byType ? '按类型分组' : strict ? '仅明确隶属放入势力框' : '按联系就近排布 · ◆ 明确隶属'}
          　点图例高亮 · 点线看沿革 · ↗ 档案
        </small>
      </div>
      <div className="dwFrameStage">
        <div
          ref={port}
          className="dwCompound"
          data-layout={style}
          onScroll={({ currentTarget: el }) => {
            const cell = cache.current.get(key)
            if (!cell) return
            cell.cx = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth
            cell.cy = el.scrollTop ? (el.scrollTop + el.clientHeight / 2) / el.scrollHeight : null
          }}
          onPointerDown={(e) => {
            if (e.button || e.pointerType === 'touch' || e.target.closest('[role=button],.dwFrameLabel'))
              return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = [e.currentTarget.scrollLeft + e.clientX, e.currentTarget.scrollTop + e.clientY]
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            e.currentTarget.scrollLeft = drag.current[0] - e.clientX
            e.currentTarget.scrollTop = drag.current[1] - e.clientY
          }}
        >
          <svg
            aria-label={byType ? '按类型分组的实体关系图' : '按势力分组的实体关系图'}
            viewBox={'0 0 ' + w + ' ' + h}
            style={{
              width: zoom
                ? w * zoom + 'px'
                : 'clamp(' +
                  w * 0.78 +
                  'px,min(100%,calc((var(--frame-height) - 3px) * ' +
                  w / h +
                  ')), ' +
                  w * 1.16 +
                  'px)'
            }}
          >
            {layout.boxes.map((box) => (
              <FrameBox key={box.key} box={box} />
            ))}
            {front.map((w) => (
              <Wire
                key={w.edge.key}
                w={w}
                pick={pick}
                trace={trace}
                active={active.has(w)}
                selected={edge === w.edge.key}
                hot={delta.changed.has(w.edge.key)}
                muted={!!lit.size}
              />
            ))}
            {wires.map((w) => {
              const item = shown.get(w.edge.key)
              if (!item) return null
              const { x, y, width } = item
              const color = toneOf(w.kind)
              return (
                <g
                  key={w.edge.key}
                  transform={'translate(' + x + ' ' + y + ')'}
                  className="dwFrameLabel"
                  opacity={reading && reading !== w ? 0.23 : 1}
                  onMouseEnter={() => trace(w.edge.key)}
                  onMouseLeave={() => trace('')}
                  onClick={() => pick(w.edge.key)}
                >
                  <rect
                    width={width}
                    height={18}
                    x={-width / 2}
                    y={-9}
                    rx={5}
                    fill="var(--card)"
                    stroke={color}
                    strokeOpacity={lit.size ? 1 : 0.4}
                  />
                  <text textAnchor="middle" y={4} fontSize={11} fill={color}>
                    {short(w.edge.current[0].label, Math.floor((width - 6) / 11))}
                  </text>
                </g>
              )
            })}
            {[...layout.nodes.values()].map((n) => (
              <Badge
                key={n.ref}
                n={n}
                {...{ highlight, select, card, pick, edge }}
                hot={delta.added.has(n.ref) || delta.touched.has(n.ref)}
                active={lit.has(n.ref)}
                dim={!!lit.size && !lit.has(n.ref)}
              />
            ))}
          </svg>
        </div>
        {info && (
          <div className="dwFrameTip" aria-hidden="true">
            <span>{info}</span>
          </div>
        )}
      </div>
    </>
  )
}
