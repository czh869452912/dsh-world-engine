import React, { useState } from 'react'

export function Backfill({ event, ask, book, current, close, thread }) {
  const [intent, set] = useState(''),
    [busy, lock] = useState(false),
    [error, fail] = useState('')
  return (
    <details>
      <summary>{thread ? '在此场景补叙「' + thread.name + '」' : '从这里补叙暗线或修正历史'}</summary>
      <p>
        以当前正史 v{current.revision} 为基线，回到 T{event.at}
        。重算后续影响，送审后由你决定是否采纳。
      </p>
      <textarea
        aria-label="历史修订意图"
        placeholder="写下这个时刻幕后发生了什么，或需要修正的内容"
        value={intent}
        onChange={(e) => set(e.target.value)}
      />
      <button
        disabled={busy || !intent.trim()}
        onClick={async () => {
          lock(true)
          try {
            await ask(
              '请按以下要求补叙或修正历史。预期 line=' +
                book +
                '，base=' +
                current.revision +
                '，场景 ' +
                event.id +
                ' 在 T' +
                event.at +
                '。先 world_read 核对基线与事件，若有变化请停下。独立新建 world_edit 历史修订稿，保持时刻。同期新行动用 event.put，确属同场可用 origin。再用 beat.put 的 sources 引用实际行动，明确选择和后果。若是修正先读取 action 再修改。核对 historyChange、后续影响和正文，提交审阅。\n' +
                (thread
                  ? '补叙已登记暗线「' +
                    thread.name +
                    '」，threads 包含 ' +
                    thread.id +
                    '。保持当前时刻和原正文。'
                  : '') +
                intent
            )
            close()
          } catch (e) {
            fail(String(e))
            lock(false)
          }
        }}
      >
        发给 Agent 拟稿
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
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
