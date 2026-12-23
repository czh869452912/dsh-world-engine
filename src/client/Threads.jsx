import React, { useMemo, useState } from 'react'
import { evolution, threadLedger, storyTracks } from '../project/threads.ts'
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

function ThreadDetail({
  draft,
  head,
  book,
  send,
  ask,
  inspect,
  open,
  go,
  showEvent,
  desk,
  row,
  log,
  event,
  choose
}) {
  const [anchor, pick] = useState('')
  const name = cast(head.project)
  const scenes = log.scenes
  const origin = event && scenes.find((e) => e.id === event.fragment?.origin)
  const current = scenes.find((e) => e.id === anchor) || scenes.at(-1)
  const request = head.request
  const previous = row.events.indexOf(event)
  const editable = event && log.editable.has(event.id)
  return (
    <aside className="dwThreadDetail">
      <div className="dwFlex">
        <strong>{row.name}</strong>
        {draft ? (
          <small>{event?.changed ? '本稿变更' : '草稿预览'}</small>
        ) : row.id ? (
          <button onClick={() => open('thread:' + row.id)}>查看设定 ↗</button>
        ) : (
          <small>{row.main ? '世界剧本 · 明线' : '场外记录 · 未登记'}</small>
        )}
      </div>
      {row.summary && <p>{row.summary}</p>}
      {!!row.beats.length && (
        <div className="dwFlex">
          <b>剧本 · {row.beats.length} 个节点</b>
          {!draft && (
            <button onClick={() => go('production', undefined, { thread: row.id ?? '正文' })}>
              阅读本线剧本 ↗
            </button>
          )}
        </div>
      )}
      {row.question && (
        <p>
          <b>{row.question}</b>
          {row.stage && '　· ' + row.stage}
        </p>
      )}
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
      {event ? (
        <>
          <div className="dwThreadStep">
            <button
              aria-label="上一条行动"
              disabled={previous <= 0}
              onClick={() => choose(row.events[previous - 1])}
            >
              ‹
            </button>
            <select
              aria-label="查看故事线行动"
              value={event.id}
              onChange={(e) => choose(row.events.find((r) => r.id === e.target.value))}
            >
              {row.events.map((e) => (
                <option key={e.id} value={e.id}>
                  {time(e)} · {state[e.status]}
                </option>
              ))}
            </select>
            <button
              aria-label="下一条行动"
              disabled={previous >= row.events.length - 1}
              onClick={() => choose(row.events[previous + 1])}
            >
              ›
            </button>
          </div>
          <small>
            {event.actor && name(event.actor) + ' · '}
            {origin
              ? '对应场景 ' + time(origin)
              : editable
                ? '尚未关联场景'
                : row.beats.some((b) => b.sources.includes('event:' + event.id))
                  ? '剧本事件'
                  : '独立事件'}{' '}
          </small>
          {event.fragment?.detail && <p>{event.fragment.detail}</p>}
          {!draft && (
            <div className="dwFlex">
              {row.beats
                .filter((b) => b.sources.includes('event:' + event.id))
                .map((b) => (
                  <button key={b.id} onClick={() => go('production', b.id)}>
                    剧本 · {b.title ?? b.id} ↗
                  </button>
                ))}
              <button onClick={() => desk({ event: event.id, at: event.at })}>世界线节点 ↗</button>
              <button onClick={() => showEvent(event.id)}>事件详情 ↗</button>
              {origin && <button onClick={() => showEvent(origin.id)}>回看场景 ↗</button>}
            </div>
          )}
          {!draft && editable && scenes.some((s) => s.at <= event.at) && (
            <AttachStory
              key={event.id}
              {...{ book, request, send, inspect }}
              declarations={log.declared}
              event={{ ...event, track: row.id || event.fragment.track, origin: origin?.id }}
              events={scenes.map((e) => ({
                id: e.id,
                title: title(e),
                at: e.at,
                status: e.status,
                editable: true
              }))}
              close={() => {}}
            />
          )}
        </>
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

export function ThreadDesk({ data, head: canon, go, memory, ...actions }) {
  const { value, error } = useProjection('threads', data, actions.send)
  const [locked, lock] = useState(memory.locked ?? false)
  const draft = !locked && value?.draft
  const head = draft
    ? { project: { entities: draft.names }, through: draft.through, request: draft.task }
    : canon
  const log = useMemo(
    () => (draft ? { ...draft.log, editable: new Set(draft.log.editable) } : threadLedger(canon)),
    [canon, draft]
  )
  const [filters, set] = useState(() => memory.threads ?? { query: '', scope: 'all', offset: 0 })
  const update = (patch) => {
    memory.threads = { ...filters, ...patch }
    set(memory.threads)
  }
  const { times } = log
  const { query, scope } = filters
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
      : row?.events.at(-1))
  const select = (r, e) => update({ row: r.key, event: e?.id })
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
      <div className="dwThreadTools">
        <input
          type="search"
          aria-label="搜索故事线"
          placeholder="搜索剧本、线索、事件或行动者"
          value={query}
          onChange={(e) => update({ query: e.target.value })}
        />
        <div>
          {[
            ['all', '全部', log.rows.length],
            ['idle', '未行动', log.declared.length - log.started],
            ['loose', '未关联场景', log.loose],
            ['planned', '未来安排', log.planned]
          ].map(([id, text, n]) => (
            <button key={id} aria-pressed={scope === id} onClick={() => update({ scope: id, event: null })}>
              {text} {n}
            </button>
          ))}
        </div>
      </div>
      {!draft && log.loose > 1 && <ThreadBatch key={head.request} {...{ ...actions, head, log }} />}
      {!rows.length ? (
        <div className="dwThreadDetail">
          暂无匹配的记录。 <button onClick={() => update({ query: '', scope: 'all' })}>清除筛选</button>
        </div>
      ) : (
        <div className="dwThreadSplit">
          <div>
            {ticks.length > 0 ? (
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
              <p>设定阶段 · 暂无事件</p>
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
          <ThreadDetail
            {...{ ...actions, draft, head, row, log, event, go }}
            choose={(e) => select(row, e)}
            key={head.request + row.key}
          />
        </div>
      )}
    </section>
  )
}
