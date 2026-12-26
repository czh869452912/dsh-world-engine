import { ReferenceButton } from './ReferenceButton.jsx'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useProjection } from './useProjection.js'
import { RelationForm, StagedRelations, stageRelation } from './RelationForm.jsx'
import { frame, networkDiff, connectionIndex } from './network.js'
import { Independent } from './Independent.jsx'
import { Field } from './FreeField.jsx'
import { neighborhoods, overviewIndex, kindOf, isMembership, relationKind } from './clusters.js'
import { kinds as wireKinds } from './WireKey.jsx'
import { NetworkOverview } from './NetworkOverview.jsx'
import { CompoundField, FrameZoom } from './CompoundField.jsx'
import { symbols, tones } from './networkMarks.js'
import { DossierFace, ContactList } from './Dossier.jsx'
import { templates } from '../project/dossier.ts'
import { ModeSwitch, useAppearance } from './Observatory.jsx'
import { networkViews } from './navigation.js'
const faction = (ref) => ref.startsWith('faction:')
const person = (ref) => ref.startsWith('character:')
const settings = (ref) => !person(ref) && !faction(ref)

// Zoom changes the viewport only. Keep the sorted history and SVG elements
// intact when there are hundreds of visible pairs.
const RelationRows = React.memo(function RelationRows({ edges, removed, delta, name, pick }) {
  return (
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
                  r.label +
                  (r.verify ? ' · 待核对' : '')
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
  )
})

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
  follow,
  ask,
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
  // A snapshot dossier stays inside its projection. Reuse the same frame
  // when following contacts, even if the latest canon has changed.
  const [cards, setCards] = useState([])
  const page = cards.at(-1)
  const preview = page?.id
  const showCard = useCallback((id) => setCards((stack) => (id ? [...stack.slice(-15), { id }] : [])), [])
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
  const card = useCallback(
    (ref) => {
      // The editable dossier has the latest contacts, even during replay.
      // Earlier frames must retain their own evidence and time.
      if (open && at === map.through) return open(ref)
      play(false)
      showCard(ref)
    },
    [open, at, map.through, showCard]
  )
  const select = useCallback((ref) => {
    setFocus(ref)
    revealClue('')
    pick('')
    filter('all')
    scale(0)
  }, [])
  const activeLayer = layer === 'changes' && !before ? 'all' : layer
  const category = activeLayer.startsWith('kind:') ? activeLayer.slice(5) : ''
  const { nodes, edges, removed } = useMemo(() => {
    const near = new Set([center])
    const matches = (e) => {
      if (center && e.from !== center && e.to !== center) return false
      if (category) return relationKind(e) === category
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
        (!center && (category || ['members', 'hints', 'settings'].includes(activeLayer)))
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
          ((category || ['members', 'hints'].includes(activeLayer)) && near.has(n.ref)) ||
          n.ref === center)
    )
    return {
      nodes,
      edges: eligible,
      removed: delta.removed.filter((e) => matches(e) && (activeLayer !== 'hints' || e.hint))
    }
  }, [now, activeLayer, category, center, delta])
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
  const free = graph && dense && !center
  const compound = display === 'factions' || display === 'types'
  const sidebar = beside ?? (!!current || activeLayer === 'changes' || !!pinned)
  const hide = compound ? hideLoose : (connected ?? dense)
  const visible = (graph || compound) && hide ? linked : nodes
  const regions = useMemo(
    () => (!graph || center || !visible.length ? null : neighborhoods(visible, edges)),
    [graph, center, visible, edges]
  )
  const inspectLink = useCallback((key) => {
    pick(key)
    requestAnimationFrame(() => inspect.current?.scrollIntoView({ block: 'nearest' }))
  }, [])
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
  const name = useCallback(
    (ref) => now.nodes.get(ref)?.name ?? before?.nodes.get(ref)?.name ?? ref,
    [now, before]
  )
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
        <span>{caption}</span>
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
          <optgroup label="按图例类别">
            {['member', 'contact', 'state', 'thread', 'lore', 'object', 'location'].map((kind) => (
              <option key={kind} value={'kind:' + kind}>
                {wireKinds[kind][0]}
              </option>
            ))}
          </optgroup>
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
        {(follow || !center || graph || compound) && (
          <details className="dwNetDisplay">
            <summary>
              显示设置{!center && !!nodes.length && ' · ' + networkViews.find(([id]) => id === display)?.[1]}
            </summary>
            <div className="dwNetControls">
              {!center && !!nodes.length && (
                <div className="dwNetViews" role="group" aria-label="布局方式">
                  {networkViews.map(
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

              {follow}
              {display === 'factions' && !!overview.factions.length && (
                <button
                  aria-pressed={strict}
                  title="把普通联系移到框外，保留全部连线。只看组织层级可在关系图层选明确隶属"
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
                </>
              )}
            </div>
          </details>
        )}
        {(graph || compound) && (
          <>
            {!visible.length ? null : compound || free ? (
              <FrameZoom {...{ zoom, scale, free }} />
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
              {display !== 'matrix' && !free && <span>实线 {actual} 对</span>}
              {display !== 'matrix' && mentions && !free && (
                <span>虚线 {edges.length - actual} 对 · 待核实</span>
              )}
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
              overview={display === 'factions' && activeLayer === 'all' && !strict}
              pick={inspectLink}
              {...{ edges, strict, zoom, scale, edge, delta, memory, select, card }}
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
              dense={free}
              {...{ edges, center, delta, select, card, pick, edge, zoom, scale, memory }}
              groups={grouped && regions}
            />
          ) : (
            <p>
              {!all.length
                ? '尚无实体。设定保存后会在这里出现。'
                : category === 'member'
                  ? '此范围暂无明确隶属。任职、成员和下属势力会出现在这里。'
                  : '此范围暂无对象。'}
            </p>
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
              {!lost && (
                <ReferenceButton
                  ask={ask}
                  label={current.hint ? '待核实提及' : '关系'}
                  title={name(current.from) + ' / ' + name(current.to) + ' · T' + at}
                  refs={[current.from, current.to]}
                  at={at}
                  guidance="用 world_read({line,base,refs,at}) 核对双方，用 world_read({line,base,related:refs,at}) 核对当时关系。名称提及不能当作已确认的关系。"
                />
              )}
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
                  {r.verify && (
                    <div className="dwNetDelta">
                      手录关系待核对。T{r.verify.at} 推演结果为 {r.verify.fact} = {String(r.verify.value)}
                    </div>
                  )}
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
                  <ReferenceButton
                    ask={ask}
                    label="关系图谱"
                    title={selected.name + ' · T' + at}
                    refs={[center]}
                    at={at}
                  />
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
              <RelationRows {...{ edges, removed, delta, name, pick }} />
              {!edges.length && !!all.length && (
                <p>此范围没有生效的连线。可在聊天中指定关系，也可打开虚线查看设定中的名称提及。</p>
              )}
            </>
          )}
        </div>
      </div>
      {projected && (
        <NetworkDesk
          title={projected.name}
          label="实体档案"
          memory={page}
          back={cards.length > 1 ? () => setCards((stack) => stack.slice(0, -1)) : null}
          close={() => showCard(null)}
        >
          <DossierFace
            head={{ project: { assets: [] }, through: at }}
            item={{ ...projected, kind: kindOf(preview), id: preview.slice(preview.indexOf(':') + 1) }}
            registered={!!projected.registered}
            status={(caption || '关系快照') + ' · 只读'}
          />
          <ContactList
            key={preview}
            map={now}
            root={preview}
            memory={page}
            open={showCard}
            jump={(value) => {
              showCard(null)
              select(preview)
              if (value) inspectLink(value)
            }}
          />
        </NetworkDesk>
      )}
    </div>
  )
}

function NetworkDesk({ children, close, title, label = '关系沙盘', memory, back }) {
  const ref = useRef()
  const mode = useAppearance()
  React.useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  React.useLayoutEffect(() => {
    const dialog = ref.current
    dialog.scrollTop = memory?.deskScroll ?? 0
    if (memory?.deskFocus) {
      const button = [...dialog.querySelectorAll('[data-return-key]')].find(
        (el) => el.dataset.returnKey === memory.deskFocus
      )
      button?.focus({ preventScroll: true })
    }
  }, [memory])
  return (
    <dialog
      aria-label={label}
      className="dwNetDesk"
      ref={ref}
      onScroll={(e) => {
        if (memory) memory.deskScroll = e.currentTarget.scrollTop
      }}
      onFocus={(e) => {
        if (memory && e.target.dataset.returnKey) memory.deskFocus = e.target.dataset.returnKey
      }}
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
          {back && <button onClick={back}>‹ 上一份档案</button>}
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
export function LiveNetwork({ data, send, ask, initial, open, run, inspect, showEvent, desk, memory }) {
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
      ask={
        base && !draft && ask
          ? (item) =>
              ask({
                ...item,
                onInserted: () => {
                  if (wide) expand(false)
                }
              })
          : null
      }
      follow={
        <button
          aria-pressed={!canon}
          onClick={() => {
            lock(!canon)
            seek(null)
          }}
        >
          {canon ? '跟随 Agent' : '● 跟随中'}
        </button>
      }
      controls={
        <>
          {!wide && (
            <button onClick={() => expand(true)} aria-haspopup="dialog">
              展开沙盘
            </button>
          )}
        </>
      }
    />
  )
  return wide ? (
    <NetworkDesk close={() => expand(false)} title={data.head.project.branch} memory={memory}>
      {panel}
    </NetworkDesk>
  ) : (
    panel
  )
}
