import React, { useState, useEffect } from 'react'
import { summarize } from './progress.js'
import { Movement } from './Movement.jsx'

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
const symbols = {
  world_read: 'M4 4H11L13 6 15 4H21V19H15L13 21 11 19H4ZM13 6V21',
  world_query: 'M18 10A7 7 0 1 1 4 10A7 7 0 1 1 18 10ZM16 15L22 21',
  world_simulate: 'M3 12H9L15 6H21M9 12L15 18H21M18 3L21 6 18 9M18 15L21 18 18 21',
  world_edit: 'M4 20L6 14 17 3 21 7 10 18ZM14 6L18 10M13 20H21',
  world_submit: 'M3 12L10 19 21 5'
}
function ActivityStrip({ run }) {
  const [pin, choose] = useState()
  const latest = React.useRef(null)
  const current = run.steps.find((s) => s.id === pin) ?? run.steps.at(-1)
  useEffect(() => {
    const el = latest.current
    if (el && !pin) el.scrollLeft = el.scrollWidth
  }, [pin, run.steps.length])
  if (!current) return null
  return (
    <div className="dwRunStrip">
      <div ref={latest} className="dwRunRoute" aria-label="操作轨迹">
        {run.steps.map((s, i) => (
          <button
            key={s.id}
            aria-label={'第 ' + (i + 1) + ' 次操作 · ' + s.title}
            title={s.title}
            data-state={run.handled.has(s.id) ? 'handled' : s.state}
            aria-pressed={s === current}
            onClick={() => choose(pin === s.id || i === run.steps.length - 1 ? undefined : s.id)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d={s.state === 'error' ? 'M12 3L22 21H2ZM12 9V14M12 16V18' : symbols[s.tool]} />
            </svg>
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
      <div className="dwRunFocus">
        <b>{current.title}</b>　
        {run.handled.has(current.id) ? '已重试' : current.detail || (run.open ? '进行中' : '中断')}
        {pin && <button onClick={() => choose()}>跟随最新</button>}
      </div>
    </div>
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
      {(marker.moments.length > 1 || marker.moments[0]?.title) && (
        <div className="dwDraftClock" aria-label="草稿各段的世界时刻">
          {marker.moments.map((m) => (
            <span key={m.from}>
              <b>T{m.at}</b> {m.title && m.title + ' · '}第 {m.from}
              {m.from !== m.to && '–' + m.to} 段
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
// A saved step can arrive between summary polls. Match its receipt before
// showing anything: the same session may have a newer task on another line.
function TurnMovement({ sessionId, send, receipt }) {
  const [saved, set] = useState()
  useEffect(() => {
    let active = true
    async function update() {
      const { book, version } = await send(sessionId, { op: 'summary' })
      if (!book || !active) return
      const { draft } = await send(sessionId, { op: 'movement', book, base: version })
      if (active && draft && !draft.request && draft.task + '@' + draft.step === receipt)
        set({ sessionId, receipt, draft })
    }
    update().catch(() => {
      /* A concurrent submission takes over in the review card. */
    })
    return () => {
      active = false
    }
  }, [sessionId, send, receipt])
  if (saved?.sessionId !== sessionId || saved?.receipt !== receipt) return null
  const { movement, step, passed } = saved.draft
  return (
    <Movement
      movement={movement}
      caption={'跟随 Agent · ' + (passed ? '草稿' : '待修正') + ' · 第 ' + step + ' 步'}
    />
  )
}
export function RunPanel({ turn, name, compact = false, sessionId, send }) {
  const run = summarize(turn)
  if (!run || (!run.open && !run.steps.length)) return null
  if (compact && run.open)
    return sessionId && run.steps.length && !run.waiting ? (
      <section className="dwRun dwChatRun" aria-label="本轮操作轨迹">
        <ActivityStrip key={run.turn} run={run} />
        {run.marker?.draft && <TurnMovement sessionId={sessionId} send={send} receipt={run.marker.draft} />}
      </section>
    ) : null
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
        <ActivityStrip key={run.turn} run={run} />
        <DraftProgress marker={run.marker} name={name} />
        <details>
          <summary>逐项记录</summary>
          <Steps name={name} run={run} />
        </details>
      </details>
    )
  return (
    <section className="dwRun" aria-label="创作进度" data-state="live">
      <div className="dwRunTitle">
        <i className="dwBeacon" />
        {summary}
      </div>
      <ActivityStrip key={run.turn} run={run} />
      {n > 0 && (
        <details>
          <summary>操作明细 · {n} 次</summary>
          <DraftProgress marker={run.marker} name={name} />
          <Steps name={name} run={run} />
        </details>
      )}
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
