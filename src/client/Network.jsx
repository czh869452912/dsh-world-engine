import React, { useEffect, useMemo, useRef, useState } from 'react'
import { arrange, frame, networkDiff } from './network.js'
import { neighborhoods, groupLayout, connection } from './clusters.js'
import { ModeSwitch, useAppearance } from './Observatory.jsx'
const faction = (ref) => ref.startsWith('faction:')
const short = (text, n = 6) =>
  Array.from(text).length > n
    ? Array.from(text)
        .slice(0, n - 1)
        .join('') + '…'
    : text
const activate = (fn) => ({
  role: 'button',
  tabIndex: 0,
  onClick: fn,
  onKeyDown: (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }
})

function Field({ nodes, edges, center, delta, select, pick, edge, zoom, memory, groups }) {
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
        aria-label="人物与势力关系图"
        viewBox={'0 0 ' + w + ' ' + h}
        style={{
          width: 'min(' + (zoom || 1) * 100 + '%, calc(var(--field-limit) * ' + (w / h) * (zoom || 1) + '))'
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
          const { path, x, y } = connection(field, a, b)
          return (
            <g
              key={e.key}
              {...activate(() => pick(e.key))}
              aria-label={title}
              aria-pressed={selected}
              opacity={
                selected || linked ? 1 : light ? 0.1 : cross ? 0.2 : e.hint && edges.length > 15 ? 0.58 : 1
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
              {(selected || (!e.hint && (center || edges.length <= 9))) && (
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
          const color = active ? 'var(--ink)' : hot ? 'var(--accent)' : org ? 'var(--org)' : 'var(--mark)'
          return (
            <g
              key={n.ref}
              {...activate(() => select(active ? '' : n.ref))}
              aria-label={'聚焦' + n.name}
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
              <title>{n.name}</title>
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
              {org ? (
                <path fill="var(--org)" d="M-36 -5l5 5 -5 5 -5 -5Z" />
              ) : (
                <circle cx="-36" r="4" fill="var(--mark)" />
              )}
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
function DefineRelation({ edge, name, project, propose }) {
  const [label, write] = useState(''),
    [reverse, flip] = useState(false),
    [busy, lock] = useState(false)
  const source = edge.current[0]
  const from = reverse ? source.to : source.from,
    to = reverse ? source.from : source.to
  const [event, bind] = useState(source.event ?? '')
  if (![from, to].every((ref) => project.entities?.some((e) => e.kind + ':' + e.id === ref))) return null
  return (
    <details>
      <summary>把提及整理成关系</summary>
      <button onClick={() => flip(!reverse)}>
        {name(from)} → {name(to)} ⇄
      </button>
      <select aria-label="关系生效依据" value={event} onChange={(e) => bind(e.target.value)}>
        <option value="">初始设定</option>
        {project.actions
          .filter((a) => a.at <= project.horizon)
          .map((a) => (
            <option value={a.id} key={a.id}>
              T{a.at} · {a.fragment?.title ?? a.id}
            </option>
          ))}
      </select>
      <input
        aria-label="关系说明"
        value={label}
        maxLength={200}
        placeholder="例如 隶属、师徒、竞争"
        onChange={(e) => write(e.target.value)}
      />
      <button
        disabled={!label.trim() || busy}
        onClick={async () => {
          lock(true)
          try {
            await propose({ id: crypto.randomUUID(), from, to, label: label.trim(), ...(event && { event }) })
          } finally {
            lock(false)
          }
        }}
      >
        生成关系提案
      </button>
    </details>
  )
}
export function Network({
  map,
  baseline,
  initial = '',
  time,
  onTime,
  caption,
  controls,
  open,
  memory,
  showEvent,
  desk,
  project,
  propose
}) {
  const [focus, setFocus] = useState(memory?.focus ?? initial),
    [edge, pick] = useState(memory?.edge ?? ''),
    [layer, filter] = useState(memory?.layer ?? 'all')
  const [hints, toggle] = useState(memory?.hints ?? null),
    [grouped, group] = useState(memory?.grouped ?? true),
    [zoom, scale] = useState(memory?.zoom ?? 0),
    [playing, play] = useState(false)
  useEffect(() => {
    if (memory) Object.assign(memory, { focus, edge, layer, hints, zoom, grouped })
  }, [memory, focus, edge, layer, hints, zoom, grouped])
  const at = Math.min(time ?? map.through, map.through)
  const index = map.times.findLastIndex((t) => t <= at)
  const prior = map.times[index - 1]
  const mentions = hints ?? !map.records.some((r) => r.at <= at && r.layer !== '提及' && !r.ended)
  const now = useMemo(() => frame(map, at, mentions), [map, at, mentions])
  const before = useMemo(
    () =>
      baseline && time == null
        ? frame(baseline, baseline.through, mentions)
        : prior != null
          ? frame(map, prior, mentions)
          : null,
    [map, baseline, prior, mentions, time]
  )
  const delta = useMemo(() => networkDiff(now, before), [now, before])
  const all = [...now.nodes.values()]
  const center = now.nodes.has(focus) ? focus : ''
  const select = (ref) => {
    setFocus(ref)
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
      if (activeLayer === 'members') return a !== b
      if (activeLayer === 'people') return !a && !b
      if (activeLayer === 'groups') return a && b
      return true
    }
    const eligible = [...now.edges.values()].filter(
      (e) => matches(e) && (activeLayer !== 'changes' || delta.changed.has(e.key))
    )
    for (const e of eligible)
      if (e.from === center || e.to === center || (!center && activeLayer === 'members')) {
        near.add(e.from)
        near.add(e.to)
      }
    const nodes = [...now.nodes.values()].filter(
      (n) =>
        (!center || near.has(n.ref)) &&
        (activeLayer === 'all' ||
          (activeLayer === 'changes' && (delta.touched.has(n.ref) || delta.added.has(n.ref))) ||
          (activeLayer === 'people' && !faction(n.ref)) ||
          (activeLayer === 'groups' && faction(n.ref)) ||
          (activeLayer === 'members' && near.has(n.ref)) ||
          n.ref === center)
    )
    return { nodes, edges: eligible, removed: delta.removed.filter(matches) }
  }, [now, activeLayer, center, delta])
  const current = edges.find((e) => e.key === edge)
  const regions = useMemo(() => (center ? null : neighborhoods(nodes, edges)), [center, nodes, edges])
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
  return (
    <div className="dwNetwork">
      <div className="dwNetHead">
        <strong>关系图谱　T{at}</strong>
        <span>{caption}</span>
        {desk && <button onClick={() => desk({ network: true, focus: center, at })}>世界线回看 ↗</button>}
        {controls}
      </div>
      <div className="dwNetControls">
        <select aria-label="聚焦人物或势力" value={center} onChange={(e) => select(e.target.value)}>
          <option value="">全局 · {all.length} 个对象</option>
          {all.map((n) => (
            <option key={n.ref} value={n.ref}>
              {faction(n.ref) ? '势力' : '人物'} · {n.name}
            </option>
          ))}
        </select>
        <select
          aria-label="关系图层"
          value={activeLayer}
          onChange={(e) => {
            filter(e.target.value)
            pick('')
          }}
        >
          <option value="all">全部</option>
          <option value="people">人物间</option>
          <option value="groups">势力间</option>
          <option value="members">人物与势力</option>
          <option value="changes" disabled={!before}>
            只看变化
          </option>
        </select>
        <button aria-pressed={mentions} onClick={() => toggle(!mentions)}>
          虚线提及
        </button>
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
                    Math.max(1, (svg.viewBox.baseVal.width * (zoom || 1)) / svg.getBoundingClientRect().width)
                  )
                )
            }}
          >
            原寸
          </button>
        )}
      </div>
      <div className="dwNetGrid">
        <div className="dwNetPlot">
          <div className="dwNetLegend">
            <span>● 人物</span>
            <span>◆ 势力</span>
            <span>实线 {actual} 对</span>
            {mentions && <span>虚线 {edges.length - actual} 对 · 待核实</span>}
            {regions && grouped && <span>悬停看跨区联系 · 分区只表示关联</span>}
            {center && <button onClick={() => select('')}>返回全局</button>}
          </div>
          {nodes.length ? (
            <Field
              {...{ nodes, edges, center, delta, select, pick, edge, zoom, memory }}
              groups={grouped && regions}
            />
          ) : (
            <p>{!all.length ? '尚无人物或势力。设定保存后会在这里出现。' : '此范围暂无对象。'}</p>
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
              {baseline && time == null ? '相对正史' : '较 T' + prior}　全局新增 {delta.added.size} 个对象 ·{' '}
              {delta.changed.size} 对连线变化 · 移除 {delta.removed.length} 对
            </div>
          )}
          {current ? (
            <div className="dwNetDetail">
              <button onClick={() => pick('')}>收起</button>　
              <button onClick={() => select(current.from)}>{name(current.from)}</button> ／{' '}
              <button onClick={() => select(current.to)}>{name(current.to)}</button>
              {current.hint && propose && (
                <DefineRelation key={current.key} edge={current} {...{ name, project, propose }} />
              )}
              {[...current.history].reverse().map((r, i) => (
                <div key={i}>
                  <b>
                    {current.current.includes(r) ? '当前 · ' : ''}T{r.at}　{name(r.from)} → {name(r.to)} ·{' '}
                    {r.ended ? '解除 ' : ''}
                    {r.label}
                  </b>
                  <div>
                    {r.source}
                    {r.event && showEvent && <button onClick={() => showEvent(r.event)}>追溯事件 ↗</button>}
                    {r.detail ? '　' + r.detail : ''}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {selected && (
                <div className="dwNetDetail">
                  <strong>{selected.name}</strong>{' '}
                  {open && <button onClick={() => open(center)}>资料 ↗</button>}
                  <div>{selected.summary}</div>
                </div>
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
                        .map((r) => name(r.from) + (e.hint ? ' · ' : ' → ') + name(r.to) + '　' + r.label)
                        .join(' ／ ')}
                      　›
                    </button>
                  ))}
                {removed.map((e) => (
                  <div key={e.key}>
                    已移除 · {name(e.from)} ／ {name(e.to)}　{e.current[0].label}
                  </div>
                ))}
              </div>
              {!edges.length && !!all.length && (
                <p>此范围没有生效的连线。可在聊天中指定关系，也可打开虚线查看设定中的名称提及。</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function NetworkDesk({ children, close, title }) {
  const ref = useRef()
  const mode = useAppearance()
  React.useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog aria-label="关系沙盘" className="dwNetDesk" ref={ref} onCancel={close}>
      <div className="dwLineTop">
        <strong>
          关系沙盘　<small>{title}</small>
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

export function LiveNetwork({ data, send, initial, open, run, inspect, showEvent, desk, memory }) {
  const [wide, expand] = useState(memory.wide ?? false)
  useEffect(() => {
    memory.wide = wide
  }, [memory, wide])
  const [value, set] = useState(),
    [error, fail] = useState(''),
    [canon, lock] = useState(memory.canon ?? false),
    [time, seek] = useState(memory.time ?? null)
  useEffect(() => {
    Object.assign(memory, { canon, time })
  }, [memory, canon, time])
  const base = data.head.base + 1
  useEffect(() => {
    let live = true
    send({ op: 'network', book: data.book, base }).then(
      (v) => {
        if (live) {
          set({ ...v, base })
          fail('')
        }
      },
      (e) => {
        if (live) fail(String(e))
      }
    )
    return () => {
      live = false
    }
  }, [data.stamp])
  if (error) return <p role="alert">{error}</p>
  if (!value || value.base !== base) return <p>读取关系…</p>
  const draft = !canon && value.draft
  const propose = async (r) => {
    const request = crypto.randomUUID(),
      p = data.head.project
    const project = { ...p, relations: [...(p.relations ?? []), r] }
    if (await run({ op: 'propose', book: data.book, base, project, request, label: '人物与势力关系' }))
      await inspect(request)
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
      project={data.head.project}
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
