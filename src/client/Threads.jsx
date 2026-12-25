import React, { useMemo, useState } from 'react'
import { ReadingDetails, ReadingStream } from './ReadingStream.jsx'
import { evolution, threadLedger, storyTracks, threadScript } from '../project/threads.ts'
import { AttachStory, Backfill } from './StoryForms.jsx'
import { useProjection } from './useProjection.js'
import { ThreadBatch } from './ThreadBatch.jsx'
import { cast } from './characters.js'
import { trackNames } from './story.js'

const title = (e) => e.fragment?.title || e.decision?.rule || e.id
const time = (e) => 'T' + e.at + ' · ' + title(e)
const state = { success: '发生', failed: '受阻', expired: '过期' }

export function ThreadSummary({ head, go }) {
  const log = useMemo(() => threadLedger(head), [head])
  if (!log.rows.length) return null
  return (
    <button className="dwThreadSummary" onClick={() => go('threads')}>
      <b>
        故事线进度　
        {log.declared.length
          ? log.started + ' / ' + log.declared.length + ' 已行动'
          : log.rows.length + ' 条线'}
      </b>
      <span>
        {[log.loose && log.loose + ' 件未关联场景', log.planned && log.planned + ' 项未来安排']
          .filter(Boolean)
          .join(' · ') || '查看并行演进'}
        　↗
      </span>
    </button>
  )
}

export function ThreadReview({ proposal, diff }) {
  const view = (v) => {
    const tracks = storyTracks(v)
    const names = trackNames(v.project)
    const titles = new Map(v.events.map((e) => [e.id, title(e)]))
    return {
      hidden: tracks.hidden,
      label: (e) => {
        if (!e) return '无'
        const origin = e.fragment?.origin
        return (
          'T' +
          e.at +
          ' · ' +
          tracks.lanes(e).map(names).join(' / ') +
          ' · ' +
          (origin
            ? (titles.get(origin) ?? origin)
            : (tracks.beats
                .get(e.id)
                ?.map((b) => b.title ?? b.id)
                .join('、') ?? '未关联场景'))
        )
      }
    }
  }
  const old = view(proposal.baseline),
    latest = view(proposal)
  const changes = diff.events.filter(
    (e) => (e.before && old.hidden(e.before)) || (e.after && latest.hidden(e.after))
  )
  const forward = diff.to > diff.from && diff.passages.some((p) => !p.before && p.after)
  const info = evolution(
    proposal,
    diff.events.flatMap((e) => (e.after ? [e.after] : [])),
    forward,
    diff.from
  )
  if ((!forward || !info) && !changes.length) return null
  const historical = !forward && changes.some((e) => e.after?.at <= diff.from || e.before?.at <= diff.from)
  return (
    <div className="dwThreadReview">
      <strong>
        {historical ? '场外修订' : '场外进展'} · {changes.length} 项变动
      </strong>
      {info?.threads > 0 && (
        <span>
          局面变化 {info.changedThreads} / {info.threads} · 有后续影响 {info.usedThreads} · 仅记录{' '}
          {info.recordedOnly}
        </span>
      )}
      {forward && !!info?.remaining && (
        <small>
          可回看 · {info.candidates.map((t) => t.name).join('、')}
          {info.remaining > 5 ? ' 等 ' + info.remaining + ' 条' : ''}
        </small>
      )}
      {changes.length > 0 && (
        <details>
          <summary>核对场外时刻与场景 · {changes.length} 项</summary>
          {changes.map(({ id, before, after }) => (
            <div key={id}>
              <b>
                {title(after ?? before)} · {after ? state[after.status] : '移除'}
              </b>
              {before && <small>原稿　{old.label(before)}</small>}
              {after && <small>提案　{latest.label(after)}</small>}
            </div>
          ))}
        </details>
      )}
    </div>
  )
}

function ThreadScene({ item, current, row, actions, context }) {
  const { event: e, scene: s } = item
  const { name, draft, log, head, scenes, origins, memory } = context
  const { go, showEvent, desk, book, send, inspect } = actions
  const origin = origins.get(e.fragment?.origin)
  const editable = log.editable.has(e.id)
  const titleText = s?.title ?? title(e)
  return (
    <article className="dwThreadEntry" data-current={current} data-changed={e.changed}>
      <div className="dwSceneMeta">
        <span>T{e.at}</span>
        {e.status !== 'success' && <em>{state[e.status]}</em>}
        {e.changed && <em>本稿变更</em>}
        {s?.stage && <em>阶段稿</em>}
        {s?.threads.length > 1 && <span>交汇 · {s.threads.map(context.track).join(' / ')}</span>}
        {!s && e.actor && <span>{name(e.actor)}</span>}
      </div>
      <h3>
        {!draft && s ? (
          <button
            data-return-key={item.id}
            onClick={() => go('production', s.id, { thread: row.id ?? '正文' })}
          >
            {titleText} ↗
          </button>
        ) : (
          titleText
        )}
      </h3>
      {s?.steps ? (
        <>
          <small>{s.heading}</small>
          <p className="dwCutBoundary">{s.start}</p>
          {s.steps.map(({ kind, actor, text }, i) => (
            <div key={i} className="dwThreadLine" data-kind={kind}>
              <b>{actor ? name(actor) : kind === 'sound' ? '声音' : '环境'}</b>
              <span>{kind === 'dialogue' ? '“' + text + '”' : text}</span>
            </div>
          ))}
          <p className="dwCutBoundary">{s.end}</p>
        </>
      ) : (
        <p>
          {s?.text ??
            (item.related?.length
              ? '关联场次 · ' + item.related.map((b) => b.title).join('、')
              : e.fragment?.detail)}
        </p>
      )}
      {!s && (origin || editable) && <small>{origin ? '对应场景 ' + time(origin) : '尚未关联场景'}</small>}
      {!draft && (
        <ReadingDetails
          memory={memory}
          id={JSON.stringify([head.request, row.key, item.id])}
          className="dwThreadSources"
          title="事件与关联"
        >
          <div className="dwThreadActions">
            <button data-return-key={'event:' + item.id} onClick={() => showEvent(e.id)}>
              事件详情 ↗
            </button>
            <button onClick={() => desk({ event: e.id, at: e.at })}>世界线节点 ↗</button>
            {origin && <button onClick={() => showEvent(origin.id)}>回看场景 ↗</button>}
            {item.related?.map((b) => (
              <button key={b.id} onClick={() => go('production', b.id, { thread: row.id ?? '正文' })}>
                剧本 · {b.title} ↗
              </button>
            ))}
          </div>
        </ReadingDetails>
      )}
      {!draft && editable && scenes.some((a) => a.at <= e.at) && (
        <AttachStory
          {...{ book, send, inspect }}
          request={head.request}
          declarations={log.declared}
          event={{ ...e, track: row.id || e.fragment.track, origin: origin?.id }}
          events={scenes.map((a) => ({
            id: a.id,
            title: title(a),
            at: a.at,
            status: a.status,
            editable: true
          }))}
          close={() => {}}
        />
      )}
    </article>
  )
}

function ThreadDetail({ draft, head, row, log, event, script, memory, jump, choose, filter, actions }) {
  const [anchor, pick] = useState('')
  const scenes = log.scenes
  const current = scenes.find((e) => e.id === anchor) || scenes.at(-1)
  const { go, open, ask } = actions
  const context = useMemo(
    () => ({
      name: cast(head.project),
      track: draft
        ? (id) => log.rows.find((r) => (id === '正文' ? r.main : r.id === id))?.name ?? id
        : trackNames(head.project),
      draft,
      log,
      head,
      scenes,
      memory,
      origins: new Map(scenes.map((s) => [s.id, s]))
    }),
    [head, log, draft, memory]
  )
  const items = useMemo(() => {
    const events = new Map(row.events.map((e) => [e.id, e]))
    const attached = new Map()
    for (const b of row.beats)
      for (const src of b.sources) {
        const id = src.slice(6)
        if (!attached.has(id)) attached.set(id, [])
        attached.get(id).push(b)
      }
    const read = new Set()
    const list = []
    for (const scene of script) {
      if (!scene.threads.includes(row.id ?? '正文') || (!row.id && !row.main)) continue
      const e = events.get(scene.event)
      if (!e) continue
      read.add(e.id)
      list.push({ id: 'beat:' + scene.id, event: e, scene })
    }
    for (const e of row.events)
      if (!read.has(e.id)) list.push({ id: 'event:' + e.id, event: e, related: attached.get(e.id) })
    return list.sort((a, b) => a.event.at - b.event.at)
  }, [row, script])
  const target =
    items.find((item) => item.event === event && filter.cursor === item.id) ??
    items.find((item) => item.event === event) ??
    items[0]
  const scope = JSON.stringify([head.request, draft?.step, row.key])
  const to = jump?.row === row.key && !jump.beat ? items.find((i) => i.event.id === jump.event) : null
  const locate = useMemo(
    () =>
      jump?.row !== row.key ? null : jump.beat ? { id: 'beat:' + jump.beat } : to ? { id: to.id } : null,
    [jump, to]
  )
  const name = context.name
  return (
    <aside className="dwThreadDetail" aria-label="本线连读">
      <div className="dwThreadCaption">
        <strong>{row.name}</strong>
        <small>
          {row.events.length} 次行动{row.beats.length > 0 && ' · ' + row.beats.length + ' 个节点'}
        </small>
        {!!row.beats.length && !draft && (
          <button onClick={() => go('production', target?.scene?.id, { thread: row.id ?? '正文' })}>
            阅读本线剧本 ↗
          </button>
        )}
      </div>
      {!!(row.summary || row.question || row.id || row.change || row.signal || row.stakes) && (
        <ReadingDetails
          memory={memory}
          id={'progress:' + scope}
          title={row.question && row.question !== '待定' ? row.question : '线索与进展'}
        >
          {row.summary && <p>{row.summary}</p>}
          {row.stage && <p>{row.stage}</p>}
          {row.change ? (
            <p>
              最近变化 · T{row.change.at}　{row.change.effect}
              {row.change.usedBy && '　→ ' + row.change.usedBy}
            </p>
          ) : (
            !!row.events.length && <p>仅有活动记录，尚未核实局面变化。</p>
          )}
          {row.stakes && <p>未决　{row.stakes}</p>}
          {row.signal && (
            <p>
              T{row.signal.at}　{name(row.signal.actor)}收到消息 · {row.signal.via}
            </p>
          )}
          {!draft && row.id && <button onClick={() => open('thread:' + row.id)}>查看设定 ↗</button>}
        </ReadingDetails>
      )}
      {items.length ? (
        <ReadingStream
          key={scope}
          {...{ memory, scope, items }}
          current={target?.id}
          jump={locate}
          onRead={(id) => {
            const item = items.find((i) => i.id === id)
            if (item) choose(item.event, id)
          }}
        >
          {(item) => <ThreadScene {...{ item, row, actions, context }} current={item === target} />}
        </ReadingStream>
      ) : (
        <small>
          本线尚无已发生的行动。
          {scenes.length ? '可从下方选择已有场景补叙。' : '可以在对话中设计这条线的首个剧本节点。'}
        </small>
      )}
      {row.planned.length > 0 && (
        <details>
          <summary>未来安排 · {row.planned.length} 项未发生</summary>
          {row.planned.map((e) => (
            <p key={e.id}>
              {time(e)} {e.actor && ' · ' + name(e.actor)}
              <br />
              {e.fragment?.detail}
            </p>
          ))}
        </details>
      )}
      {!draft && row.id && current && (
        <details className="dwThreadBackfill">
          <summary>从已有场景补叙</summary>
          <select aria-label="选择补叙场景" value={current.id} onChange={(e) => pick(e.target.value)}>
            {scenes.map((e) => (
              <option key={e.id} value={e.id}>
                {time(e)}
              </option>
            ))}
          </select>
          <Backfill key={current.id} ask={ask} thread={row} event={current} />
        </details>
      )}
    </aside>
  )
}

export function ThreadDesk({ data, head: canon, go, memory, returning, ...actions }) {
  const { value, error } = useProjection('threads', data, actions.send)
  const [locked, lock] = useState(memory.locked ?? false)
  const draft = !locked && value?.draft
  const head = useMemo(
    () =>
      draft ? { project: { entities: draft.names }, through: draft.through, request: draft.task } : canon,
    [draft, canon]
  )
  const log = useMemo(
    () => (draft ? { ...draft.log, editable: new Set(draft.log.editable) } : threadLedger(canon)),
    [canon, draft]
  )
  const [filters, set] = useState(() => memory.threads ?? { query: '', scope: 'all', offset: 0 })
  const script = useMemo(() => (draft ? draft.script : threadScript(canon)), [canon, draft])
  const [jump, setJump] = useState(() =>
    !returning && memory.targetBeat ? { row: filters.row, beat: memory.targetBeat } : null
  )
  const update = (patch) => {
    memory.threads = { ...filters, ...patch }
    set(memory.threads)
  }
  const { times } = log
  const [matrix, toggle] = useState(memory.matrix ?? false)
  const single = log.rows.length === 1 && log.rows[0].main
  const query = single ? '' : filters.query
  const scope = single ? 'all' : filters.scope
  const offset = Math.min(filters.offset, Math.max(times.length - 1, 0))
  const end = times.length - offset
  const ticks = times.slice(Math.max(0, end - 5), end)
  const castName = cast(head.project)
  const rows = log.rows.filter((r) => {
    if (scope === 'loose' && !r.loose) return false
    if (scope === 'planned' && !r.planned.length) return false
    if (scope === 'idle' && (!r.id || r.last !== undefined)) return false
    if (!query.trim()) return true
    const has = (v) => v?.toLowerCase().includes(query.trim().toLowerCase())
    return (
      [r.id, r.name, r.summary, r.question, r.stage, r.stakes].some(has) ||
      r.beats.some((b) => has(b.title) || has(b.id)) ||
      [...r.events, ...r.planned].some((e) => [title(e), e.actor, castName(e.actor)].some(has))
    )
  })
  const row =
    rows.find((r) => r.key === filters.row) ?? rows.find((r) => r.events.some((e) => e.changed)) ?? rows[0]
  const event =
    row?.events.find((e) => e.id === filters.event) ??
    (scope === 'loose'
      ? row?.events.find((e) => log.editable.has(e.id) && !e.fragment?.origin)
      : row?.events[0])
  const select = (r, e) => {
    setJump({ row: r.key, event: (e ?? r.events[0])?.id })
    update({ row: r.key, event: e?.id, cursor: null })
  }
  const header = (
    <header>
      <strong>故事线进度</strong>
      <span>
        {draft
          ? (draft.status ? '待审' : '草稿') + ' · 第 ' + draft.step + ' 步 · 未采纳'
          : canon.base >= 0
            ? '正史 v' + (canon.base + 1)
            : '尚无正史'}
        {'　/　T'}
        {head.through}
      </span>
      <button
        aria-pressed={!locked}
        onClick={() => {
          memory.locked = !locked
          lock(!locked)
        }}
      >
        {locked ? '跟随 Agent' : '● 跟随中'}
      </button>
      {error && <small role="alert">{error}</small>}
    </header>
  )
  if (!log.rows.length)
    return (
      <section className="dwThreads">
        {header}
        <div className="dwThreadDetail">
          <strong>尚未登记故事线</strong>
          <p>在对话中说明人物目标、明暗线和交汇点。采纳剧本后就能按线阅读，无需先写手稿。</p>
          <button onClick={() => go('network')}>查看人物与势力 ↗</button>
        </div>
      </section>
    )
  return (
    <section className="dwThreads" aria-label="故事线进度">
      {header}
      {draft && <div className="dwThreadHint">高亮标出本稿变更 · 关闭跟随后可在正史补叙或关联场景</div>}
      {!single && (
        <div className="dwThreadTools">
          <input
            type="search"
            aria-label="搜索故事线"
            placeholder="查故事线、场次、人物…"
            value={query}
            onChange={(e) => {
              setJump(null)
              update({ query: e.target.value })
            }}
          />
          <select
            aria-label="筛选故事线状态"
            value={scope}
            onChange={(e) => {
              setJump(null)
              update({ scope: e.target.value, event: null, cursor: null })
            }}
          >
            {[
              ['all', '全部', log.rows.length],
              ['idle', '未行动', log.declared.length - log.started],
              ['loose', '未关联场景', log.loose],
              ['planned', '未来安排', log.planned]
            ].map(([id, text, n]) => (
              <option key={id} value={id}>
                {text} {n}
              </option>
            ))}
          </select>
        </div>
      )}
      {!draft && log.loose > 1 && <ThreadBatch key={head.request} {...{ ...actions, head, log }} />}
      {!rows.length ? (
        <div className="dwThreadDetail">
          暂无匹配的记录。 <button onClick={() => update({ query: '', scope: 'all' })}>清除筛选</button>
        </div>
      ) : (
        <div className="dwThreadSplit dwReadingLayout" data-single={!!single}>
          {!single && (
            <div>
              <div className="dwCompactLines">
                <select
                  aria-label="切换故事线"
                  value={row.key}
                  onChange={(e) => select(rows.find((r) => r.key === e.target.value))}
                >
                  {rows.map((r) => (
                    <option value={r.key} key={r.key}>
                      {r.name} · {r.events.length} 次行动
                    </option>
                  ))}
                </select>
                <button
                  aria-expanded={matrix}
                  onClick={() => {
                    memory.matrix = !matrix
                    toggle(!matrix)
                  }}
                >
                  {matrix ? '收起对照' : '并行对照'}
                </button>
              </div>
              <div className="dwThreadMatrix" data-expanded={matrix}>
                {times.length > 5 ? (
                  <div className="dwThreadStep">
                    <button
                      aria-label="更早五个时刻"
                      disabled={end <= 5}
                      onClick={() => update({ offset: offset + 5 })}
                    >
                      ‹
                    </button>
                    <small>数字为行动数 · × 全部受阻或过期</small>
                    <button
                      aria-label="更晚五个时刻"
                      disabled={offset === 0}
                      onClick={() => update({ offset: Math.max(0, offset - 5) })}
                    >
                      ›
                    </button>
                  </div>
                ) : (
                  !ticks.length && <p>设定阶段 · 暂无事件</p>
                )}
                <div className="dwThreadGrid">
                  <table>
                    <thead>
                      <tr>
                        <th>线索　/　最近进度</th>
                        {ticks.map((t) => (
                          <th key={t}>T{t}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr
                          key={r.key}
                          data-selected={r === row}
                          data-changed={draft && r.events.some((e) => e.changed)}
                        >
                          <th scope="row">
                            <button onClick={() => select(r)} aria-pressed={row === r} title={r.id || r.name}>
                              <b>{r.name}</b>
                              <small>
                                {!r.id && !r.main && '场外 · '}
                                {r.last === undefined ? '未行动' : '上次 T' + r.last}
                                {!!r.loose && ' · ' + r.loose + ' 未关联'}
                                {r.next != null && ' · 预定 T' + r.next}
                              </small>
                            </button>
                          </th>
                          {ticks.map((t) => {
                            const events = r.events.filter((e) => e.at === t)
                            const chosen = events.indexOf(event)
                            const next = events[(chosen + 1) % events.length]
                            const failed = !events.some((e) => e.status === 'success')
                            return (
                              <td key={t} data-changed={draft && events.some((e) => e.changed)}>
                                {next ? (
                                  <button
                                    aria-pressed={chosen >= 0}
                                    className={failed ? 'isBlocked' : ''}
                                    title={events.map(time).join('\n')}
                                    aria-label={r.name + ' ' + time(next)}
                                    onClick={() => select(r, next)}
                                  >
                                    {failed ? '×' : events.length}
                                  </button>
                                ) : (
                                  <span aria-hidden="true">·</span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          <ThreadDetail
            {...{ draft, head, row, log, event, script, memory, jump }}
            actions={{ ...actions, go }}
            filter={filters}
            choose={(e, cursor) => update({ row: row.key, event: e.id, cursor })}
            key={JSON.stringify([head.request, row.key])}
          />
        </div>
      )}
    </section>
  )
}
