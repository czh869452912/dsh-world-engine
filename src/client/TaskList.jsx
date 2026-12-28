import React, { useState, useRef, useEffect } from 'react'
import { WorkText } from './WorkText.jsx'
import { ProductionDiff } from './ProductionDiff.jsx'
import { DraftActions } from './DraftActions.jsx'
import { awaitingScenes } from './progress.js'
import { Movement } from './Movement.jsx'
import { Claims } from './Claims.jsx'
import { CheckResults } from './CheckResults.jsx'
import { deriveReference } from './composer.js'
import { usePageState } from './usePagePosition.js'

const labels = {
  pending: '待审阅',
  accepted: '已采纳',
  rejected: '已退回',
  stale: '版本已更新',
  validated: '待送审',
  blocked: '待修正'
}
export function taskState(t, base) {
  if (t.status === 'accepted') return 'accepted'
  if (t.base !== base) return 'stale'
  return t.status ?? (t.passed ? 'validated' : 'blocked')
}

const filmTitle = (report, check) =>
  report.filmScenes?.find((s) => s.work === check.work)?.title ??
  report.production?.works?.find((w) => w.id === check.work)?.title ??
  check.work ??
  (check.module === 'screenplay' ? '影视剧本' : '分镜')
function sceneLabel(report, work, unit) {
  const scene = report.filmScenes?.find((s) => s.work === work && s.unit === unit)
  return scene ? '第 ' + scene.number + ' 场' : unit
}
function FilmChecklist({ report }) {
  return report.validation.results
    .filter((v) => v.check.kind === 'work.delivery')
    .map((v, i) => (
      <div className="dwFilmCheck" key={i}>
        <div>
          <strong>
            {filmTitle(report, v.check)} ·{' '}
            {v.stage === 'draft' ? '阶段稿' : v.ok ? '结构齐备' : awaitingScenes(v) ? '待写' : '待补齐'}
          </strong>
          {v.total != null && (
            <small>
              {v.written}/{v.total} 场已写{v.seconds > 0 && ' · ' + v.seconds + ' 秒'}
            </small>
          )}
        </div>
        {v.issues?.map((issue, j) => (
          <div key={j}>
            {issue.unit && sceneLabel(report, v.check.work, issue.unit) + ' · '}
            {issue.reason}
          </div>
        ))}
        {!v.issues && v.reason && <div>{v.reason}</div>}
      </div>
    ))
}
function FilmPreview({ frame, action }) {
  const scenes = frame.filmScenes?.filter((s) => s.written) ?? []
  const [open, expand] = useState(false)
  const [index, select] = useState(0)
  const [view, display] = useState(null)
  const { work, unit } = scenes[index] ?? {}
  useEffect(() => {
    if (!open || !work || !unit) return
    let active = true
    action({ op: 'taskScene', task: frame.task, step: frame.step, work, unit }).then((result) => {
      if (active) display(result ?? false)
    })
    return () => {
      active = false
    }
  }, [open, work, unit, frame.task, frame.step])
  if (!scenes.length) return null
  const works = new Set(scenes.map((s) => s.work)).size
  const title = (s) => s.title + ' · 第 ' + s.number + ' 场'
  return (
    <details onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>阅读这一步的稿件 · {works > 1 ? works + ' 部作品' : scenes.length + ' 场'}</summary>
      {open && (
        <div className="dwProduction">
          <header>
            {scenes.length === 1 ? (
              title(scenes[0])
            ) : (
              <select
                aria-label="选择草稿场次"
                value={index}
                onChange={(e) => {
                  display(null)
                  select(Number(e.target.value))
                }}
              >
                {scenes.map((s, i) => (
                  <option key={i} value={i}>
                    {title(s)}
                  </option>
                ))}
              </select>
            )}
          </header>
          {view ? (
            <div className="dwProdSplit">
              <div>
                <WorkText work={view} unit={{ spec: { fps: view.fps } }} rows={view.rows} />
              </div>
            </div>
          ) : (
            <small role="status">{view === false ? '无法读取本场，请重新展开。' : '读取本场…'}</small>
          )}
        </div>
      )}
    </details>
  )
}

function Checkpoint({ frame }) {
  const { checkpoint: notes, validation, rebasedFrom, derivedFrom } = frame
  const proof = validation.receipt
  if (!notes && !rebasedFrom && !derivedFrom && !validation.claims && !validation.results.length) return null
  return (
    <div className="dwCheckpoint">
      {derivedFrom && (
        <details>
          <summary>
            原稿第 {derivedFrom.step} 步 · 继承 {derivedFrom.checks} 条验收条件
          </summary>
          <div>原目标　{derivedFrom.objective}</div>
          <small>
            来源　{derivedFrom.base ? 'v' + derivedFrom.base : '首稿'} · {derivedFrom.task}@{derivedFrom.step}
          </small>
        </details>
      )}
      {rebasedFrom && (
        <small>
          从 v{rebasedFrom.base} 第 {rebasedFrom.step} 步迁入
        </small>
      )}
      {notes && (
        <>
          <strong>进度笔记{notes.stage && ' · ' + notes.stage}</strong>
          {notes.next && <div>下一步　{notes.next}</div>}
          {!!notes.open?.length && <div>待核对　{notes.open.join('、')}</div>}
          {!!notes.done?.length && <small>已记录　{notes.done.join('、')}</small>}
          {!!notes.refs?.length && <small>关联　{notes.refs.join('、')}</small>}
        </>
      )}
      {validation.claims && <div className="dwWarnings">{validation.claims.total} 条陈述待复核</div>}
      {proof && (
        <details>
          <summary>
            程序校验{validation.ok ? '通过' : '未通过'} · 第 {frame.step} 步
          </summary>
          <small>规则版本　{proof.version}</small>
          <small>检查条件　{proof.rules}</small>
          <small>候选内容　{proof.candidate}</small>
        </details>
      )}
    </div>
  )
}

function Replay({ report, action, ask, fail, children }) {
  const [frame, show] = useState(report)
  const [playing, play] = useState(false)
  const [loading, load] = useState(false)
  const sequence = useRef(0)
  const strip = useRef(null)
  const [steps, setSteps] = useState(report.history ?? [])
  const [jump, setJump] = useState('')
  const next = frame.step < report.step ? frame.step + 1 : undefined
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
    if (value) {
      if (!steps.some((h) => h.step === step)) setSteps(value.history ?? [])
      show(value)
    } else play(false)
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
    const timer = setTimeout(() => view(next, true), 3200)
    return () => clearTimeout(timer)
  }, [playing, loading, next])
  useEffect(
    () => () => {
      sequence.current++
    },
    []
  )
  return (
    <>
      {!!steps.length && report.step > 1 && (
        <>
          <div className="dwFlex dwReplay">
            <small>
              已保存步骤 · {steps[0].step}–{steps.at(-1).step}
              {loading && '　读取中…'}
            </small>
            <button
              aria-pressed={playing}
              onClick={() => {
                if (playing) stop()
                else if (frame.step === report.step) view(1, true)
                else play(true)
              }}
            >
              {playing ? '暂停回放' : '连续回放'}
            </button>
          </div>
          {report.step > 20 && (
            <div className="dwStepJump">
              <button disabled={loading || steps[0].step === 1} onClick={() => view(steps[0].step - 1)}>
                更早
              </button>
              <input
                type="number"
                aria-label="步骤号"
                min={1}
                max={report.step}
                value={jump}
                placeholder={'1–' + report.step}
                onChange={(e) => setJump(e.target.value)}
              />
              <button
                disabled={loading || !Number.isInteger(+jump) || +jump < 1 || +jump > report.step}
                onClick={() => view(+jump)}
              >
                跳转
              </button>
              <button
                disabled={loading || steps.at(-1).step === report.step}
                onClick={() => view(Math.min(steps.at(-1).step + 20, report.step))}
              >
                较新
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
                第 {h.step} 步 ·{' '}
                {h.state === 'validated'
                  ? '校验通过'
                  : h.state === 'blocked'
                    ? '未完成'
                    : labels[h.state] || h.state}
              </button>
            ))}
          </div>
        </>
      )}
      <React.Fragment key={frame.step}>
        {frame.canDerive && ask && (
          <button
            disabled={loading}
            title="把选中步骤引用到主对话，补充新要求后再发送。原稿和原验收条件都会保留。"
            onClick={async () => {
              stop()
              try {
                await ask(deriveReference(frame))
              } catch (error) {
                fail(String(error))
              }
            }}
          >
            引用第 {frame.step} 步另起一稿
          </button>
        )}
        <Checkpoint frame={frame} />
        <CheckResults items={frame.validation.results.filter((v) => v.check.kind !== 'work.delivery')} />
        {frame.hasClaims && <Claims task={frame.task} step={frame.step} action={action} />}
        <FilmChecklist report={frame} />
        <ProductionDiff
          rows={frame.production?.diff?.changes}
          omitted={frame.production?.diff?.omitted}
          lossCount={frame.production?.diff?.losses}
        />
        <FilmPreview {...{ frame, action }} />
        <Movement
          onSelect={playing ? stop : undefined}
          movement={frame.movement}
          caption={
            (frame.step === 1 ? '基线 v' + report.base : '第 ' + (frame.step - 1) + ' 步') +
            ' → 第 ' +
            frame.step +
            ' 步'
          }
        />
      </React.Fragment>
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
  const [query, search] = usePageState(memory, 'search', '')
  const [offset, move] = usePageState(memory, 'offset', 0)
  const [loaded, update] = useState(null)
  const paged = tasks.length >= 20 || filter === 'tracked'
  const token = JSON.stringify([base, filter, query, offset, tasks.map((t) => [t.task, t.step, t.status])])
  const page = paged && loaded?.token === token ? loaded.value : null
  useEffect(() => {
    if (!paged) return
    let active = true
    const id = setTimeout(
      () => {
        action({ op: 'taskPage', base, filter, query, offset }).then((value) => {
          if (!active) return
          if (value && offset && !value.rows.length) move(0)
          else update({ token, value: value ?? false })
        })
      },
      query ? 180 : 0
    )
    return () => {
      active = false
      clearTimeout(id)
    }
  }, [token, paged])
  const all = paged ? (page?.rows ?? []) : tasks
  const list = all.map((t) => ({ ...t, state: taskState(t, base) }))
  const current = list.filter((t) => !['accepted', 'stale'].includes(t.state))
  const past = list.filter((t) => ['accepted', 'stale'].includes(t.state))
  const rows = filter === 'past' ? past : filter === 'current' ? current : [...current, ...past]
  const items =
    paged || !query.trim()
      ? rows
      : rows.filter((t) =>
          [t.caption, t.objective, t.task].some((s) => s?.toLowerCase().includes(query.trim().toLowerCase()))
        )
  const selected = items.find((t) => t.task === expanded)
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
        <select
          value={filter}
          onChange={(e) => {
            move(0)
            choose(e.target.value)
          }}
          aria-label="筛选创作任务"
        >
          <option value="all">全部任务</option>
          <option value="current">处理中</option>
          <option value="tracked">已跟踪任务</option>
          <option value="past">历史记录</option>
        </select>
      </div>
      <input
        type="search"
        aria-label="查找创作任务"
        maxLength={200}
        placeholder="按目标、章名或任务号查找"
        value={query}
        onChange={(e) => {
          move(0)
          search(e.target.value)
        }}
      />
      {paged && page === null ? (
        <small role="status">读取任务中…</small>
      ) : page === false ? (
        <p role="alert">任务目录载入失败，请重新选择分类。</p>
      ) : (
        !items.length && <p>当前分类没有任务</p>
      )}
      {page?.total > 20 && (
        <div className="dwFlex">
          <button disabled={offset === 0} onClick={() => move(offset - 20)}>
            上一页
          </button>
          <small>
            {offset + 1}–{offset + items.length} / {page.total}
          </small>
          <button disabled={offset + 20 >= page.total} onClick={() => move(offset + 20)}>
            下一页
          </button>
        </div>
      )}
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
                <Replay key={report.step + report.status} {...{ report, action, ask, fail }}>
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
