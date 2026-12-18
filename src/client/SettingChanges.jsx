import React from 'react'

export function SettingChanges({ rows, compact = false, movement }) {
  if (!rows.length) return null
  const render = (items) =>
    items.map(({ id, change, type, title, detail, previous, fields }) => (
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
          {fields?.map(({ key, before, after }) => (
            <div key={key}>
              <small>{key}　</small>
              {before != null && <del>{String(before)}</del>}
              {before != null && after != null && ' → '}
              {after != null && String(after)}
            </div>
          ))}
        </div>
      </div>
    ))
  const visible = new Set(movement?.nodes.filter((n) => n.change).map((n) => n.ref))
  for (const edge of movement?.links ?? []) {
    if (edge.layer !== '关系') continue
    for (const side of [edge.before, edge.after, edge.end]) if (side?.id) visible.add('relation:' + side.id)
  }
  const chart = rows.filter((r) => visible.has(r.id))
  const inChart = new Set(chart)
  const list = rows.filter((r) => !inChart.has(r))
  const limit = compact ? 2 : 5
  const more = [...list.slice(limit), ...chart]
  const removed = more.filter((r) => r.change === '移除').length
  return (
    <div className="dwSettings">
      {render(list.slice(0, limit))}
      {!!more.length && (
        <details>
          <summary>
            核对设定明细 · {more.length} 项{removed > 0 && ' · 含移除 ' + removed + ' 项'}
          </summary>
          {render(more)}
        </details>
      )}
    </div>
  )
}
