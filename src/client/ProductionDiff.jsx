import React, { useState } from 'react'
import { removalTitle } from '../project/unitRemoval.ts'
import { lostDisclosure } from '../project/productionChanges.ts'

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
function Delta({ change: c, wide }) {
  const path = [
    c.work === 'main' ? '主手稿' : c.work,
    c.unit,
    c.title ?? c.beat,
    c.step,
    c.facet,
    c.shot || (c.row && '第 ' + c.row + ' 行')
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

export function ProductionDiff({ rows = [], wide = false, omitted = 0, lossCount }) {
  const [count, show] = useState(20)
  const [expanded, expand] = useState(false)
  if (!rows.length && !omitted) return null
  const losses = rows.filter(lostDisclosure)
  const totalLosses = lossCount ?? losses.length
  const transitions = rows.filter((c) => c.removal || c.publication)
  const others = rows.filter((c) => !c.removal && !c.publication && !lostDisclosure(c))
  const sorted = [...transitions, ...losses, ...others]
  const first = wide ? 0 : Math.min(3, losses.length + transitions.length)
  const details =
    (wide || expanded) && sorted.slice(first, count).map((c, i) => <Delta key={i} change={c} wide={wide} />)
  const more = count < rows.length && (
    <button type="button" onClick={() => show(count + 20)}>
      再看 {Math.min(rows.length - count, 20)} 项
    </button>
  )
  return (
    <div className="dwProdChanges">
      {totalLosses > 0 && <strong>请核对 · {totalLosses} 条原有披露失效或移除</strong>}
      {sorted.slice(0, first).map((c, i) => (
        <Delta key={i} change={c} />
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
