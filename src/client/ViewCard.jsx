import React, { useLayoutEffect, useRef } from 'react'
import { perspectives, perspectiveNames } from '../project/preferences.ts'
import { SettingAccess } from './SettingAccess.jsx'

export function fromWork(work, id) {
  const sample = work?.units.at(-1)
  const perspective = sample?.pov ? 'character' : (sample?.view ?? 'external')
  return {
    work: work?.id ?? id,
    perspective,
    ...(sample?.pov && { actor: sample.pov }),
    ...(work?.title && { title: work.title }),
    includeSide: perspective === 'character' || perspective === 'global'
  }
}

const help = {
  character: '只写本人能感知的现场。可查证更早的经历、收到的消息与本视角获准的设定。',
  external: '只用外部可见、可听的细节，不进入人物内心。',
  narrator: '按讲述者获准的片段展开，可以隐藏真相，控制披露时机。',
  global: '可见完整现场和截至该场的世界事实，包括人物尚未知晓的内容。未来剧情仍不可见。'
}

export function ViewCard({
  v,
  i,
  primary,
  makePrimary,
  open,
  toggle,
  update,
  remove,
  head,
  views,
  preview,
  valid
}) {
  const ref = useRef(null)
  const people = head.project.entities?.filter((e) => e.kind === 'character') ?? []
  const actor = people.find((e) => e.id === v.actor)
  const title = actor?.name ?? perspectiveNames[v.perspective]
  const works =
    head.project.works?.filter(
      (w) => w.module === 'novel' && !views.some((o) => o.work !== v.work && o.work === w.id)
    ) ?? []
  const saved = works.find((w) => w.id === v.work)
  const card = preview?.cards.find((c) => c.work === v.work)
  const volume = preview?.volumes.find((c) => c.work === v.work)
  const status = v.paused
    ? '已暂停'
    : !valid
      ? '待配置'
      : !preview
        ? '核对中…'
        : volume?.remaining
          ? '待补 ' + volume.remaining + ' 场'
          : volume?.total
            ? '已跟上'
            : '暂无现场'
  const changeWork = (work) => {
    const next = fromWork(
      works.find((w) => w.id === work),
      work || 'view-' + crypto.randomUUID()
    )
    update({
      ...next,
      actor: next.actor,
      title: next.title,
      voice: undefined,
      references: [],
      isolated: false,
      since: undefined
    })
  }
  useLayoutEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [open])
  return (
    <section ref={ref} className="dwViewCard" data-open={open} data-primary={primary}>
      <div className="dwViewTop">
        <button className="dwViewExpand" aria-expanded={open} onClick={toggle}>
          <b>{String(i + 1).padStart(2, '0')}</b>
          <span>
            {saved?.title ?? (v.title || title)}
            {(v.title || saved) && <small>{title}</small>}
          </span>
          <small>
            <span>{status}</span>
            {v.isolated && !v.paused && (
              <span className="dwViewScope">
                {card?.expired?.length
                  ? card.expired.length + ' 项待核对'
                  : v.references?.length
                    ? '设定 ' + v.references.length + ' 项'
                    : '尚未授权设定'}
              </span>
            )}
          </small>
          <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
        <label className="dwPrimaryChoice">
          <input
            type="radio"
            checked={primary}
            onChange={makePrimary}
            name="dw-primary"
            aria-label={'将视角 ' + (i + 1) + ' 设为主稿'}
          />
          主稿
        </label>
      </div>
      {open && (
        <div className="dwViewBody">
          {works.length > 0 && (
            <label>
              关联手稿
              <select value={saved?.id ?? ''} onChange={(e) => changeWork(e.target.value)}>
                <option value="">新建手稿</option>
                {works.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!saved && (
            <label>
              手稿名称
              <input
                aria-label="手稿名称"
                maxLength={200}
                placeholder={title + ' · 手稿'}
                value={v.title ?? ''}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
          )}
          <label>
            手稿视角
            <select
              aria-label="手稿视角"
              value={v.perspective}
              disabled={!!saved?.units?.length}
              onChange={(e) => {
                const perspective = e.target.value
                update({
                  perspective,
                  actor: undefined,
                  includeSide: ['global', 'character'].includes(perspective),
                  references: [],
                  voice: undefined
                })
              }}
            >
              {perspectives.map((p) => (
                <option key={p} value={p} disabled={p === 'character' && !people.length}>
                  {perspectiveNames[p]}
                </option>
              ))}
            </select>
          </label>
          {v.perspective === 'character' && (
            <label>
              视角人物
              <select
                aria-label="视角人物"
                value={actor?.id ?? ''}
                disabled={!!saved?.units?.length && !!actor}
                onChange={(e) => update({ actor: e.target.value, references: [], voice: undefined })}
              >
                <option value="" disabled>
                  选择已登记人物
                </option>
                {people.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p>{help[v.perspective]}</p>
          <label>
            跟随范围
            <select
              aria-label="跟随范围"
              value={v.range ?? 'all'}
              onChange={(e) => update({ range: e.target.value === 'new' ? 'new' : undefined })}
            >
              <option value="all">从最早缺场补齐</option>
              <option value="new">仅跟随 T{card?.since ?? v.since ?? head.through} 之后</option>
            </select>
          </label>
          <label>
            故事线
            <select
              value={v.includeSide ? 'all' : 'main'}
              onChange={(e) => update({ includeSide: e.target.value === 'all' })}
            >
              <option value="main">只跟随明线</option>
              <option value="all">{v.perspective === 'character' ? '含本人亲历的支线' : '含支线现场'}</option>
            </select>
          </label>
          <label className="dwIsolate">
            <input
              role="switch"
              type="checkbox"
              checked={!!v.isolated}
              onChange={(e) => update({ isolated: e.target.checked })}
            />
            独立视角子智能体
          </label>
          {v.isolated ? (
            <>
              <p>
                每场新建 DSH
                子会话，使用当前模型。只提供本视角材料、获准设定、声线和同卷前文节选。会额外消耗模型用量，子会话保留在
                DSH 历史中。
              </p>
              <label className="dwVoiceField">
                声线与文风
                <textarea
                  rows={2}
                  maxLength={600}
                  placeholder="沿用作品文风。可补充措辞与节奏，请勿填写隐藏剧情。"
                  value={v.voice ?? ''}
                  onChange={(e) => update({ voice: e.target.value })}
                />
              </label>
              <SettingAccess
                key={v.perspective + v.actor}
                entities={head.project.entities ?? []}
                form={v}
                through={head.through}
                update={update}
                expired={card?.expired}
              />
            </>
          ) : (
            <p>由主对话写作，共享对话上下文。</p>
          )}
          <div className="dwViewActions">
            <label>
              <input
                type="checkbox"
                role="switch"
                checked={!v.paused}
                onChange={(e) => update({ paused: !e.target.checked })}
              />
              跟随剧情
            </label>
            <button type="button" title="停止跟随并移除配置，保留作品" onClick={remove}>
              移除视角
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
