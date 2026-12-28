import React, { useState, useMemo, useEffect } from 'react'
import { claimLabels, claimPage } from '../project/claims.ts'
import { conditionLabel } from '../project/anchors.ts'

const results = {
  met: '与重放相符',
  violated: '与重放冲突',
  pending: '尚未到时',
  dormant: '条件未触发',
  unknown: '缺少依据'
}
const states = { verified: '逐字吻合', stale: '引文失效', external: '外部出处待核', linked: '关联' }

function Statement({ claim, report }) {
  const entries = (field) =>
    (claim[field] ?? []).map((e, i) => {
      const check = report?.citations.find((r) => r.field === field && r.index === i)
      return (
        <div key={i} className="dwCitation" data-stale={check?.state === 'stale'}>
          <small>
            {field === 'supports' ? '支持' : '反证'}　{e.ref ?? e.passage ?? e.source}
            {e.version && ' · ' + e.version} {e.locator}
            {check && ' · ' + states[check.state]}
            {check?.state === 'stale' && check.current && ' · 现为 ' + check.current}
          </small>
          {e.quote && <q>{e.quote}</q>}
        </div>
      )
    })
  return (
    <>
      <small>
        {[claimLabels[claim.status], claim.at != null && 'T' + claim.at, ...(claim.tags ?? [])]
          .filter(Boolean)
          .join(' · ')}
      </small>
      <div>{claim.text}</div>
      {!!claim.about?.length && <small>关联　{claim.about.join('、')}</small>}
      {claim.test && (
        <p>
          {conditionLabel({ condition: claim.test })}
          {report?.result && <strong>　{results[report.result.state]}</strong>}
          {report?.result?.evidence && ' · ' + report.result.evidence}
        </p>
      )}
      {entries('supports')}
      {entries('counters')}
      {!!report?.alternatives.length && (
        <p className="dwWarnings">互斥解释　{report.alternatives.join('、')}</p>
      )}
    </>
  )
}

// Read immutable task steps on demand. Canon and proposals already loaded in
// the workspace can be paged locally. Never attach this to a viewpoint pane.
function Ledger({ view, before, task, step, action }) {
  const [filter, setFilter] = useState({ scope: 'all', query: '', offset: 0 })
  const [loaded, setLoaded] = useState(null)
  const { scope, query, offset } = filter
  const local = useMemo(() => view && claimPage(view, before, scope, query, offset), [view, before, filter])
  useEffect(() => {
    if (view) return
    let alive = true
    const timer = setTimeout(
      () => {
        action({ op: 'taskClaims', task, step, ...filter }).then((reply) => {
          if (alive) setLoaded({ filter, reply })
        })
      },
      query ? 200 : 0
    )
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [view, task, step, filter])
  const page = local || (loaded?.filter === filter && loaded.reply)
  return (
    <div className="dwClaimLedger">
      <div className="dwFlex">
        <input
          type="search"
          aria-label="查找陈述"
          placeholder="检索陈述、出处或标签"
          value={query}
          maxLength={200}
          onChange={(e) => setFilter({ scope, query: e.target.value, offset: 0 })}
        />
        <select
          aria-label="陈述范围"
          value={scope}
          onChange={(e) => setFilter({ query, scope: e.target.value, offset: 0 })}
        >
          <option value="all">全部陈述</option>
          <option value="review">待复核</option>
          {(before || task) && <option value="changes">本稿变更</option>}
        </select>
      </div>
      {!page ? (
        <small role="status">{loaded?.filter === filter ? '无法读取，请重新展开。' : '正在读取…'}</small>
      ) : (
        <>
          <small>
            {page.matched} 条匹配　{page.review} 条待复核
            {(!!before || !!task) && '　' + page.changed + ' 条变更'}
          </small>
          {page.rows.map(({ claim, change, report, before: previous }) => (
            <div key={claim.id} className="dwStatement">
              <header>
                <b>
                  {change && change + ' · '}
                  {claim.id}
                </b>
                {report?.review && <em>待复核</em>}
              </header>
              <Statement claim={claim} report={report} />
              {previous && (
                <details>
                  <summary>查看修改前的记载</summary>
                  <Statement claim={previous} />
                </details>
              )}
            </div>
          ))}
          {page.matched > 6 && (
            <div className="dwFlex">
              <button disabled={!offset} onClick={() => setFilter({ ...filter, offset: offset - 6 })}>
                上一页
              </button>
              <small>
                {offset + 1}–{offset + page.rows.length} / {page.matched}
              </small>
              <button
                disabled={offset + 6 >= page.matched}
                onClick={() => setFilter({ ...filter, offset: offset + 6 })}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function Claims({ expanded = false, ...props }) {
  const [open, show] = useState(expanded)
  const { view, before, task } = props
  if (!task && !view?.project.claims?.length && !before?.claims?.length) return null
  return (
    <details className="dwClaims" open={open} onToggle={(e) => show(e.currentTarget.open)}>
      <summary>陈述与证据{(task || before) && ' · 核对本稿'}</summary>
      {open && <Ledger {...props} />}
    </details>
  )
}

export function SceneClaims({ beat, directory }) {
  const rows = directory.claims?.get(beat.id)
  if (!rows?.length) return null
  return (
    <details className="dwClaims">
      <summary>
        {[...new Set(rows.map((c) => claimLabels[c.status]))].join(' · ')}　{rows.length} 条关联陈述
      </summary>
      {rows.slice(0, 6).map((claim) => (
        <div className="dwStatement" key={claim.id}>
          <Statement claim={claim} />
        </div>
      ))}
      {rows.length > 6 && <small>完整记录可在「陈述与证据」检索 beat:{beat.id}。</small>}
    </details>
  )
}
