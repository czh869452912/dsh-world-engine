import { SceneMark } from './Chronology.jsx'
import React, { useState } from 'react'
import { promiseChanges } from '../application/manuscript.ts'
import { redline } from '../project/redline.ts'
function Citation({ name, reference, pages }) {
  if (!reference) return null
  const entry = pages.get(reference.passage)
  if (!entry) return null
  const { page, position } = entry
  const at = page.text.indexOf(reference.quote)
  if (at < 0) return null
  return (
    <details className="dwCitation">
      <summary>
        <b>{name}</b>「{reference.quote}
        {reference.truncated ? '…' : ''}」
      </summary>
      <small>
        {page.chapter || '正文'} · 第 {position} 段{reference.at != null && ' · T' + reference.at}
      </small>
      <p>
        {page.text.slice(0, at)}
        <mark>{reference.quote}</mark>
        {page.text.slice(at + reference.quote.length)}
      </p>
    </details>
  )
}

export function ReviewTrail({ proposal, diff, defer }) {
  const past = diff.events.filter((e) => e.before?.at <= diff.from || e.after?.at <= diff.from)
  const revised = diff.passages.filter((c) => c.before)
  const clues = promiseChanges(proposal.baseline, proposal)
  const pages = new Map(proposal.project.passages.map((page, i) => [page.id, { page, position: i + 1 }]))
  return (
    <>
      {(past.length > 0 || revised.length > 0) && (
        <details className="dwHistoryNotice">
          <summary>
            涉及既有内容 · 旧段 {revised.length} · T{diff.from} 及之前的事件 {past.length}
          </summary>
          {past.map((e) => (
            <div key={e.id}>
              T{(e.before ?? e.after).at} · {e.before ? (e.after ? '改写' : '移除') : '新增'} ·{' '}
              {(e.before ?? e.after).fragment?.title || e.id}
            </div>
          ))}
          {revised.map((c) => (
            <div key={c.id}>
              {c.before.chapter || '正文'} ·{' '}
              {!c.after ? '移除' : c.before.text === c.after.text ? '关联更新' : '改写'} ·{' '}
              {c.before.text.slice(0, 40)}
            </div>
          ))}
        </details>
      )}
      {clues.length > 0 && (
        <div className="dwClueProof">
          <div className="dwFlex">
            <h3>伏笔核对</h3>
            <small>{clues.length} 项变化</small>
          </div>
          {clues.map((c) => (
            <div className="dwProofItem" key={c.id}>
              <small>
                {c.before ?? '新埋设'} → {c.state}
                {c.overdue ? ' · 已到期' : ''}
              </small>
              <strong>{c.title}</strong>
              <Citation name="铺垫" reference={c.seed} pages={pages} />
              {c.evidence?.map((ref, index) => (
                <Citation key={index} name={'证据 ' + (index + 1)} reference={ref} pages={pages} />
              ))}
              <Citation name="回收" reference={c.payoff} pages={pages} />
              {c.payoff && c.state === '已回收' && c.before !== '已回收' && (
                <div className="dwFlex">
                  <small>原句已匹配，请判断是否解答了悬念。</small>
                  {defer && <button onClick={() => defer(c.title)}>建议暂缓回收</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export function Revisions({ changes, timeline }) {
  const starts = new Map(timeline?.insertion && timeline.groups.map((g) => [g.first, g]))
  const continuation = changes.every((c) => !c.before)
  const [mode, switchTo] = useState(continuation ? '提案' : '对照')
  if (!changes.length) return null
  return (
    <div className="dwRevision">
      <div className="dwFlex">
        <h3>手稿变更</h3>
        <div className="line dwModes">
          {(continuation ? ['提案', '对照'] : ['对照', '提案', '原文']).map((t) => (
            <button key={t} aria-pressed={mode === t} onClick={() => switchTo(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {continuation && mode === '提案' ? (
        <article className="dwReadThrough">
          <small>
            新增 {changes.length} 段 · {changes.reduce((n, c) => n + Array.from(c.after.text).length, 0)} 字符
          </small>
          {changes.map(({ id, after }, i) => (
            <React.Fragment key={id}>
              {(i === 0 || after.chapter !== changes[i - 1].after.chapter) && (
                <h4>{after.chapter || '正文'}</h4>
              )}
              <SceneMark group={starts.get(id)} />
              <p>{after.text}</p>
            </React.Fragment>
          ))}
        </article>
      ) : (
        changes.map(({ id, before, after, relink }) => {
          const parts = redline(before?.text ?? '', after?.text ?? '')
          const count = (kind) =>
            parts.filter((p) => p.kind === kind).reduce((sum, p) => sum + Array.from(p.text).length, 0)
          const title = after?.chapter || before?.chapter || '正文'
          return (
            <section key={id}>
              <div className="dwFlex">
                <strong>
                  {title} ·{' '}
                  {!before ? '新增' : !after ? '移除' : before.text === after.text ? '关联更新' : '改写'}
                </strong>
                <small>
                  {before && before.text === after?.text ? (
                    '原文未改'
                  ) : (
                    <>
                      <b>+{count('add')}</b>　−{count('remove')}
                    </>
                  )}
                </small>
              </div>
              {relink && (
                <small className="dwRelink">
                  {relink.before ? 'T' + relink.before.at + ' ' + relink.before.title : '原场景未发生'}
                  　→　{relink.after ? 'T' + relink.after.at + ' ' + relink.after.title : '新场景未发生'}
                </small>
              )}
              {before && after && (before.chapter || '正文') !== (after.chapter || '正文') && (
                <small>
                  {before.chapter || '正文'} → {after.chapter || '正文'}
                </small>
              )}
              {mode === '对照' ? (
                <p>
                  {parts.map(({ kind, text }, i) =>
                    kind === 'remove' ? (
                      <del key={i}>{text}</del>
                    ) : kind === 'add' ? (
                      <ins key={i}>{text}</ins>
                    ) : (
                      text
                    )
                  )}
                </p>
              ) : (
                <p>{(mode === '原文' ? before : after)?.text ?? '此版本没有该段落'}</p>
              )}
            </section>
          )
        })
      )}
    </div>
  )
}
