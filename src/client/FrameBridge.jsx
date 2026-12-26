import React, { useLayoutEffect, useRef, useState } from 'react'
import { templates } from '../project/dossier.ts'
import { activate } from './networkMarks.js'
import { kinds, titleOf } from './WireKey.jsx'

function title(group, nodes) {
  const name = (box) => (box.ref ? nodes.get(box.ref).name + '框' : templates[box.kind].title + '框')
  const a = name(group.start),
    b = name(group.end)
  if (!group.both && !group.back) return a + ' → ' + b
  if (!group.both && !group.forward) return b + ' → ' + a
  return a + ' ⇄ ' + b
}

function breakdown(group) {
  const counts = new Map()
  for (const w of group.wires) counts.set(w.kind, (counts.get(w.kind) ?? 0) + 1)
  const directions = [
    group.forward && '→ ' + group.forward,
    group.back && '← ' + group.back,
    group.both && '双向 ' + group.both
  ].filter(Boolean)
  return [
    ...(directions.length > 1 || group.both ? directions : []),
    ...[...counts].sort((a, b) => b[1] - a[1]).map(([kind, n]) => kinds[kind][0] + ' ' + n)
  ].join('　')
}

export function bridgeTitle(group, nodes) {
  return title(group, nodes) + ' · ' + group.wires.length + ' 对　' + breakdown(group)
}

function arrow([x, y], [u, v]) {
  const dx = Math.sign(u - x),
    dy = Math.sign(v - y)
  return (
    'M' +
    x +
    ' ' +
    y +
    'l' +
    (dx * 8 - dy * 7) +
    ' ' +
    (dy * 8 + dx * 7) +
    'l' +
    dy * 14 +
    ' ' +
    -dx * 14 +
    'Z'
  )
}

export function Bridge({ group, nodes, active, selected, dim, glance, open }) {
  const { key, points, badge, forward, back, both, d, wires } = group
  const text = bridgeTitle(group, nodes)
  const weight = Math.min(4.5, 1.5 + Math.log2(wires.length) * 0.4)
  const on = () => glance(key),
    off = () => glance('')
  return (
    <g
      className="dwFrameBridge"
      data-count={wires.length}
      aria-label={'框间汇总 · ' + text}
      aria-expanded={selected}
      data-active={active}
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      {...activate((e) => open(e, group))}
      opacity={dim ? 0.14 : 1}
    >
      <title>{text} · 点击查框内对象间的联系</title>
      <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
      <path d={d} fill="none" stroke="var(--plot)" strokeWidth={weight + 4} />
      <path d={d} fill="none" stroke="currentColor" strokeWidth={active ? weight + 1 : weight} />
      {!!(back || both) && <path d={arrow(points[0], points[1])} fill="currentColor" />}
      {!!(forward || both) && <path d={arrow(points.at(-1), points.at(-2))} fill="currentColor" />}
      <g transform={'translate(' + badge.x + ' ' + badge.y + ')'}>
        <rect x={-badge.w / 2 - 4} y={-15} width={badge.w + 8} height={30} fill="transparent" />
        <rect x={-badge.w / 2} y={-10} width={badge.w} height={20} rx={5} fill="currentColor" />
        {badge.upright && (
          <g
            transform={'translate(' + (10 - badge.w / 2) + ' 0)'}
            stroke="var(--card)"
            fill="none"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 -5V5" />
            {!!(back || both) && <path d="M-3.5 -1.5L0 -5L3.5 -1.5" />}
            {!!(forward || both) && <path d="M-3.5 1.5L0 5L3.5 1.5" />}
          </g>
        )}
        <text
          textAnchor="middle"
          x={badge.upright ? 7 : 0}
          y={4.5}
          fontWeight={700}
          fontSize={13}
          textLength={String(wires.length).length * 8 > badge.w - 4 ? badge.w - 4 : undefined}
          lengthAdjust="spacingAndGlyphs"
          fill="var(--card)"
        >
          {wires.length}
        </text>
      </g>
    </g>
  )
}

export function BridgeList({ group, nodes, panel, peek, close, pick }) {
  const list = useRef(null)
  const [query, search] = useState('')
  const needle = query.trim().toLocaleLowerCase()
  const rows = group.wires.filter((w) => !needle || titleOf(w).toLocaleLowerCase().includes(needle))
  useLayoutEffect(() => {
    list.current.focus({ preventScroll: true })
  }, [])
  return (
    <div
      className="dwBridgeList"
      role="region"
      aria-label="框间联系明细"
      tabIndex={-1}
      ref={list}
      data-side={panel.side}
      onBlur={(e) => {
        if (e.relatedTarget !== panel.trigger && !e.currentTarget.contains(e.relatedTarget)) close(false)
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
        if (query) {
          list.current.querySelector('input').focus({ preventScroll: true })
          peek('')
          search('')
        } else close(true)
      }}
    >
      <div>
        <b>
          {title(group, nodes)} · {group.wires.length} 对
        </b>
        <button aria-label="关闭框间联系明细" onClick={() => close(true)}>
          ×
        </button>
      </div>
      <small aria-live="polite">{needle ? '找到 ' + rows.length + ' 对联系' : breakdown(group)}</small>
      <input
        type="search"
        aria-label="筛选框间联系"
        placeholder="查找对象或关系"
        value={query}
        onChange={(e) => {
          peek('')
          search(e.target.value)
        }}
      />
      <div className="dwBridgeRows" key={needle}>
        {rows.map((wire) => (
          <button
            key={wire.edge.key}
            onFocus={() => peek(wire.edge.key)}
            onBlur={() => peek('')}
            onMouseEnter={() => peek(wire.edge.key)}
            onMouseLeave={() => peek('')}
            onClick={() => {
              close(false)
              pick(wire.edge.key)
            }}
          >
            {titleOf(wire)}
          </button>
        ))}
        {!rows.length && <small>没有匹配的联系</small>}
      </div>
    </div>
  )
}
