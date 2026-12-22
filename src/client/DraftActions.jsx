import { reference } from './composer.js'
import React, { useState } from 'react'
import { Revisions } from './Revisions.jsx'

export async function requestRevision({ task, step, head, status }, ask, action) {
  const latest = await action({ op: 'task', task, step })
  if (!latest) return
  if (latest.latestStep || latest.status !== status || latest.head !== head)
    throw Error('草稿已变化，请刷新后再继续。')
  await ask(
    reference(
      '修订草稿',
      latest.objective + ' · 第 ' + step + ' 步',
      { draft: task + '@' + step },
      '先用 world_read({line,base,draft}) 核对原稿和作者意见，沿用原草稿。版本已变时先告知作者。'
    )
  )
  return true
}

export function DraftActions({ report, ask, action, inspect, fail }) {
  const [busy, setBusy] = useState(false)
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
