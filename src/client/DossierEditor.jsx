import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  bookFields,
  fieldLimit,
  kinds,
  orderedProfile,
  profileFor,
  templates,
  unknownField,
  validField
} from '../project/dossier.ts'

function customRows(kind, profile) {
  return Object.entries(profile ?? {})
    .filter(([key]) => !templates[kind].core.includes(key))
    .map(([key, value]) => ({ key, value: String(value), type: typeof value }))
}

export function DossierEditor({ source, data, run, inspect, close }) {
  const { head, item, fixed, registered } = source
  const [kind, category] = useState(item.kind)
  const [name, rename] = useState(item.name)
  const [id, identify] = useState(item.id)
  const [aliases, aka] = useState(item.aliases?.join('、') ?? '')
  const [summary, describe] = useState(item.summary ?? '')
  const [fields, set] = useState(profileFor(kind, item.profile))
  const [extras, change] = useState(customRows(kind, item.profile))
  const [busy, lock] = useState(false)
  const [error, warn] = useState('')
  const dialog = useRef(null)
  const identity = useRef(null)
  const template = templates[kind]
  const stale = head.request !== data.head.request
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    el.querySelector('input')?.focus()
    return () => el.close()
  }, [])
  const update = (i, next) => change(extras.map((e, n) => (i === n ? { ...e, ...next } : e)))
  const add = (key, type = 'string') =>
    change([...extras, { key, type: type === 'mixed' ? 'string' : type, value: '' }])
  const used = useMemo(() => bookFields(kind, head.project.entities), [kind, head])
  const bindings = head.project.stateBindings?.filter((b) => b.ref === kind + ':' + id) ?? []
  const bound = new Set(bindings.flatMap((b) => [b.field, ...(b.aliases ?? [])]))
  const available = (key) => !bound.has(key) && !extras.some((e) => e.key.trim() === key)
  const shared = used.filter((f) => available(f.key)).slice(0, 6)
  const full = extras.length + template.core.length >= fieldLimit
  const submit = async (event) => {
    event.preventDefault()
    if (busy || stale) return
    warn('')
    const key = id.trim() || name.trim()
    const old = head.project.entities ?? []
    const exists = old.some((e) => e.kind === kind && e.id === key)
    if (exists && !registered) {
      identity.current.open = true
      identity.current.querySelector('input')?.focus()
      return warn('该类型已有这个编号。请换用独立编号，或打开原档修改。')
    }
    const profile = Object.fromEntries(template.core.map((label) => [label, fields[label].trim()]))
    if (!name.trim() || Object.values(profile).some((v) => !v))
      return warn('名称和基础字段不能为空。没有依据的内容可填“待定”。')
    for (const field of extras) {
      const label = field.key.trim(),
        value = field.value.trim()
      if (bound.has(label)) return warn('「' + label + '」随事件变化，请在对话中修订事实来源。')
      if (!validField(label) || Object.hasOwn(profile, label))
        return warn('扩展字段名须唯一，不能与基础字段、名称、简介或别名重复。')
      if (!value || (field.type === 'number' && !Number.isFinite(Number(value))))
        return warn('请核对「' + label + '」的值和类型。')
      profile[label] =
        field.type === 'number' ? Number(value) : field.type === 'boolean' ? value === 'true' : value
    }
    const names =
      aliases === (item.aliases?.join('、') ?? '')
        ? item.aliases
        : [
            ...new Set(
              aliases
                .split(/[、,，\n]/)
                .map((s) => s.trim())
                .filter(Boolean)
            )
          ]
    if (names?.some((n) => n.length > 200)) return warn('每个别名最多 200 字。')
    const next = {
      kind,
      id: key,
      name: name.trim(),
      ...(names?.length && { aliases: names }),
      ...(summary.trim() && { summary: summary === item.summary ? summary : summary.trim() }),
      profile
    }
    if (
      registered &&
      next.name === item.name &&
      next.summary === item.summary &&
      JSON.stringify(next.aliases ?? []) === JSON.stringify(item.aliases ?? []) &&
      JSON.stringify(orderedProfile(profile)) === JSON.stringify(orderedProfile(item.profile))
    )
      return warn('档案没有变化，请修改后再送审。')
    const entities = registered
      ? old.map((e) => (e.kind === kind && e.id === key ? next : e))
      : [...old, next]
    const request = crypto.randomUUID()
    lock(true)
    try {
      const ok = await run({
        op: 'propose',
        book: data.book,
        base: head.base + 1,
        request,
        label: ((registered ? '修订' : '建立') + template.title + '档案 · ' + next.name).slice(0, 200),
        project: { ...head.project, entities }
      })
      if (ok) {
        close()
        await inspect(request)
      } else warn('未能送审，请核对字段与当前版本。')
    } finally {
      lock(false)
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label="编辑实体档案"
      className="dwProfileEdit"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
    >
      <form onSubmit={submit} onChange={() => warn('')}>
        <div className="dwFlex">
          <h2>
            {registered ? '修订' : fixed ? '补建' : '新建'}
            {template.title}档案
          </h2>
          <button type="button" onClick={close} disabled={busy}>
            取消
          </button>
        </div>
        <div className="dwProfileInputs">
          <label>
            档案类型
            <select
              value={kind}
              disabled={fixed}
              onChange={(e) => {
                const value = e.target.value
                category(value)
                set(profileFor(value))
                warn('')
              }}
            >
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {templates[k].title}
                </option>
              ))}
            </select>
          </label>
          <label>
            名称
            <input required value={name} maxLength={200} onChange={(e) => rename(e.target.value)} />
          </label>
        </div>
        <details ref={identity}>
          <summary>编号与别名{aliases && ' · ' + aliases}</summary>
          <div className="dwProfileInputs">
            <label>
              稳定编号
              <input
                value={id}
                readOnly={fixed}
                maxLength={200}
                placeholder={name.trim() || '默认使用名称，同名时请区分'}
                onChange={(e) => identify(e.target.value)}
              />
            </label>
            <label>
              别名
              <input placeholder="用顿号分隔" value={aliases} onChange={(e) => aka(e.target.value)} />
            </label>
          </div>
        </details>
        {!!bindings.length && (
          <p>
            动态字段由事件更新，可在对话中修订。
            {bindings.map((b) => b.field + '（' + b.key + '）').join('、')}
          </p>
        )}
        <h3>基础字段</h3>
        <small>仅填写有依据的设定。未知保留“{unknownField}”，不适用可直接写“不适用”。</small>
        <div className="dwProfileInputs">
          {template.core
            .filter((key) => !bound.has(key))
            .map((key) => (
              <label key={key}>
                {key}
                <input
                  required
                  value={fields[key]}
                  maxLength={800}
                  onFocus={(e) => {
                    if (e.currentTarget.value === unknownField) e.currentTarget.select()
                  }}
                  onChange={(e) => set({ ...fields, [key]: e.target.value })}
                />
              </label>
            ))}
        </div>
        <label>
          简介
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => describe(e.target.value)}
            placeholder="一句话说明它在故事中的作用"
          />
        </label>
        <div className="dwFlex">
          <h3>扩展字段</h3>
          <button type="button" disabled={full} onClick={() => add('')}>
            ＋ 自定义字段
          </button>
        </div>
        {!!shared.length && (
          <div className="dwSuggestions">
            <small>本书常用</small>
            {shared.map((f) => (
              <button
                type="button"
                key={f.key}
                disabled={full}
                title={'已有 ' + f.count + ' 份同类档案使用'}
                onClick={() => add(f.key, f.type)}
              >
                ＋ {f.key}
              </button>
            ))}
          </div>
        )}
        <div className="dwSuggestions">
          {template.suggest
            .filter((key) => available(key) && !shared.some((f) => key === f.key))
            .map((key) => (
              <button type="button" key={key} disabled={full} onClick={() => add(key)}>
                ＋ {key}
              </button>
            ))}
        </div>
        {extras.map(({ key, value, type }, i) => (
          <div className="dwExtraField" key={i}>
            <input
              required
              aria-label={'字段名 ' + (i + 1)}
              maxLength={40}
              value={key}
              onChange={(e) => update(i, { key: e.target.value })}
            />
            <select
              aria-label={'字段类型 ' + (i + 1)}
              value={type}
              onChange={(e) =>
                update(i, { type: e.target.value, value: e.target.value === 'boolean' ? '' : value })
              }
            >
              <option value="string">文字</option>
              <option value="number">数字</option>
              <option value="boolean">是非</option>
            </select>
            {type === 'boolean' ? (
              <select
                required
                aria-label={'字段值 ' + (i + 1)}
                value={value}
                onChange={(e) => update(i, { value: e.target.value })}
              >
                <option value="" disabled>
                  请选择
                </option>
                <option value="true">是</option>
                <option value="false">否</option>
              </select>
            ) : (
              <input
                required
                aria-label={'字段值 ' + (i + 1)}
                maxLength={800}
                value={value}
                onChange={(e) => update(i, { value: e.target.value })}
              />
            )}
            <button
              type="button"
              aria-label={'移除字段 ' + (key || i + 1)}
              onClick={() => change(extras.filter((_, n) => i !== n))}
            >
              ×
            </button>
          </div>
        ))}
        <small>档案描述不改变行动条件、人物认知或任职。已确认的关系可在关系图谱中单独登记。</small>
        <div className="dwFlex dwProfileCommit">
          {stale || error ? (
            <span role="alert">{stale ? '正史已更新，请关闭并重新读档。' : error}</span>
          ) : (
            <small>基于 v{head.base + 1} · 采纳后生效</small>
          )}
          <button className="primary" disabled={busy || stale}>
            {busy ? '送审中…' : '生成档案提案'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
