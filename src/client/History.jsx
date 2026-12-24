import React, { useEffect, useMemo, useState } from 'react'
import { historyState, stepsOf, stepSource } from '../project/history.ts'
import { usageEvidence } from '../project/historyReview.ts'
import { publicationCounts, publishedUnits } from '../project/publication.ts'
import { sourceId, beatsBySource } from '../project/evidence.ts'
import { cast, perception as channel } from './characters.js'
import { trackNames } from './story.js'
import { bindingQueue } from '../project/bindings.ts'
import { reference } from './composer.js'
import { usePageState } from './usePagePosition.js'

const role = { action: '动作', dialogue: '对白', sound: '声音', environment: '环境' }
const label = { deferred: '暂缓', uncertain: '存疑', archived: '归档' }

// Build once per immutable project version. A long act must not rescan all
// events, units and character sheets for each displayed node.
export function readingDirectory(p, index) {
  const usage = new Map()
  for (const w of p.works ?? []) {
    for (const u of w.units) {
      if (!u.result?.uses?.length) continue
      for (const e of usageEvidence(p, w, u, index.pages)) {
        if (!e.reference) continue
        const { beat, step } = e.reference
        const rows = usage.get(beat) ?? new Map()
        const list = rows.get(step) ?? []
        list.push({ w, u, e })
        rows.set(step, list)
        usage.set(beat, rows)
      }
    }
  }
  const labels = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]))
  return {
    usage,
    name: cast(p),
    track: trackNames(p),
    bySource: beatsBySource(p),
    label: (ref) => labels.get(ref) ?? ref
  }
}

export function HistoryScene({ beat, index, directory, onStep, follow, showEvent, memory }) {
  const { name } = directory
  const usage = directory.usage.get(beat.id)
  const h = beat.history
  const info = historyState(beat, index)
  if (!h) return null
  if (h.kind === 'note')
    return (
      <div className="dwWorkText">
        <b>{info.state}</b>
        {h.text}
      </div>
    )
  return (
    <section className="dwHistory" aria-label={'现场 · ' + (beat.title ?? beat.id)}>
      <div className="dwHistoryHeading">
        <strong>{h.heading ?? '待补场头'}</strong>
        <small>
          {info.state}
          {h.silent ? ' · 无对白' : ''}　{h.present?.map(name).join('、')}
        </small>
      </div>
      {h.stage && <div className="dwMissing">阶段稿仅供构思，不能作为已确认现场取材。</div>}
      {info.gaps.map((reason, i) => (
        <small key={i}>{reason}</small>
      ))}
      <p className="dwHistoryBoundary">
        <b>开场</b>
        {h.start}
      </p>
      {stepsOf(beat).map((step, i) => {
        const source = stepSource(beat, step)
        const event = source && index.events.get(sourceId(source))
        const lines = usage?.get(step.id) ?? []
        const speech = step.kind === 'dialogue'
        const stepKey = JSON.stringify([beat.id, beat.version, step.id])
        return (
          <div className="dwHistoryRow" key={step.id} data-kind={step.kind}>
            <span className="dwHistoryNo">{String(i + 1).padStart(2, '0')}</span>
            <div>
              {speech && <strong>{name(step.actor)}</strong>}
              <p>{speech ? '“' + step.text + '”' : step.text}</p>
              <details
                open={memory?.steps?.[stepKey]}
                onToggle={(e) => {
                  if (memory) (memory.steps ??= {})[stepKey] = e.currentTarget.open
                }}
              >
                <summary>
                  {event ? 'T' + event.at + ' · ' : ''}
                  {role[step.kind]}
                  {step.facets?.length ? ' · ' + step.facets.length + ' 个可选片段' : ''}
                  {lines.length ? ' · ' + lines.length + ' 处引用' : ''}
                </summary>
                <div className="dwProof">
                  {step.facets?.map((f) => (
                    <p key={f.id}>
                      <b>
                        {f.viewer
                          ? name(f.viewer) + ' · ' + channel[f.via]
                          : f.scope === 'narrator'
                            ? '叙述者'
                            : '外部观察'}
                      </b>
                      {f.text}
                      {f.verbatim && '（逐字）'}
                    </p>
                  ))}
                  {step.changes?.map((c, j) => (
                    <small key={j}>
                      {c.key}　{c.from !== undefined ? name(String(c.from)) + ' → ' : ''}
                      {name(String(c.to))}
                    </small>
                  ))}
                  {step.facts?.map((f, j) => (
                    <small key={j}>
                      {f.key}　{name(String(f.equals))}
                    </small>
                  ))}
                  {lines.map(({ w, u, e }, j) => (
                    <div key={j}>
                      <small>
                        {w.title} ·{' '}
                        {e.shot ??
                          '第 ' + e.link.row + (w.module === 'comic' ? ' 格' : w.prose ? ' 段' : ' 行')}
                        {e.active ? '' : ' · 待复核'}
                      </small>
                      {follow ? (
                        <button
                          data-return-key={JSON.stringify([stepKey, w.id, u.id, j])}
                          onClick={() => follow(w, u, e)}
                        >
                          “{e.link.quote}” ↗
                        </button>
                      ) : (
                        <span>{e.link.quote}</span>
                      )}
                    </div>
                  ))}
                  <div className="dwProdLinks">
                    {event && showEvent && <button onClick={() => showEvent(event.id)}>事件依据 ↗</button>}
                    {onStep && <button onClick={() => onStep(beat, step)}>引用这一步</button>}
                  </div>
                </div>
              </details>
            </div>
          </div>
        )
      })}
      <p className="dwHistoryBoundary">
        <b>收场</b>
        {h.end}
      </p>
    </section>
  )
}

export function stepReference(beat, step) {
  return reference(
    '现场步骤',
    (beat.title ?? beat.id) + ' · ' + step.text.slice(0, 90),
    { script: true, beat: beat.id, step: step.id, version: beat.version },
    '先用 world_read({line,base,script:true,beat,step}) 核对原步骤与节点 version。局部修改用 beat.step(id,version,step,replace)，给完整步骤并保留片段 ID。若改变实际后果，先核对事件和作品影响。'
  )
}

export function HistoryLens({ value, onChange, head, action, memory }) {
  const { project: p, request, through } = head
  const [at, setTime] = usePageState(memory, 'at', null)
  const [cuts, setCuts] = usePageState(memory, 'cuts', {})
  const time = Math.min(at ?? through, through)
  const cut = cuts[value] ?? 1
  const [answer, setAnswer] = useState(null)
  const people = useMemo(() => p.entities?.filter((e) => e.kind === 'character') ?? [], [p])
  const name = useMemo(() => cast(p), [p])
  const selected = p.works?.find((w) => value === 'work:' + w.id)
  const missing = !!value && !selected && !people.some((e) => value === 'actor:' + e.id)
  const maximum =
    selected?.id === 'main'
      ? publicationCounts(p.passages.length, p.works).cut
      : selected
        ? publishedUnits(selected).length
        : 0
  const upto = Math.min(cut, maximum)
  const [cursor, turn] = usePageState(memory, 'lensPage', null)
  const scope = JSON.stringify([request, value, time, upto])
  const offset = cursor?.scope === scope ? cursor.offset : 0
  const key = JSON.stringify([scope, offset])
  useEffect(() => {
    if (!value || missing) return
    let active = true
    const query = selected
      ? { op: 'lineRead', scope: { request, mode: 'reader', work: selected.id, cut: upto, at: time } }
      : { op: 'historyLens', request, actor: value.slice(6), at: time }
    action({ ...query, offset }).then(
      (result) => {
        if (active) setAnswer({ key, result })
      },
      () => {
        if (active) setAnswer({ key })
      }
    )
    return () => {
      active = false
    }
  }, [key])
  const data = answer?.key === key ? answer.result : null
  const page = data?.page
  const rows =
    data?.rows ??
    data?.passages ??
    data?.units?.flatMap((u) =>
      u.blocks.map((b) => ({
        text: [
          b.part?.speaker,
          b.text,
          b.caption,
          ...(b.shot?.dialogue?.map((d) => d.speaker + '　' + d.line) ?? [])
        ]
          .filter(Boolean)
          .join('　')
      }))
    ) ??
    []
  return (
    <section className="dwLens">
      <div className="dwProdLinks dwSceneNav">
        <select aria-label="核对视角" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">作者全貌</option>
          {missing && <option value={value}>原视角已不存在，请重新选择</option>}
          {people.map((e) => (
            <option value={'actor:' + e.id} key={e.id}>
              {name(e.id)} · 当时见闻
            </option>
          ))}
          {p.works?.map((w) => (
            <option value={'work:' + w.id} key={w.id}>
              {w.title} · 读者
            </option>
          ))}
        </select>
        {value && (
          <label>
            截至 T{' '}
            <input
              aria-label="核对时刻"
              type="number"
              min={0}
              max={through}
              value={time}
              onChange={(e) => setTime(Math.min(through, Math.max(0, Math.floor(Number(e.target.value)))))}
            />
          </label>
        )}
        {selected && (
          <label>
            已读{selected.id === 'main' ? '段数' : '场数'}{' '}
            <input
              aria-label="已读位置"
              type="number"
              min={0}
              max={maximum}
              value={upto}
              onChange={(e) =>
                setCuts({
                  ...cuts,
                  [value]: Math.min(maximum, Math.max(0, Math.floor(Number(e.target.value))))
                })
              }
            />{' '}
            / {maximum}
          </label>
        )}
      </div>
      {value && (
        <>
          <small>
            {selected
              ? '按本作顺序和所选时刻回看，阶段稿除外。'
              : '仅核对登记的感知和已送达消息，不代表人物认可其内容。'}
            作者对话仍保留原有上下文。
          </small>
          {selected && time < through && (
            <div className="dwProof">
              <small>先按作品顺序取到已读位置，再隐藏较晚的叙述。倒叙时，前文可能暂时不可见。</small>
              <button onClick={() => setTime(through)}>按作品顺序连读</button>
            </div>
          )}
          {page && page.total > page.size && (
            <div className="dwProdLinks" aria-label="回看翻页">
              <button
                disabled={page.previous === undefined}
                onClick={() => turn({ scope, offset: page.previous })}
              >
                ‹ 回看上一页
              </button>
              <small>
                已筛选 · {page.offset + 1}–{page.offset + page.size} / {page.total}{' '}
                {selected ? (selected.id === 'main' ? '段' : '场') : '条'}
              </small>
              <button disabled={page.next === undefined} onClick={() => turn({ scope, offset: page.next })}>
                回看下一页 ›
              </button>
            </div>
          )}
          <div className="dwWorkText" aria-label="视角内容">
            {missing
              ? '当前版本没有这个视角，请重新选择。'
              : !data
                ? answer?.key === key
                  ? '暂时无法读取'
                  : '正在核对…'
                : !rows.length
                  ? '此处尚无可见内容。'
                  : rows.map((r, i) => (
                      <div key={i}>
                        {r.via && (
                          <b>
                            T{r.at} · {channel[r.via] ?? r.via}
                          </b>
                        )}
                        {r.text}
                      </div>
                    ))}
          </div>
        </>
      )}
    </section>
  )
}

function Binding({ row, p, base, busy, save, visit, openPassage }) {
  const [why, explain] = useState('')
  const caption = {
    ready: '可关联',
    planned: '已有节点，待编排',
    missing: '缺少剧情节点',
    conflict: '需核对',
    deferred: '已有处理决定'
  }
  const pos = p.passages.findIndex((t) => t.id === row.first)
  return (
    <div className="dwBinding">
      <b>{caption[row.state]}</b>　{row.event} · {row.count} 段<p>{p.passages[pos]?.text.slice(0, 110)}</p>
      {row.reason && <small>{row.reason}</small>}
      <div className="dwProdLinks">
        <button data-return-key={'legacy:' + row.first} onClick={() => openPassage(pos)}>
          原段 ↗
        </button>
        {row.beat && (
          <button
            data-return-key={'source:' + row.first}
            onClick={() => visit({ nodes: true, beat: row.beat })}
          >
            剧情节点 ↗
          </button>
        )}
        {row.unit && (
          <>
            <button onClick={() => visit({ work: 'main', unit: row.unit })}>核对场次 · {row.unit} ↗</button>
            <button
              disabled={busy || !base}
              onClick={() =>
                save(('关联旧稿 · ' + row.unit).slice(0, 200), {
                  op: 'work.bind',
                  unit: row.unit,
                  event: row.event
                })
              }
            >
              送审关联
            </button>
          </>
        )}
      </div>
      {row.state === 'missing' && (
        <details>
          <summary>暂缓补建</summary>
          <label>
            暂缓原因
            <input value={why} maxLength={1200} onChange={(e) => explain(e.target.value)} />
          </label>
          <button
            disabled={!why.trim() || busy || !base}
            onClick={() =>
              save('暂缓补建', {
                op: 'script.defer',
                event: row.event,
                status: 'deferred',
                reason: why.trim()
              })
            }
          >
            送审暂缓决定
          </button>
        </details>
      )}
    </div>
  )
}

export function Coverage({ items, p, index, base, memory, cite, showEvent, busy, save, openPassage, visit }) {
  const track = trackNames(p)
  const { missing, unbound, summaries, deferred } = items
  const [offset, move] = usePageState(memory, 'bindingOffset', 0)
  const queue = useMemo(() => bindingQueue(p, index, unbound), [p, index, unbound])
  const start = Math.max(0, Math.min(offset, Math.floor((queue.length - 1) / 6) * 6))
  if (!missing.length && !unbound.length && !summaries.length && !deferred.length) return null
  return (
    <details className="dwCoverage" open={!!unbound.length || !!missing.length}>
      <summary>
        补建核对 · 未关联原稿 {unbound.length} · 缺节点 {missing.length} · 待展开 {summaries.length}
      </summary>
      <div className="dwProof">
        {unbound.length > 0 && (
          <>
            <strong>手稿有 {unbound.length} 个场景尚未关联剧本</strong>
            <small>按已采纳 v{base} 核对，每次只关联所选事件的连续原段。采纳后刷新清单。</small>
            {queue.slice(start, start + 6).map((row) => (
              <Binding key={row.first} {...{ row, p, base, busy, save, openPassage, visit }} />
            ))}
            {queue.length > 6 && (
              <div className="dwProdLinks">
                <button disabled={!start} onClick={() => move(start - 6)}>
                  上页
                </button>
                <span>
                  {start + 1}–{Math.min(queue.length, start + 6)} / {queue.length}
                </span>
                <button disabled={start + 6 >= queue.length} onClick={() => move(start + 6)}>
                  下页
                </button>
              </div>
            )}
          </>
        )}
        {missing.slice(0, 6).map((r) => (
          <div key={r.event}>
            <button onClick={() => showEvent(r.event)}>
              T{r.at} · {r.title ?? r.event} ↗
            </button>{' '}
            <small>{r.threads.map(track).join(' / ')}</small>
          </div>
        ))}
        {missing.length > 6 && <small>还有 {missing.length - 6} 项，可引用到对话逐项核对。</small>}
        {deferred.map((d) => (
          <p key={d.event}>
            <b>{label[d.status]}</b>
            {d.event} · {d.reason}
          </p>
        ))}
        <p>按原事件补建并保留原段落。原文没有写明的经过需要你确认。</p>
        <button disabled={busy} onClick={() => cite(true)}>
          引用到对话补建剧本
        </button>
      </div>
    </details>
  )
}
