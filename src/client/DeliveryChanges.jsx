import React from 'react'

export function DeliveryChanges({ items, name = (n) => n }) {
  if (!items?.length) return null
  const row = ({ id, actor, at, via, note, state, beliefs }) => {
    const facts = Object.entries(beliefs ?? {}).map(([k, v]) => k + ' · ' + v)
    return (
      <div className="dwMailRow" data-state={state} key={id}>
        <strong>T{at}</strong>
        <div>
          <b>
            {state === '在途' ? '预计送达' : state} · {name(actor)}
          </b>
          <span>{note || via}</span>
          {facts.length > 0 && <small>传达内容　{facts.join('，')}</small>}
        </div>
      </div>
    )
  }
  return (
    <div className="dwMail" aria-label="消息流转">
      {items.slice(0, 3).map(row)}
      {items.length > 3 && (
        <details>
          <summary>还有 {items.length - 3} 条消息变化</summary>
          {items.slice(3).map(row)}
        </details>
      )}
    </div>
  )
}
