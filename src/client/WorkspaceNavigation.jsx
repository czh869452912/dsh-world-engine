import React, { useEffect, useRef, useState } from 'react'
import { landingPage, parentTab, sections, sectionOf, tabs } from './navigation.js'

// The four section symbols also appear at small sizes. Only their labels
// carry meaning for keyboard navigation and assistive technology.
const symbols = {
  activity: 'M2 3h6v6H2zM12 3h6v6h-6zM2 13h16M2 17h10',
  production: 'M3 2h10l4 4v12H3zM12 2v5h5M6 10h8M6 14h6',
  atlas: 'M10 1v5m0 8v5M1 10h5m8 0h5M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M9 10h2',
  review: 'M4 2h12v16H4zM7 6h6M7 11l2 2 4-4'
}

export function More({ panels, navigate, tab, preferences }) {
  const ref = useRef(null)
  const [open, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!open) return
    const dismiss = (e) => {
      if (!el.contains(e.target)) el.open = false
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss, true)
    }
  }, [open])
  return (
    <details
      ref={ref}
      className="dwMore"
      onToggle={(e) => set(e.currentTarget.open)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && ref.current.open) {
          e.preventDefault()
          e.stopPropagation()
          ref.current.open = false
          ref.current.querySelector('summary').focus()
        }
      }}
    >
      <summary aria-label="更多选项">•••</summary>
      <div>
        {preferences && (
          <button
            aria-haspopup="dialog"
            onClick={() => {
              ref.current.open = false
              ref.current.querySelector('summary').focus()
              preferences()
            }}
          >
            创作设置
          </button>
        )}
        <button
          aria-haspopup="dialog"
          onClick={() => {
            ref.current.open = false
            ref.current.querySelector('summary').focus()
            navigate('exportProject')
          }}
        >
          导出工程
        </button>
        <button aria-haspopup="dialog" onClick={() => {
          ref.current.open = false
          ref.current.querySelector('summary').focus()
          navigate('syncProject')
        }}>
          同步工程
        </button>
        <button aria-haspopup="dialog" onClick={()=>{
          ref.current.open=false
          ref.current.querySelector('summary').focus()
          navigate('versions')
        }}>版本与分支</button>
        {panels
          .filter((p) => p.placement === 'diagnostics')
          .map((p) => (
            <button
              key={p.id}
              aria-pressed={tab === p.id}
              onClick={() => {
                ref.current.open = false
                navigate(p.id)
              }}
            >
              {p.title}
            </button>
          ))}
        <small>换书请新建会话</small>
      </div>
    </details>
  )
}

export function WorkspaceNavigation({
  data,
  tab,
  active,
  previous,
  back,
  navigate,
  draft,
  expanded,
  toggleWriting
}) {
  const { directory, pending } = data
  const head = data.head ?? directory
  const beats = directory?.beats ?? head.project.beats?.length ?? 0
  const events = directory?.events ?? head.events.length
  const group = sectionOf(tab, active?.placement)
  const parent = parentTab(tab, active?.placement)
  const summary = head.base < 0 ? '采纳首稿后，作品将加入书库' : beats + ' 个剧本节点 · ' + events + ' 个事件'
  return (
    <>
      <div className="dwNavigation">
        <nav aria-label="工作台">
          {sections.map(([id, title]) => (
            <button
              key={id}
              data-return-key={'section:' + id}
              aria-pressed={group === id}
              data-pending={id === 'review' && pending.length > 0}
              data-editing={id === 'production' && !!draft}
              title={
                id === 'production' && draft
                  ? '继续编辑手稿'
                  : id === 'review'
                    ? '待审提案 ' + pending.length + ' 份，未送审草稿 ' + data.draftCount + ' 份'
                    : undefined
              }
              aria-description={
                id === 'review'
                  ? '待审提案 ' + pending.length + ' 份，未送审草稿 ' + data.draftCount + ' 份'
                  : undefined
              }
              onClick={() =>
                navigate(
                  id === 'production' && (draft || !data.scriptEnabled)
                    ? 'manuscript'
                    : landingPage(id, events)
                )
              }
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={symbols[id]} />
              </svg>
              {title}
              {id === 'review' ? ' ' + pending.length : ''}
            </button>
          ))}
        </nav>
        <div className="dwSubnav">
          {group === 'activity' ? (
            <small title={summary}>{summary}</small>
          ) : (
            <div className="dwPages" role="group" aria-label="工作台子页">
              {tabs[group].map(([id, title]) => (
                <button
                  key={id}
                  data-return-key={'page:' + id}
                  aria-label={id === 'tasks' || id === 'atlas' ? title : undefined}
                  aria-description={id === 'tasks' ? '未送审草稿 ' + data.draftCount + ' 份' : undefined}
                  aria-pressed={parent === id}
                  aria-current={tab === id ? 'page' : undefined}
                  onClick={() => navigate(id)}
                >
                  {id === 'atlas' ? (
                    <>
                      <span className="dwSpatialPrefix">三维</span>星图
                    </>
                  ) : id === 'tasks' ? (
                    <>
                      <span>{title}</span>
                      {data.draftCount > 0 && <span aria-hidden="true"> · {data.draftCount}</span>}
                    </>
                  ) : (
                    title
                  )}
                </button>
              ))}
            </div>
          )}
          {head.base >= 0 && !draft && ['activity', 'manuscript'].includes(tab) && (
            <button className="dwWriteMode" aria-expanded={expanded} onClick={toggleWriting}>
              续写范围
            </button>
          )}
          {draft && tab !== 'manuscript' && (
            <button className="dwWriteMode dwResume" onClick={() => navigate('manuscript')}>
              继续编辑
            </button>
          )}
          {previous && (
            <button className="dwBack" onClick={back} title={'返回 · ' + previous}>
              <span>‹ 返回</span>
              <small aria-hidden="true" data-previous={previous} />
            </button>
          )}
        </div>
      </div>
      {parent !== tab && (
        <div className="dwTrail">
          <button onClick={() => navigate(parent)}>{tabs[group].find(([id]) => id === parent)?.[1]}</button>
          <span aria-hidden="true">/</span>
          <strong aria-current="page">{tab === 'people' ? '人物视角' : (active?.title ?? '专题')}</strong>
        </div>
      )}
    </>
  )
}
