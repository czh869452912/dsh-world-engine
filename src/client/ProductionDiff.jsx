import React, { useState } from 'react'
import { removalTitle } from '../project/unitRemoval.ts'
import { lostDisclosure } from '../project/productionChanges.ts'
import { quoteText } from '../project/historyReview.ts'
import { quotationLocations } from '../project/retainedQuotes.ts'

const kinds = {
  beat: '剧情节点',
  decision: '补建',
  work: '作品',
  unit: '场次',
  use: '引文',
  report: '消息披露'
}
const disclosure = (row) => row.kind === 'use' || row.kind === 'report'
const publication = {
  publish: '转为正式稿，读者可见',
  withdraw: '转为阶段稿，读者不再可见',
  draft: '阶段稿，读者不可见'
}
function content(project, work, target) {
  if (target.page) return project.passages.find((item) => item.id === target.page)?.text
  const unit = project.works?.find((w) => w.id === work)?.units.find((u) => u.id === target.unit)
  const block = unit?.result?.blocks?.[target.row - 1]
  return block && quoteText(block)
}

function Excerpt({ text, quote }) {
  if (!text) return '本版无对应原文'
  const offset = text.indexOf(quote)
  if (offset < 0) return text.length > 180 ? text.slice(0, 180) + '…' : text
  const end = offset + quote.length
  return (
    <>
      {offset > 72 && '…'}
      {text.slice(Math.max(0, offset - 72), offset)}
      <mark>{quote}</mark>
      {text.slice(end, end + 72)}
      {text.length > end + 72 && '…'}
    </>
  )
}

const address = (at) => (at.position ? '手稿第 ' + at.position + ' 段' : (at.shot ?? '第 ' + at.row + ' 行'))

function QuoteContexts({ change, proposal }) {
  const before = proposal.baseline.project
  const after = proposal.project
  const at = change.location
  const unit =
    at.useIndex != null &&
    before.works?.find((w) => w.id === change.work)?.units.find((u) => u.id === change.unit)
  const quote = unit?.result?.uses?.[at.useIndex]?.quote ?? change.quote
  const targets =
    at.state === 'multiple' ? quotationLocations(before, after)({ ...change, quote }) : [at.row ? at : change]
  return (
    <div className="dwPair">
      <span>
        原稿　
        <Excerpt text={content(before, change.work, change)} quote={quote} />
      </span>
      <span>
        {targets.map((target, i) => (
          <span key={i}>
            {at.state === 'missing' ? '原位置' : targets.length > 1 ? address(target) : '本版'}　
            <Excerpt text={content(after, change.work, target)} quote={quote} />
          </span>
        ))}
      </span>
    </div>
  )
}

function QuoteLocation({ change, proposal }) {
  const [expanded, set] = useState(false)
  const at = change.location
  const where = address(at)
  const label = {
    same: '原句仍在' + where,
    moved: '原句移至' + where,
    missing: '未找到原句，请核对是否改写',
    multiple: '多处出现原句，请逐处核对'
  }[at.state]
  if (!proposal) return <small>　{label}</small>
  return (
    <details className="dwQuoteLocation" onToggle={(e) => set(e.currentTarget.open)}>
      <summary>{label} · 核对上下文</summary>
      {expanded && <QuoteContexts {...{ change, proposal }} />}
    </details>
  )
}

function Delta({ change: c, wide, proposal, titles }) {
  const path = [
    titles.get(c.work) ?? (c.work === 'main' ? '原手稿' : c.work),
    c.scene ?? c.unit,
    c.title ?? (!c.scene && c.beat),
    c.step,
    c.facet,
    c.shot || (c.position ? '手稿第 ' + c.position + ' 段' : c.row && '本场第 ' + c.row + ' 行')
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <div>
      <b>{kinds[c.kind]}</b>　{path}
      {c.removal && <strong>　{removalTitle[c.removal]}</strong>}
      {c.publication && <strong>　{publication[c.publication]}</strong>}
      {c.from && (
        <span>
          　顺序 {c.from} → {c.to}
        </span>
      )}
      {c.quote && <span>　「{c.quote}」</span>}
      {c.before === c.after ? (
        !c.from && <small>　记录已更新</small>
      ) : wide && !disclosure(c) ? (
        <div className="dwPair">
          <span>{c.before ?? '—'}</span>
          <span>{c.after ?? '—'}</span>
        </div>
      ) : (
        <span>
          　{c.before ?? '无'} → {c.after ?? '移除'}
        </span>
      )}
      {c.location && <QuoteLocation change={c} proposal={proposal} />}
    </div>
  )
}

export function ReaderChange({ work, reader }) {
  if (!reader) return null
  return (
    <small>
      读者可见 · {reader.before} → {reader.after} {work === 'main' ? '段' : '场'}
    </small>
  )
}

export function ProductionDiff({ rows = [], wide = false, omitted = 0, lossCount, proposal, works }) {
  const [count, show] = useState(20)
  const [expanded, expand] = useState(false)
  if (!rows.length && !omitted) return null
  const titles = new Map((works ?? proposal?.project.works)?.map((w) => [w.id, w.title]))
  const losses = rows.filter(lostDisclosure)
  const totalLosses = lossCount ?? losses.length
  const transitions = rows.filter((c) => c.removal || c.publication)
  const others = rows.filter((c) => !c.removal && !c.publication && !lostDisclosure(c))
  const sorted = [...transitions, ...losses, ...others]
  const first = wide ? 0 : Math.min(3, losses.length + transitions.length)
  const details =
    (wide || expanded) &&
    sorted
      .slice(first, count)
      .map((c, i) => <Delta key={i} change={c} titles={titles} wide={wide} proposal={proposal} />)
  const more = count < rows.length && (
    <button type="button" onClick={() => show(count + 20)}>
      再看 {Math.min(rows.length - count, 20)} 项
    </button>
  )
  return (
    <div className="dwProdChanges">
      {totalLosses > 0 && <strong>请核对 · {totalLosses} 条原有披露失效或移除</strong>}
      {sorted.slice(0, first).map((c, i) => (
        <Delta key={i} change={c} titles={titles} proposal={proposal} />
      ))}
      {wide ? (
        <>
          {details}
          {more}
        </>
      ) : (
        rows.length > first && (
          <details onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>查看剧本与作品变化 · {rows.length - first} 项</summary>
            {details}
            {expanded && more}
          </details>
        )
      )}
      {omitted > 0 && <small>另有 {omitted} 项变化，请打开审阅详情核对。</small>}
    </div>
  )
}

export function PassageMoves({ moves = [] }) {
  const [count, show] = useState(20)
  if (!moves.length) return null
  return (
    <details className="dwProdChanges">
      <summary>手稿段序变化 · {moves.length} 段</summary>
      {moves.slice(0, count).map((m) => (
        <div key={m.id}>
          {m.id}　原第 {m.from} 段 → 第 {m.to} 段
        </div>
      ))}
      {count < moves.length && (
        <button type="button" onClick={() => show(count + 20)}>
          查看更多段序
        </button>
      )}
    </details>
  )
}
