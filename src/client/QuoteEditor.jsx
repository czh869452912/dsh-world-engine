import React, { useState } from 'react'
import { quoteText } from '../project/historyReview.ts'
import { speechLabels } from '../project/history.ts'
import { readableBlocks } from '../project/script.ts'

const same = (a, b) => a.pick === b.pick && a.row === b.row && a.quote === b.quote && a.shot === b.shot

// These are author annotations. Keep them local until explicitly sent for review.
export function QuoteEditor({ w, u, p, facets, uses, save }) {
  const [links, setLinks] = useState(() => uses.filter((e) => e.located && !e.expired).map((e) => e.link))
  const [pick, select] = useState(0)
  const [row, locate] = useState(1)
  const [sentence, write] = useState('')
  const blocks = readableBlocks(p, w, u)
  const block = blocks[row - 1]
  const text = block && quoteText(block)
  const f = facets[pick]?.facet
  const quote = sentence.trim()
  const link = { pick, row, quote, ...(block?.shot && { shot: block.shot.id }) }
  const expired = uses.filter((e) => !e.located || e.expired)
  const changed =
    expired.length > 0 || links.length !== uses.length || links.some((l, i) => !same(l, uses[i].link))
  const issue = !quote
    ? '请从成稿中复制实际使用的原句。'
    : !text?.includes(quote)
      ? '所选成稿没有这句原文。'
      : f?.verbatim && !quote.includes(f.text)
        ? '逐字对白需要引用完整原话。'
        : links.some((l) => same(l, link))
          ? '这条引文已在清单中。'
          : links.length >= 128
            ? '本场最多 128 条引文。'
            : ''
  const number = (n) => '第 ' + n + (w.module === 'comic' ? ' 格' : w.prose ? ' 段' : ' 行')
  return (
    <details className="dwQuotes">
      <summary>
        核对成稿引文 · {links.length} 条{expired.length > 0 && ' · 待复核 ' + expired.length}
      </summary>
      <p>送审将以清单替换本场引文，保留稿件原文。{u.result.draft && '阶段稿引文暂不向读者披露。'}</p>
      {expired.length > 0 && <p>以下旧引文已暂停，未加入清单。请重新定位或确认移除。</p>}
      {expired.map(({ link: l }, i) => (
        <button
          type="button"
          key={i}
          onClick={() => {
            select(l.pick)
            locate(Math.min(l.row, blocks.length))
            write(l.quote)
          }}
        >
          重新定位 · {l.shot ?? number(l.row)}「{l.quote}」
        </button>
      ))}
      <div className="dwProof">
        {links.map((l, i) => (
          <div key={i}>
            片段 {l.pick + 1} · {l.shot ?? number(l.row)}「{l.quote}」
            <button type="button" onClick={() => setLinks(links.filter((_, j) => i !== j))}>
              移除
            </button>
          </div>
        ))}
        {!links.length && <small>清单为空。采纳后，本场将没有有效的片段引文。</small>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (issue) return
          setLinks([...links, link])
          write('')
        }}
      >
        <label>
          取材片段
          <select
            value={pick}
            onChange={(e) => {
              select(Number(e.target.value))
              write('')
            }}
          >
            {facets.map(({ facet }, i) => (
              <option key={i} value={i}>
                {i + 1} · {u.pov && facet.spokenBy && speechLabels[facet.spokenBy] + ' · '}{facet.text.slice(0, 50)}
              </option>
            ))}
          </select>
        </label>
        <small>
          {f?.verbatim && '须逐字引用 · '}
          {f?.text}
        </small>
        <label>
          成稿位置
          <select value={row} onChange={(e) => locate(Number(e.target.value))}>
            {blocks.map((b, i) => (
              <option key={i} value={i + 1}>
                {b.shot?.id ?? number(i + 1)} · {b.text.slice(0, 40)}
              </option>
            ))}
          </select>
        </label>
        <blockquote
          onMouseUp={(e) => {
            const selection = window.getSelection()
            if (
              selection?.anchorNode &&
              e.currentTarget.contains(selection.anchorNode) &&
              e.currentTarget.contains(selection.focusNode)
            ) {
              const selected = selection.toString().trim()
              if (selected && selected.length <= 1200 && text.includes(selected)) write(selected)
            }
          }}
        >
          {text}
        </blockquote>
        <label>
          成稿原句
          <textarea rows={2} maxLength={1200} value={sentence} onChange={(e) => write(e.target.value)} />
        </label>
        <small role="status">{issue}</small>
        <button disabled={!!issue}>加入清单</button>
      </form>
      <button
        type="button"
        disabled={!changed || !!quote}
        onClick={() => save('核对引文 · ' + u.id, { op: 'work.write', work: w.id, unit: u.id, uses: links })}
      >
        送审引文变更
      </button>
      {changed && !!quote && <small>请先将原句加入清单或清空输入框。</small>}
    </details>
  )
}
