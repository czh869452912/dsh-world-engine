import React, { useState } from 'react'
import { writingRequest } from './continuation.js'
import { lastChapter } from '../project/chapters.ts'

export function ContinueWriting({ head, book, ask, running, close, initial, settings, save }) {
  const values = settings ?? {
    auto: initial,
    scenes: 3,
    split: initial ? 'natural' : 'continue',
    direction: ''
  }
  const { auto, scenes, direction } = values
  const change = (next) => save({ ...values, ...next })
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const last = lastChapter(head.project.passages)
  const split = !last && values.split === 'new' ? 'continue' : values.split
  const count = auto ? scenes : 1
  const start = async () => {
    if (busy || running) return
    lock(true)
    try {
      await ask(writingRequest({ book, base: head.base + 1, through: head.through, count, split, direction }))
      save((prev) => (prev === settings ? null : prev))
      close()
    } catch (e) {
      fail(String(e))
      lock(false)
    }
  }
  return (
    <div className="dwContinue" role="region" aria-label="续写设置">
      <div className="dwFlex">
        <div className="dwModes">
          <button aria-pressed={!auto} disabled={busy} onClick={() => change({ auto: false })}>
            写一场
          </button>
          <button aria-pressed={auto} disabled={busy} onClick={() => change({ auto: true })}>
            连续写多场
          </button>
        </div>
        <button onClick={close} aria-label="收起续写设置">
          收起
        </button>
      </div>
      <p>
        {last ? last.title + ' · 已写 ' + last.characters + ' 字' : '从第一章起笔'} · T{head.through}
      </p>
      <div className="line">
        {auto && (
          <select
            aria-label="推进场数"
            value={scenes}
            disabled={busy}
            onChange={(e) => change({ scenes: Number(e.target.value) })}
          >
            {[3, 5, 8].map((n) => (
              <option key={n} value={n}>
                连续 {n} 场
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="分章方式"
          value={split}
          disabled={busy}
          onChange={(e) => change({ split: e.target.value })}
        >
          <option value="continue">{last ? '接续末章' : '写在第一章'}</option>
          {last && <option value="new">另起新章</option>}
          <option value="natural">按情节自然分章</option>
        </select>
      </div>
      <textarea
        rows={2}
        maxLength={2000}
        aria-label="续写方向"
        value={direction}
        disabled={busy}
        onChange={(e) => change({ direction: e.target.value })}
        placeholder="可选，留空由 Agent 自行发展。例如让两人错过末班船，保留信中的秘密。"
      />
      <small>
        {auto && '每场目标 800–1200 字，场数越多，耗时和模型用量越高。'}
        从正史末尾继续，合成一份提案，采纳后生效。
      </small>
      <button className="primary" disabled={busy || running} onClick={start}>
        {running || busy ? 'Agent 正在写作…' : '发给 Agent · 写 ' + count + ' 场'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
