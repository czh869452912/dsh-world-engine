import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { templates } from '../project/dossier.ts'
import { compoundLayout, frameViewport, minFrameScale } from './compound.js'
import { compoundRoutes, routeLabels } from './compoundRoutes.js'
import { frameOverview } from './frameBridges.js'
import { Bridge, BridgeList, bridgeTitle } from './FrameBridge.jsx'
import { useDiagramZoom } from './useDiagramZoom.js'
import { symbols, tones, short, activate } from './networkMarks.js'

import { WireKey, ink, kinds, titleOf, toneOf } from './WireKey.jsx'

// The endpoint runs are horizontal. Keep arrowheads independent of SVG ids,
// as a review dialog and the underlying graph can be open at the same time.
function arrow([x, y], [other]) {
  const dir = Math.sign(other - x)
  const length = dir * Math.min(6, Math.abs(x - other))
  return 'M' + x + ' ' + y + 'l' + length + ' -3.2v6.4Z'
}
const Wire = React.memo(function Wire({ w, active, muted, pick, selected, hot, trace }) {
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
      opacity={active ? 1 : muted ? (w.internal ? 0.05 : 0.12) : edge.hint ? 0.45 : 0.88}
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
})

// Retain the distinguishing suffix of a branch, district or numbered name.
function fitName(name, capacity) {
  const letters = Array.from(name)
  if (letters.length > capacity && capacity >= 4)
    return letters.slice(0, capacity - 3).join('') + '…' + letters.slice(-2).join('')
  return short(name, Math.max(1, capacity))
}

function FrameBox({ box, strict }) {
  const { x, y, w, h, kind, count, ref, span } = box
  const color = ink(tones[kind])
  const counts = ref
    ? '隶属 ' + box.affiliated + (!strict && box.contacts ? '　关联 ' + box.contacts : '')
    : ''
  const size = box.cell < 130 ? 11 : 12
  const condensed =
    counts.replace(/[0-9 ]/g, '').length * size + (counts.match(/[0-9 ]/g)?.length ?? 0) * size * 0.58 >
    box.cell - 22
  return (
    <g
      className="dwFrameBox"
      data-depth={box.depth}
      data-kind={kind}
      data-span={span}
      transform={'translate(' + x + ' ' + y + ')'}
      pointerEvents="none"
    >
      <rect
        width={w}
        height={h}
        rx={9}
        fill="var(--card)"
        stroke={color}
        strokeWidth={ref ? 1.65 : 1}
        strokeOpacity={ref ? 0.77 : 0.53}
        strokeDasharray={ref ? undefined : '4 3'}
      />
      <rect width={w} height={h} rx={9} fill={color} fillOpacity={ref ? 0.042 : 0.023} />
      {ref ? (
        <>
          <rect x={1} y={1} width={w - 2} height={34} rx={7} fill={color} fillOpacity={0.065} />
          {span > 1 && (
            <text
              x={w - 12}
              y={22.5}
              textAnchor="end"
              fill={color}
              pointerEvents="visiblePainted"
              fontSize={size}
              fontWeight={600}
              lengthAdjust="spacingAndGlyphs"
              textLength={condensed ? box.cell - 22 : undefined}
            >
              <title>直接隶属含成员与下属势力，多重归属只排一次。关联数含其他直接关联的人物与设定。</title>
              {counts}
            </text>
          )}
        </>
      ) : (
        <>
          <text x={13} y={23} fontSize={14} fontWeight={650} fill={color}>
            {templates[kind].title}
          </text>
          <text x={w - 12} y={23} textAnchor="end" fill="var(--mute)" fontSize={12}>
            {count}
          </text>
        </>
      )}
    </g>
  )
}

const areaLabels = {
  member: '明确成员',
  held: '实际持有',
  related: '其他联系',
  character: '关联人物',
  location: '关联地点',
  object: '关联物品',
  lore: '关联世界观',
  thread: '关联故事线'
}

function FrameArea({ area }) {
  const { x, y, w, h, kind, count, span } = area
  const member = kind === 'member'
  const color = member
    ? toneOf('member')
    : kind === 'held'
      ? toneOf('state')
      : kind === 'related'
        ? 'var(--mute)'
        : kind === 'character'
          ? toneOf('contact')
          : toneOf(kind)
  return (
    <g
      className="dwFrameArea"
      transform={'translate(' + x + ' ' + y + ')'}
      data-kind={kind}
      data-span={span}
      pointerEvents="none"
    >
      <rect
        x={9}
        y={1}
        width={w - 15}
        height={h - 1}
        rx={6}
        stroke={color}
        fill={color}
        strokeDasharray={member ? undefined : '3 3'}
        fillOpacity={member ? 0.075 : 0.025}
        strokeOpacity={member ? 0.63 : 0.32}
      />
      <text x={17} y={17} fontSize={12} fontWeight={650} fill={color}>
        {areaLabels[kind]}
      </text>
      <text x={w - 14} y={17} fontSize={11} textAnchor="end" fill={color}>
        {count}
      </text>
    </g>
  )
}

const Badge = React.memo(function Badge({ n, hot, dim, active, select, card, pick, highlight, edge, extra }) {
  const { name, kind, ref, role, w, h, header } = n
  const color = ink(tones[kind])
  const middle = h / 2
  const linkColor = role && toneOf(role.kind)
  const end = w - 22
  const mini = w < 127
  const multiple = n.affiliations > 1
  const tagWidth = role
    ? mini
      ? role.member && !multiple
        ? 19
        : 28
      : Math.min(w < 150 ? 43 : 57, 14 + Number(role.member) * 11 + Array.from(role.label).length * 11)
    : 0
  const nameEnd = end - tagWidth
  const count = multiple && !(mini && role)
  const note = count ? '×' + n.affiliations : !role && extra ? '↔' + extra : ''
  const remaining = nameEnd - (note ? 8 + note.length * 7 : 0)
  const nameStart = remaining < 72 ? 6 : 21
  const font = mini ? (header ? 13 : 12) : header ? 14 : 13
  const capacity = Math.max(1, Math.floor((remaining - nameStart - 1) / font))
  const label = fitName(name, capacity)
  const roleText = !role
    ? ''
    : mini
      ? role.member
        ? '◆' + (multiple ? n.affiliations : '')
        : role.kind === 'state'
          ? role.label
          : '关联'
      : (role.member ? '◆' : '') + short(role.label, Math.floor((tagWidth - 6) / 11) - Number(role.member))
  const title =
    name +
    (role ? ' · ' + (role.member ? '隶属 · ' : '联系 · ') + role.label : '') +
    (multiple ? ' · ' + n.affiliations + ' 个隶属势力' : '') +
    (extra ? ' · ' + extra + ' 对设定联系按需显示' : '')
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
          fontSize={font}
          fill={header ? color : 'var(--ink)'}
        >
          {label}
        </text>
        {note && (
          <text
            x={nameEnd - 4}
            y={middle + 4}
            textAnchor="end"
            fontSize={11}
            fill={count ? toneOf('member') : 'var(--mute)'}
          >
            {note}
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
})

export function FrameZoom({ zoom, scale, free = false }) {
  const drawing = (el) => el.closest('.dwNetwork').querySelector(free ? '.dwNetField svg' : '.dwCompound svg')
  const step = (e, factor) => {
    const svg = drawing(e.currentTarget)
    const ratio = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
    scale(Math.max(0.12, Math.min(6, ratio * factor)))
  }
  return (
    <div className="dwFrameZoom" title="在图上双指滑动平移，捏合缩放。也可按住 Ctrl 滚动">
      <button disabled={zoom === 0.12} aria-label="缩小关系图" onClick={(e) => step(e, 0.8)}>
        −
      </button>
      <button
        aria-label="适配关系图"
        title={free ? '显示完整连线图' : '显示完整框图'}
        onClick={({ currentTarget }) => {
          const svg = drawing(currentTarget)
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
  overview,
  strict,
  zoom,
  scale,
  edge,
  pick,
  delta,
  memory,
  select,
  card
}) {
  const port = useRef(null),
    drag = useRef(null)
  const restorePinch = useDiagramZoom(port, zoom, scale)
  const [size, setSize] = useState(() => frameViewport(980)),
    [hover, highlight] = useState('')
  const cache = useRef(memory?.frames ?? new Map())
  const [accent, emphasize] = useState(memory?.frameAccent ?? '')
  const [probe, trace] = useState('')
  const [expanded, expand] = useState(memory?.expandWires ?? false)
  const [bridgeKey, glance] = useState('')
  const [panel, setPanel] = useState(null)
  const [peekKey, peek] = useState('')
  const style = byType ? 'types' : strict ? 'strict' : 'factions'
  const key =
    style + (size.slim ? '-slim' : size.wide ? '-wide' : '-') + size.maxColumns + ':' + size.preferred
  useLayoutEffect(() => {
    const el = port.current
    const resize = () => {
      if (!el.clientWidth) return
      const next = frameViewport(el.clientWidth)
      setSize((old) =>
        old.maxColumns === next.maxColumns &&
        old.preferred === next.preferred &&
        old.slim === next.slim &&
        old.wide === next.wide
          ? old
          : next
      )
    }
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
        ...size,
        previous: cache.current.get(key)?.order
      }),
    [nodes, edges, byType, strict, size, key]
  )
  const wires = useMemo(() => compoundRoutes(layout, edges), [layout, edges])
  const { deferred, bridges, reserved } = useMemo(
    () =>
      overview
        ? frameOverview(layout, wires, delta.changed)
        : { deferred: new Set(), bridges: [], reserved: [] },
    [wires, layout, overview, delta.changed]
  )
  const simple = deferred.size > 0 && !expanded
  const grouped = bridges.reduce((n, b) => n + b.wires.length, 0)
  const opened = simple ? bridges.find((b) => b.key === panel?.key) : null
  const summary = simple && (bridges.find((b) => b.key === bridgeKey) ?? opened)
  const closePanel = (restore) => {
    setPanel(null)
    peek('')
    if (restore) panel?.trigger.focus({ preventScroll: true })
  }
  const openPanel = (e, group) => {
    if (opened === group) return closePanel(true)
    const trigger = e.currentTarget
    const stage = port.current.getBoundingClientRect()
    const rect = trigger.querySelector('text').getBoundingClientRect()
    const side = rect.left + rect.width / 2 < stage.left + stage.width / 2 ? 'right' : 'left'
    if (edge) pick('')
    trace('')
    highlight('')
    emphasize('')
    if (memory) memory.frameAccent = ''
    setPanel({ key: group.key, side, trigger })
  }
  const extra = useMemo(() => {
    const counts = new Map()
    if (simple)
      for (const { a, b } of deferred) for (const n of [a, b]) counts.set(n, (counts.get(n) ?? 0) + 1)
    return counts
  }, [simple, deferred])
  const primary = useMemo(
    () => (simple ? wires.filter((w) => !deferred.has(w)) : wires),
    [simple, wires, deferred]
  )
  const labels = useMemo(
    () => routeLabels(layout, primary, false, simple ? reserved : undefined),
    [layout, primary, simple, reserved]
  )
  const { w, h } = layout
  const dense = primary.length > 2 * nodes.length && primary.length > 80
  useLayoutEffect(() => {
    const el = port.current
    const cell = cache.current.get(key) ?? {}
    cell.order = layout.order
    cache.current.set(key, cell)
    if (memory) memory.frames = cache.current
    if (restorePinch()) return
    const cx = cell.cx ?? 0.5,
      cy = cell.cy
    el.scrollLeft = el.scrollWidth * cx - el.clientWidth / 2
    el.scrollTop = cy == null ? 0 : el.scrollHeight * cy - el.clientHeight / 2
  }, [layout, restorePinch, key, memory])
  const selection = wires.find((w) => w.edge.key === edge)
  const previewWire = opened?.wires.find((w) => w.edge.key === peekKey)
  const light = layout.nodes.has(hover) ? hover : ''
  const category = useMemo(() => wires.filter((w) => w.kind === accent), [wires, accent])
  const marked = !selection && category.length > 0
  const related = useMemo(() => {
    if (previewWire) return [previewWire]
    if (light) return (marked ? category : wires).filter((w) => w.a.ref === light || w.b.ref === light)
    return selection ? [selection] : category
  }, [wires, category, selection, light, marked, previewWire])
  // Do not reposition the label under the cursor when inspecting a wire.
  const shown = useMemo(
    () =>
      light || related.length ? routeLabels(layout, related, true, simple ? reserved : undefined) : labels,
    [layout, light, related, labels, simple, reserved]
  )
  const reading = !light && wires.find((w) => w.edge.key === probe)
  const focused = reading ? [reading] : related
  const active = new Set(focused)
  const lit = new Set(focused.flatMap((w) => [w.a.ref, w.b.ref]))
  if (light) lit.add(light)
  if (summary && !lit.size)
    for (const w of summary.wires) {
      lit.add(w.a.ref)
      lit.add(w.b.ref)
    }
  const front = useMemo(() => {
    const bright = new Set(related)
    const visible = simple ? wires.filter((w) => !deferred.has(w) || bright.has(w)) : wires
    return [...visible].reverse().sort((a, b) => Number(bright.has(a)) - Number(bright.has(b)))
  }, [wires, related, deferred, simple])
  const preview = layout.nodes.get(light)
  const info =
    summary && !opened && !light
      ? bridgeTitle(summary, layout.nodes)
      : reading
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
      <WireKey
        count={nodes.length}
        selected={marked ? accent : ''}
        controls={
          deferred.size > 0 && (
            <button
              className="dwSettingWires"
              aria-expanded={expanded}
              title={
                expanded
                  ? '恢复按需显示，保留当前布局'
                  : '显示当前图中全部 ' +
                    wires.length +
                    ' 对联系，含' +
                    [
                      grouped && grouped + ' 对框间汇总',
                      deferred.size > grouped && deferred.size - grouped + ' 对框内按需联系'
                    ]
                      .filter(Boolean)
                      .join('、')
              }
              onClick={() => {
                closePanel(false)
                glance('')
                highlight('')
                trace('')
                emphasize('')
                if (edge) pick('')
                if (memory) Object.assign(memory, { expandWires: !expanded, frameAccent: '' })
                expand(!expanded)
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                <path
                  d="M3 8 13 2.5M3 8H13M3 8 13 13.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle cx="3" cy="8" r="2.2" />
                <circle cx="13" cy="2.5" r="1.7" />
                <circle cx="13" cy="8" r="1.7" />
                <circle cx="13" cy="13.5" r="1.7" />
              </svg>
              {expanded ? (grouped ? '恢复汇总显示' : '恢复简化显示') : '显示全部联系'}
            </button>
          )
        }
        {...{ actual, wires }}
        mark={(value) => {
          if (memory) memory.frameAccent = value
          emphasize(value)
          if (edge) pick('')
        }}
      >
        {byType ? '按类型分组' : strict ? '仅明确隶属放入势力框' : '◆ 隶属 · 虚线区为关联'}
        {simple
          ? bridges.length
            ? ' · 点框间数字查明细 · ↔ 按需联系数'
            : ' · ↔ 按需联系数 · 悬停查看'
          : ' · 点图例高亮 · 点线看沿革'}{' '}
        · ↗ 档案
      </WireKey>
      <div className="dwFrameStage">
        <div
          ref={port}
          className="dwCompound"
          data-layout={style}
          data-total={wires.length}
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
                  w * minFrameScale +
                  'px,min(100%,calc((var(--frame-height) - 3px) * ' +
                  w / h +
                  ')), ' +
                  w * 1.16 +
                  'px)'
            }}
          >
            {layout.boxes.map((box) => (
              <FrameBox key={box.key} box={box} strict={strict} />
            ))}
            {layout.areas.map((area) => (
              <FrameArea key={area.key} area={area} />
            ))}
            {/* Composite dense wiring once so overlapping paths don't form
                solid bands of ink. Keep the full contrast when inspecting. */}
            <g opacity={dense && !lit.size ? 0.5 : 1}>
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
            </g>
            {simple &&
              bridges.map((group) => (
                <Bridge
                  key={group.key}
                  group={group}
                  nodes={layout.nodes}
                  selected={opened === group}
                  active={summary === group}
                  dim={!!lit.size && summary !== group}
                  glance={glance}
                  open={openPanel}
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
                extra={extra.get(n)}
                hot={delta.added.has(n.ref) || delta.touched.has(n.ref)}
                active={lit.has(n.ref)}
                dim={
                  !!lit.size &&
                  !lit.has(n.ref) &&
                  !(summary && (n.ref === summary.start.ref || n.ref === summary.end.ref))
                }
              />
            ))}
          </svg>
        </div>
        {opened && (
          <BridgeList
            key={opened.key}
            group={opened}
            nodes={layout.nodes}
            panel={panel}
            peek={peek}
            close={closePanel}
            pick={pick}
          />
        )}
        {info && (
          <div className="dwFrameTip" aria-hidden="true">
            <span>{info}</span>
          </div>
        )}
      </div>
    </>
  )
}
