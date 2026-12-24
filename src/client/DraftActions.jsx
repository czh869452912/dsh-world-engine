import { reference } from './composer.js'
import React, { useState } from 'react'
import { Revisions } from './Revisions.jsx'
import { DraftMaterials } from './WritingPreview.jsx'
import { perception } from './characters.js'

export async function requestRevision({ task, step, head, status, request }, ask, action) {
  const latest = await action({ op: 'task', task, step })
  if (!latest) return
  if (
    latest.latestStep ||
    latest.status !== status ||
    latest.head !== head ||
    (request && latest.request !== request) ||
    !['rejected', 'blocked', 'validated'].includes(status)
  )
    throw Error('草稿已变化，请刷新后再继续。')
  await ask(
    reference(
      '修订草稿',
      latest.objective + ' · 第 ' + step + ' 步',
      { draft: task + '@' + step },
      '先用 world_read({line,base,draft}) 核对原稿和作者意见。按本轮要求用 world_edit({draft,changes}) 直接修订这份草稿，保留无关内容，再用最新 draft 一次 world_submit 重新送审。仅讨论时不改稿，版本已变时先告知作者。'
    )
  )
  return true
}

export function ReviewNote({ feedback, writeFeedback, deciding, feedbackBox }) {
  return (
    <details className="dwReviewNote">
      <summary>附上审核意见{feedback ? ' · ' + feedback.length + ' 字' : '（可选）'}</summary>
      <textarea
        ref={feedbackBox}
        aria-label="审核意见"
        placeholder="随采纳或退回记录在本稿中"
        rows={2}
        maxLength={1000}
        disabled={deciding}
        value={feedback}
        onChange={(e) => writeFeedback(e.target.value)}
      />
    </details>
  )
}

export function ReviewButtons({ decide, deciding, revision, blocked }) {
  return (
    <>
      {revision && (
        <button
          disabled={deciding}
          title="退回这版并引用原稿到对话。补充要求后由你发送。"
          onClick={() => decide(false, revision)}
        >
          退回并修订
        </button>
      )}
      <button className="dwReject" disabled={deciding} onClick={() => decide(false)}>
        仅退回
      </button>
      <button className="primary dwAccept" disabled={deciding || blocked} onClick={() => decide(true)}>
        采纳本稿
      </button>
    </>
  )
}

export function DraftActions({ report, ask, action, inspect, fail }) {
  const [busy, setBusy] = useState(false)
  const [selected, choose] = useState([])
  const { task, step, status, writing } = report
  const resume = async (submit) => {
    if (busy) return
    setBusy(true)
    try {
      if (submit) {
        const ticket = await action({ op: 'taskSubmit', task, step })
        if (ticket) await inspect(ticket.request)
        return
      }
      if (!(await requestRevision(report, ask, action))) return
    } catch (error) {
      fail(String(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {writing && (
        <>
          <small>
            新增 {writing.added} 段 · 改写 {writing.revised} 段 · 移除 {writing.removed} 段
            {!!writing.relinked && ' · 调整场景 ' + writing.relinked + ' 段'}
          </small>
          {report.passageChanges?.length > 0 && (
            <details>
              <summary>查看草稿正文</summary>
              <Revisions changes={report.passageChanges} />
            </details>
          )}
        </>
      )}
      {report.historyChange && (
        <p>
          涉及 T{report.historyChange.through} 及之前的 {report.historyChange.count} 个事件。
        </p>
      )}
      {report.feedback && <p>作者意见 · {report.feedback}</p>}
      {report.requireScene && <small>本任务要求完整现场</small>}
      {report.validation.production?.map(({ work, unit, beat, reason }, i) => (
        <p key={i}>{[work, unit, beat, reason].filter(Boolean).join(' · ')}</p>
      ))}
      {report.suggestions && (
        <div className="dwProof dwSuggestedQuotes">
          <strong>{report.suggestions.title} · 写稿者建议的引文</strong>
          <p>核对感知和成稿原句。确认后只把勾选项记入下一步草稿。直接修订或送审将略过这些建议。</p>
          {report.suggestions.rows.map(({ at, via, scope, source, link }, i) => (
            <label key={i}>
              <input
                type="checkbox"
                disabled={busy}
                checked={selected.includes(i)}
                onChange={(e) =>
                  choose(e.target.checked ? [...selected, i] : selected.filter((n) => n !== i))
                }
              />
              <span>
                <small>
                  T{at} · {perception[via] ?? (scope === 'external' ? '外部观察' : '叙述者')} · {source}
                </small>
                {link.shot ? '镜头 ' + link.shot : '第 ' + link.row + ' 行'} · “{link.quote}”
              </span>
            </label>
          ))}
          <button
            disabled={busy || selected.length === 0}
            onClick={async () => {
              setBusy(true)
              try {
                await action({ op: 'confirmQuotes', task, step, selected })
              } catch (error) {
                fail(String(error))
              } finally {
                setBusy(false)
              }
            }}
          >
            确认 {selected.length} 条引文并另存一步
          </button>
        </div>
      )}
      {report.confirmation && (
        <div className="dwProof">
          <strong>复核后保留原稿</strong>
          <p>历史有调整，以下场次的结果、可见材料和原文一致。确认后将另存一步，供你再审。</p>
          {report.confirmation.changes?.map(({ id, title, fields }) => (
            <details key={id}>
              <summary>{title}</summary>
              {fields.map(({ label, before, after }) => (
                <div key={label}>
                  <b>{label}</b>
                  <p>原　{before}</p>
                  <p>现　{after}</p>
                </div>
              ))}
            </details>
          ))}
          <ul>
            {report.confirmation.units.map(({ work, unit, title, number }) => (
              <li key={JSON.stringify([work, unit])}>
                {title ?? work} · 第 {number} 场
              </li>
            ))}
          </ul>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await action({ op: 'reaffirmTask', task, step, token: report.confirmation.token })
              } finally {
                setBusy(false)
              }
            }}
          >
            确认 {report.confirmation.units.length} 场沿用原稿
          </button>
        </div>
      )}
      {!!report.confirmed?.length && <p>作者已确认沿用 {report.confirmed.length} 场原稿。</p>}
      <DraftMaterials {...{ report, action }} />
      <div className="line">
        {report.request && (
          <button data-return-key={'task:' + task} onClick={() => inspect(report.request)}>
            查看送审版本
          </button>
        )}
        {!report.latestStep && status === 'validated' && (
          <button className="primary" disabled={busy} onClick={() => resume(true)}>
            送审此稿
          </button>
        )}
        {ask && !report.latestStep && ['rejected', 'blocked', 'validated'].includes(status) && (
          <button disabled={busy} onClick={() => resume(false)}>
            {busy ? '正在引用…' : '引用到对话修订'}
          </button>
        )}
      </div>
      {status === 'stale' && (
        <small>正史已更新，这一稿仅供查阅。可在聊天中让 Agent 对照新版本另起草稿。</small>
      )}
    </>
  )
}
