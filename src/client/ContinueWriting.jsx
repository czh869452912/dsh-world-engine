import React, { useState } from 'react'
import { writingRequest } from './continuation.js'
import { reference } from './composer.js'
import { lastChapter } from '../project/chapters.ts'

export function ContinueWriting({ head, book, ask, running, close, initial, settings, save }) {
  const values = settings ?? { count: initial ? 3 : 1, split: initial ? 'natural' : 'continue' }
  const [busy, lock] = useState(false)
  const [error, fail] = useState('')
  const last = lastChapter(head.project.passages)
  const split = !last && values.split === 'new' ? 'continue' : values.split
  const count = values.count
  const modes = {
    continue: last ? '接续末章' : '写在第一章',
    ...(last && { new: '另起新章' }),
    natural: '自然分章'
  }
  const start = async () => {
    if (busy || running) return
    lock(true)
    try {
      await ask(
        reference(
          '续写',
          [last?.title, count + ' 场', modes[split]].filter(Boolean).join(' · '),
          { through: head.through, count, split },
          writingRequest({ book, base: head.base + 1, through: head.through, count, split })
        )
      )
      close()
    } catch (e) {
      fail(String(e))
      lock(false)
    }
  }
  return (
    <div className="dwContinue" role="region" aria-label="续写范围">
      <small>
        {last ? last.title + ' · ' + last.characters + ' 字' : '从第一章起笔'} · T{head.through}
      </small>
      <div className="line">
        <select
          aria-label="推进场数"
          value={count}
          disabled={busy}
          onChange={(e) => save({ ...values, count: Number(e.target.value) })}
        >
          {[1, 3, 5, 8].map((n) => (
            <option key={n} value={n}>
              写 {n} 场
            </option>
          ))}
        </select>
        <select
          aria-label="分章方式"
          value={split}
          disabled={busy}
          onChange={(e) => save({ ...values, split: e.target.value })}
        >
          {Object.entries(modes).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <button className="primary" disabled={busy || running} onClick={start}>
          引用到对话
        </button>
      </div>
      <small>在主对话补充方向后发送，多场合并送审。</small>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
