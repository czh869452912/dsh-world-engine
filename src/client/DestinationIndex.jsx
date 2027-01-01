import React, { useRef, useLayoutEffect, useState } from 'react'
import { destinations, findDestinations } from './navigation.js'

export function DestinationIndex({ data, tab, navigate, close }) {
  const ref = useRef(null)
  const [query, type] = useState('')
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('input').focus()
    return () => dialog.close()
  }, [])
  const groups = findDestinations(destinations(data), query)
  const choose = (id) => navigate(id, query.trim())
  const step = (e) => {
    if (e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const targets = [...ref.current.querySelectorAll('input, .dwIndexGrid button')]
    const at = targets.indexOf(e.target)
    if (at < 0) return
    e.preventDefault()
    const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + targets.length) % targets.length
    targets[next].focus()
  }
  return (
    <dialog
      aria-label="功能索引"
      className="dwIndex"
      ref={ref}
      onCancel={close}
      onKeyDown={step}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="dwIndexControls">
          <header>
            <strong>功能索引</strong>
            <small>INDEX / {data.directory?.branch ?? data.head.project.branch}</small>
            <button onClick={close}>关闭</button>
          </header>
          <input
            aria-label="查找功能"
            placeholder="查找功能，如 暗线、势力、推演…"
            type="search"
            value={query}
            onChange={(e) => {
              ref.current.scrollTop = 0
              type(e.target.value)
            }}
            onKeyDown={(e) => {
              if (
                !e.nativeEvent.isComposing &&
                !e.altKey &&
                !e.ctrlKey &&
                !e.metaKey &&
                e.key === 'Enter' &&
                groups.length
              ) {
                e.preventDefault()
                choose(groups[0][1][0][0])
              }
            }}
          />
          <div className="dwIndexHint">
            <small>↑ ↓ 选择　Enter 打开　Esc 关闭</small>
            <small role="status">{groups.reduce((total, [, rows]) => total + rows.length, 0)} 项</small>
          </div>
        </div>
        {!groups.length && (
          <p>
            没有匹配的功能。{' '}
            <button
              onClick={() => {
                type('')
                ref.current.querySelector('input').focus()
              }}
            >
              清空搜索
            </button>
          </p>
        )}
        <div className="dwIndexGrid">
          {groups.map(([title, rows], i) => (
            <section key={title}>
              <h3>
                <small>0{i + 1}</small>
                {title}
              </h3>
              {rows.map(([id, name, desc]) => (
                <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => choose(id)}>
                  <b>{name}</b>
                  <small>{desc}</small>
                </button>
              ))}
            </section>
          ))}
        </div>
        {!data.lines.length && <small>采纳首稿后可回看版本、分岔和推演。</small>}
      </div>
    </dialog>
  )
}
export function Stations({ go, desk, available }) {
  return (
    <div className="dwStations">
      {[
        ['network', '关系图谱', '人物与势力'],
        ['catalog', '实体档案', '设定与素材'],
        ['timeline', '时间线', '主线与场外'],
        ['desk', '世界线观测', '剧情谱系与推演'],
        ['atlas', '三维星图', '世界全景与检索']
      ].map(([id, title, desc], i) => (
        <button
          key={id}
          data-return-key={'station:' + id}
          disabled={id === 'desk' && !available}
          title={id === 'desk' && !available ? '采纳首稿后开启' : desc}
          onClick={() => (id === 'desk' ? desk({}) : go(id, undefined, { station: true }))}
        >
          <svg viewBox="0 0 72 34" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="1.5">
            {i === 0 ? (
              <>
                <path d="M7 12L33 24L46 6L65 20L33 24L18 4" />
                {[
                  [7, 12],
                  [33, 24],
                  [46, 6],
                  [65, 20],
                  [18, 4]
                ].map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r="3" fill="var(--card)" />
                ))}
              </>
            ) : i === 1 ? (
              <>
                <path d="M14 6H60V29H14ZM37 12H54M37 18H54M37 23H47" />
                <circle cx="25" cy="14" r="4" />
                <path d="M18 25Q25 14 32 25" />
              </>
            ) : i === 2 ? (
              <>
                <path d="M3 8H66 M3 25H66 M23 8L47 25" />
                <path d="M19 8l4 -4 4 4 -4 4z M43 25l4 -4 4 4 -4 4z" fill="currentColor" />
              </>
            ) : i === 4 ? (
              <>
                <ellipse cx="36" cy="17" rx="29" ry="9" transform="rotate(-16 36 17)" />
                <circle cx="36" cy="17" r="13" />
                <circle cx="60" cy="6" r="3" fill="currentColor" />
                <circle cx="28" cy="13" r="2" fill="currentColor" />
              </>
            ) : (
              <>
                <path d="M2 17H67M14 17C34 17 27 5 42 5H64M23 17C41 17 39 29 52 29H68" />
                <circle cx="14" cy="17" r="4" fill="var(--card)" />
                <circle cx="57" cy="5" r="3" fill="currentColor" />
              </>
            )}
          </svg>
          <b>{title}</b>
          <small>{id === 'desk' && !available ? '采纳后开启' : desc}</small>
        </button>
      ))}
    </div>
  )
}
