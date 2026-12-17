import React from 'react'

export function PlannedActions({ items, through }) {
  if (!items?.length) return null
  return (
    <div className="dwPlanned">
      <strong>
        已推演至 T{through} · 以下 {items.length} 项尚未发生
      </strong>
      {items.slice(0, 3).map(({ id, at, title }) => (
        <div key={id}>
          T{at}　{title}
        </div>
      ))}
      {items.length > 3 && (
        <details>
          <summary>另有 {items.length - 3} 项安排</summary>
          {items.slice(3).map(({ id, at, title }) => (
            <div key={id}>
              T{at}　{title}
            </div>
          ))}
        </details>
      )}
    </div>
  )
}
