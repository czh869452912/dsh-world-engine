import React, { useState, useRef, useEffect } from 'react'
import { DraftActions } from './DraftActions.jsx'
import { Movement } from './Movement.jsx'
import { usePageState } from './usePagePosition.js'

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

function Replay({ report, action, children }) {
  const [frame, show] = useState(report)
  const [playing, play] = useState(false)
  const [loading, load] = useState(false)
  const sequence = useRef(0)
  const strip = useRef(null)
  const steps = report.history ?? []
  const next = steps.find((h) => h.step > frame.step)
  const stop = () => {
    sequence.current++
    play(false)
    load(false)
  }
  const view = async (step, auto = false) => {
    const revision = ++sequence.current
    play(auto && step !== report.step)
    load(true)
    const value = step === report.step ? report : await action({ op: 'task', task: report.task, step })
    if (revision !== sequence.current) return
    load(false)
    if (value) show(value)
    else play(false)
  }
  useEffect(() => {
    const el = strip.current
    const active = el?.querySelector('[aria-pressed=true]')
    if (!active) return
    const x = active.getBoundingClientRect().left - el.getBoundingClientRect().left
    if (x < 0 || x + active.offsetWidth > el.clientWidth)
      el.scrollLeft += x - Math.max(0, (el.clientWidth - active.offsetWidth) / 2)
  }, [frame.step])
  useEffect(() => {
    if (!playing || loading || !next) return
    const timer = setTimeout(() => view(next.step, true), 3200)
    return () => clearTimeout(timer)
  }, [playing, loading, next?.step])
  useEffect(
    () => () => {
      sequence.current++
    },
    []
  )
  return (
    <>
      {steps.length > 1 && (
        <div className="dwFlex dwReplay">
          <small>
            已保存步骤 · {steps[0].step}–{report.step}
            {loading && '　读取中…'}
          </small>
          <button
            aria-pressed={playing}
            onClick={() => {
              if (playing) stop()
              else if (frame.step === report.step) view(steps[0].step, true)
              else play(true)
            }}
          >
            {playing ? '暂停回放' : '连续回放'}
          </button>
        </div>
      )}
      <div className="dwTaskPath" aria-label="修订进度" ref={strip}>
        {steps.map((h) => (
          <button
            key={h.step}
            data-phase={h.state}
            aria-pressed={frame.step === h.step}
            onClick={() => view(h.step)}
          >
            第 {h.step} 步 · {h.state === 'validated' ? '校验通过' : labels[h.state] || h.state}
          </button>
        ))}
      </div>
      <Movement
        key={frame.step}
        onSelect={playing ? stop : undefined}
        movement={frame.movement}
        caption={
          (frame.step === 1 ? '基线 v' + report.base : '第 ' + (frame.step - 1) + ' 步') +
          ' → 第 ' +
          frame.step +
          ' 步'
        }
      />
      {frame.step === report.step ? (
        !loading && children
      ) : (
        <div className="dwFlex">
          <small>旧步骤 · 只读</small>
          <button onClick={() => view(report.step)}>回到最新第 {report.step} 步</button>
        </div>
      )}
    </>
  )
}
export function TaskList({ tasks, base, ask, action, inspect, fail, initial, memory }) {
  const [report, setReport] = useState(null)
  const [filter, choose] = usePageState(memory, 'filter', 'all')
  const [expanded, expand] = usePageState(memory, 'task', initial)
  const list = tasks.map((t) => ({ ...t, state: taskState(t, base) }))
  const current = list.filter((t) => !['accepted', 'stale'].includes(t.state))
  const past = list.filter((t) => ['accepted', 'stale'].includes(t.state))
  const items = filter === 'past' ? past : filter === 'current' ? current : [...current, ...past]
  const selected = tasks.find((t) => t.task === expanded)
  useEffect(() => {
    let live = true
    setReport(null)
    if (selected) {
      action({ op: 'task', task: selected.task, step: selected.step }).then((value) => {
        if (live) setReport(value ?? false)
      })
    }
    return () => {
      live = false
    }
  }, [expanded, selected?.step, selected?.status, base])
  if (!tasks.length)
    return (
      <div className="dwEmpty">
        <strong>暂无任务</strong>
        <p>在对话里写稿后，可以在这里找回草稿和审阅意见。</p>
      </div>
    )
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
          expanded === t.task &&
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
              onClick={() => expand(t.task === expanded ? '' : t.task)}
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
            {t.task === expanded && !active && (
              <small role="status">
                {report === false ? '无法读取任务，收起后可重试。' : '正在读取任务…'}
              </small>
            )}
            {active && (
              <div className="dwTaskReport">
                <Replay key={report.step + report.status} {...{ report, action }}>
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
                </Replay>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
