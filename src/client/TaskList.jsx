import React, { useState, useRef } from 'react'
import { DraftActions } from './DraftActions.jsx'

const labels = {
  pending: '待审阅',
  accepted: '已采纳',
  rejected: '已退回',
  stale: '版本已更新',
  validated: '待送审',
  blocked: '待修正'
}
function taskState(t, base) {
  if (t.status === 'accepted') return 'accepted'
  if (t.base !== base) return 'stale'
  return t.status ?? (t.passed ? 'validated' : 'blocked')
}

export function TaskList({ tasks, base, ask, action, inspect, fail }) {
  const [report, setReport] = useState(null)
  const [filter, choose] = useState('all')
  const request = useRef(0)
  const list = tasks.map((t) => ({ ...t, state: taskState(t, base) }))
  const current = list.filter((t) => !['accepted', 'stale'].includes(t.state))
  const past = list.filter((t) => ['accepted', 'stale'].includes(t.state))
  const items = filter === 'past' ? past : filter === 'current' ? current : [...current, ...past]
  const toggle = async (t, active) => {
    const revision = ++request.current
    if (active) return setReport(null)
    const next = await action({ op: 'task', task: t.task, step: t.step })
    if (request.current === revision) setReport(next)
  }
  if (!tasks.length) return <p>暂无任务。在对话里写稿后，可以在这里找回草稿和审阅意见。</p>
  return (
    <div className="dwTasks">
      <div className="dwFlex">
        <b>创作任务</b>
        <select value={filter} onChange={(e) => choose(e.target.value)} aria-label="筛选创作任务">
          <option value="all">最近 {list.length} 项</option>
          <option value="current">处理中 · {current.length}</option>
          <option value="past">历史记录 · {past.length}</option>
        </select>
      </div>
      {!items.length && <p>当前分类没有任务</p>}
      {items.map((t) => {
        const active =
          report?.task === t.task &&
          report.head === base &&
          t.state === report.status &&
          report.step === t.step
        const name = t.caption || t.objective
        return (
          <section key={t.task} data-state={t.state}>
            <button
              className="dwTaskRow"
              aria-label={name}
              aria-expanded={active}
              onClick={() => toggle(t, active)}
            >
              <div>
                <b>{name}</b>
                <small>
                  {t.base ? 'v' + t.base : '首稿'}
                  {t.state === 'accepted' ? ' → v' + (t.base + 1) : ''} · T{t.through} · 第 {t.step} 步
                </small>
              </div>
              <span>
                {labels[t.state]}　{active ? '⌃' : '›'}
              </span>
            </button>
            {active && (
              <div className="dwTaskReport">
                <div className="dwTaskPath" aria-label="修订进度">
                  {report.history?.map((h) => (
                    <span key={h.step} data-phase={h.state}>
                      第 {h.step} 步 · {h.state === 'validated' ? '校验通过' : labels[h.state] || h.state}
                    </span>
                  ))}
                </div>
                {report.validation.results.length > 0 && (
                  <details>
                    <summary>
                      验收通过 {report.validation.results.filter((v) => v.ok).length} /{' '}
                      {report.validation.results.length}
                    </summary>
                    {report.validation.results.map((v, i) => (
                      <details key={i}>
                        <summary>
                          {v.ok ? '通过' : '未通过'} · {v.check.id ?? v.check.key}{' '}
                          {v.check.contains ?? String(v.check.equals ?? v.check.state ?? '')}
                        </summary>
                        <pre>{JSON.stringify(v, null, 2)}</pre>
                      </details>
                    ))}
                  </details>
                )}
                {!!report.validation.stale.length && <p>失效正文 · {report.validation.stale.join('、')}</p>}
                <DraftActions key={t.task + t.step} {...{ report, ask, action, inspect, fail }} />
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
