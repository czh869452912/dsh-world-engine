import React, { useEffect, useState } from 'react'
import { kinds, templates } from '../project/dossier.ts'
import { kindOf } from './clusters.js'
import { symbols, tones } from './networkMarks.js'

const pageSize = 6

function Evidence({ owner, items, name, inspect }) {
  const [limit, setLimit] = useState(3)
  return (
    <div className="dwFreeEvidence">
      {items.slice(0, limit).map((pair) => {
        const other = pair.from === owner ? pair.to : pair.from
        const { source, detail, at } = pair.current[0]
        return (
          <div key={pair.key}>
            <div>
              <b>{name(other)}</b> · T{at} · {source}
              <span>{detail}</span>
            </div>
            <button
              aria-label={'核对联系 · ' + name(owner) + ' 与 ' + name(other)}
              onClick={() => inspect(owner, pair.key)}
            >
              核对联系 ↗
            </button>
          </div>
        )
      })}
      {items.length > limit && (
        <button onClick={() => setLimit(limit + 6)}>更多线索 · 余 {items.length - limit} 条</button>
      )}
    </div>
  )
}

// Independent dossiers remain searchable even if the diagram is showing
// only connected endpoints. Expanding a clue never writes to the project.
export function Independent({ items, hints, name, card, inspect, create, memory, empty }) {
  const [state, set] = useState(memory?.independent ?? { section: 'all', type: '', query: '', page: 0 })
  const { section, type, query, page, ref } = state
  const open = state.open ?? empty
  const update = (patch) => set((s) => ({ ...s, ...patch }))
  const filter = (patch) => update({ ...patch, ref: '', page: 0 })
  useEffect(() => {
    if (memory) memory.independent = state
  }, [state, memory])
  if (!items.length) return null
  const clues = items.filter((n) => hints.has(n.ref)).length
  const q = query.toLowerCase().trim()
  const choices = new Set(items.map((n) => kindOf(n.ref)))
  const results = open
    ? items.filter(
        (n) =>
          (section === 'all' || hints.has(n.ref) === (section === 'clues')) &&
          (!type || type === kindOf(n.ref)) &&
          (!q || [n.name, n.ref, ...(n.aliases ?? [])].some((v) => v.toLowerCase().includes(q)))
      )
    : []
  const pages = Math.ceil(results.length / pageSize)
  const current = Math.max(0, Math.min(page, pages - 1))
  return (
    <section className="dwIndependent" aria-label="独立档案">
      <button
        className="dwFreeTitle"
        aria-expanded={open}
        aria-label={'独立档案 ' + items.length}
        onClick={() => update({ open: !open })}
      >
        <b>
          {open ? '▾' : '▸'}　独立档案 {items.length}
        </b>
        <span>
          有线索 {clues}　暂无新线索 {items.length - clues}
        </span>
      </button>
      {open && (
        <>
          <div className="dwFreeTools">
            <div role="group" aria-label="按线索筛选">
              {[
                ['all', '全部'],
                ['clues', '有线索'],
                ['none', '暂无新线索']
              ].map(([key, label]) => (
                <button key={key} aria-pressed={section === key} onClick={() => filter({ section: key })}>
                  {label}
                </button>
              ))}
            </div>
            <select aria-label="独立档案类型" value={type} onChange={(e) => filter({ type: e.target.value })}>
              <option value="">全部类型</option>
              {kinds
                .filter((k) => choices.has(k) || k === type)
                .map((k) => (
                  <option key={k} value={k}>
                    {templates[k].title}
                  </option>
                ))}
            </select>
            <input
              type="search"
              placeholder="名称、别名或 ID"
              aria-label="搜索独立档案"
              value={query}
              onChange={(e) => filter({ query: e.target.value })}
            />
          </div>
          <div className="dwFreeGuide">
            这里收纳当前没有实线的档案。
            {create ? '提及仅供核对，可以保留独立设定。' : '回到最新正史可整理关系。'}
          </div>
          {results.slice(current * pageSize, (current + 1) * pageSize).map((n) => {
            const k = kindOf(n.ref)
            const candidates = hints.get(n.ref)
            return (
              <div key={n.ref} className="dwFreeEntry">
                <div>
                  <span style={{ color: 'var(--' + tones[k] + ')' }}>
                    {symbols[k]} {templates[k].title}
                  </span>
                  <button
                    className="dwFreeCard"
                    title={n.name + ' · ' + n.ref}
                    aria-label={'打开独立档案 · ' + n.name}
                    onClick={() => card(n.ref)}
                  >
                    {n.name} ↗
                  </button>
                  {candidates ? (
                    <button
                      aria-expanded={ref === n.ref}
                      aria-label={'查看线索 · ' + n.name}
                      onClick={() => update({ ref: ref === n.ref ? '' : n.ref })}
                    >
                      {candidates.length} 条线索 {ref === n.ref ? '▴' : '▾'}
                    </button>
                  ) : create ? (
                    <button aria-label={'新建联系 · ' + n.name} onClick={() => create(n.ref)}>
                      建立联系
                    </button>
                  ) : (
                    <small>暂无新线索</small>
                  )}
                </div>
                {ref === n.ref && candidates && (
                  <Evidence owner={n.ref} items={candidates} {...{ name, inspect }} />
                )}
              </div>
            )
          })}
          <div className="dwFreePage">
            <span role="status">{results.length ? '共 ' + results.length + ' 份' : '没有匹配的档案'}</span>
            {(type || query || section !== 'all') && (
              <button onClick={() => filter({ type: '', query: '', section: 'all' })}>重置筛选</button>
            )}
            {pages > 1 && (
              <>
                <button disabled={current === 0} onClick={() => update({ page: current - 1, ref: '' })}>
                  上一页
                </button>
                <span>
                  {current + 1} / {pages}
                </span>
                <button
                  disabled={current + 1 === pages}
                  onClick={() => update({ page: current + 1, ref: '' })}
                >
                  下一页
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
