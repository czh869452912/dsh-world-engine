import React, { useState, useRef, useMemo, useLayoutEffect } from 'react'
import { plotLayout } from './plotLayout.js'
import { useDiagramZoom } from './useDiagramZoom.js'

const tones = ['var(--mark)', 'var(--blue)', 'var(--org)', 'var(--accent)']
const tone = (c) => tones[Math.round(c.row) % tones.length]
const badge = (j) =>
  j.kind === 'result' ? '共同结果' : j.members.some((m) => m.changed) ? '正文已改' : '共用正文'
const clock = (at) => 'T' + at
const path = (a, b) => {
  const x = (a.x + b.x) / 2
  return (
    'M' + (a.x + 59) + ' ' + a.y + ' C' + x + ' ' + a.y + ' ' + x + ' ' + b.y + ' ' + (b.x - 59) + ' ' + b.y
  )
}

function PlotLink({ link, pick }) {
  const sorted = [...link.cards].sort((a, b) => a.y - b.y)
  const color = link.kind === 'result' ? 'var(--gold)' : 'var(--mute)'
  return (
    <g>
      {sorted.slice(1).map((c, i) => {
        const a = sorted[i],
          x = (a.x + c.x) / 2,
          y = a.y + 63
        const same = a.x === c.x && c.y - a.y === 126
        return (
          <g key={i}>
            {same && link.kind === 'result' && (
              <rect
                x={x - 68}
                y={a.y - 44}
                width="136"
                height="214"
                rx="9"
                stroke={color}
                fill={color}
                fillOpacity=".08"
              />
            )}
            <path
              d={'M' + a.x + ' ' + a.y + ' L' + c.x + ' ' + c.y}
              stroke={color}
              strokeWidth="1.5"
              strokeDasharray={link.kind === 'text' ? '4 4' : undefined}
            />
            {same && (
              <foreignObject x={x - 59} y={y - 15} width="118" height="30">
                <button
                  className="dwJoinTag"
                  style={{ color }}
                  aria-label={badge(link) + ' · ' + link.title}
                  onClick={() => pick(a.node)}
                >
                  {link.kind === 'result' ? '◆ ' : '┊ '}
                  {badge(link)}
                </button>
              </foreignObject>
            )}
          </g>
        )
      })}
    </g>
  )
}

function ExplainJoin({ join, choose, label, current }) {
  const changed = join.members.some((m) => m.changed)
  return (
    <section className="dwPlotExplain" aria-label={badge(join)}>
      <div className="dwPlotTools">
        <strong>
          {badge(join)} · {join.title}
        </strong>
        <small>
          {join.condition ??
            (changed ? '原共同章节已有改动，保留各自版本。' : '两线共享同一段正文，经历分别保留。')}
        </small>
      </div>
      <div className="dwPlotCompare">
        {join.members.map((m, i) => (
          <div key={m.node} data-selected={current === m.node}>
            <button onClick={() => choose(m)} aria-pressed={current === m.node}>
              {label(m.route)}
              {m.changed ? ' · 已改' : ''} ↗
            </button>
            {join.memories?.map(({ actor, quotes }) => (
              <p key={actor}>
                <b>{actor}</b>　
                {quotes[i] ? clock(quotes[i].at) + '「' + quotes[i].note + '」' : '此时尚无对应记忆'}
              </p>
            ))}
          </div>
        ))}
      </div>
      {join.kind === 'result' && !join.memories?.length && (
        <small>此刻没有发现不同的记忆文本。其他状态可在版本对照中核对。</small>
      )}
    </section>
  )
}

export function PlotMap({ model, lines, active, focus, time, go, compact, fold }) {
  const { nodes, routes } = model
  const layout = useMemo(() => plotLayout(model), [model])
  const { width, height, cards, edges, byNode, links, forks } = layout
  const port = useRef(),
    drag = useRef()
  const [zoom, scale] = useState(0)
  const [available, measure] = useState(0)
  const [query, search] = useState('')
  const [passage, jump] = useState()
  const versions = useMemo(
    () => new Map(lines.flatMap((l) => l.versions.map((v) => [v.request, { ...v, line: l }]))),
    [lines]
  )
  const label = (rid) => {
    const v = versions.get(routes[rid]?.request)
    return v
      ? v.line.name + (v.request !== v.line.versions.at(-1)?.request ? ' · v' + v.revision : '')
      : '来源缺失'
  }
  const rid = routes.findIndex((r) => r.request === active)
  const route = routes[rid]
  const current =
    route?.steps.find((i) => nodes[i].at === time) ?? route?.steps.findLast((i) => nodes[i].at <= time)
  const card = byNode[current]
  const selection = nodes[current]
  const fit = Math.min(1.12, ((available || width) - 2) / width)
  const level = zoom || Math.max(0.85, fit)
  const restore = useDiagramZoom(port, level, scale, 0.2, 2)
  const eventIndex = useMemo(
    () =>
      new Map(
        route?.steps.flatMap((i) =>
          nodes[i].points.filter((p) => p.kind === '事件').map((p) => [p.id, { node: nodes[i], point: p }])
        )
      ),
    [route, nodes]
  )
  const chapters = route?.chapters ?? []
  const event = focus?.kind === '事件' ? focus.id : selection?.points.find((p) => p.kind === '事件')?.id
  const chapter =
    passage?.route === active && chapters[passage.index]?.events.includes(event)
      ? passage.index
      : chapters.findIndex((c) => c.events.includes(event))
  const pick = (node, point = node.points[0], target = node.routes.includes(rid) ? rid : node.routes[0]) => {
    const v = versions.get(routes[target].request)
    if (v) go(v, point)
  }
  const pickRoute = (i) => {
    const other = routes[i]
    const n = nodes[other.steps.find((k) => nodes[k].at === time) ?? other.steps.at(-1)]
    if (n) pick(n, n.points[0], i)
    else go(versions.get(other.request))
  }
  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    if (!q) return []
    return nodes.flatMap((n) =>
      n.points
        .filter((p) => p.title.toLocaleLowerCase().includes(q) || clock(p.at).toLowerCase() === q)
        .map((p) => ({ n, p }))
    )
  }, [nodes, query])
  const split = forks[0]
  const alternatives = forks.find((list) => list.includes(card) || (card && list[0].parent === card))
  useLayoutEffect(() => {
    const el = port.current
    const ro = new ResizeObserver(() => measure(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (restore()) return
    const el = port.current
    const target = card ?? cards[0]
    if (!target) return
    const x = target.x * level,
      y = target.y * level
    if (
      el.clientWidth < width * level &&
      (x - 70 * level < el.scrollLeft || x + 70 * level > el.scrollLeft + el.clientWidth)
    )
      el.scrollLeft = x - el.clientWidth / 2
    if (
      el.clientHeight < height * level &&
      (y - 56 * level < el.scrollTop || y + 56 * level > el.scrollTop + el.clientHeight)
    )
      el.scrollTop = y - el.clientHeight / 2
  }, [card, level, restore, available])
  const stops = card?.items.flatMap((n) => n.points.map((p) => ({ n, p }))) ?? []
  return (
    <div className="dwBraid dwPlot">
      <div className="dwMapHud">
        <select aria-label="浏览剧情路线" value={rid} onChange={(e) => pickRoute(+e.target.value)}>
          {routes.map((r, i) => (
            <option key={r.request} value={i}>
              {label(i)} · T{r.through}
            </option>
          ))}
        </select>
        {chapters.length > 0 && (
          <select
            aria-label="按正文跳转章节"
            value={chapter}
            onChange={(e) => {
              const c = chapters[+e.target.value]
              const entry = eventIndex.get(c?.events[0])
              if (entry) {
                jump({ route: active, index: +e.target.value })
                pick(entry.node, entry.point)
              }
            }}
          >
            <option value={-1} disabled>
              章节 · {chapters.length}
            </option>
            {chapters.map((c, i) => (
              <option key={i} value={i}>
                {c.title} · {c.events.length} 场
              </option>
            ))}
          </select>
        )}
        <input
          type="search"
          aria-label="查找剧情节点"
          placeholder="查剧情 / T 时刻"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div style={{ marginLeft: 'auto' }}>
          <button aria-label="缩小剧情图" onClick={() => scale(Math.max(0.2, level - 0.15))}>
            −
          </button>
          <button onClick={() => scale(zoom ? 0 : Math.max(0.2, Math.min(fit, 380 / height)))}>
            {zoom ? '复位' : '全图'}
          </button>
          <button aria-label="放大剧情图" onClick={() => scale(Math.min(2, level + 0.15))}>
            ＋
          </button>
          <button onClick={() => fold(!compact)}>{compact ? '展开详情' : '收起详情'}</button>
        </div>
      </div>
      {query.trim() && (
        <div className="dwPlotStrip">
          <small>{results.length} 处</small>
          {results.map(({ n, p }, i) => (
            <button
              key={i}
              onClick={() => {
                pick(n, p)
                search('')
              }}
            >
              {label(n.routes[0])} · T{n.at} {p.title}
            </button>
          ))}
        </div>
      )}
      <div
        className="dwPlotWindow"
        ref={port}
        tabIndex={0}
        aria-label="剧情图，可拖动或双指缩放"
        onPointerDown={(e) => {
          if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button')) return
          const el = port.current
          drag.current = [e.clientX + el.scrollLeft, e.clientY + el.scrollTop]
          el.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (drag.current) port.current.scrollTo(drag.current[0] - e.clientX, drag.current[1] - e.clientY)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <svg
          width={width * level}
          height={height * level}
          viewBox={'0 0 ' + width + ' ' + height}
          role="group"
          aria-label="已发生的剧情与分支"
        >
          {edges.map(({ from, to, meeting }, i) => {
            const chosen = to.node.routes.includes(rid)
            return (
              <g key={i}>
                <path
                  d={path(from, to)}
                  fill="none"
                  stroke={meeting ? 'var(--org)' : tone(to)}
                  strokeWidth={chosen ? 3 : 2}
                  opacity={chosen ? 1 : 0.7}
                />
                <circle cx={to.x - 63} cy={to.y} r="3" fill={meeting ? 'var(--org)' : tone(to)} />
              </g>
            )
          })}
          {links.map((link, i) => (
            <PlotLink key={i} {...{ link, pick }} />
          ))}
          {cards.map((c) => {
            const { node, items } = c
            const points = items.flatMap((n) => n.points)
            const first = points[0],
              stacked = items.length > 1
            const join = c.joins[0]
            const fork = c.parent?.children.length > 1 || (!c.parent && layout.roots.length > 1)
            const title = c.section || (node.meeting ? label(node.routes[0]) : first.title)
            const top = clock(node.at) + (stacked ? '–' + clock(items.at(-1).at) : '')
            const tag = stacked
              ? points.length + ' 件'
              : node.meeting
                ? '交汇'
                : join
                  ? label(node.routes[0])
                  : fork
                    ? label(node.routes[0])
                    : c.children.length > 1
                      ? '分歧'
                      : first.failed
                        ? '未成功'
                        : points.length > 1
                          ? '同刻 ' + points.length + ' 件'
                          : first.kind
            const selected = card === c
            return (
              <foreignObject key={c.index} x={c.x - 64} y={c.y - 39} width="128" height="78">
                <button
                  className="dwPlotNode"
                  style={{
                    '--route': node.meeting ? 'var(--org)' : join?.kind === 'result' ? 'var(--gold)' : tone(c)
                  }}
                  aria-pressed={selected}
                  data-stack={stacked}
                  data-route={node.routes.includes(rid)}
                  title={points.map((p) => clock(p.at) + ' ' + p.title).join(' / ')}
                  onClick={() => pick(node)}
                >
                  <span>
                    <b>{top}</b>
                    <span>{tag}</span>
                  </span>
                  <strong>{title}</strong>
                  {stacked && <small>{c.section ? first.title : '… ' + points.at(-1).title}</small>}
                </button>
              </foreignObject>
            )
          })}
        </svg>
      </div>
      <div className="dwPlotTools">
        {split && <button onClick={() => pick(split[0].node)}>⑂ 首次分歧 · T{split[0].node.at}</button>}
        {forks.length > 1 && (
          <select aria-label="跳转剧情分歧" value="" onChange={(e) => pick(forks[+e.target.value][0].node)}>
            <option disabled value="">
              全部分歧 · {forks.length}
            </option>
            {forks.map(([c], i) => (
              <option key={i} value={i}>
                T{c.node.at} · {c.node.points[0].title}
              </option>
            ))}
          </select>
        )}
        {links.length > 0 && (
          <select
            aria-label="跳转收束与共用正文"
            value=""
            onChange={(e) => pick(links[+e.target.value].cards[0].node)}
          >
            <option disabled value="">
              收束与共用正文 · {links.length}
            </option>
            {links.map((l, i) => (
              <option key={i} value={i}>
                {badge(l)} · {l.title}
              </option>
            ))}
          </select>
        )}
        <small>
          {label(rid)}　{route?.steps.length ?? 0} 个时刻　
          {!route?.steps.length ? '这条线尚无事件' : !split ? '按故事时间排列' : '实线沿时间推进'}
        </small>
      </div>
      {alternatives && (
        <div className="dwPlotStrip" role="group" aria-label="分歧的各条路线">
          <small>{alternatives[0].parent ? '分支' : '不同开篇'}</small>
          {alternatives.map((c) => (
            <button key={c.index} aria-pressed={card === c} onClick={() => pick(c.node)}>
              {label(c.node.routes[0])} · T{c.node.at} {c.node.points[0].title}
            </button>
          ))}
        </div>
      )}
      {stops.length > 1 && (
        <div className="dwPlotStrip" role="group" aria-label="节点内的事件">
          {stops.map(({ n, p }, i) => (
            <button
              key={i}
              onClick={() => pick(n, p)}
              aria-pressed={
                current === n.index && (focus ? focus.kind === p.kind && focus.id === p.id : i === 0)
              }
            >
              T{n.at} {p.kind === '锚点' ? '◆ ' : ''}
              {p.title}
            </button>
          ))}
        </div>
      )}
      {card?.joins.map((join, i) => (
        <ExplainJoin
          key={i}
          {...{ join, label, current }}
          choose={(m) => pick(nodes[m.node], nodes[m.node].points[0], m.route)}
        />
      ))}
      {selection?.meeting && (
        <div className="dwPlotExplain">
          <strong>跨线相遇　</strong>
          <button onClick={() => pickRoute(selection.meeting.visitor)}>
            {label(selection.meeting.visitor)}
          </button>
          <span> 的 {selection.meeting.alias ?? '来访者'} → </span>
          <button onClick={() => pickRoute(selection.meeting.source)}>
            {label(selection.meeting.source)}
          </button>
          <span> 的 {selection.meeting.recipient ?? '接待者'}</span>
        </div>
      )}
    </div>
  )
}
