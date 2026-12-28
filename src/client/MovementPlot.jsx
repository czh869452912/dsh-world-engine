import React, { useMemo } from 'react'
import { fieldLayout, shortLabel, sign } from './movement.js'
import { templates } from '../project/dossier.ts'

const ink = (v) => ({ 新增: 'var(--rise)', 移除: 'var(--fall)', 改写: 'var(--shift)' })[v] || 'var(--dim)'
export const kindOf = (node) => node.kindLabel ?? templates[node.ref.split(':')[0]]?.title ?? '素材'
const linkText = (row) => row.after?.label ?? row.before.label
export function headline(item, name) {
  if (item.ref) return (item.change ?? '关联') + kindOf(item) + ' · ' + item.name
  if (item.rows) return name(item.from) + ' → ' + name(item.to) + ' · ' + item.rows.map(linkText).join(' / ')
  return 'T' + item.scene.at + ' · ' + item.scene.title
}
export function GraphPlot({ page, compact, current, hot, controls, original, label }) {
  const { w, h, nodes, wires } = useMemo(() => fieldLayout(page, compact), [page, compact])
  const lit = hot ?? current
  const active = new Set(lit?.rows ? [lit.from, lit.to] : [lit?.id])
  const half = compact ? 45 : 54
  return (
    <svg
      className="dwChangeSvg"
      viewBox={'0 0 ' + w + ' ' + h}
      aria-label={label ?? (original ? '改动前的关系网' : '本次变更关系网')}
    >
      <g aria-hidden="true" fill="none" stroke="var(--gridline)">
        <circle cx={w / 2} cy={h / 2} r={h * 0.4} />
        <circle cx={w / 2} cy={h / 2} r={h * 0.46} strokeWidth="3" strokeDasharray="1 5" />
        <path d={'M0 ' + h / 2 + 'h' + w + 'M' + w / 2 + ' 0v' + h} strokeDasharray="2 6" />
      </g>
      {wires.map((e) => {
        const selected = lit?.id === e.id
        const visible = original ? e.rows.filter((r) => r.before) : e.rows
        if (!visible.length) return null
        const reverse = visible.some((r) => r.from !== visible[0].from)
        const angle = visible[0].from === e.from ? e.angle : e.angle + 180
        const change = original ? undefined : e.change
        const color = ink(change)
        const text = original ? visible[0].before.label : linkText(visible[0])
        const label =
          (sign[change] || '') +
          ' ' +
          shortLabel(text, compact ? 4 : 6) +
          (visible.length > 1 ? ' ×' + visible.length : '')
        return (
          <g
            key={e.id}
            className="dwChangeWire"
            data-change={change}
            {...controls(e)}
            opacity={
              selected || active.has(e.from) || active.has(e.to) ? 1 : hot ? 0.65 : e.change ? 0.97 : 0.72
            }
          >
            <path d={e.path} stroke="transparent" fill="none" strokeWidth={20} />
            <path
              d={e.path}
              className="dwChangeTrace"
              key={label}
              pathLength="1"
              stroke={color}
              strokeWidth={selected ? 3 : change ? 2 : 1}
              strokeDasharray={change === '移除' ? '.04 .025' : undefined}
              fill="none"
            />
            <g transform={'translate(' + e.x + ' ' + e.y + ') rotate(' + angle + ')'} fill={color}>
              <path d="M6 0L-4 -5V5Z" />
              {reverse && <path d="M-17 0L-7 -5V5Z" />}
            </g>
            {(original || e.change || selected || wires.length <= 4) && (e.clear || selected) && (
              <text
                x={e.x}
                y={e.y - 9}
                textAnchor="middle"
                fill={color}
                fontSize="11.8"
                fontWeight="700"
                stroke="var(--map)"
                strokeWidth="5"
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {label}
              </text>
            )}
          </g>
        )
      })}
      {[...nodes.values()].map((n) => {
        const change = original ? undefined : n.change
        const color = ink(change)
        const party = n.ref.startsWith('character:')
        const marked = active.has(n.id)
        return (
          <g
            key={n.ref}
            className="dwChangeNode"
            data-change={change}
            {...controls(n)}
            opacity={original && !n.existed ? 0.36 : 1}
            style={{ transform: 'translate(' + n.x + 'px,' + n.y + 'px)' }}
          >
            <rect
              x={-half - 3}
              y="-24"
              width={half * 2 + 6}
              height="48"
              rx="3"
              className="dwMapFocus"
              fill={marked ? color : 'transparent'}
              fillOpacity=".14"
              stroke={marked ? color : 'transparent'}
            />
            <path
              d={'M-' + half + ' -20H' + (half - 9) + 'l9 9V20H-' + half + 'Z'}
              fill="var(--surface)"
              stroke={color}
              strokeWidth={marked || change ? 1.7 : 1}
              strokeDasharray={change === '移除' || (original && !n.existed) ? '4 2' : undefined}
            />
            {marked && (
              <path
                d={'M-' + (half + 4) + ' -16v-8h8M' + (half + 4) + ' 16v8h-8'}
                fill="none"
                stroke={color}
                strokeWidth="2.3"
              />
            )}
            {party ? (
              <circle cx={-half + 10} cy="-9" r="3.3" fill={color} />
            ) : (
              <path d={'M' + (-half + 10) + ' -13l4 4 -4 4 -4 -4Z'} fill={color} />
            )}
            <text x={-half + 18} y="-5" fill={color} fontSize="10.5">
              {kindOf(n)}
            </text>
            <text x={half - 10} y="-5" fill={color} textAnchor="end" fontSize="13" fontWeight="700">
              {sign[change]}
            </text>
            <text
              x="0"
              y="12"
              textAnchor="middle"
              fill="var(--text)"
              fontSize="13"
              fontWeight="660"
              textDecoration={change === '移除' ? 'line-through' : undefined}
            >
              {shortLabel(original ? (n.oldName ?? n.name) : n.name, compact ? 6 : 7)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function StoryPlot({ page, current, hot, controls }) {
  const { w, h, lanes, points, ticks, step } = page
  return (
    <svg className="dwChangeSvg" viewBox={'0 0 ' + w + ' ' + h} aria-label="剧情线演进">
      {ticks.map(({ at, x, together }, i) => (
        <g key={i} aria-hidden="true">
          {together && (
            <rect x={x - 26} y="7" width="52" height={h - 16} fill="var(--shift)" opacity=".065" />
          )}
          <path d={'M' + x + ' 27V' + (h - 10)} stroke="var(--gridline)" strokeDasharray="3 4" />
          <text x={x} y="22" fontSize="12" fontWeight="600" textAnchor="middle" fill="var(--dim)">
            T{at}
          </text>
        </g>
      ))}
      {lanes.map((lane, i) => {
        const y = 68 + 80 * i
        return (
          <g key={lane.laneId}>
            <path d={'M84 ' + y + 'H' + (w - 9)} stroke="var(--gridline)" strokeWidth="2" />
            <path d={'M' + (w - 15) + ' ' + (y - 4) + 'l6 4 -6 4'} fill="none" stroke="var(--dim)" />
            <text x="8" y={y + 5} fill="var(--text)" fontSize="12" fontWeight="600">
              {shortLabel(lane.lane, 6)}
            </text>
            {lane.hidden && (
              <text x="8" y={y + 21} fill="var(--dim)" fontSize="10.5">
                场外
              </text>
            )}
          </g>
        )
      })}
      {points.map((m, i) => {
        const origin = points.find((p) => p.id === m.scene.origin)
        const bend = origin && Math.min(65, (w - Math.max(m.x, origin.x)) * 1.1)
        const left = points.slice(0, i).findLast((p) => p.scene.laneId === m.scene.laneId)
        return (
          <g key={m.id} aria-hidden="true" fill="none">
            {left && (
              <path
                d={'M' + left.x + ' ' + left.y + 'H' + m.x}
                className="dwChangeTrace"
                pathLength="1"
                stroke={ink(m.change)}
                strokeWidth="2.5"
              />
            )}
            {origin && (
              <path
                d={
                  'M' +
                  origin.x +
                  ' ' +
                  origin.y +
                  'C' +
                  (m.x + bend) +
                  ' ' +
                  origin.y +
                  ' ' +
                  (origin.x + bend) +
                  ' ' +
                  m.y +
                  ' ' +
                  m.x +
                  ' ' +
                  m.y
                }
                stroke="var(--dim)"
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
            )}
          </g>
        )
      })}
      {points.map((m) => {
        const selected = (hot ?? current)?.id === m.id
        const color = ink(m.change)
        return (
          <g key={m.id} className="dwChangePoint" {...controls(m)}>
            <rect x={m.x - step / 2 + 2} y={m.y - 22} width={step - 4} height="64" fill="transparent" />
            <circle
              cx={m.x}
              cy={m.y}
              r="18"
              className="dwMapFocus"
              fill={color}
              fillOpacity=".12"
              stroke={selected ? color : 'transparent'}
            />
            {selected && (
              <circle
                cx={m.x}
                cy={m.y}
                r="19"
                stroke={color}
                strokeWidth="2.5"
                strokeDasharray="9 6"
                fill="none"
              />
            )}
            <circle cx={m.x} cy={m.y} r="11.5" fill="var(--surface)" stroke={color} strokeWidth="2" />
            <text x={m.x} y={m.y + 5} textAnchor="middle" fill={color} fontSize="15" fontWeight="700">
              {sign[m.change]}
            </text>
            <text
              x={m.x}
              y={m.y + 34}
              textAnchor="middle"
              fontSize="12"
              fontWeight={selected ? 700 : 500}
              fill="var(--text)"
            >
              {shortLabel(m.scene.title, Math.min(11, Math.max(4, Math.floor(step / 13))))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
