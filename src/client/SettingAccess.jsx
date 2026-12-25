import React, { useState } from 'react'

const refOf = (e) => e.kind + ':' + e.id

export function SettingAccess({ entities, form, update, expired = [] }) {
  const [ref, choose] = useState('')
  const [field, pick] = useState('')
  const [start, from] = useState('0')
  const [end, until] = useState('')
  const list = form.references ?? []
  const current = entities.find((e) => refOf(e) === ref)
  const fields = Object.keys(current?.profile ?? {})
  const entry = {
    ref,
    ...(field && { field }),
    from: Number(start),
    ...(end !== '' && { until: Number(end) })
  }
  const duplicate = list.some(
    (g) => g.ref === ref && g.field === entry.field && g.from === entry.from && g.until === entry.until
  )
  const time = (s) => /^\d+$/.test(s) && Number(s) <= 1000000
  const ready =
    !!current && !duplicate && time(start) && (!end || (time(end) && Number(end) >= Number(start)))
  return (
    <details className="dwSettingFold">
      <summary>
        可查设定 <span>{list.length ? list.length + ' 项' : '按字段授权'}</span>
      </summary>
      <p>只向这个视角开放所选名称和字段，字段更新后需重新授权。</p>
      {list.map((g, i) => {
        const item = entities.find((e) => refOf(e) === g.ref)
        return (
          <div className="dwGrant" key={i}>
            <div>
              <strong>
                {item?.name ?? '档案已移除'} · {g.field ?? '仅名称'}
              </strong>
              <div>
                本视角 · T{g.from} 起{g.until != null ? ' 至 T' + g.until : ''}
              </div>
              {expired.includes(i) && <b role="status">已变更，移除后可重新授权</b>}
            </div>
            <button
              aria-label={'移除设定 ' + (i + 1)}
              onClick={() => update({ references: list.filter((_, j) => i !== j) })}
            >
              移除
            </button>
          </div>
        )
      })}
      <div className="dwGrantForm">
        <label>
          选择档案
          <select
            value={ref}
            onChange={(e) => {
              choose(e.target.value)
              pick('')
            }}
          >
            <option value="">选择一份档案</option>
            {entities.map((e) => (
              <option value={refOf(e)} key={refOf(e)}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        {current && (
          <>
            <label>
              开放字段
              <select value={field} onChange={(e) => pick(e.target.value)}>
                <option value="">仅名称</option>
                {fields.map((key) => (
                  <option value={key} key={key}>
                    {key}
                  </option>
                ))}
              </select>
            </label>
            <div className="dwGrantPreview">
              {current.name}
              {field ? ' · ' + field + '　' + String(current.profile[field]) : ''}
            </div>
            <div className="dwGrantTime">
              <label>
                从 T
                <input
                  aria-label="生效时刻"
                  inputMode="numeric"
                  value={start}
                  onChange={(e) => from(e.target.value)}
                />
              </label>
              <label>
                至 T
                <input
                  aria-label="截止时刻"
                  placeholder="不限"
                  inputMode="numeric"
                  value={end}
                  onChange={(e) => until(e.target.value)}
                />
              </label>
              <button
                disabled={!ready || list.length >= 256}
                onClick={() => {
                  update({ references: [...list, entry] })
                  choose('')
                  pick('')
                }}
              >
                {duplicate ? '已加入' : '加入设定'}
              </button>
            </div>
          </>
        )}
      </div>
    </details>
  )
}
