import React, { useState } from 'react'
import { relationAt } from './network.js'
import { isMembership } from './clusters.js'
import { affiliation, templates } from '../project/dossier.ts'

export function stageRelation(items, item) {
  if (!item) return items
  return [...items.filter((e) => e.from !== item.from || e.to !== item.to || e.event !== item.event), item]
}

export function StagedRelations({ propose, name, head }) {
  if (!propose?.items.length) return null
  const events = new Map(head.events.map((e) => [e.id, 'T' + e.at + ' · ' + (e.fragment?.title ?? e.id)]))
  return (
    <details className="dwRelationQueue">
      <summary>暂存关系 · {propose.items.length} 条待送审</summary>
      <small>保留在本页，正史更新后清空。相同依据和方向只保留最后一次填写。</small>
      {propose.items.map((r) => (
        <div key={r.id}>
          <span>
            {name(r.from)} → {name(r.to)}　{r.ended ? '解除 ' : ''}
            {r.membership && '隶属 · '}
            {r.label}
            <small>{r.event ? events.get(r.event) : '初始设定'}</small>
          </span>
          <button disabled={propose.busy} onClick={() => propose.remove(r.id)}>
            移除
          </button>
        </div>
      ))}
      <button disabled={propose.busy} onClick={() => propose.submit()}>
        合并送审 · {propose.items.length} 条
      </button>
    </details>
  )
}

export function RelationForm({ edge, center, name, head, map, propose, formRef }) {
  const project = head.project
  const parties = (project.entities ?? []).map((e) => ({
    value: e.kind + ':' + e.id,
    label: templates[e.kind].title + ' · ' + e.name + (e.id !== e.name ? ' / ' + e.id : '')
  }))
  const manual = edge?.current.find((r) => r.layer === '关系')
  const source = manual ?? edge?.current[0]
  const selected = source?.from || center || ''
  const [first, start] = useState(selected)
  const [second, end] = useState(source?.to ?? '')
  const [label, write] = useState('')
  const [ending, finish] = useState(false)
  const [affiliated, mark] = useState()
  const actions = new Set(project.actions.map((a) => a.id))
  const events = head.events.filter((e) => e.status === 'success' && actions.has(e.id))
  const [event, bind] = useState(events.some((e) => e.id === source?.event) ? source.event : '')
  const known = (ref) => parties.some((p) => p.value === ref)
  if (parties.length < 2 || (edge && (!known(first) || !known(second)))) return null
  const from = known(first) ? first : ''
  const to = known(second) ? second : ''
  const prior = from && to && relationAt(map, events, from, to, event)
  const last = from && to && relationAt(map, events, from, to, events.at(-1)?.id)
  const ended = !!prior && ending
  const canJoin = /^(character|faction):/.test(from) && to.startsWith('faction:')
  const description = ended ? prior.label : label.trim() || prior?.label
  const inferred = affiliation({ from, to, label: description ?? '' })
  const membership = canJoin && (ended ? isMembership(prior) : (affiliated ?? prior?.membership ?? inferred))
  const valid =
    from &&
    to &&
    description &&
    !propose.busy &&
    (ended || prior?.label !== description || isMembership(prior) !== membership)
  const change = (fn) => (value) => {
    finish(false)
    mark(undefined)
    fn(value)
  }
  const pick = (value, set, other, caption) => (
    <select aria-label={caption} value={value} onChange={(e) => change(set)(e.target.value)}>
      <option value="">{caption}</option>
      {parties.map((p) => (
        <option key={p.value} value={p.value} disabled={p.value === other}>
          {p.label}
        </option>
      ))}
    </select>
  )
  const entry = () => ({
    id: crypto.randomUUID(),
    from,
    to,
    label: description,
    ...((membership || inferred) && { membership }),
    ...(event && { event }),
    ...(ended && { ended: true })
  })
  return (
    <details className="dwRelationForm" ref={formRef}>
      <summary>
        {edge?.hint ? '把提及整理成关系' : manual ? '变更或解除关系' : edge ? '另建关系' : '＋ 建立关系'}
      </summary>
      {edge && !manual && !edge.hint && (
        <small>当前联系来自{source.layer}记录。这里可以补充关系，修改原联系请调整来源。</small>
      )}
      <div className="dwRelationEnds">
        {pick(from, start, to, '关系起点')}
        <button
          aria-label="交换关系方向"
          title="交换关系方向"
          onClick={() => {
            change(start)(to)
            end(from)
          }}
        >
          ⇄
        </button>
        {pick(to, end, from, '关系终点')}
      </div>
      <select aria-label="关系生效依据" value={event} onChange={(e) => change(bind)(e.target.value)}>
        <option value="">初始设定</option>
        {events.map((e) => (
          <option value={e.id} key={e.id}>
            T{e.at} · {e.fragment?.title ?? e.id}
          </option>
        ))}
      </select>
      {prior && (
        <label>
          <input type="checkbox" checked={ended} onChange={(e) => finish(e.target.checked)} />
          解除「{prior.label}」
        </label>
      )}
      {canJoin && !ended && (
        <label>
          <input type="checkbox" checked={membership} onChange={(e) => mark(e.target.checked)} />
          标为隶属 · 起点是终点的成员或下属
        </label>
      )}
      {!ended && (
        <input
          aria-label="关系说明"
          value={label}
          maxLength={200}
          placeholder={prior?.label || '例如 导师、持有、受约束'}
          onChange={(e) => write(e.target.value)}
        />
      )}
      {from && to && (
        <small>
          {name(from)} → {name(to)}　{prior?.label ?? '未设定'} → {ended ? '解除' : description || '…'}
          {last && last !== prior ? '。后续「' + last.label + '」仍保留。' : ''}
        </small>
      )}
      <button
        disabled={!valid}
        onClick={() => {
          propose.add(entry())
          write('')
          mark(undefined)
          finish(false)
        }}
      >
        暂存这条
      </button>{' '}
      <button disabled={!valid} onClick={() => propose.submit(entry())}>
        {propose.items.length ? '与暂存一起送审' : '生成关系提案'}
      </button>
    </details>
  )
}
