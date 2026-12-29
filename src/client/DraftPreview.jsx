import React, { useEffect, useRef, useState } from 'react'

import { Research } from './Research.jsx'

const sections = { script: '剧本', manuscript: '手稿与作品', settings: '设定', timeline: '事件' }
const tabs = {
  activity: 'timeline',
  manuscript: 'manuscript',
  catalog: 'settings',
  people: 'settings',
  timeline: 'timeline',
  promises: 'settings',
  tasks: 'timeline'
}
export function DraftPreview({ data, tab, send, inspect, go }) {
  const live = data.liveDraft,
    section = tabs[tab]
  if (!live || !section) return null
  const row = data.tasks?.find((t) => t.task === live.task)
  return (
    <Preview
      key={JSON.stringify([data.book, live.task, tab])}
      {...{ live, section, send, inspect, go }}
      row={row}
      book={data.book}
      base={(data.head ?? data.directory).base + 1}
      compact={tab === 'activity' || tab === 'tasks'}
    />
  )
}

// Keep the old text in place while a new step loads, but never attach a
// newer step number to it. A different session, book or task remounts us.
function Preview({ live, section, send, inspect, go, book, base, compact, row }) {
  const { task, step, proposal } = live
  const [open, expand] = useState(!compact)
  const [query, select] = useState({ section })
  const [retry, reload] = useState(0)
  const [result, set] = useState(null)
  const reader = useRef(null)
  const rpc = useRef(send)
  useEffect(() => {
    rpc.current = send
  }, [send])
  useEffect(() => {
    if (!open) return
    let active = true
    const { offsets, ...params } = query
    rpc.current({ op: 'draftPreview', book, base, task, step, ...params }).then(
      ({ draft }) => {
        if (active) set({ draft, step, query })
      },
      (error) => {
        if (active) set({ step, query, error: String(error) })
      }
    )
    return () => {
      active = false
    }
  }, [book, base, task, step, query, open, retry])
  const draft = result?.query === query ? result.draft : null
  const item = draft?.item
  const active = query.section
  const loading = result?.step !== step || result?.query !== query
  const status = proposal
    ? live.passed
      ? '待审'
      : '待审 · 复验受阻'
    : live.paused || draft?.paused
      ? '已暂停'
      : live.passed
        ? '已校验 · 未送审'
        : '变更中'
  const pin = (key, prior = false, offset = 0) =>
    select({ section: active, work: query.work, key, prior, offset })
  const pages = query.offsets ?? []
  const page = (offset, offsets) => select({ ...query, key: item.key, offset, offsets })
  const now = item && draft.menu.find((r) => r.key === item.key)
  useEffect(() => {
    if (reader.current) reader.current.scrollTop = 0
  }, [item?.key, item?.offset, item?.prior])
  return (
    <div className="dwDraftPreview" role="region" aria-label="本会话草稿预览">
      <div className="dwPreviewBar">
        <div role="status">
          <strong>草稿 · {status}</strong>　第 {step} 步{draft && !loading ? ' · T' + draft.through : ''}
          {row && <small>{row.selected ? ' · 当前稿' : ' · 最近活动'} · {row.caption || row.objective}</small>}
        </div>
        <button aria-expanded={open} onClick={() => expand(!open)}>
          {open ? '收起预览' : '查看变更'}
        </button>
      </div>
      {open && (
        <>
          <div className="dwPreviewTabs" role="group" aria-label="按内容查看变更">
            {Object.entries(sections).map(([id, label]) => (
              <button
                key={id}
                aria-pressed={id === 'script' ? undefined : active === id}
                onClick={() =>
                  id === 'script'
                    ? go('production', undefined, { section: 'draft' })
                    : select({ section: id })
                }
              >
                {label}
                {draft && <b>{draft.counts[id]}</b>}
                {id === 'script' && ' ↗'}
              </button>
            ))}
          </div>
          {loading && (
            <small role="status">
              {draft ? '正在更新，当前显示第 ' + result.step + ' 步' : '读取已保存的变更…'}
            </small>
          )}
          {!loading && !draft && (
            <div role="alert">
              {result?.error || '草稿已更新或关闭。'}{' '}
              <button onClick={() => reload((n) => n + 1)}>刷新预览</button>
            </div>
          )}
          {draft && (
            <>
              {active === 'manuscript' && (draft.volumes.length > 1 || query.work) && (
                <select
                  aria-label="选择变更分卷"
                  value={query.work ?? ''}
                  onChange={(e) => select({ section: active, work: e.target.value || undefined })}
                >
                  <option value="">全部分卷</option>
                  {draft.volumes.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title} · {w.count}
                    </option>
                  ))}
                </select>
              )}
              {draft.missing || (!draft.total && query.work) ? (
                <div>
                  所选内容已没有变更。{' '}
                  <button onClick={() => select({ section: active })}>跟随最新变更</button>
                </div>
              ) : !item ? (
                <div className="dwPreviewEmpty">本稿还没有{sections[active]}变更。保存后会在这里显示。</div>
              ) : (
                <>
                  <div className="dwPreviewNav">
                    <button
                      aria-label="上一项变更"
                      disabled={!draft.previous}
                      onClick={() => pin(draft.previous)}
                    >
                      ‹
                    </button>
                    <select aria-label="选择草稿内容" value={item.key} onChange={(e) => pin(e.target.value)}>
                      {draft.menu.map((r) => (
                        <option key={r.key} value={r.key}>
                          {[r.at != null && 'T' + r.at, r.work, r.title].filter(Boolean).join(' · ')}
                        </option>
                      ))}
                    </select>
                    <button
                      aria-label="下一项变更"
                      disabled={!draft.following}
                      onClick={() => pin(draft.following)}
                    >
                      ›
                    </button>
                  </div>
                  <div className="dwPreviewBar dwPreviewView">
                    <span>
                      {draft.pos + 1} / {draft.total} ·{' '}
                      {item.change === '移除' ? '拟移除 · 原文' : item.prior ? '正史原文' : item.change}
                    </span>
                    <div>
                      {item.change === '改写' && (
                        <button onClick={() => pin(item.key, !item.prior)}>
                          {item.prior ? '看改稿' : '对照原文'}
                        </button>
                      )}
                      <button
                        title={query.key ? '回到最新变更' : '保持当前选择，原位更新内容'}
                        onClick={() =>
                          query.key ? select({ section: active, work: query.work }) : pin(item.key)
                        }
                      >
                        {query.key ? '跟随最新' : '固定本项'}
                      </button>
                    </div>
                  </div>
                  {item.research && <Research key={item.key} info={item.research} />}
                  <div
                    ref={reader}
                    className="dwPreviewReader"
                    tabIndex={0}
                    data-section={active}
                    aria-label={now.title}
                  >
                    <small>{item.note}</small>
                    <div>{item.text || '本项暂无正文'}</div>
                  </div>
                  {(pages.length > 0 || item.next !== undefined) && (
                    <div className="dwPreviewBar">
                      <button disabled={!pages.length} onClick={() => page(pages.at(-1), pages.slice(0, -1))}>
                        上一页
                      </button>
                      <small>第 {pages.length + 1} 页</small>
                      <button
                        disabled={item.next === undefined}
                        onClick={() => page(item.next, [...pages, item.offset])}
                      >
                        下一页
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
          <div className="dwPreviewBar dwPreviewFoot">
            <small>仅预览已保存的步骤 · {compact ? '正史未变' : '下方为正史 v' + base}</small>
            {proposal && <button onClick={() => inspect(proposal)}>进入审阅 ↗</button>}
          </div>
        </>
      )}
    </div>
  )
}
