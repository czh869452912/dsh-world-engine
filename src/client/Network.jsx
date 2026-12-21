import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useProjection } from './useProjection.js'
import { RelationForm, StagedRelations, stageRelation } from './RelationForm.jsx'
import { arrange, frame, networkDiff, connectionIndex } from './network.js'
import { Independent } from './Independent.jsx'
import { neighborhoods, groupLayout, connection, overviewIndex, kindOf, isMembership } from './clusters.js'
import { NetworkOverview } from './NetworkOverview.jsx'
import { CompoundField, FrameZoom } from './CompoundField.jsx'
import { symbols, tones, short, activate } from './networkMarks.js'
import { DossierFace } from './Dossier.jsx'
import { templates } from '../project/dossier.ts'
import { ModeSwitch, useAppearance } from './Observatory.jsx'
const faction = (ref) => ref.startsWith('faction:')
const person = (ref) => ref.startsWith('character:')
const settings = (ref) => !person(ref) && !faction(ref)

function Field({ nodes, edges, center, delta, select, card, pick, edge, zoom, memory, groups }) {
  const layout = useRef(memory?.layout),
    port = useRef(null),
    pan = useRef(memory?.pan)
  const drag = useRef()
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
  const routes = useMemo(
    () =>
      new Map(edges.map((e) => [e.key, connection(field, field.nodes.get(e.from), field.nodes.get(e.to))])),
    [field, edges]
  )
  const light = nodes.some((n) => n.ref === hover) ? hover : ''
  const link = edges.find((e) => e.key === edge)
  const neighbors = new Set(
    edges.filter((e) => light && (e.from === light || e.to === light)).flatMap((e) => [e.from, e.to])
  )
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
    const { x, y } = zoom && pan.current?.center === center ? pan.current : { x: 0.5, y: 0.5 }
    el.scrollLeft = x * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = y * el.scrollHeight - el.clientHeight / 2
    if (!zoom) {
      pan.current = null
      if (memory) memory.pan = null
    }
  }, [zoom, center, w, h])
  return (
    <div
      className="dwNetField"
      ref={port}
      onScroll={({ currentTarget: el }) => {
        if (!zoom) return
        pan.current = {
          center,
          x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
          y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight
        }
        if (memory) memory.pan = pan.current
      }}
      data-zoom={!!zoom}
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
          width: field.center
            ? 'min(' + (zoom || 1) * 100 + '%, ' + w * (zoom || 1) + 'px)'
            : 'min(' + (zoom || 1) * 100 + '%, calc(var(--field-limit) * ' + (w / h) * (zoom || 1) + '))'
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
        {edges.map((e) => {
          const a = field.nodes.get(e.from),
            b = field.nodes.get(e.to)
          const hot = delta.changed.has(e.key)
          const selected = edge === e.key
          const title = a.name + ' · ' + e.current.map((r) => r.label).join(' / ') + ' · ' + b.name
          const color = selected
            ? 'var(--ink)'
            : hot
              ? 'var(--accent)'
              : e.hint
                ? 'var(--rule)'
                : 'var(--mark)'
          const linked = light && (light === a.ref || light === b.ref)
          const cross = groups && (!a.cluster || a.cluster !== b.cluster)
          const { path, x, y } = routes.get(e.key)
          return (
            <g
              key={e.key}
              {...activate(() => pick(e.key))}
              aria-label={title}
              aria-pressed={selected}
              opacity={
                selected || linked
                  ? 1
                  : light
                    ? 0.1
                    : link
                      ? 0.18
                      : cross
                        ? 0.2
                        : e.hint && edges.length > 15
                          ? 0.58
                          : 1
              }
            >
              <title>{title}</title>
              <path d={path} fill="none" stroke="transparent" strokeWidth="14" />
              <path
                key={e.signature}
                className={hot ? 'dwNewLink' : ''}
                pathLength="1"
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={selected || linked ? 3 : e.hint ? 1.65 : hot ? 2.6 : 2}
                strokeDasharray={e.hint ? '.025 .024' : undefined}
              />
              {!(field.center && compact) &&
                (selected ||
                  (linked && !e.hint && light !== center) ||
                  (!light && !link && !e.hint && (field.center || edges.length <= 6))) && (
                  <text
                    textAnchor="middle"
                    x={x}
                    y={y + 4}
                    fill={color}
                    fontSize="12"
                    stroke="var(--plot)"
                    strokeWidth="5"
                    paintOrder="stroke"
                  >
                    {short(e.current[0].label, 7)}
                  </text>
                )}
            </g>
          )
        })}
        {[...field.nodes.values()].map((n) => {
          const org = faction(n.ref),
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
              opacity={
                light
                  ? light !== n.ref && !neighbors.has(n.ref)
                    ? 0.36
                    : 1
                  : link && ![link.from, link.to].includes(n.ref)
                    ? 0.42
                    : 1
              }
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
                  active || (link && [link.from, link.to].includes(n.ref))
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
  )
}
export function Network({
  map,
  baseline,
  baselineLabel = '正史',
  compareAt = false,
  initial = '',
  time,
  onTime,
  caption,
  controls,
  open,
  memory,
  showEvent,
  desk,
  head,
  propose
}) {
  const [focus, setFocus] = useState(memory?.focus ?? initial),
    [edge, pick] = useState(memory?.edge ?? ''),
    [layer, filter] = useState(memory?.layer ?? 'all')
  const [hints, toggle] = useState(memory?.hints ?? null),
    [grouped, group] = useState(memory?.grouped ?? true),
    [zoom, scale] = useState(memory?.zoom ?? 0),
    [playing, play] = useState(false)
  const [pinned, pin] = useState(memory?.pinned ?? null)
  const [mode, switchMode] = useState(memory?.display)
  const [connected, setConnected] = useState(memory?.connected)
  const [hideLoose, setHideLoose] = useState(memory?.hideLoose ?? true)
  const [strict, setStrict] = useState(memory?.strict ?? false)
  const [beside, setBeside] = useState(memory?.beside)
  const [preview, showCard] = useState(null)
  const inspect = useRef(null)
  const createForm = useRef(null)
  const [clue, revealClue] = useState('')
  const compareFrom = (value) => {
    if (memory) memory.pinned = value
    pin(value)
  }
  useEffect(() => {
    if (memory)
      Object.assign(memory, {
        focus,
        edge,
        layer,
        hints,
        zoom,
        grouped,
        display: mode,
        connected,
        hideLoose,
        beside,
        strict
      })
  }, [memory, focus, edge, layer, hints, zoom, grouped, mode, connected, hideLoose, strict, beside])
  const at = Math.min(time ?? map.through, map.through)
  const index = map.times.findLastIndex((t) => t <= at)
  const prior = map.times[index - 1]
  const localClue = !!clue && clue === focus && map.nodes.some((n) => n.ref === focus && n.at <= at)
  const mentions =
    localClue ||
    (hints ??
      (map.nodes.filter((n) => n.at <= at).length <= 15 &&
        !map.records.some((r) => r.at <= at && r.layer !== '提及' && !r.ended)))
  const now = useMemo(() => frame(map, at, mentions), [map, at, mentions])
  const before = useMemo(
    () =>
      pinned
        ? frame(pinned.map, pinned.at, mentions)
        : baseline && (compareAt || time == null)
          ? frame(baseline, compareAt ? Math.min(at, baseline.through) : baseline.through, mentions)
          : prior != null
            ? frame(map, prior, mentions)
            : null,
    [map, baseline, prior, mentions, time, pinned, compareAt, at]
  )
  const delta = useMemo(() => networkDiff(now, before), [now, before])
  const all = [...now.nodes.values()]
  const center = now.nodes.has(focus) ? focus : ''
  const card = (ref) => {
    if (open) return open(ref)
    play(false)
    showCard(ref)
  }
  const select = (ref) => {
    setFocus(ref)
    revealClue('')
    pick('')
    filter('all')
    scale(0)
  }
  const activeLayer = layer === 'changes' && !before ? 'all' : layer
  const { nodes, edges, removed } = useMemo(() => {
    const near = new Set([center])
    const matches = (e) => {
      if (center && e.from !== center && e.to !== center) return false
      const a = faction(e.from),
        b = faction(e.to)
      if (activeLayer === 'members') return (a && person(e.to)) || (b && person(e.from))
      if (activeLayer === 'people') return person(e.from) && person(e.to)
      if (activeLayer === 'groups') return a && b
      if (activeLayer === 'settings') return settings(e.from) || settings(e.to)
      return true
    }
    const eligible = [...now.edges.values()].filter(
      (e) =>
        matches(e) &&
        (activeLayer !== 'changes' || delta.changed.has(e.key)) &&
        (activeLayer !== 'hints' || e.hint)
    )
    for (const e of eligible)
      if (
        e.from === center ||
        e.to === center ||
        (!center && ['members', 'hints', 'settings'].includes(activeLayer))
      ) {
        near.add(e.from)
        near.add(e.to)
      }
    const nodes = [...now.nodes.values()].filter(
      (n) =>
        (!center || near.has(n.ref)) &&
        (activeLayer === 'all' ||
          (activeLayer === 'changes' && (delta.touched.has(n.ref) || delta.added.has(n.ref))) ||
          (activeLayer === 'people' && person(n.ref)) ||
          (activeLayer === 'settings' && (settings(n.ref) || near.has(n.ref))) ||
          (activeLayer === 'groups' && faction(n.ref)) ||
          (['members', 'hints'].includes(activeLayer) && near.has(n.ref)) ||
          n.ref === center)
    )
    return {
      nodes,
      edges: eligible,
      removed: delta.removed.filter((e) => matches(e) && (activeLayer !== 'hints' || e.hint))
    }
  }, [now, activeLayer, center, delta])
  const lost = removed.find((e) => e.key === edge)
  const current = edges.find((e) => e.key === edge) ?? lost
  const priorEdge = before?.edges.get(edge)
  const linked = useMemo(() => {
    if (
      center ||
      activeLayer === 'changes' ||
      (!edges.length && (nodes.length <= 15 || !['all', 'settings'].includes(activeLayer)))
    )
      return nodes
    const ends = new Set(edges.flatMap((e) => [e.from, e.to]))
    return nodes.filter((n) => ends.has(n.ref))
  }, [nodes, edges, center, activeLayer])
  const overview = useMemo(() => (center ? null : overviewIndex(nodes, edges)), [center, nodes, edges])
  const canCompare =
    !!overview?.factions.length && !!overview.people.length && ['all', 'members'].includes(activeLayer)
  const dense = all.length > 15 || now.edges.size > 20
  const auto = dense ? (overview?.factions.length ? 'factions' : 'types') : 'graph'
  const display = center || !nodes.length ? 'graph' : mode === 'matrix' && !canCompare ? auto : (mode ?? auto)
  const graph = display === 'graph'
  const compound = display === 'factions' || display === 'types'
  const sidebar = beside ?? (!!current || activeLayer === 'changes' || !!pinned)
  const hide = compound ? hideLoose : (connected ?? dense)
  const visible = hide ? linked : nodes
  const regions = useMemo(
    () => (!graph || center || !visible.length ? null : neighborhoods(visible, edges)),
    [graph, center, visible, edges]
  )
  const inspectLink = (key) => {
    pick(key)
    requestAnimationFrame(() => inspect.current?.scrollIntoView({ block: 'nearest' }))
  }
  const inspectClue = (ref, key) => {
    select(ref)
    revealClue(ref)
    inspectLink(key)
  }
  const createLink = (ref) => {
    select(ref)
    requestAnimationFrame(() => {
      const form = createForm.current
      if (!form) return
      form.open = true
      form.scrollIntoView({ block: 'nearest' })
      form.querySelector('select[aria-label="关系终点"]')?.focus()
    })
  }
  const projected = now.nodes.get(preview)
  const selected = now.nodes.get(center)
  const name = (ref) => now.nodes.get(ref)?.name ?? before?.nodes.get(ref)?.name ?? ref
  const tick = (i) => onTime(i >= map.times.length - 1 ? null : map.times[Math.max(i, 0)])
  useEffect(() => {
    if (!playing) return
    if (index >= map.times.length - 1) {
      play(false)
      return
    }
    const handle = setTimeout(() => tick(index + 1), 1250)
    return () => clearTimeout(handle)
  }, [playing, index, map])
  const actual = edges.filter((e) => !e.hint).length
  const contacts = useMemo(
    () => connectionIndex(mentions ? now : frame(map, at, true)),
    [map, at, mentions, now]
  )
  const suggested = mentions ? 0 : center ? (contacts.hints.get(center)?.length ?? 0) : contacts.suggested
  const hidden = useMemo(
    () => new Map([...contacts.hints].map(([ref, pairs]) => [ref, pairs.length])),
    [contacts]
  )
  const independent =
    activeLayer === 'settings' ? contacts.independent.filter((n) => settings(n.ref)) : contacts.independent
  return (
    <div className="dwNetwork">
      <div className="dwNetHead">
        <strong>关系图谱　T{at}</strong>
        {!center && !!nodes.length && (
          <div className="dwNetViews" role="group" aria-label="布局方式">
            {[
              ['factions', '势力框图'],
              ['types', '类型框图'],
              ['graph', '连线图'],
              ['overview', '分层总览'],
              ['matrix', '势力交叉表']
            ].map(
              ([id, label]) =>
                (id !== 'matrix' || canCompare) && (
                  <button
                    key={id}
                    aria-pressed={display === id}
                    onClick={() => {
                      switchMode(id)
                      scale(0)
                    }}
                  >
                    {label}
                  </button>
                )
            )}
          </div>
        )}
        <span>{caption}</span>
        {compound && (
          <button
            className="dwFrameAside"
            aria-pressed={sidebar}
            onClick={() => setBeside(!sidebar)}
            title="切换关系明细在下方或右侧显示"
          >
            并排明细
          </button>
        )}
        {desk && (
          <button onClick={() => desk({ network: true, focus: center, at, pinned })}>世界线回看 ↗</button>
        )}
        {controls}
      </div>
      <div className="dwNetControls">
        <select aria-label="聚焦实体" value={center} onChange={(e) => select(e.target.value)}>
          <option value="">全局 · {all.length} 个对象</option>
          {all.map((n) => (
            <option key={n.ref} value={n.ref}>
              {templates[kindOf(n.ref)].title} · {n.name}
            </option>
          ))}
        </select>
        <select
          aria-label="关系图层"
          value={activeLayer}
          onChange={(e) => {
            filter(e.target.value)
            if (e.target.value === 'hints') toggle(true)
            pick('')
          }}
        >
          <option value="all">全部</option>
          <option value="people">人物间</option>
          <option value="groups">势力间</option>
          <option value="members">人物与势力</option>
          <option value="settings">物品、地点、故事线与世界观</option>
          <option value="hints">待核实提及</option>
          <option value="changes" disabled={!before}>
            只看变化
          </option>
        </select>
        <button
          aria-pressed={mentions}
          disabled={display === 'matrix'}
          title={suggested ? '另有 ' + suggested + ' 对名称提及待核实' : '切换未确认的文本提及'}
          onClick={() => {
            if (layer === 'hints') filter('all')
            if (!localClue || hints) toggle(!mentions)
            revealClue('')
            if (current?.hint) pick('')
          }}
        >
          虚线提及
        </button>
        {!!suggested && activeLayer === 'all' && display !== 'matrix' && <small>{suggested} 对待核实</small>}
        <button
          aria-pressed={!!pinned}
          title="锁定当前关系快照，再切换时刻或版本"
          onClick={() => compareFrom(pinned ? null : { map, at, caption })}
        >
          {pinned ? '取消对照' : '固定对照'}
        </button>
        {display === 'factions' && !!overview.factions.length && (
          <button
            aria-pressed={strict}
            title="仅把存在明确隶属关系的实体放进势力框，其他联系仍保留连线"
            onClick={() => setStrict(!strict)}
          >
            仅按隶属分组
          </button>
        )}
        {(graph || compound) && (
          <>
            {linked.length < nodes.length && (
              <button
                aria-pressed={hide}
                onClick={() => {
                  if (compound) setHideLoose(!hide)
                  else setConnected(!hide)
                  scale(0)
                }}
              >
                {hide ? '显示' : '隐藏'}无连线实体 {nodes.length - linked.length}
              </button>
            )}
            {regions && (
              <button
                aria-pressed={grouped}
                title="按唯一直接关联的势力分区，含虚线时也计入提及"
                onClick={() => {
                  group(!grouped)
                  scale(0)
                }}
              >
                势力分区
              </button>
            )}
            {compound ? (
              <FrameZoom {...{ zoom, scale }} />
            ) : (
              <>
                <button
                  disabled={zoom === 0.6}
                  onClick={() => scale(Math.max(0.6, (zoom || 1) / 1.25))}
                  aria-label="缩小关系图"
                >
                  −
                </button>
                <button aria-label="适配关系图" onClick={() => scale(0)}>
                  {zoom ? Math.round(zoom * 100) + '%' : '适配'}
                </button>
                <button
                  disabled={zoom === 10}
                  onClick={() => scale(Math.min(10, (zoom || 1) * 1.25))}
                  aria-label="放大关系图"
                >
                  ＋
                </button>
                {nodes.length > 9 && (
                  <button
                    aria-label="按原尺寸阅读关系图"
                    onClick={({ currentTarget }) => {
                      const svg = currentTarget.closest('.dwNetwork').querySelector('.dwNetField svg')
                      if (svg)
                        scale(
                          Math.min(
                            10,
                            Math.max(
                              1,
                              (svg.viewBox.baseVal.width * (zoom || 1)) / svg.getBoundingClientRect().width
                            )
                          )
                        )
                    }}
                  >
                    原寸
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
      <div className="dwNetGrid" data-compound={compound} data-side={sidebar}>
        <div className="dwNetPlot">
          {!center && (graph || compound) && ['all', 'settings'].includes(activeLayer) && (
            <Independent
              {...{ name, card, memory }}
              items={independent}
              hints={contacts.hints}
              empty={!visible.length}
              inspect={inspectClue}
              create={propose && head.project.entities?.length > 1 ? createLink : null}
            />
          )}
          {!compound && (
            <div className="dwNetLegend">
              {graph &&
                Object.entries(symbols).map(
                  ([kind, mark]) =>
                    nodes.some((n) => kindOf(n.ref) === kind) && (
                      <span key={kind} style={{ color: 'var(--' + tones[kind] + ')' }}>
                        {mark} {templates[kind].title}
                      </span>
                    )
                )}
              {display !== 'matrix' && <span>实线 {actual} 对</span>}
              {display !== 'matrix' && mentions && <span>虚线 {edges.length - actual} 对 · 待核实</span>}
              {display === 'matrix' && (
                <span>
                  人物与势力 · {overview.people.reduce((n, p) => n + p.groups.size, 0)} 对已确认联系
                </span>
              )}
              {graph && !selected && <span>点节点聚焦，再点查看档案</span>}
              {graph && regions && grouped && <span>悬停看跨区联系 · 分区只表示关联</span>}
              {selected && <button onClick={() => card(center)}>查看档案 ↗</button>}
              {center && <button onClick={() => select('')}>返回全局</button>}
            </div>
          )}
          {!visible.length && nodes.length ? (
            <p>此范围暂无连线。可查阅独立档案，或显示全部无连线实体。</p>
          ) : compound ? (
            <CompoundField
              nodes={visible}
              actual={actual}
              byType={display === 'types'}
              pick={inspectLink}
              {...{ edges, strict, zoom, edge, delta, memory, select, card }}
            />
          ) : !graph ? (
            <NetworkOverview
              index={overview}
              layer={activeLayer}
              matrix={display === 'matrix'}
              {...{ memory, card, select, edge, delta }}
              hidden={activeLayer === 'all' && !mentions ? hidden : null}
              reveal={(ref) => {
                select(ref)
                toggle(true)
              }}
              pick={inspectLink}
            />
          ) : nodes.length ? (
            <Field
              nodes={visible}
              {...{ edges, center, delta, select, card, pick, edge, zoom, memory }}
              groups={grouped && regions}
            />
          ) : (
            <p>{!all.length ? '尚无实体。设定保存后会在这里出现。' : '此范围暂无对象。'}</p>
          )}
          {map.times.length > 1 && (
            <div className="dwNetTime">
              <button
                onClick={() => {
                  if (!playing && index === map.times.length - 1) tick(0)
                  play(!playing)
                }}
              >
                {playing ? '暂停' : '回放'}
              </button>
              <button
                disabled={!index}
                onClick={() => {
                  play(false)
                  tick(index - 1)
                }}
                aria-label="关系上一刻"
              >
                ‹
              </button>
              <input
                type="range"
                aria-label="关系演进"
                min="0"
                max={map.times.length - 1}
                value={index}
                onChange={(e) => {
                  play(false)
                  tick(+e.target.value)
                }}
              />
              <button
                disabled={index === map.times.length - 1}
                onClick={() => {
                  play(false)
                  tick(index + 1)
                }}
                aria-label="关系下一刻"
              >
                ›
              </button>
              <button
                onClick={() => {
                  play(false)
                  onTime(null)
                }}
              >
                最新 T{map.through}
              </button>
            </div>
          )}
        </div>
        <div className="dwNetInspect">
          <div className="dwNetCaption">
            <b>{current ? '关系沿革' : selected ? '局部联系' : '全局联系'}</b>
            <span>
              {nodes.length} 个对象　{edges.length} 对关系
            </span>
          </div>
          {before && (
            <div role="status" className="dwNetDelta">
              {pinned
                ? '对照 ' + pinned.caption + ' · T' + pinned.at
                : baseline && (compareAt || time == null)
                  ? '相对' + baselineLabel + (compareAt ? ' · T' + Math.min(at, baseline.through) : '')
                  : '较 T' + prior}
              　全局新增 {delta.added.size} 个对象 · {delta.changed.size} 对连线变化 · 移除{' '}
              {delta.removed.length} 对
              {!!delta.missing.length && (
                <details>
                  <summary>减少 {delta.missing.length} 个对象</summary>
                  {delta.missing.map((n) => n.name).join('、')}
                </details>
              )}
            </div>
          )}
          <StagedRelations {...{ propose, name, head }} />
          {current ? (
            <div className="dwNetDetail" ref={inspect} key={current.key}>
              <button onClick={() => pick('')}>收起</button>　
              <button disabled={!now.nodes.has(current.from)} onClick={() => select(current.from)}>
                {name(current.from)}
              </button>{' '}
              ／{' '}
              <button disabled={!now.nodes.has(current.to)} onClick={() => select(current.to)}>
                {name(current.to)}
              </button>
              {lost && <div>已移除 · 以下为对照时的记录</div>}
              {!lost && priorEdge && delta.changed.has(current.key) && (
                <div className="dwNetDelta">
                  对照时 ·{' '}
                  {priorEdge.current
                    .map((r) => name(r.from) + ' → ' + name(r.to) + '　' + r.label)
                    .join(' ／ ')}
                </div>
              )}
              {!lost && propose && (
                <RelationForm
                  key={head.request + current.key}
                  edge={current}
                  {...{ name, head, map, propose }}
                />
              )}
              {[...current.history].reverse().map((r, i) => (
                <div key={i}>
                  <b>
                    {current.current.includes(r) ? (lost ? '对照时 · ' : '当前 · ') : ''}T{r.at}　
                    {name(r.from)} → {name(r.to)} · {r.ended ? '解除 ' : ''}
                    {isMembership(r) && '隶属 · '}
                    {r.label}
                  </b>
                  <div>
                    {r.source}
                    {r.event && showEvent && !lost && (
                      <button onClick={() => showEvent(r.event)}>追溯事件 ↗</button>
                    )}
                    {r.detail ? '　' + r.detail : ''}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {selected && (
                <div className="dwNetDetail">
                  <strong>{selected.name}</strong> <button onClick={() => card(center)}>资料 ↗</button>
                  <div>{selected.summary}</div>
                </div>
              )}
              {propose && (
                <RelationForm
                  key={head.request + center}
                  formRef={createForm}
                  {...{ center, name, head, map, propose }}
                />
              )}
              <div className="dwNetRows">
                {[...edges]
                  .sort(
                    (a, b) =>
                      Number(delta.changed.has(b.key)) - Number(delta.changed.has(a.key)) ||
                      b.current[0].at - a.current[0].at
                  )
                  .map((e) => (
                    <button key={e.key} onClick={() => pick(e.key)}>
                      <small>{delta.changed.get(e.key) ?? 'T' + e.current[0].at}</small>
                      {e.current
                        .map(
                          (r) =>
                            name(r.from) +
                            (e.hint ? ' · ' : ' → ') +
                            name(r.to) +
                            '　' +
                            (isMembership(r) ? '隶属 · ' : '') +
                            r.label
                        )
                        .join(' ／ ')}
                      　›
                    </button>
                  ))}
                {removed.map((e) => (
                  <button key={e.key} onClick={() => pick(e.key)}>
                    已移除 · {name(e.from)} ／ {name(e.to)}　{e.current[0].label}　›
                  </button>
                ))}
              </div>
              {!edges.length && !!all.length && (
                <p>此范围没有生效的连线。可在聊天中指定关系，也可打开虚线查看设定中的名称提及。</p>
              )}
            </>
          )}
        </div>
      </div>
      {projected && (
        <NetworkDesk title={projected.name} label="实体档案" close={() => showCard(null)}>
          <DossierFace
            head={{ project: { assets: [] }, through: at }}
            item={{ ...projected, kind: kindOf(preview), id: preview.slice(preview.indexOf(':') + 1) }}
            status={(caption || '关系快照') + ' · 只读'}
          />
        </NetworkDesk>
      )}
    </div>
  )
}

function NetworkDesk({ children, close, title, label = '关系沙盘' }) {
  const ref = useRef()
  const mode = useAppearance()
  React.useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      className="dwNetDesk"
      ref={ref}
      onCancel={(e) => {
        e.stopPropagation()
        close()
      }}
    >
      <div className="dwLineTop">
        <strong>
          {label}　<small>{title}</small>
        </strong>
        <div className="dwHeadTools">
          <ModeSwitch mode={mode} />
          <button onClick={close}>收回</button>
        </div>
      </div>
      {children}
    </dialog>
  )
}

export function ReviewNetwork({ proposal, send, book }) {
  const [opened, expand] = useState(false)
  const [view, set] = useState()
  const [error, fail] = useState('')
  const [time, seek] = useState(null)
  const memory = useRef({ layer: 'changes' })
  useEffect(() => {
    if (!opened || view) return
    let active = true
    send({ op: 'reviewNetwork', book, request: proposal.request }).then(
      (result) => {
        if (active) {
          set(result)
          fail('')
        }
      },
      (error) => {
        if (active) fail(String(error))
      }
    )
    return () => {
      active = false
    }
  }, [opened, view, book, proposal.request])
  return (
    <>
      <button onClick={() => expand(true)} aria-haspopup="dialog">
        对照提案关系图 ↗
      </button>
      {opened && (
        <NetworkDesk title="提案对照" close={() => expand(false)}>
          {view ? (
            <Network
              {...view}
              time={time}
              onTime={seek}
              memory={memory.current}
              compareAt
              baselineLabel={'基线 v' + proposal.base}
              caption="提案 · 只读"
            />
          ) : error ? (
            <p role="alert">{error}</p>
          ) : (
            <p>读取关系…</p>
          )}
        </NetworkDesk>
      )}
    </>
  )
}
export function LiveNetwork({ data, send, initial, open, run, inspect, showEvent, desk, memory }) {
  const [wide, expand] = useState(memory.wide ?? false)
  useEffect(() => {
    memory.wide = wide
  }, [memory, wide])
  const { value, error } = useProjection('network', data, send)
  const [canon, lock] = useState(memory.canon ?? false),
    [time, seek] = useState(memory.time ?? null)
  useEffect(() => {
    Object.assign(memory, { canon, time })
  }, [memory, canon, time])
  const base = data.head.base + 1
  const [batch, stage] = useState(memory.batch)
  const [busy, lockForm] = useState(false)
  const items = batch?.request === data.head.request ? (batch?.items ?? []) : []
  const save = (items) => {
    memory.batch = { request: data.head.request, items }
    stage(memory.batch)
  }
  if (error) return <p role="alert">{error}</p>
  if (!value) return <p>读取关系…</p>
  const draft = !canon && value.draft
  const submit = async (r) => {
    lockForm(true)
    const request = crypto.randomUUID(),
      p = data.head.project
    const project = { ...p, relations: [...(p.relations ?? []), ...stageRelation(items, r)] }
    try {
      const label = project.relations
        .slice(p.relations?.length ?? 0)
        .some((r) => settings(r.from) || settings(r.to))
        ? '实体关系'
        : '人物与势力关系'
      if (await run({ op: 'propose', book: data.book, base, project, request, label })) {
        save([])
        await inspect(request)
      }
    } finally {
      lockForm(false)
    }
  }
  const propose = {
    submit,
    items,
    busy,
    add: (r) => save(stageRelation(items, r)),
    remove: (id) => save(items.filter((e) => e.id !== id))
  }
  const panel = (
    <Network
      map={draft ? draft.map : value.canon}
      baseline={draft ? value.canon : null}
      {...{ time, initial, memory }}
      showEvent={draft ? null : showEvent}
      desk={base && !draft ? desk : null}
      open={draft ? null : open}
      onTime={seek}
      head={data.head}
      propose={base && !draft && time == null ? propose : null}
      caption={
        draft ? (draft.status ? '待审' : '草稿') + ' · 第 ' + draft.step + ' 步 · 未采纳' : '正史 v' + base
      }
      controls={
        <>
          {!wide && (
            <button onClick={() => expand(true)} aria-haspopup="dialog">
              展开沙盘
            </button>
          )}
          <button
            aria-pressed={!canon}
            onClick={() => {
              lock(!canon)
              seek(null)
            }}
          >
            {canon ? '跟随 Agent' : '● 跟随中'}
          </button>
        </>
      }
    />
  )
  return wide ? (
    <NetworkDesk close={() => expand(false)} title={data.head.project.branch}>
      {panel}
    </NetworkDesk>
  ) : (
    panel
  )
}
