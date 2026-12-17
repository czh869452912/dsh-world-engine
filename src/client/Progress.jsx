import React, { useState, useEffect } from 'react'
import { summarize } from './progress.js'

function Elapsed({ run }) {
  const [now, set] = useState(() => Date.now())
  useEffect(() => {
    if (!run.open) return
    const timer = setInterval(() => set(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [run.open, run.turn])
  if (!run.started) return null
  const seconds = Math.max(0, Math.round(((run.ended ?? now) - run.started) / 1000))
  return (
    <span className="dwTime">
      {seconds >= 60 ? Math.floor(seconds / 60) + ' 分 ' : ''}
      {seconds % 60} 秒
    </span>
  )
}

export function RunLabel({ turn }) {
  const run = summarize(turn)
  if (!run?.open) return null
  return (
    <>
      <i className="dwBeacon" />
      <b>{run.heading}</b>
      <Elapsed run={run} />
    </>
  )
}
function Steps({ run, name }) {
  return (
    <ol>
      {run.steps.map((s, i) => {
        const failure = s.state === 'error'
        const handled = run.handled.has(s.id)
        const label = handled
          ? '已重试'
          : failure
            ? '待修正'
            : s.state === 'done'
              ? '完成'
              : run.open
                ? '进行中'
                : '中断'
        return (
          <li
            key={s.id}
            data-state={handled ? 'handled' : s.state}
            aria-current={run.open && i === run.steps.length - 1 ? 'step' : undefined}
          >
            <i aria-hidden="true" />
            <b>{s.title}</b>
            <span>
              {s.actor && name && name(s.actor) + ' · '}
              {s.subject && '「' + s.subject + '」 '}
              {s.detail || label}
              {handled && ' · 已重试'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
function DraftProgress({ marker, name }) {
  if (!marker) return null
  return (
    <div className="dwCheckpoint" aria-label="本轮草稿进展">
      <div>
        <b>{marker.label}</b>
        <span>{marker.stage}</span>
      </div>
      {!!marker.totals && <small>{marker.totals}</small>}
      {marker.mail.map((m, i) => (
        <div className="dwForward" key={i}>
          <b>T{m.at}</b> {m.state === '在途' ? '预计送达' : m.state} {name ? name(m.actor) : '消息'}
        </div>
      ))}
      {marker.moments.length > 1 && (
        <div className="dwDraftClock" aria-label="草稿各段的世界时刻">
          {marker.moments.map((m) => (
            <span key={m.from}>
              <b>T{m.at}</b> 第 {m.from}
              {m.from !== m.to && '–' + m.to} 段
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
export function RunPanel({ turn, name, compact = false }) {
  const run = summarize(turn)
  if (!run || (!run.open && !run.steps.length)) return null
  if (compact && run.open) return null
  const n = run.steps.length
  const issues = run.steps.filter((s) => s.state === 'error').length
  const unresolved = issues - run.handled.size
  const summary = (
    <>
      <b>{run.open ? run.heading : compact ? '创作过程' : run.heading}</b>
      {n > 0 && (
        <span>
          {n} 次操作
          {unresolved ? ' · ' + unresolved + ' 次未通过' : issues > 0 ? ' · 已重试 ' + issues + ' 次' : ''}
        </span>
      )}
      <Elapsed run={run} />
    </>
  )
  if (!run.open)
    return (
      <details className={compact ? 'dwRun dwHistoryRun' : 'dwRun'} data-state="done">
        <summary>{summary}</summary>
        <DraftProgress marker={run.marker} name={name} />
        <Steps name={name} run={run} />
      </details>
    )
  return (
    <section className="dwRun" aria-label="创作进度" data-state="live">
      <div className="dwRunTitle">
        <i className="dwBeacon" />
        {summary}
      </div>
      <DraftProgress marker={run.marker} name={name} />
      {n > 4 && (
        <details>
          <summary>前 {n - 4} 次操作</summary>
          <Steps name={name} run={{ ...run, steps: run.steps.slice(0, -4) }} />
        </details>
      )}
      <Steps name={name} run={{ ...run, steps: run.steps.slice(-4) }} />
      <div className="dwRunHint" role="status">
        {run.waiting
          ? '已保存待审稿，请在对话中审阅。'
          : run.marker
            ? '草稿尚未采纳，正史保持不变。'
            : n
              ? '正在处理本轮请求，正史保持不变。'
              : '等待第一项世界操作。'}
      </div>
    </section>
  )
}
