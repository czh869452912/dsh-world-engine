import { SceneJump, SceneMark } from './Chronology.jsx'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Stations } from './DestinationIndex.jsx'
import { CurrentTasks } from './Insights.jsx'
import { Edition } from './StoryOverview.jsx'
import { Passage, PassagePosition, ReadingTools } from './Manuscript.jsx'
import { reveal, usePageState } from './usePagePosition.js'

export function Directory({ data, go, desk, inspect, openPassage, expand }) {
  const d = data.directory
  const { excerpt, last, coverage } = d
  const missing = coverage.summaries + coverage.missing + coverage.unbound
  const details = [
    data.retained && data.retained + ' 条旧引文',
    d.review && d.review + ' 场作品待核对',
    missing && missing + ' 项剧本待补',
    data.samples.length && data.samples.length + ' 场有试样'
  ].filter(Boolean)
  return (
    <>
      <CurrentTasks {...{ data, go, inspect }} />
      <Stations {...{ go, desk }} available={!!data.lines.length} />
      <Edition {...{ data, go, inspect }} story={d} expand={() => expand()} />
      <div className="dwScene">
        <div className="dwFlex">
          <small>
            {excerpt?.pinned ? '本会话选段 · v' + (d.base + 1) : excerpt ? '当前手稿' : '当前场景'}
          </small>
          {excerpt && (
            <button data-return-key="excerpt" onClick={() => openPassage(excerpt.index)}>
              手稿 ↗
            </button>
          )}
        </div>
        <h3>{excerpt?.chapter ?? last?.title ?? '世界设定'}</h3>
        {excerpt && <p>{excerpt.text}</p>}
      </div>
      {last && (
        <button className="dwThreadSummary" onClick={() => go('timeline')}>
          <b>最近事件 · T{last.at}</b>
          <span>{last.title} ↗</span>
        </button>
      )}
      <button className="dwThreadSummary" data-return-key="complete" onClick={() => expand()}>
        <b>展开完整概览</b>
        <span>{details.join(' · ') || '创作复核、故事脉络与人物动向'} ↗</span>
      </button>
    </>
  )
}

// Only retain the visible response. A task refresh on the same request does
// not interrupt reading. Neither the navigation stack nor a timer holds prose.
function useWindow(send, data, action, delay = 0, fallback) {
  const {
    book,
    directory: { request }
  } = data
  const key = JSON.stringify({ book, request, ...action })
  const [result, set] = useState(null)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      try {
        const value = await send(JSON.parse(key))
        if (value.request !== request) throw Error('正史已变化，请重新选择。')
        if (active) set({ key, value })
      } catch (e) {
        if (active) set({ key, error: String(e) })
      }
    }, delay)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [key, request, delay, attempt])
  const current = result?.key === key ? result : null
  const message = current?.error ? (
    <p role="alert">
      {current.error}{' '}
      <button
        onClick={() => {
          set(null)
          retry(attempt + 1)
        }}
      >
        重试
      </button>
      {fallback}
    </p>
  ) : !current ? (
    <small role="status">正在读取…</small>
  ) : null
  return [current?.value, message]
}

function Pager({ page, move, name }) {
  if (!page || page.total <= page.limit) return null
  const { offset, limit, total } = page
  return (
    <div className="dwFlex">
      <button
        aria-label={name + '上一页'}
        disabled={!offset}
        onClick={() => move(Math.max(0, offset - limit))}
      >
        ‹
      </button>
      <small>
        {offset + 1}–{Math.min(total, offset + limit)} / {total}
      </small>
      <button
        aria-label={name + '下一页'}
        disabled={offset + limit >= total}
        onClick={() => move(offset + limit)}
      >
        ›
      </button>
    </div>
  )
}

export function PagedManuscript({
  data,
  memory,
  send,
  pin,
  pinned,
  index,
  jump,
  anchor,
  setCursor,
  showEvent,
  expand,
  size,
  resize,
  reading,
  read
}) {
  const d = data.directory
  const [term, find] = usePageState(memory, 'term', '')
  const [position, move] = usePageState(memory, 'menu', null)
  const menu = position?.request === d.request ? position.offset : undefined
  const needle = term.trim()
  const paper = useRef(null)
  const outline = useRef(null)
  const pick = (i) => {
    jump(i)
    move(null)
    find('')
  }
  const [view, message] = useWindow(
    send,
    data,
    {
      op: 'manuscriptPage',
      ...(anchor ? { passage: anchor } : { index }),
      menu,
      term: needle || undefined
    },
    needle ? 180 : 0,
    <button onClick={() => pick(d.passages - 1)}>回到手稿末段</button>
  )
  const current = view?.chapter
  const selected = view?.scenes?.find((g) => g.from <= view.index + 1 && g.to > view.index)
  useLayoutEffect(() => {
    if (!view) return
    const passage = view.items[view.index - view.first].id
    setCursor((prev) =>
      prev.request === view.request && prev.passage === passage
        ? prev
        : { request: view.request, index: view.index, passage, byId: !!anchor }
    )
  }, [view, anchor, setCursor])
  useLayoutEffect(() => {
    if (!view) return
    const el = paper.current?.querySelector('.dwSelected')
    if (el && !needle && menu == null) reveal(el)
    const active = outline.current?.querySelector('[aria-pressed=true]')
    if (active) outline.current.scrollTop = active.offsetTop - outline.current.offsetTop
  }, [view, reading])
  return (
    <div className={'dwBook dwPaged' + (reading ? ' dwQuiet' : '')} style={{ '--size': size + 'px' }}>
      {!reading && (
        <aside>
          <div className="dwFlex">
            <strong>目录</strong>
            <small>
              {d.chapters} 章 · {d.passages} 段
            </small>
          </div>
          <input
            type="search"
            aria-label="检索手稿"
            placeholder="查找章节或正文"
            maxLength={200}
            value={term}
            onChange={(e) => {
              find(e.target.value)
              move(null)
            }}
          />
          {needle && view && <small>{view.menu.total} 个匹配段落</small>}
          <div className="dwOutline" ref={outline}>
            {view?.menu.items.map((item, i) => (
              <button
                key={item.start}
                onClick={() => pick(item.start)}
                aria-pressed={needle ? item.start === index : view.menu.offset + i + 1 === current.number}
              >
                <span>{item.title}</span>
                <small>{needle ? '第 ' + (item.start + 1) + ' 段' : item.characters + ' 字'}</small>
              </button>
            ))}
          </div>
          <Pager page={view?.menu} name="目录" move={(offset) => move({ request: d.request, offset })} />
        </aside>
      )}
      <div className="dwPaper" ref={paper}>
        <div className="dwFlex dwTools">
          <PassagePosition {...{ index, pick }} total={d.passages} />
          <ReadingTools {...{ size, resize, reading, read }} />
        </div>
        {message}
        {view && (
          <article>
            <small>
              第 {current.number} 章　/　{current.count} 段 · {current.characters} 字
            </small>
            <h2>{current.title}</h2>
            {!reading && <SceneJump groups={view.scenes} index={view.index} pick={pick} />}
            {view.first > current.start && <button onClick={() => pick(view.first - 1)}>↑ 读前文</button>}
            {view.items.map((page, i) => (
              <React.Fragment key={page.id}>
                {!reading && (
                  <SceneMark
                    group={view.scenes?.find(
                      (g) => g.first === page.id || (!i && g.from <= view.first && g.to > view.first)
                    )}
                    continued={!i && !view.scenes?.some((g) => g.first === page.id)}
                  />
                )}
                {view.index === view.first + i ? (
                  <Passage
                    key={page.id}
                    {...{ page, pin, pinned, size, reading }}
                    base={d.base + 1}
                    edit={() => expand({ edit: { id: page.id, version: page.version } })}
                  >
                    {!reading && selected?.checkDialogue && (
                      <button
                        className="dwDialogueCheck"
                        onClick={() => expand({ go: ['production', selected.checkDialogue.beat] })}
                      >
                        对方 {selected.checkDialogue.count} 句对白均未选入本场 · 核对取材 ↗
                      </button>
                    )}
                    {view.event && (
                      <button
                        data-return-key={'passage-event:' + page.id}
                        onClick={() => showEvent(view.event.id)}
                      >
                        T{view.event.at} · {selected?.title ?? view.event.title}
                      </button>
                    )}
                  </Passage>
                ) : (
                  <button key={page.id} className="dwProse" onClick={() => pick(view.first + i)}>
                    {page.text}
                  </button>
                )}
              </React.Fragment>
            ))}
            {view.first + view.items.length < current.start + current.count && (
              <button onClick={() => pick(view.first + view.items.length)}>继续读 ↓</button>
            )}
          </article>
        )}
        <button onClick={() => expand()}>整理章节、追加与导出 ↗</button>
      </div>
    </div>
  )
}

const outcomes = { success: '成功', failed: '受阻', expired: '已过期' }

// Even after expanding the author workspace, selecting a single event
// should not mount thousands of unrelated event cards.
export function TimelineRows({ memory, entries, request, track, selected, choose, children }) {
  const [page, set] = usePageState(memory, 'timelinePage', null)
  const total = entries.length
  const limit = total > 100 ? 20 : 100
  const index = selected ? entries.findIndex((e) => e.id === selected) : -1
  const offset =
    index >= 0
      ? Math.floor((total - 1 - index) / limit) * limit
      : page?.request === request && (page.track ?? '') === track && page.offset < total
        ? page.offset
        : 0
  const end = total - offset
  useLayoutEffect(() => {
    if (index >= 0 && limit < total) set({ request, offset, track })
  }, [index, request, offset, track, total, limit])
  return (
    <>
      <Pager
        name="时间线"
        page={{ offset, limit, total }}
        move={(offset) => {
          choose('')
          set({ request, offset, track })
        }}
      />
      {entries
        .slice(Math.max(0, end - limit), end)
        .reverse()
        .map(children)}
    </>
  )
}

export function PagedTimeline({ data, memory, send, expand, openPassage, selected, choose }) {
  const { request } = data.directory
  const [page, set] = usePageState(memory, 'timelinePage', null)
  const [view, message] = useWindow(
    send,
    data,
    {
      op: 'timelinePage',
      ...(selected ? { event: selected } : { offset: page?.request === request ? page.offset : 0 })
    },
    0,
    <button
      onClick={() => {
        choose('')
        set(null)
      }}
    >
      查看最新事件
    </button>
  )
  const root = useRef(null)
  useLayoutEffect(() => {
    if (view) reveal(root.current?.querySelector('[data-selected=true]') ?? root.current, 'start')
  }, [view])
  return (
    <div ref={root}>
      <div className="line">
        <button onClick={() => expand()}>故事脉络与筛选 ↗</button>
      </div>
      <Pager
        name="时间线"
        page={view}
        move={(offset) => {
          choose('')
          set({ request, offset })
        }}
      />
      {message}
      {view?.items.map((e) => (
        <section key={e.id} className="dwEvent" data-selected={selected === e.id}>
          <small>
            <b>T{e.at}</b>　{e.tracks}　{outcomes[e.status]}
          </small>
          <div className="line">
            <button
              className="dwEventTitle"
              data-return-key={'event:' + e.id}
              onClick={() => expand({ event: e.id })}
            >
              {e.title} ↗
            </button>
            {e.passage != null && (
              <button data-return-key={'text:' + e.id} onClick={() => openPassage(e.passage)}>
                原文第 {e.passage + 1} 段
              </button>
            )}
          </div>
          {e.detail}
        </section>
      ))}
    </div>
  )
}
