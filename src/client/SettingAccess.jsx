import React, { useMemo, useState, useRef } from 'react'
import { suggestedReferences, knowledgeOptions } from '../project/viewAccess.ts'

const refOf = (e) => e.kind + ':' + e.id

function KnowledgeOptions({ entities, through, list, update, expired }) {
  const [search, filter] = useState('')
  const [size, more] = useState(8)
  const all = useMemo(() => knowledgeOptions(entities), [entities])
  const from = through === 0 ? 0 : through + 1
  if (!all.length || from > 1000000) return null
  const query = search.trim().toLowerCase()
  const rows = all.filter(
    (r) => !query || [r.name, r.field, String(r.value)].some((s) => s.toLowerCase().includes(query))
  )
  return (
    <details className="dwSettingFold dwKnowledge">
      <summary>
        选择常识与场景资料 <span>逐项核对</span>
      </summary>
      <p>
        仅勾选本视角已经知道的内容。世界观条目作为常识，整卷可查。地点、物品、势力只在本场感知明确点名时提供。均从
        T{from} 生效，整条字段连同名称一起开放。
      </p>
      <input
        type="search"
        aria-label="筛选可选常识"
        placeholder="查找名称、字段或内容"
        value={search}
        onChange={(e) => {
          filter(e.target.value)
          more(8)
        }}
      />
      {!rows.length && <p>没有匹配的条目。</p>}
      {rows.slice(0, size).map(({ ref, name, field, value, related }) => {
        const index = list.findIndex((g) => g.ref === ref && g.field === field)
        const saved = list[index]
        const custom = saved && (saved.from !== from || saved.until !== undefined || expired.includes(index))
        const adding = { ref, field, from, ...(related && { related: true }) }
        return (
          <label key={JSON.stringify([ref, field])}>
            <input
              type="checkbox"
              aria-label={'查阅 ' + name + ' · ' + field}
              disabled={!!custom || (!saved && list.length >= 256)}
              checked={!!saved && !expired.includes(index)}
              onChange={(e) =>
                update({
                  references: e.target.checked ? [...list, adding] : list.filter((_, i) => i !== index)
                })
              }
            />
            <span>
              <b>
                {name} · {field}
              </b>
              　{custom ? '见可查设定' : (saved ? saved.related : related) ? '随场' : '常识'}
              <span>{String(value)}</span>
            </span>
          </label>
        )
      })}
      {rows.length > size && (
        <button type="button" onClick={() => more(size + 12)}>
          显示更多 · 余 {rows.length - size} 项
        </button>
      )}
    </details>
  )
}

export function SettingAccess({ entities, form, through, update, expired = [] }) {
  const grants = useRef(null)
  const [ref, choose] = useState('')
  const [field, pick] = useState('')
  const [start, from] = useState('0')
  const [end, until] = useState('')
  const list = form.references ?? []
  const suggestions = suggestedReferences(entities, form, through)
  const selected = list.filter((g) => g.related)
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
    <>
      <div className="dwReferencePolicy">
        <strong>随场参考</strong>
        <p>
          优先核对本人特征和称谓。他人的公开形象、物品外观等仅在本场感知点明对象时提供。常识和规矩可在下方单独选取。保存前请逐项检查设定中是否含有秘密。
        </p>
        {list.length === 0 && <p role="status">尚未开放档案。写作时只可查阅本视角的现场、前文与记忆。</p>}
        {!!suggestions.length && (
          <button
            type="button"
            onClick={() => {
              grants.current.open = true
              update({ references: [...list, ...suggestions] })
            }}
          >
            加入随场推荐 · {suggestions.length} 项
          </button>
        )}
        {!!selected.length && (
          <button type="button" onClick={() => update({ references: list.filter((g) => !g.related) })}>
            移除随场字段 · {selected.length} 项
          </button>
        )}
        {!!through && <small> 新推荐从 T{through + 1} 起可用。补写旧场请手动指定生效时间。</small>}
      </div>
      <KnowledgeOptions {...{ entities, through, list, update, expired }} />
      <details className="dwSettingFold" ref={grants}>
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
                  {g.related ? '随场参考' : '本视角'} · T{g.from} 起{g.until != null ? ' 至 T' + g.until : ''}
                </div>
                {g.related && !expired.includes(i) && (
                  <div className="dwGrantPreview">{String(item?.profile?.[g.field] ?? '')}</div>
                )}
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
    </>
  )
}
