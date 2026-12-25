import { reference } from './composer.js'
import React, { useState } from 'react'

export function Backfill({ event, ask, close, thread }) {
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const cite = async () => {
    if (busy) return
    lock(true)
    try {
      await ask(
        reference(
          '补叙',
          ['T' + event.at, thread?.name, event.title ?? event.id].filter(Boolean).join(' · '),
          { event: event.id, at: event.at, thread: thread?.id },
          '先核对原事件与行动。补叙或修正历史时独立建稿，保持当前时刻。同期新行动用 event.put，再用 beat.put 的 sources 关联。参照 historyExample 在一场内写足动作、原话与反应。核对后续影响和原正文，一次送审。'
        )
      )
      close?.()
    } catch (e) {
      fail(String(e))
    } finally {
      lock(false)
    }
  }
  return (
    <>
      <button disabled={busy} onClick={cite}>
        引用到对话 · {thread ? '补叙「' + thread.name + '」' : '补叙或修订'}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
export function AttachStory({ book, request, event, events, send, close, inspect, declarations = [] }) {
  const [origin, choose] = useState(event.origin ?? ''),
    [thread, name] = useState(event.track),
    [sync, align] = useState(false)
  const [busy, lock] = useState(false),
    [error, fail] = useState('')
  const target = events.find((e) => e.id === origin)
  const same = target && target.at === event.at
  const registered = declarations.some((t) => t.id === thread)
  return (
    <details>
      <summary>关联到已有场景</summary>
      <p>只调整这条暗线，原版本可回看。勾选同步才会移动事件，并重新计算后续结果。</p>
      <select
        aria-label="暗线对应场景"
        value={origin}
        onChange={(e) => {
          align(false)
          choose(e.target.value)
        }}
      >
        <option value="">选择同刻或更早的正文场景</option>
        {events
          .filter((e) => !e.offstage && e.at <= event.at && e.status === 'success' && e.editable)
          .map((e) => (
            <option value={e.id} key={e.id}>
              T{e.at} · {e.title}
            </option>
          ))}
      </select>
      {declarations.length > 0 && (
        <select
          aria-label="归入登记暗线"
          value={registered ? thread : ''}
          onChange={(e) => name(e.target.value)}
        >
          <option value="">自定义名称</option>
          {declarations.map((t) => (
            <option value={t.id} key={t.id}>
              {t.name}
              {t.name !== t.id ? ' · ' + t.id : ''}
            </option>
          ))}
        </select>
      )}
      {!registered && (
        <input
          aria-label="暗线名称"
          placeholder="输入自定义线名"
          value={thread}
          maxLength={200}
          onChange={(e) => name(e.target.value)}
        />
      )}
      {target && !same && (
        <label>
          <input
            type="checkbox"
            disabled={!target || same}
            checked={!!target && !same && sync}
            onChange={(e) => align(e.target.checked)}
          />
          同步时刻 {target && 'T' + event.at + ' → T' + target.at}
        </label>
      )}
      <button
        disabled={
          busy ||
          !target ||
          !thread.trim() ||
          (origin === event.origin && thread.trim() === event.track && (!sync || same))
        }
        onClick={async () => {
          lock(true)
          try {
            const result = await send({
              op: 'attachStory',
              book,
              request,
              event: event.id,
              origin,
              thread,
              sync: !same && sync
            })
            close()
            await inspect(result.request)
          } catch (e) {
            fail(String(e))
            lock(false)
          }
        }}
      >
        生成修订稿并审阅
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
  )
}
