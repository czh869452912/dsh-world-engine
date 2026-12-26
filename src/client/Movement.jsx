import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  networkPages,
  scenePages,
  relatedChanges,
  shortLabel,
  sign,
  baselineItem,
  findChanges
} from './movement.js'
import { GraphPlot, StoryPlot, headline, kindOf } from './MovementPlot.jsx'
import { isEntityKind } from '../project/dossier.ts'
import { DossierFace } from './Dossier.jsx'
import { useProjection } from './useProjection.js'

const outcome = { success: '发生', failed: '受阻', expired: '过期' }
const entity = (ref) => isEntityKind(ref.split(':')[0])
const value = (x) => (x == null ? '—' : typeof x === 'boolean' ? (x ? '是' : '否') : String(x))
const when = (state) => (state.layer === '素材' ? state.source : 'T' + state.at + ' · ' + state.source)

function Peek({ item, name }) {
  if (item.ref)
    return (
      <>
        <b>{headline(item, name)}</b>
        <small>{item.ref}</small>
        {item.fields?.slice(0, 3).map((f) => (
          <span key={f.key}>
            {f.key}　{f.before != null && value(f.before) + ' → '}
            {value(f.after)}
          </span>
        ))}
        {item.detail && <span>{shortLabel(item.detail, 55)}</span>}
      </>
    )
  if (item.rows)
    return (
      <>
        <b>
          {name(item.from)} → {name(item.to)}
        </b>
        {item.rows.slice(0, 3).map((r) => (
          <span key={r.key}>
            {r.from !== item.from && '← '}
            {r.original ? '原有' : (r.change ?? '沿用')}
            {r.layer}　{r.change && (r.before?.label ?? '—') + ' → '}
            {r.after?.label ?? (r.end?.conflict ? '冲突待定' : '—')}
          </span>
        ))}
        <small>{when(item.rows[0].end ?? item.rows[0].after ?? item.rows[0].before)}</small>
      </>
    )
  const m = item.scene
  return (
    <>
      <b>{headline(item, name)}</b>
      <small>
        {m.lane} · {outcome[m.status]}
        {m.actor && ' · ' + m.actor}
      </small>
      {m.detail && <span>{shortLabel(m.detail, 65)}</span>}
      {m.scene && <span>关联　{m.scene}</span>}
    </>
  )
}

function Detail({ item, name, onObject, onScene, related }) {
  const obj = (ref) =>
    onObject && entity(ref) ? (
      <button onClick={() => onObject(ref)}>{name(ref)} ↗</button>
    ) : (
      <b>{name(ref)}</b>
    )
  if (item.ref)
    return (
      <>
        <div className="dwDeltaType" data-change={item.change}>
          {item.change || '关联'}
          {kindOf(item)}
        </div>
        <strong>{item.name}</strong>
        <small>{item.ref}</small>
        {item.previous && <del>{item.previous}</del>}
        {item.detail && <span>{item.detail}</span>}
        {item.fields?.map((field) => (
          <div className="dwDeltaField" key={field.key}>
            <small>{field.key}</small>
            <span>
              {field.before != null && <del>{value(field.before)}</del>}
              {field.before != null && field.after != null && ' → '}
              {field.after != null && value(field.after)}
            </span>
          </div>
        ))}
        {onObject && entity(item.ref) && <button onClick={() => onObject(item.ref)}>查看档案 ↗</button>}
      </>
    )
  if (item.rows)
    return item.rows.map((r) => (
      <div className="dwWireDetail" key={r.key}>
        <div className="dwDeltaType" data-change={r.change}>
          {r.original ? '原有' : r.change || '关联'}
          {r.layer}
        </div>
        <div className="dwDeltaPair">
          {obj(r.from)} <span>→</span> {obj(r.to)}
        </div>
        <div className="dwDeltaDiff">
          {r.change && r.before && <del>{r.before.label}</del>}
          {r.change && r.before && ' → '}
          {r.after ? (
            <strong>{r.after.label}</strong>
          ) : r.end?.conflict ? (
            '同刻记录冲突，尚未确定'
          ) : r.end ? (
            '已解除'
          ) : (
            '已移除'
          )}
        </div>
        {r.change && r.before && <small>原　{when(r.before)}</small>}
        {(r.end || r.after) && (
          <small>
            {r.original ? '原' : r.end?.conflict ? '冲突' : r.end ? '解除' : '现'}　{when(r.end ?? r.after)}
          </small>
        )}
        {(r.end ?? r.after ?? r.before).detail && <span>{(r.end ?? r.after ?? r.before).detail}</span>}
      </div>
    ))
  const m = item.scene
  const counts = item.proseChanges
  const edits =
    counts &&
    [
      counts.added && '新增正文 ' + counts.added + ' 段',
      counts.revised && '改写正文 ' + counts.revised + ' 段',
      counts.removed && '移除正文 ' + counts.removed + ' 段',
      counts.linked && '调整关联或章节 ' + counts.linked + ' 段'
    ]
      .filter(Boolean)
      .join(' · ')
  return (
    <>
      <div className="dwDeltaType" data-change={item.change}>
        {item.event
          ? item.change + (m.hidden ? '场外事件' : '事件') + ' · ' + outcome[m.status]
          : (edits || item.change + '正文') + ' · 事件未变'}
      </div>
      <strong>
        T{m.at}　{m.title}
      </strong>
      <small>
        {m.lane}　{m.actor}
      </small>
      {item.before && item.after && item.event && (
        <del>
          原　T{item.before.at} · {item.before.lane} · {item.before.title} · {outcome[item.before.status]}
          {item.before.detail && '　' + item.before.detail}
        </del>
      )}
      {m.detail && <span>{m.detail}</span>}
      {m.scene && !related.some((l) => l.id === m.origin) && <span>关联场景　{m.scene}</span>}
      {item.event && edits && <small>{edits}</small>}
      {m.pageRange && <small>本场正文第 {m.pageRange} 段</small>}
      {!item.event && counts?.removed > 0 && item.before?.pageRange && (
        <small>原稿第 {item.before.pageRange} 段</small>
      )}
      {onScene && <button onClick={() => onScene(item)}>查看场景 ↗</button>}
    </>
  )
}

function Finder({ pages, original, current, update, close }) {
  const [query, type] = useState('')
  const hits = useMemo(() => findChanges(pages, query, original), [pages, query, original])
  const index = hits.findIndex((hit) => hit.id === current.id)
  const seek = (by) => {
    if (!hits.length) return
    const start = index === -1 && by < 0 ? 0 : index
    update(hits[(start + by + hits.length) % hits.length])
  }
  return (
    <div className="dwChangeFind" role="search" aria-label="查找图中变化">
      <input
        autoFocus
        type="search"
        value={query}
        aria-label="跨组查找"
        placeholder={pages[0].points ? '场景、人物或故事线' : '名称、关系或字段'}
        onChange={(e) => type(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || !['Enter', 'Escape'].includes(e.key)) return
          e.preventDefault()
          e.stopPropagation()
          if (e.key === 'Escape') close()
          else seek(e.shiftKey ? -1 : 1)
        }}
      />
      <small aria-live="polite">
        {query.trim() &&
          (!hits.length ? '未找到' : index < 0 ? hits.length + ' 处' : index + 1 + '/' + hits.length)}
      </small>
      <button disabled={!hits.length} onClick={() => seek(-1)} aria-label="上一个匹配">
        ‹
      </button>
      <button disabled={!hits.length} onClick={() => seek(1)} aria-label="下一个匹配">
        ›
      </button>
    </div>
  )
}

export function Movement({ movement, caption = '本轮变化', onObject, onScene, onSelect, memory, children }) {
  const port = useRef(null)
  const [compact, resize] = useState(true)
  const [choice, select] = useState(
    () =>
      memory?.movement ?? {
        before: !!memory?.preview?.prior,
        mode: memory?.preview?.id ? 'story' : '',
        page: 0,
        id: memory?.preview?.id ?? memory?.preview?.ref
      }
  )
  const [popup, show] = useState(null)
  const [finding, search] = useState(false)
  const findButton = useRef(null)
  const update = (patch) => {
    const next = { ...choice, ...patch }
    if (memory) memory.movement = next
    onSelect?.()
    select(next)
    show(null)
  }
  const picture = useMemo(() => {
    if (!movement) return
    return {
      net: networkPages(movement, compact),
      story: scenePages(movement, compact),
      names: new Map(movement.nodes.map((n) => [n.ref, n]))
    }
  }, [movement, compact])
  const present = !!(picture?.net.length || picture?.story.length)
  useEffect(() => {
    if (!present) return
    const el = port.current
    const watch = new ResizeObserver(() => resize(el.clientWidth < 444))
    watch.observe(el)
    return () => watch.disconnect()
  }, [present])
  if (!present) return null
  const { net, story, names } = picture
  const mode = picture[choice.mode]?.length ? choice.mode : net.length ? 'net' : 'story'
  const pages = picture[mode]
  const usingNet = mode === 'net'
  const original = usingNet && choice.before
  const name = (ref) => {
    const node = names.get(ref)
    return (original && node?.oldName) || node?.name || ref
  }
  const items = (p) =>
    usingNet
      ? [
          ...p.edges.filter((v) => v.change),
          ...[...p.nodes.values()].sort((a, b) => Number(!!b.change) - Number(!!a.change)),
          ...p.edges.filter((v) => !v.change)
        ]
      : p.points
  let number = Math.min(pages.length - 1, choice.page)
  if (choice.id && !items(pages[number]).some((v) => v.id === choice.id)) {
    const found = pages.findIndex((p) => items(p).some((v) => v.id === choice.id))
    if (found !== -1) number = found
  }
  const page = pages[number]
  const available = (p) => (original ? items(p).map(baselineItem).filter(Boolean) : items(p))
  const options = available(page)
  const current = options.find((v) => v.id === choice.id) ?? options[0]
  const related = original ? [] : relatedChanges(current, movement)
  const inspect =
    !onObject || (original && current.existed === false)
      ? undefined
      : (ref) => onObject(ref, original ? true : undefined)
  const jump = (link) => {
    update({ mode: link.mode, id: link.id, page: 0, before: false })
    requestAnimationFrame(() => port.current?.scrollIntoView({ block: 'nearest' }))
  }
  const hot = popup?.page === page ? options.find((v) => v.id === popup.id) : undefined
  const preview = (event, item) => {
    const field = port.current.getBoundingClientRect()
    const anchor = event.currentTarget.getBoundingClientRect()
    show({
      page,
      id: item.id,
      left: anchor.x + anchor.width / 2 > field.x + field.width / 2,
      above: anchor.y + anchor.height / 2 > field.y + field.height / 2
    })
  }
  const controls = (item) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': headline(original ? baselineItem(item) : item, name),
    'aria-pressed': current.id === item.id,
    onClick: () => update({ mode, page: number, id: item.id }),
    onMouseEnter: (e) => preview(e, item),
    onMouseLeave: () => show(null),
    onFocus: (e) => preview(e, item),
    onBlur: () => show(null),
    onKeyDown: (e) => {
      if (e.key === 'Escape') show(null)
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        e.stopPropagation()
        update({ mode, page: number, id: item.id })
      }
    }
  })
  const step = (by) => {
    const index = options.indexOf(current) + by
    if (options[index]) return update({ mode, page: number, id: options[index].id })
    const next = (number + by + pages.length) % pages.length
    return update({ page: next, id: by < 0 ? available(pages[next]).at(-1).id : undefined })
  }
  const changed = movement.nodes.filter((n) => n.change).length
  const tabs = [
    ['net', '关系与档案', net.length, changed + movement.links.length],
    ['story', '剧情演进', story.length, movement.moments.length]
  ]
  return (
    <div className="dwMovement" aria-label={caption}>
      <div className="dwDeltaHead">
        <b>{caption}</b>
        {usingNet && (
          <button
            className="dwDeltaCompare"
            aria-pressed={original}
            onClick={() => update({ before: !original })}
          >
            {original ? '显示变化' : '对照原状'}
          </button>
        )}
        <span>
          {movement.from === movement.to
            ? '世界 T' + movement.to
            : 'T' + movement.from + ' → T' + movement.to}
        </span>
      </div>
      <div className="dwDeltaMode">
        {tabs.map(
          ([id, title, enabled, count]) =>
            !!enabled && (
              <button
                key={id}
                aria-pressed={mode === id}
                onClick={() => update({ mode: id, page: 0, id: undefined, before: false })}
              >
                {title} {count}
              </button>
            )
        )}
        {pages.length > 1 && (
          <div className="dwDeltaPage">
            <button
              ref={findButton}
              aria-label="查找变化"
              title="跨组查找"
              aria-expanded={finding}
              onClick={() => {
                onSelect?.()
                search(!finding)
              }}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
              >
                <circle cx="8" cy="8" r="5.5" />
                <path d="M12 12l6 6" />
              </svg>
            </button>
            <button
              disabled={!number}
              onClick={() => update({ page: number - 1, id: undefined })}
              aria-label="上一组变化"
            >
              ‹
            </button>
            {number + 1}/{pages.length}
            <button
              disabled={number === pages.length - 1}
              onClick={() => update({ page: number + 1, id: undefined })}
              aria-label="下一组变化"
            >
              ›
            </button>
          </div>
        )}
      </div>
      {pages.length > 1 && finding && (
        <Finder
          key={mode}
          {...{ pages, original, current, update }}
          close={() => {
            search(false)
            findButton.current?.focus()
          }}
        />
      )}
      <div className="dwDeltaLayout">
        <div className="dwDeltaPlot">
          <div className="dwDeltaPort" ref={port}>
            {usingNet ? (
              <GraphPlot {...{ current, page, compact, hot, controls, original }} />
            ) : (
              <StoryPlot {...{ current, page, hot, controls }} />
            )}
            {hot && (
              <div role="tooltip" className="dwDeltaPeek" data-left={popup.left} data-above={popup.above}>
                <Peek item={hot} name={name} />
              </div>
            )}
          </div>
          <div className="dwDeltaLegend">
            {original ? (
              <span>改动前 · 虚框表示当时尚不存在</span>
            ) : (
              Object.entries(sign).map(([key, mark]) => (
                <span key={key} data-change={key}>
                  <b>{mark}</b> {key}
                </span>
              ))
            )}
            {usingNet && !original && page.edges.some((e) => !e.change) && <span>— 沿用</span>}
            {!usingNet && page.points.some((m) => m.scene.origin) && <span>┄ 场景关联</span>}
          </div>
        </div>
        <div className="dwDeltaInfo">
          <div className="dwDeltaNav">
            <small>
              {usingNet ? '节点与连线' : '场景'}　{options.indexOf(current) + 1}/{options.length}
            </small>
            {options.length > 1 && (
              <>
                <button aria-label="上一处变化" onClick={() => step(-1)}>
                  ‹
                </button>
                <button aria-label="下一处变化" onClick={() => step(1)}>
                  ›
                </button>
              </>
            )}
          </div>
          <div className="dwDeltaInspect" key={mode + current.id} aria-live="polite">
            <Detail item={current} {...{ name, onScene, related }} onObject={inspect} />
            {related.length > 0 && (
              <div className="dwDeltaRelated" aria-label="定位关联变化">
                {related.map((link) => (
                  <button key={link.mode + link.id} onClick={() => jump(link)} title={link.title}>
                    {shortLabel(link.title, 27)} ↗
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {children && <div className="dwDeltaLinks">{children}</div>}
    </div>
  )
}

export function LiveMovement({ data, send, inspect, go }) {
  const { value, error } = useProjection('movement', data, send)
  if (error) return <small role="alert">{error}</small>
  const draft = value?.draft
  if (!draft) return null
  const { step, movement, request, passed } = draft
  const status = request ? '待审' : passed ? '草稿' : '待修正'
  return (
    <Movement
      key={draft.task}
      movement={movement}
      caption={'跟随 Agent · ' + status + ' · 第 ' + step + ' 步'}
    >
      {request && <button onClick={() => inspect(request)}>审阅此稿 ↗</button>}
      {movement.links.some((l) => l.layer !== '素材') && (
        <button data-return-key="draft-network" onClick={() => go('network', undefined, { wide: true })}>
          关系沙盘 ↗
        </button>
      )}
      {movement.moments.some((m) => m.after?.hidden) && (
        <button onClick={() => go('threads')}>故事线进度 ↗</button>
      )}
      <button onClick={() => go('tasks', draft.task)}>回看步骤 ↗</button>
    </Movement>
  )
}

export function ReviewMovement({ proposal, action, memory: screen, open, showEvent, head }) {
  const [memory] = useState(() => {
    if (screen.review?.request !== proposal.request) screen.review = { request: proposal.request }
    return screen.review
  })
  const [selected, select] = useState(() => memory.preview)
  const choose = (next) => {
    memory.preview = next
    select(next)
  }
  const preview = useRef(null)
  const same = head.request === proposal.request
  const baseline = proposal.baseline
  const ref = selected?.ref
  const find = (v) => v?.project.entities?.find((e) => e.kind + ':' + e.id === ref)
  const after = find(proposal),
    before = find(baseline)
  const prior = selected?.prior ?? (ref ? !after : !selected?.after)
  const version = prior ? baseline : proposal
  const item = prior ? before : after
  const event = !ref && selected && version?.events.find((e) => e.id === selected.id)
  const otherEvent = event && (prior ? proposal : baseline)?.events.some((e) => e.id === selected.id)
  const title = prior
    ? '基线 v' + proposal.base
    : { pending: '待审稿', rejected: '退回稿', accepted: '已采纳 v' + (proposal.base + 1) }[proposal.status]
  useEffect(() => {
    if (!selected || !preview.current) return
    preview.current.focus({ preventScroll: true })
    preview.current.scrollIntoView({ block: 'nearest' })
  }, [selected])
  return (
    <>
      <Movement
        movement={proposal.movement}
        caption="提案变化"
        memory={memory}
        onSelect={() => choose(null)}
        onObject={(ref, prior) => choose({ ref, prior })}
        onScene={(m) => choose({ id: m.id, after: !!m.after && (m.event || m.change !== '移除') })}
      />
      {selected && (
        <div
          ref={preview}
          className="dwDeltaPreview"
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') choose(null)
          }}
        >
          <div className="dwFlex">
            <b>{title} · 只读</b>
            {ref && before && after && (
              <button onClick={() => choose({ ref, prior: !prior })}>
                {prior ? '切到提案' : '对照原档'}
              </button>
            )}
            {otherEvent && (
              <button onClick={() => choose({ ...selected, prior: !prior })}>
                {prior ? '切到提案' : '对照原场景'}
              </button>
            )}
            <button onClick={() => choose(null)}>收起预览</button>
          </div>
          {ref &&
            (item ? (
              <DossierFace head={version} item={item} action={action} status={title} />
            ) : (
              <p>{ref} · 由世界记录关联，尚无独立档案。</p>
            ))}
          {ref && same && after && !prior && <button onClick={() => open(ref)}>打开正史档案 ↗</button>}
          {event && (
            <>
              <h3>
                T{event.at} ·{' '}
                {version.project.beats?.find((b) => b.sources.includes('event:' + event.id))?.title ||
                  event.fragment?.title ||
                  event.id}
              </h3>
              <p>{event.fragment?.detail}</p>
              {version.project.passages.map(
                (p, i) =>
                  p.event === event.id && (
                    <blockquote key={p.id}>
                      <small>
                        {p.chapter} · 第 {i + 1} 段
                      </small>
                      {p.text}
                    </blockquote>
                  )
              )}
              {same && !prior && <button onClick={() => showEvent(event.id)}>在时间线查看 ↗</button>}
            </>
          )}
        </div>
      )}
    </>
  )
}
