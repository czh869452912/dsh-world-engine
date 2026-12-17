import React from 'react'

export function SettingChanges({ rows, compact = false }) {
  if (!rows.length) return null
  const render = (items) =>
    items.map(({ id, change, type, title, detail, previous }) => (
      <div key={id} className="dwSetting">
        <small>
          {change}
          {type}
        </small>
        <div>
          <b>{title}</b>
          {change === '移除' && <small>{id}</small>}
          {detail && <div>{detail}</div>}
          {previous && <del>{previous}</del>}
        </div>
      </div>
    ))
  const limit = compact ? 2 : 5
  return (
    <div className="dwSettings">
      {render(rows.slice(0, limit))}
      {rows.length > limit && (
        <details>
          <summary>另外 {rows.length - limit} 项设定</summary>
          {render(rows.slice(limit))}
        </details>
      )}
    </div>
  )
}
