import React, { useMemo, useState } from 'react'
import { cast } from './characters.js'

export function ThreadBatch({ log, head, book, send, inspect }) {
  const name = cast(head.project)
  const [items, set] = useState(new Map())
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const [page, seek] = useState(0)
  const scenes = useMemo(() => new Map(log.scenes.map((s) => [s.id, s])), [log])
  const entries = useMemo(
    () =>
      log.rows
        .flatMap((row) =>
          row.events
            .filter(
              (e) => log.editable.has(e.id) && !scenes.has(e.fragment?.origin) && e.at >= log.scenes[0]?.at
            )
            .map((e) => ({ e, row }))
        )
        .sort((a, b) => a.e.at - b.e.at),
    [log, scenes]
  )
  if (entries.length < 2) return null
  const selected = [...items.values()].filter((i) => i.origin)
  const sync = selected.filter((i) => i.sync)
  const submit = async () => {
    lock(true)
    try {
      const result = await send({ op: 'attachStories', request: head.request, book, items: selected })
      await inspect(result.request)
    } catch (e) {
      fail(String(e))
    } finally {
      lock(false)
    }
  }
  return (
    <details className="dwThreadBatch">
      <summary>批量关联场景 · {entries.length} 件可整理</summary>
      <small>选好场景的行动会一起送审，每稿至多 20 件。默认保留各自时刻，勾选同步才会重算时间。</small>
      {entries.length > 5 && (
        <div className="dwFlex">
          <button disabled={!page} onClick={() => seek(page - 1)}>
            上一页
          </button>
          <span>
            {page + 1} / {Math.ceil(entries.length / 5)}
          </span>
          <button disabled={(page + 1) * 5 >= entries.length} onClick={() => seek(page + 1)}>
            下一页
          </button>
        </div>
      )}
      {entries.slice(page * 5, page * 5 + 5).map(({ e, row }) => {
        const value = items.get(e.id) ?? { event: e.id, origin: '', thread: row.id, sync: false }
        const target = scenes.get(value.origin)
        const update = (patch) => set(new Map(items).set(e.id, { ...value, ...patch }))
        return (
          <div className="dwThreadAssign" key={e.id}>
            <b>
              T{e.at}　{e.fragment.title}
            </b>{' '}
            <small>{e.actor && name(e.actor)}</small>
            <div>
              <select
                aria-label={'对应场景 · ' + e.fragment.title}
                value={value.origin}
                onChange={(ev) => update({ origin: ev.target.value, sync: false })}
              >
                <option value="">暂不调整</option>
                {log.scenes
                  .filter((s) => s.at <= e.at)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      T{s.at} · {s.fragment?.title ?? s.id}
                    </option>
                  ))}
              </select>
              <select
                aria-label={'所属暗线 · ' + e.fragment.title}
                value={value.thread ?? ''}
                onChange={(ev) => update({ thread: ev.target.value || undefined })}
              >
                <option value="">原线名 · {e.fragment.track}</option>
                {log.declared.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                    {t.name !== t.id ? ' · ' + t.id : ''}
                  </option>
                ))}
              </select>
              {target && target.at < e.at && (
                <label>
                  <input
                    type="checkbox"
                    checked={value.sync}
                    onChange={(ev) => update({ sync: ev.target.checked })}
                  />{' '}
                  同步 T{e.at} → T{target.at}
                </label>
              )}
            </div>
          </div>
        )
      })}
      <div className="dwFlex">
        <small>{sync.length} 件将移动时刻</small>
        <button disabled={!items.size || busy} onClick={() => set(new Map())}>
          清空选择
        </button>
        <button disabled={!selected.length || selected.length > 20 || busy} onClick={submit}>
          生成修订稿 · {selected.length} 件
        </button>
      </div>
      {selected.length > 20 && <p role="alert">请先将选择减少到 20 件以内。</p>}
      {error && <p role="alert">{error}</p>}
    </details>
  )
}
