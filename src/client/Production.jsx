import { unitTitle } from '../project/chronology.ts'
import { pointOfView, defaultSettings } from '../project/preferences.ts'
import React, { useMemo, useState } from 'react'
import { changes } from '../project/changes.ts'
import { blockChanges } from '../project/productionChanges.ts'
import { describeChange } from '../project/sourceIndex.ts'
import { scriptIndex, scriptTimeline, readableBlocks, unitSources, matchesPages } from '../project/script.ts'
import { scriptCoverage } from '../project/coverage.ts'
import { ReadingDetails, ReadingStream } from './ReadingStream.jsx'
import { ScriptAnchor, useScriptDraft, scriptReading } from './scriptReading.js'
import { SceneClaims } from './Claims.jsx'
import { matchesScene, sceneParticipants, speechLabels } from '../project/history.ts'
import { usageEvidence } from '../project/historyReview.ts'
import {
  HistoryScene,
  HistoryLens,
  Coverage,
  stepReference,
  readingDirectory,
  citationLocation
} from './History.jsx'
import { WritingPreview } from './WritingPreview.jsx'
import { LocalSamples } from './LocalSamples.jsx'
import { downloadWork } from './workDownload.js'
import { ProductionDiff, ReaderChange } from './ProductionDiff.jsx'
import { readerChange } from '../project/publication.ts'
import { QuoteEditor } from './QuoteEditor.jsx'
import { UnitRemoval } from './UnitRemoval.jsx'
import { usePageState, reveal } from './usePagePosition.js'
import { cast } from './characters.js'

import { assessDelivery } from '../project/delivery.ts'
import { productionReference, reference, followReference } from './composer.js'
import { WorkText, medium } from './WorkText.jsx'
const status = {
  success: '成功',
  failed: '失败',
  expired: '过期',
  waiting: '等待条件',
  planned: '尚未发生',
  missing: '缺少来源'
}
const title = (b) => b.title ?? b.id
function continues(b, previous) {
  return (
    !!previous &&
    !b.history &&
    !previous.history &&
    b.place === previous.place &&
    b.sources.length === 1 &&
    previous.sources.length === 1 &&
    b.sources[0] === previous.sources[0] &&
    JSON.stringify(b.threads) === JSON.stringify(previous.threads) &&
    JSON.stringify(b.cast) === JSON.stringify(previous.cast)
  )
}
const caption = (b) => b.title || (b.story && b.choice.length <= 42 ? b.choice : b.history?.heading || b.id)

function Evidence({
  beat,
  directory,
  index,
  showEvent,
  open,
  onStep,
  follow,
  memory,
  current,
  at,
  ordinal,
  cite,
  visitWork,
  go,
  continuation,
  manuscript,
  draft,
  original,
  prior
}) {
  const { name, track, bySource, label } = directory
  const fact = (key, before, after) => {
    const holder = key.startsWith('持有/')
    const place = key.startsWith('位置/')
    if (!holder && !place) return
    const item = holder ? label('object:' + key.slice(3)) : name(key.slice(3))
    const who = (v) => (v == null ? '未定' : holder ? name(v) : label('location:' + v))
    return { item: item + (holder ? '的持有人' : '的位置'), before: who(before), after: who(after) }
  }
  const source = (id) => bySource.get(id)?.map(title).join('、') ?? id
  return (
    <article
      className={prior ? 'dwPriorBeat' : 'dwBeat'}
      data-current={current}
      data-continuation={continuation}
      data-draft={draft?.change}
    >
      <div className="dwBeatTitle">
        {ordinal != null && <span className="dwSceneNumber">{String(ordinal).padStart(2, '0')}</span>}
        <div className={draft ? 'dwDraftHeading' : undefined}>
          <div className="dwSceneMeta">
            {at != null && at >= 0 && <span>T{at}</span>}
            <span>{beat.threads.map(track).join(' / ')}</span>
            {!beat.history && beat.state !== '待决' && <span>旧稿</span>}
            {beat.state === '待决' && (
              <em>{beat.evidence.some((e) => e.status === 'planned') ? '尚未发生' : '待决'}</em>
            )}
            {beat.evidence.some((e) => e.status === 'failed' || e.status === 'expired') && <em>受阻</em>}
          </div>
          {draft && (
            <span className="dwDraftMark" title={draft.change + ' · 第 ' + draft.step + ' 步'}>
              草稿 · {draft.change === '移除' ? '拟移除' : draft.state}
            </span>
          )}
          <h3>{caption(beat)}</h3>
        </div>
      </div>
      <SceneClaims beat={beat} directory={directory} />
      {beat.history ? (
        <HistoryScene
          info={draft?.info}
          {...{ beat, directory, index, showEvent, onStep, follow, memory, open }}
        />
      ) : (
        <>
          {(beat.place || beat.cast?.length > 0) && (
            <div className="dwLegacyPlace">
              {[beat.place && label(beat.place), ...(beat.cast ?? []).map((p) => label(p.ref))]
                .filter(Boolean)
                .join('　/　')}
            </div>
          )}
          <div className="dwWorkText">{beat.story || beat.choice}</div>
        </>
      )}
      {original && (
        <ReadingDetails
          className="dwOriginalScene"
          title="对照原文"
          memory={memory}
          id={JSON.stringify(['original', beat.id, original.beat.version])}
        >
          <Evidence {...original} prior />
        </ReadingDetails>
      )}
      <ReadingDetails
        className="dwSceneRecord"
        memory={memory}
        id={JSON.stringify(['scene', beat.id, beat.version])}
        expanded={current === undefined && !beat.history}
        title={
          <span>
            场记与关联{' '}
            <small>
              {beat.state}
              {beat.works.length > 0 && ' · ' + beat.works.length + ' 场改编'}
              {manuscript && <span className="dwManuscriptState"> · {manuscript.label}</span>}
            </small>
          </span>
        }
      >
        <div className="dwRecordBody">
          {(cite || visitWork || go) && (
            <div className="dwProdLinks dwSceneActions">
              {manuscript?.action}
              {cite && <button onClick={() => cite(false, beat)}>引用到对话</button>}
              {visitWork &&
                beat.works.map(({ work, unit }) => (
                  <button
                    key={JSON.stringify([work, unit])}
                    data-return-key={JSON.stringify([beat.id, work, unit])}
                    onClick={() => visitWork(work, unit, beat.id)}
                  >
                    {label('work:' + work)} · {unit} ↗
                  </button>
                ))}
              {go &&
                beat.threads.map((id) => (
                  <button
                    key={id}
                    onClick={() =>
                      go('threads', undefined, {
                        locked: true,
                        threads: {
                          scope: 'all',
                          query: '',
                          offset: 0,
                          row: id === '正文' ? 'main' : 'thread:' + id,
                          cursor: 'beat:' + beat.id,
                          event: beat.evidence.find((e) => e.at === at)?.id
                        },
                        targetBeat: beat.id
                      })
                    }
                  >
                    {track(id)} ↗
                  </button>
                ))}
            </div>
          )}
          <div className="dwProdLinks">
            {[...(beat.place ? [{ ref: beat.place, role: '地点' }] : []), ...sceneParticipants(beat)].map(
              ({ ref, role }, i) =>
                open ? (
                  <button key={i} data-return-key={JSON.stringify([beat.id, ref])} onClick={() => open(ref)}>
                    {role} · {label(ref)} ↗
                  </button>
                ) : (
                  <small key={i}>
                    {role} · {label(ref)}
                  </small>
                )
            )}
          </div>
          {beat.trigger && (
            <p>
              <b>起因</b>
              {beat.trigger}
            </p>
          )}
          <p>
            <b>意图</b>
            {beat.intent}
          </p>
          <p>
            <b>选择</b>
            {beat.choice}
          </p>
          <div className="dwProof">
            {beat.evidence.map((e) => (
              <div key={e.id}>
                <div className="dwProdLinks">
                  <strong>
                    {e.at != null && 'T' + e.at + '　'}
                    {name(e.actor) ?? '外力'} · {status[e.status]}
                  </strong>
                  {showEvent && ['success', 'failed', 'expired'].includes(e.status) ? (
                    <button title={e.id} onClick={() => showEvent(e.id)}>
                      事件依据 ↗
                    </button>
                  ) : (
                    <small>{e.id}</small>
                  )}
                </div>
                {e.issues.map((i, n) => {
                  const v = fact(i.key, i.expected, i.actual)
                  return (
                    <small key={n} title={i.key}>
                      {v?.item ?? i.key}
                      {i.expected != null && ' · 需要 ' + (v?.before ?? i.expected)}
                      {i.actual != null && ' · 实际 ' + (v?.after ?? i.actual)}
                    </small>
                  )
                })}
                {e.causes.map((id) => (
                  <div key={id}>前因　{source(id)}</div>
                ))}
                {e.informedBy.map((id) => (
                  <div key={id}>知情依据　{source(id)}</div>
                ))}
                {e.considered?.map((id) => (
                  <div key={id}>仅查阅　{source(id)}</div>
                ))}
                {e.changes.map((d, i) => {
                  const v = d.kind === 'fact' && fact(d.key, d.before, d.after)
                  return (
                    <div key={i} title={d.key}>
                      T{d.at}　{v ? v.item + '　' + v.before + ' → ' + v.after : describeChange(d)}
                    </div>
                  )
                })}
                {e.delivered.map((m) => (
                  <div key={m.index}>
                    T{m.at}　{name(m.to)}收到消息 · {m.via}
                  </div>
                ))}
                {e.uses.map((u) => (
                  <div key={u.id + u.via}>
                    ↳ T{u.at}　{u.via === 'cause' ? '条件影响' : '知情后行动'} · {name(u.actor)}{' '}
                    {source(u.id)} · {status[u.status]}
                  </div>
                ))}
              </div>
            ))}
            {beat.state === '仅记录' && <small>尚无可验证的变化。谁接下来多了或失去了什么选择？</small>}
          </div>
          {beat.turn && (
            <p>
              <b>作者判断</b>
              {beat.turn.before} → {beat.turn.after}
              <br />
              {beat.turn.evidence}
            </p>
          )}
          <p>
            <b>未决</b>
            {beat.stakes}
          </p>
        </div>
      </ReadingDetails>
    </article>
  )
}

function ActionMap({ u, selected }) {
  const rows = u.result?.blocks ?? []
  if (!u.spec?.cues?.length) return null
  return (
    <div className="dwActionMap">
      <strong>动作核对</strong>
      <ol>
        {u.spec.cues.map((cue, i) => {
          const refs = rows.flatMap((b, n) =>
            b.covers?.includes(i) ? [b.shot?.id ?? '第 ' + n + ' 行'] : []
          )
          return (
            <li key={i} data-focus={!!selected && refs.includes(selected)}>
              <small>{refs.join(' / ') || '待补'}</small>
              {cue}
            </li>
          )
        })}
      </ol>
      <small>按稿件标记定位，请核对动作、视线和道具是否接得上。</small>
    </div>
  )
}

function Plan({ u, w, p, index, save, expanded }) {
  const name = cast(p)
  const current = matchesPages(u, index.pageVersions)
  const uses = usageEvidence(p, w, u)
  const pageIndex = useMemo(() => new Map(p.passages.map((t, i) => [t.id, i])), [p])
  let at = u.at
  let reports = [],
    facets = [],
    problem
  try {
    const sources = unitSources(u, index)
    at = sources.at
    reports = sources.reports
    facets = sources.facets
  } catch (e) {
    problem = e.message
  }
  return (
    <details className="dwUnit" open={expanded}>
      <summary>本场计划与披露材料</summary>
      <small>
        {medium(w.module)}　·　
        {u.pov
          ? name(u.pov) + ' 视角'
          : u.view === 'external'
            ? '外部观察'
            : u.view === 'global'
              ? '全局视角'
              : '讲述者'}
        　·　{u.result ? '已写' : '待写'}
        {at != null && (u.tellingAt != null ? ' · T' + u.tellingAt + ' 回忆 T' + at : ' · T' + at)}
      </small>
      {u.spec && (
        <p>
          {[
            u.spec.seconds && u.spec.seconds + ' 秒',
            u.spec.fps && u.spec.fps + ' fps',
            u.spec.keyPoses && '需关键姿势',
            u.spec.speech && (u.spec.speech === 'silent' ? '无对白' : '有对白')
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      )}
      <p>
        <b>表达目标</b>
        {u.goal}
      </p>
      {u.entry && (
        <p>
          <b>入场</b>
          {u.entry}
        </p>
      )}
      <div className="dwProof">
        <strong>可披露材料</strong>
        {facets.map(({ at, facet }, i) => {
          const linked = uses.filter((e) => e.link.pick === i)
          return (
            <div key={'facet:' + i}>
              T{at}{u.pov && facet.spokenBy && ' · ' + speechLabels[facet.spokenBy]}　{facet.text}
              {!linked.length && <small>尚无成稿引文</small>}
              {linked.map((e, j) => (
                <small key={j}>
                  {e.active ? '已使用' : '待复核'} · {citationLocation(w, e, pageIndex)}　“
                  {e.link.quote}”
                </small>
              ))}
            </div>
          )
        })}
        {u.show?.map((text, i) => (
          <div key={i}>{text}</div>
        ))}
        {reports.map((r, i) => (
          <div key={i}>
            T{r.at} · {r.via}　{r.note ?? r.detail ?? JSON.stringify(r.believes)}
            {u.result?.disclosed?.includes(i) && (
              <small>
                {!current
                  ? '段落已改，披露暂停，需重新核对'
                  : u.result.draft
                    ? '阶段稿，披露尚未生效'
                    : '已标记为读者知悉'}
              </small>
            )}
          </div>
        ))}
        {problem && <div>{problem}</div>}
      </div>
      {u.direction && (
        <p>
          <b>本场调节</b>
          {u.direction}
        </p>
      )}
      <p>
        <b>停笔</b>
        {u.stop}
      </p>
      {u.result && u.result.styleVersion !== w.style?.version && <small>沿用旧版文风 · 原稿已保留</small>}
      {current && u.result?.notes?.map((n, i) => <small key={i}>{n}</small>)}
      {save && u.result && !!facets.length && (
        <QuoteEditor key={u.id + '/' + u.result.version} {...{ uses, w, u, p, facets, save }} />
      )}
      {save && u.result && !!reports.length && (
        <details key={u.result.version}>
          <summary>核对读者已知消息</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const disclosed = new FormData(e.currentTarget).getAll('shown').map(Number)
              save('核对披露 · ' + u.id, { op: 'work.write', work: w.id, unit: u.id, disclosed })
            }}
          >
            <small>只勾选读完整场后，读者已从正文中得知的消息。原稿和世界保持不变。</small>
            {reports.map((r, i) => (
              <label className="dwProdCheck" key={i}>
                <input
                  type="checkbox"
                  name="shown"
                  value={i}
                  defaultChecked={current && u.result.disclosed?.includes(i)}
                />
                T{r.at} · {r.via}　{r.note ?? r.detail ?? JSON.stringify(r.believes)}
              </label>
            ))}
            <button>送审披露变更</button>
          </form>
        </details>
      )}
    </details>
  )
}

function StyleNotes({ work, p }) {
  const style = work.style
  if (!style) return null
  return (
    <details>
      <summary>本作风格与声线</summary>
      <p>{style.guide}</p>
      {style.examples?.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
      {!!style.avoid?.length && <small>慎用　{style.avoid.join('、')}</small>}
      {style.voices?.map((s) => (
        <p key={s.actor}>
          {cast(p)(s.actor)} · {s.voice}
        </p>
      ))}
    </details>
  )
}

function SceneOrder({ work, save, label }) {
  const [edits, set] = useState([])
  const order = work.units.slice()
  for (const op of edits) {
    const [scene] = order.splice(
      order.findIndex((u) => u.id === op.unit),
      1
    )
    const to = op.before ? order.findIndex((u) => u.id === op.before) : order.length
    order.splice(to, 0, scene)
  }
  const changed = order.some((u, i) => u.id !== work.units[i].id)
  return (
    <details>
      <summary>调整场序 · {order.length} 场</summary>
      <small>仅修改本作顺序。可连续移动，最后合并送审。</small>
      <ol className="dwOrder">
        {order.map((u, i) => (
          <li key={u.id}>
            <span>{label(u)}</span>
            <div className="dwProdLinks">
              {[-1, 1].map((step) => {
                const move = step < 0 ? '上移' : '下移'
                return (
                  <button
                    key={step}
                    aria-label={move + ' · ' + label(u)}
                    disabled={!order[i + step] || edits.length >= 20}
                    onClick={() =>
                      set([
                        ...edits,
                        {
                          op: 'work.order',
                          work: work.id,
                          unit: u.id,
                          before: order[step < 0 ? i - 1 : i + 2]?.id
                        }
                      ])
                    }
                  >
                    {move}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
      {!!edits.length && (
        <div className="dwProdLinks">
          <button onClick={() => set([])}>还原顺序</button>
          <button disabled={!changed} onClick={() => save('调整场序 · ' + work.title, edits)}>
            送审场序
          </button>
        </div>
      )}
    </details>
  )
}

function SceneStatus({ gaps, u, problem }) {
  if (!u.result || gaps?.length || problem)
    return (
      <div className="dwMissing" role="status">
        <strong>{!u.result ? '本场待写' : u.result.draft ? '已采纳阶段稿' : '本场待核对'}</strong>
        {!u.result && <p>{u.goal}</p>}
        {gaps
          ?.filter((v) => v !== '待写')
          .map((v) => (
            <div key={v}>{v}</div>
          ))}
        {problem && <div>{problem}</div>}
      </div>
    )
  return null
}

function SceneBody({ w, u, p, index, assessment, selected, row }) {
  const rows = readableBlocks(p, w, u)
  const changed = !matchesPages(u, index.pageVersions)
  return (
    <>
      <SceneStatus
        u={u}
        gaps={assessment.byUnit.get(u.id)}
        problem={changed && '正文有更新，需重新核对披露'}
      />
      <WorkText work={w} unit={u} rows={rows} selected={selected} row={row} />
    </>
  )
}

function workSummary(w, report) {
  if (!w.units.length) return '待编排'
  return [
    report.written + '/' + report.total + ' 场已写',
    report.remaining.length
      ? '待补 ' + report.remaining.length + ' 场'
      : (w.module === 'screenplay' || w.module === 'storyboard') && '结构齐备',
    w.module === 'storyboard' && report.seconds + ' 秒'
  ]
    .filter(Boolean)
    .join(' · ')
}

const sceneName = (u, index) => unitTitle(u, index.beats)

function SceneIndex({ list, times, beat, selectBeat, marked }) {
  const selected = list.indexOf(beat)
  const first = Math.max(0, Math.min(selected - 3, list.length - 10))
  const options = useMemo(
    () =>
      list.map((b, n) => (
        <option key={b.id} value={b.id}>
          {String(n + 1).padStart(2, '0')}　T{times.get(b.id)}　{marked.has(b.id) && '〔草稿〕'}
          {caption(b)}
        </option>
      )),
    [list, times, marked]
  )
  return (
    <div className="dwJump" data-short={list.length <= 10}>
      <select aria-label="选择剧情节点" value={beat.id} onChange={(e) => selectBeat(e.target.value)}>
        {options}
      </select>
      <div className="dwSceneList">
        {list.slice(first, first + 10).map((b, i) => (
          <button
            key={b.id}
            aria-current={b === beat ? 'location' : undefined}
            title={caption(b)}
            onClick={() => selectBeat(b.id)}
          >
            <span>{String(first + i + 1).padStart(2, '0')}</span>
            <span>
              {marked.has(b.id) && <strong>草稿</strong>}
              {caption(b)}
            </span>
            <span>T{times.get(b.id)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Production({
  data,
  initial,
  preferences,
  memory,
  returning,
  send,
  run,
  action,
  inspect,
  ask,
  open,
  go,
  openPassage,
  showEvent
}) {
  const { head, book, workModules = [] } = data
  const p = head.project,
    base = head.base + 1
  const works = p.works ?? []
  const index = useMemo(() => scriptIndex(head), [head])
  const accepted = useMemo(() => scriptTimeline(index), [index])
  const directory = useMemo(() => readingDirectory(p, index), [p, index])
  const coverage = useMemo(() => scriptCoverage(head), [head])
  const container = React.useRef(null)
  const [lens, setLens] = usePageState(memory, 'lens', '')
  const [jump, setJump] = useState(null)
  const [requirement, setRequirement] = useState()
  const required = requirement?.request === head.request ? requirement.enabled : !!data.requireScene
  const [selection, choose] = usePageState(memory, 'selection', { beat: initial, nodes: true })
  const { draft, state, loading, refresh } = useScriptDraft(data, send, selection.nodes && !lens)
  const [hiddenTask, hideTask] = usePageState(memory, 'hiddenTask', null)
  const hidden = !!draft?.total && draft.task === hiddenTask && accepted.length > 0
  const {
    timeline,
    marked,
    directory: draftDirectory
  } = useMemo(() => scriptReading(p, accepted, hidden ? null : draft), [p, accepted, draft, hidden])
  const beats = useMemo(() => timeline.map((r) => r.beat), [timeline])
  const times = useMemo(() => new Map(timeline.map(({ beat, at }) => [beat.id, at])), [timeline])
  const [filter, search] = usePageState(memory, 'filter', '')
  const [thread, setThread] = usePageState(memory, 'thread', '')
  const [error, fail] = useState('')
  const [busy, lock] = useState(false)
  const preferred = selection.beat
    ? works.find((w) => w.units.some((u) => u.beats.includes(selection.beat)))
    : (works.find((w) => w.module === 'screenplay' && w.units.length) ??
      works.find((w) => w.units.some((u) => u.result)) ??
      works.find((w) => w.units.length) ??
      works[0])
  const work =
    selection.nodes && (beats.length || lens)
      ? undefined
      : (works.find((w) => w.id === selection.work) ?? preferred)
  const unit =
    work?.units.find((u) => u.id === selection.unit) ??
    work?.units.find((u) => u.beats.includes(selection.beat)) ??
    work?.units[0]
  const track = draftDirectory?.track ?? directory.track
  const lines = useMemo(() => [...new Set(beats.flatMap((b) => b.threads))], [beats])
  const list = useMemo(() => {
    const query = filter.trim().toLowerCase()
    return beats.filter(
      (b) =>
        (!thread || b.threads.includes(thread)) &&
        matchesScene(
          b,
          query,
          marked.has(b.id) && marked.get(b.id).change !== '移除' ? draftDirectory.label : directory.label
        )
    )
  }, [beats, filter, thread, directory, draftDirectory, marked])
  const beat = list.find((b) => b.id === selection.beat) ?? list[0]
  const scope = JSON.stringify([head.request, thread, filter])
  const available = work && workModules.some((m) => m.id === work.module && m.version === work.moduleVersion)
  const report = useMemo(() => work && assessDelivery(work), [work])
  const shots = unit?.result?.blocks?.flatMap((b) => (b.shot ? [b.shot.id] : [])) ?? []
  const ambiguous = shots.length !== new Set(shots).size
  const shot = !ambiguous && shots.includes(selection.shot) ? selection.shot : undefined
  const origin = unit?.beats.includes(selection.beat) ? selection.beat : (unit?.beats[0] ?? beat?.id)
  const missingTarget =
    (selection.work && selection.work !== work?.id) ||
    (selection.unit && selection.unit !== unit?.id) ||
    (selection.beat && !times.has(selection.beat) && !selection.draft) ||
    (selection.shot && !shot) ||
    (selection.page && !unit?.result?.pages?.includes(selection.page)) ||
    (selection.pageVersion && selection.pageVersion !== index.pages.get(selection.page)?.version) ||
    (selection.result && unit?.result?.version !== selection.result)
  const linked =
    !missingTarget && selection.link != null
      ? usageEvidence(p, work, unit, index.pages)[selection.link]
      : undefined
  const row = missingTarget
    ? undefined
    : selection.page
      ? unit.result.pages.indexOf(selection.page) + 1
      : selection.row
  const page = !missingTarget && unit?.result?.pages?.[(row ?? 1) - 1]
  const visit = (selection) => go('production', selection.beat, { selection })
  const visitWork = (w, from) => {
    const linked = w.units.find((u) => u.beats.includes(from))
    visit({ work: w.id, unit: linked?.id, beat: linked && from })
  }
  const changeFilter = (change, value) => {
    setJump(null)
    change(value)
    choose({ nodes: true })
    // When searching from the sticky directory, keep the field and the
    // first hit together. Leave the page still when the rail is not stuck.
    const layout = container.current?.querySelector('.dwReadingLayout')
    const rail = layout?.querySelector('.dwScriptRail')
    if (rail && rail.getBoundingClientRect().top > layout.getBoundingClientRect().top + 2)
      reveal(layout, 'start')
  }
  const readBeat = (id) => choose({ nodes: true, beat: id, draft: marked.has(id) })
  const selectBeat = (id) => {
    readBeat(id)
    setJump({ id })
  }
  const toggleDraft = () => {
    setJump(null)
    if (!hidden && thread && !accepted.some(({ beat: b }) => b.threads.includes(thread))) setThread('')
    hideTask(hidden ? null : draft.task)
  }
  const locateDraft = () => {
    const active = list.findIndex((b) => b === beat)
    const target = list.find((b, n) => n > active && marked.has(b.id)) ?? list.find((b) => marked.has(b.id))
    if (!target) {
      search('')
      setThread('')
    }
    selectBeat((target ?? beats.find((b) => marked.has(b.id))).id)
  }
  // A direct preview link lands on the first change. Later saves must
  // never take the scroll position away from the reader.
  const focusDraft = React.useRef(!initial && !returning && memory.section === 'draft')
  React.useLayoutEffect(() => {
    if (!focusDraft.current || !draft) return
    focusDraft.current = false
    const first = list.find((b) => marked.has(b.id))
    if (first) selectBeat(first.id)
  }, [draft, marked, list])
  React.useLayoutEffect(() => {
    memory.title = lens ? '视角核对' : (work?.title ?? '世界剧本')
  }, [memory, lens, work])
  React.useLayoutEffect(() => {
    if (returning || missingTarget || lens) return
    if (!row && !initial && (!memory.section || memory.section === 'draft')) return
    const id = requestAnimationFrame(() => {
      const selector = { plan: '.dwUnit', samples: '.dwSamples', bindings: '.dwCoverage' }[memory.section]
      const target =
        container.current?.querySelector('[data-source-step=true]') ??
        container.current?.querySelector(selector ?? (row ? '[data-linked=true]' : '[data-current=true]'))
      if (target) reveal(target, row ? 'nearest' : 'start')
    })
    return () => cancelAnimationFrame(id)
  }, [head.request])
  const label = (u) => sceneName(u, index)
  const setScene = (u) => choose({ work: work.id, unit: u.id })
  const save = async (label, change) => {
    const request = crypto.randomUUID()
    fail('')
    const changes = Array.isArray(change) ? change : [change]
    if (await run({ op: 'production', book, base, request, label, changes })) inspect(request)
  }
  const cite = async (backfill = false, selected = beat) => {
    lock(true)
    fail('')
    try {
      await ask(
        backfill
          ? reference(
              '补建世界剧本',
              '待关联 ' +
                coverage.unbound.length +
                ' 场，缺节点 ' +
                coverage.missing.length +
                ' 项，待展开 ' +
                coverage.summaries.length +
                ' 项。保留现有文字与事件。',
              { script: true },
              '用 world_read({line,base,script:true,coverage:"missing"}) 核对缺失事件，另查 unbound 和 summaries，按 event 精读原文。用 beat.put 和 history.kind=scene 补建缺场，或按原 ID 展开旧稿。保留 sources 的原事件和时序，交汇列齐相关线。同场动作、原话、反应放在 steps，依据不足的内容留待确认。原段落按原顺序用 work.plan、work.bind(unit,event) 关联，已有改编核对 picks 和 uses。场外事件不写作品。无依据的经过先用 script.defer 说明，保留时刻和原文，不重演事件。沿用最新 draft 合并送审。'
            )
          : work && !unit
            ? reference('作品', work.title, { refs: ['work:' + work.id] })
            : productionReference(work, unit, selected, shot, unit?.pov && cast(p)(unit.pov), linked, {
                time: unit && Math.max(...unit.beats.map((b) => times.get(b) ?? -1)),
                index: directory.pageIndex.get(linked?.page)
              })
      )
    } catch (e) {
      fail(String(e))
    } finally {
      lock(false)
    }
  }
  const adapt = async (b, existing) => {
    fail('')
    try {
      const perspective = JSON.stringify(pointOfView(data.authorSettings ?? defaultSettings))
      await ask(
        reference(
          existing?.written ? '补手稿对照' : '写成手稿',
          caption(b),
          { script: true, beat: b.id },
          '用 world_read({line,base,script:true,beat}) 核对这场已采纳剧本和现有编排，保留事件和时序，不重复推演。' +
            (existing?.written
              ? '用 world_read({line,base,scene:{unit},manuscript:true}) 对照主手稿场次 ' +
                JSON.stringify(existing.unit) +
                ' 的原段，补充实际取材的 picks 和 uses，逐条给出 pick、row 和 quote。保留已有引文和手稿原文，缺少对应文字时说明，勿补造。'
              : '将本场写成主手稿，视角 ' +
                perspective +
                '。核对现有编排和章节顺序，按需用 beat.step 补足本视角能感知的 facets，用 work.plan 选 picks，按简报用 work.write 写完整段落，uses 按实际原句定位。保留已有手稿。') +
            '沿用同一草稿完成后按回执送审。'
        )
      )
    } catch (e) {
      fail(String(e))
    }
  }
  const manuscriptLink = (b) => {
    const primary = data.authorSettings?.primary ?? 'main'
    const chosen = data.authorSettings?.views?.find((v) => v.work === primary) ?? data.authorSettings
    const followAction = () => {
      if (
        !ask ||
        !base ||
        missingTarget ||
        !chosen ||
        chosen.paused ||
        b.history?.kind !== 'scene' ||
        b.history.stage ||
        !b.sources.every((ref) => index.events.has(ref.slice(6))) ||
        (chosen.perspective === 'character' && !b.history.present?.includes(chosen.actor)) ||
        (!chosen.includeSide && !b.threads.includes('正文')) ||
        (chosen.range === 'new' && times.get(b.id) <= chosen.since)
      )
        return null
      const catchUp = async () => {
        fail('')
        try {
          await ask(followReference('含「' + caption(b) + '」，按时间补齐跟随中的各视角，保留原稿。'))
        } catch (e) {
          fail(String(e))
        }
      }
      return {
        label: '补齐手稿',
        action: (
          <button
            className="dwSceneManuscript"
            title="引用补写要求，按时间补齐跟随中的所有缺场"
            onClick={catchUp}
          >
            补齐手稿 ↗
          </button>
        )
      }
    }
    if (primary !== 'main') {
      const match = Array.from(directory.usage.get(b.id)?.values() ?? [])
        .flat()
        .find(({ w, e }) => w.id === primary && e.active)
      if (!match) return followAction()
      const { w: target, u: linked } = match
      return {
        label: '主稿 · ' + target.title,
        action: (
          <button
            className="dwSceneManuscript"
            data-return-key={'manuscript:' + b.id}
            onClick={() =>
              go('manuscript', undefined, { selection: { work: primary, unit: linked.id, beat: b.id } })
            }
          >
            主稿 · {target.title} ↗
          </button>
        )
      }
    }
    if (
      b.history?.kind !== 'scene' ||
      b.history.stage ||
      (!b.threads.includes('正文') && !chosen?.includeSide) ||
      !b.sources.every((ref) => index.events.has(ref.slice(6)))
    )
      return null
    const uses = Array.from(directory.usage.get(b.id)?.values() ?? [])
      .flat()
      .filter(({ w, e }) => w.id === 'main' && e.active && directory.pageIndex.has(e.page))
      .map(({ e, u }) => {
        // Enter a single-scene adaptation at its opening, including any
        // uncited prelude. A multi-scene cut keeps its exact cited page.
        const start = u.beats.length === 1 && u.result?.pages?.[0]
        return directory.pageIndex.get(start) ?? directory.pageIndex.get(e.page)
      })
      .sort((a, b) => a - b)
    const existing = directory.manuscript.get(b.id)
    if (uses.length)
      return {
        label: '手稿第 ' + (uses[0] + 1) + ' 段',
        action: (
          <button
            className="dwSceneManuscript"
            data-return-key={'manuscript:' + b.id}
            onClick={() => openPassage(uses[0])}
          >
            手稿 · 第 {uses[0] + 1} 段{uses.length > 1 ? ' 起' : ''} ↗
          </button>
        )
      }
    if (chosen?.perspective === 'character' && !b.history.present?.includes(chosen.actor)) return null
    if (chosen?.isolated) return followAction()
    if (!ask || !base || missingTarget) return null
    return {
      label: existing?.written ? '已编排 · 待对照' : '写成手稿',
      action: (
        <button
          className="dwSceneManuscript"
          title="引用本场和写作要求到对话，确认后发送"
          onClick={() => adapt(b, existing)}
        >
          {existing?.written ? '已编排 · 补对照' : '写成手稿'} ↗
        </button>
      )
    }
  }
  const onStep = async (b, s) => {
    fail('')
    try {
      await ask(stepReference(b, s))
    } catch (e) {
      fail(String(e))
    }
  }
  const follow = (w, u, e) =>
    visit({
      work: w.id,
      unit: u.id,
      beat: e.reference.beat,
      step: e.reference.step,
      result: u.result.version,
      page: e.page,
      pageVersion: index.pages.get(e.page)?.version,
      link: u.result.uses.indexOf(e.link),
      shot: e.shot,
      row: e.link.row
    })
  const requestScene = async (enabled) => {
    lock(true)
    setRequirement({ request: head.request, enabled, saving: true })
    try {
      const result = await action({ op: 'requireScene', base, enabled })
      setRequirement(result ? { request: head.request, enabled: result.required } : undefined)
    } finally {
      lock(false)
    }
  }
  const download = () => downloadWork(action, head, work.id, work.title, !report.complete)
  const hasNodes = beats.length > 0
  return (
    <section ref={container} className="dwProduction" aria-label="剧本与作品">
      <header>
        <span className="dwReadCode" aria-hidden="true">
          {work ? 'WORK' : 'SCRIPT'}
        </span>
        {works.length + Number(hasNodes) > 1 ? (
          <select
            aria-label="选择作品"
            value={work?.id ?? ''}
            onChange={(e) => {
              const value = e.target.value
              const next = works.find((w) => w.id === value)
              if (next) visitWork(next, origin)
              else visit({ nodes: true, beat: origin })
            }}
          >
            {hasNodes && <option value="">世界剧本 · {beats.length} 个节点</option>}
            {works.map((w) => (
              <option value={w.id} key={w.id}>
                {w.title} · {medium(w.module)}
                {w.id === data.authorSettings?.primary ? ' · 主稿' : ''}
              </option>
            ))}
          </select>
        ) : (
          <strong>{work?.title ?? (hasNodes ? '世界剧本' : '剧本与作品')}</strong>
        )}
        {!lens && !work && preferences && data.scriptEnabled && (
          <button className="dwAuthorShortcut" aria-haspopup="dialog" onClick={preferences}>
            手稿跟随 · {data.authorSettings?.follow ? '开' : '关'}
          </button>
        )}
        {!!base && !lens && !missingTarget && !!work && (
          <button className="primary" disabled={busy} onClick={() => cite()}>
            引用到对话
          </button>
        )}
      </header>
      {error && <p role="alert">{error}</p>}
      {!!missingTarget && (
        <p role="status">
          原定位在当前版本已变化。请核对当前内容后再引用。
          <button
            onClick={() => choose(work ? { work: work.id, unit: unit?.id } : { nodes: true, beat: beat?.id })}
          >
            使用当前选择
          </button>
        </p>
      )}
      {work ? (
        <div className="dwProdSplit">
          <div>
            <div className="dwProdLinks dwSceneNav">
              {work.units.length > 1 && (
                <select
                  aria-label="选择场次"
                  value={unit.id}
                  onChange={(e) => setScene(work.units.find((u) => u.id === e.target.value))}
                >
                  {work.units.map((u, i) => (
                    <option key={u.id} value={u.id}>
                      {i + 1}　{label(u)}
                      {report.byUnit.has(u.id) ? (u.result ? ' · 待核' : ' · 待写') : ''}
                    </option>
                  ))}
                </select>
              )}
              {ambiguous && <small>镜号重复，请先在主对话核对整场。</small>}
              {!ambiguous && shots.length > 0 && (
                <select
                  aria-label="引用范围"
                  value={shot ?? ''}
                  onChange={(e) =>
                    choose({ work: work.id, unit: unit.id, beat: origin, shot: e.target.value })
                  }
                >
                  <option value="">整场</option>
                  {shots.map((id, i) => (
                    <option key={i} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              )}
              <small>
                已采纳 v{base}　·　{workSummary(work, report)}
              </small>
            </div>
            {unit ? (
              <>
                <div className="dwSceneTitle">
                  <h3>{label(unit)}</h3>
                  {unit.pov && <small>{cast(p)(unit.pov)} 视角</small>}
                </div>
                {linked && (
                  <small>
                    {linked.expired || !linked.located ? '原引文待复核' : '定位引文'} · 「{linked.link.quote}
                    」
                  </small>
                )}
                <SceneBody
                  w={work}
                  u={unit}
                  {...{ p, index }}
                  assessment={report}
                  selected={shot}
                  row={row}
                />
                {work.prose && work.id !== 'main' && unit.result && (
                  <button
                    onClick={() =>
                      go('manuscript', undefined, { selection: { work: work.id, unit: unit.id } })
                    }
                  >
                    在手稿中读 ↗
                  </button>
                )}
                {page && (
                  <button
                    data-return-key="production:manuscript"
                    onClick={() => openPassage(p.passages.findIndex((t) => t.id === page))}
                  >
                    在手稿中读 ↗
                  </button>
                )}
              </>
            ) : (
              <p>这部作品还没有场次。引用作品，在主对话说明想写哪一场。</p>
            )}
          </div>
          <div className="dwProdAside" key={JSON.stringify([work.id, base])}>
            {!available && <p>本机缺少所用模块，仍可阅读已保存的文字。</p>}
            {unit && !missingTarget && (
              <React.Fragment key={unit.id}>
                <ActionMap u={unit} selected={shot} />
                <Plan
                  w={work}
                  u={unit}
                  {...{ p, index }}
                  expanded={memory.section === 'plan'}
                  save={available ? save : undefined}
                />
                {available && !!base && (
                  <WritingPreview
                    action={action}
                    target={{ request: head.request, work: work.id, unit: unit.id }}
                  />
                )}
                {!!base && (unit.picks?.length > 0 || memory.section === 'samples') && (
                  <LocalSamples
                    w={work}
                    u={unit}
                    expanded={memory.section === 'samples'}
                    {...{ head, action }}
                  />
                )}
                {!!base && <UnitRemoval w={work} u={unit} samples={data.samples} {...{ p, index, save }} />}
                <ReadingDetails
                  memory={memory}
                  id={JSON.stringify(['basis', head.request, work.id, unit.id])}
                  title={'剧情依据 · ' + unit.beats.length + ' 个节点'}
                >
                  <div className="dwProdLinks">
                    {unit.beats.map((id) => (
                      <button
                        key={id}
                        data-return-key={'beat:' + id}
                        onClick={() => visit({ nodes: true, beat: id })}
                      >
                        T{times.get(id)} · {caption(index.beats.get(id))} ↗
                      </button>
                    ))}
                  </div>
                </ReadingDetails>
              </React.Fragment>
            )}
            <StyleNotes work={work} p={p} />
            {!missingTarget && work.units.length > 1 && <SceneOrder {...{ work, save, label }} />}
            {work.units.length > 0 && (
              <div className="dwProdLinks">
                <button onClick={download}>{report.complete ? '导出作品' : '导出阶段稿'}</button>
                <small>{medium(work.module)} · Markdown</small>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="dwProdSplit dwNodeReader dwReaderBody">
          <div>
            <div className="dwReaderSetup">
              {!!base && (hasNodes || !!lens) && (
                <HistoryLens
                  key={head.request}
                  value={lens}
                  onChange={(v) => {
                    setJump(null)
                    setLens(v)
                  }}
                  {...{ head, action, memory }}
                />
              )}
              {!lens && (
                <label className="dwProdCheck" title="新任务逐场核对完整现场。只约束此对话，采纳后自动关闭。">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={required}
                    onChange={(e) => requestScene(e.target.checked)}
                  />
                  本版本新任务要求完整现场
                </label>
              )}
            </div>
            {!lens && (
              <>
                {requirement?.saving ? (
                  <small role="status">正在保存要求…</small>
                ) : (
                  required && <small>作用于此对话新建的任务。已开始的任务沿用原要求，采纳后自动关闭。</small>
                )}
                {draft?.error && (
                  <p role="alert">
                    草稿读取失败。{draft.error} <button onClick={refresh}>重试</button>
                  </p>
                )}
                {!draft?.total && loading && <small role="status">正在读取剧本草稿…</small>}
                {draft?.total === 0 && !loading && <small role="status">当前草稿还没有剧本变更。</small>}
                {hasNodes ? (
                  <div className="dwReadingLayout">
                    <aside className="dwScriptRail" aria-label="场次目录">
                      <div className="dwIndexLabel">
                        场次目录{' '}
                        <span>
                          {list.length} / {beats.length}
                        </span>
                      </div>
                      {draft?.total > 0 && (
                        <div className="dwDraftLocator">
                          {!hidden && (
                            <button onClick={locateDraft} title="跳到下一处剧本变更">
                              定位草稿 · {marked.size} 场
                            </button>
                          )}
                          {accepted.length > 0 && (
                            <button onClick={toggleDraft}>
                              {hidden ? '显示草稿 · ' + draft.total + ' 场' : '只看正史'}
                            </button>
                          )}
                          <span role="status">
                            第 {draft.step} 步{loading && ' · 更新中'}
                          </span>
                          {data.liveDraft.proposal && (
                            <button onClick={() => inspect(data.liveDraft.proposal)}>进入审阅 ↗</button>
                          )}
                        </div>
                      )}
                      {(lines.length > 1 || thread) && (
                        <select
                          aria-label="筛选剧本故事线"
                          value={thread}
                          onChange={(e) => changeFilter(setThread, e.target.value)}
                        >
                          <option value="">全部故事线</option>
                          {lines.map((id) => (
                            <option key={id} value={id}>
                              {track(id)}
                            </option>
                          ))}
                        </select>
                      )}
                      <input
                        type="search"
                        aria-label="查找剧情节点"
                        placeholder="查场次、人物、地点…"
                        value={filter}
                        onChange={(e) => changeFilter(search, e.target.value)}
                      />
                      {list.length > 0 && <SceneIndex {...{ list, times, beat, selectBeat, marked }} />}
                    </aside>
                    {beat ? (
                      <ScriptAnchor
                        key={scope}
                        container={container}
                        revision={JSON.stringify([
                          data.liveDraft?.task,
                          data.liveDraft?.step,
                          draft?.step,
                          data.liveDraft?.proposal,
                          hidden
                        ])}
                      >
                        <ReadingStream
                          items={list}
                          memory={memory}
                          scope={scope}
                          current={beat.id}
                          jump={jump}
                          onRead={missingTarget ? undefined : readBeat}
                        >
                          {(b, n) => {
                            const mark = marked.get(b.id)
                            const common = {
                              memory,
                              current: b === beat,
                              continuation: continues(b, list[n - 1]),
                              ordinal: n + 1,
                              at: times.get(b.id)
                            }
                            if (mark) {
                              const removed = mark.change === '移除'
                              return (
                                <Evidence
                                  {...common}
                                  beat={removed ? index.inspect(b) : b}
                                  directory={removed ? directory : draftDirectory}
                                  index={removed ? index : undefined}
                                  draft={{ ...mark, state, step: draft.step }}
                                  original={
                                    mark.original && {
                                      beat: index.inspect(mark.original.beat),
                                      at: mark.original.at,
                                      index,
                                      directory
                                    }
                                  }
                                />
                              )
                            }
                            return (
                              <Evidence
                                {...common}
                                beat={index.inspect(b)}
                                manuscript={manuscriptLink(b)}
                                cite={!!base && !missingTarget && !busy ? cite : undefined}
                                visitWork={(work, unit, beat) => visit({ work, unit, beat })}
                                {...{ directory, index, open, showEvent, onStep, follow, go }}
                              />
                            )
                          }}
                        </ReadingStream>
                      </ScriptAnchor>
                    ) : (
                      <p role="status">没有匹配的场次。请更换关键词或故事线。</p>
                    )}
                  </div>
                ) : (
                  <div className="dwScriptStart">
                    <h3>从世界剧本开始</h3>
                    <p>
                      在对话中说“写一场渡口交锋，按顺序写动作、对白和反应，暂不写小说”。采纳后可连续阅读，展开场记查人物和事件。
                    </p>
                  </div>
                )}
                <Coverage
                  items={coverage}
                  {...{ p, index, base, memory, cite, showEvent, busy, save, openPassage, visit }}
                />
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function SceneRevision({ before, w, u, old, p, prior, index, assessment }) {
  const [compare, expand] = useState(false)
  const [whole, readAll] = useState(false)
  const rows = readableBlocks(p, w, u)
  const previous = old?.result ? readableBlocks(prior, before, old) : []
  const edits =
    old?.result && w.module === 'storyboard'
      ? changes(
          previous.flatMap((b) => (b.shot ? [{ id: b.shot.id, row: b }] : [])),
          rows.flatMap((b) => (b.shot ? [{ id: b.shot.id, row: b }] : []))
        )
      : []
  // A retime or a move affects later cuts. Only isolate a shot when every
  // position and frame range is stable and every other shot is unchanged.
  const moved =
    previous.length > 0 &&
    w.module === 'storyboard' &&
    (previous.length !== rows.length || previous.some((b, i) => b.shot?.id !== rows[i]?.shot?.id))
  const focused =
    edits.length === 1 &&
    edits[0].before &&
    edits[0].after &&
    !moved &&
    previous.every((b, i) => b.seconds === rows[i].seconds && !!b.shot) &&
    old.spec?.fps === u.spec?.fps &&
    !assessment.byUnit.has(u.id)
      ? edits[0]
      : null
  const fields = focused ? blockChanges(focused.before.row, focused.after.row) : []
  const from = fields.length === 1 && fields[0][1](focused.before.row)
  const to = fields.length === 1 && fields[0][1](focused.after.row)
  return (
    <>
      {focused && (
        <div className="dwShotChange">
          <strong>
            {focused.id}　改动{fields.map(([label]) => label).join('、')}
          </strong>
          <small>本场镜序与时长不变{rows.length > 1 && ' · 其余 ' + (rows.length - 1) + ' 镜未改动'}</small>
          {typeof from === 'string' && typeof to === 'string' && from.length + to.length <= 180 && (
            <div className="dwTakeCompare">
              <span>
                原{fields[0][0]}　{from}
              </span>
              <span>
                新{fields[0][0]}　{to}
              </span>
            </div>
          )}
        </div>
      )}
      {moved && <p>镜序或镜头数量有变化，请核对前后镜的起止与衔接。</p>}
      <SceneBody {...{ p, w, u, index, assessment }} selected={focused?.id} />
      {focused && rows.length > 1 && (
        <details onToggle={(e) => readAll(e.currentTarget.open)}>
          <summary>通读本场 · {rows.length} 镜</summary>
          {whole && <WorkText work={w} unit={u} rows={rows} />}
        </details>
      )}
      <ActionMap u={u} selected={focused?.id} />
      {old?.result && (
        <details onToggle={(e) => expand(e.currentTarget.open)}>
          <summary>
            对照原稿
            {edits.length > 0 &&
              ' · ' +
                edits
                  .slice(0, 4)
                  .map((s) => (!s.before ? '新增 ' : !s.after ? '移除 ' : '改动 ') + s.id)
                  .join('、')}
            {edits.length > 4 && ' 等 ' + edits.length + ' 镜'}
          </summary>
          {compare && <WorkText work={before} unit={old} rows={previous} selected={focused?.id} />}
        </details>
      )}
      <Plan {...{ p, w, u, index }} />
    </>
  )
}

function ChangedUnit({ before, w, u, old, p, prior, index, assessment, first }) {
  const [show, expand] = useState(first)
  return (
    <details open={show} onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>
        {sceneName(u, index)}　·　{u.result ? '核对稿件' : '核对场次计划'}
      </summary>
      {show && <SceneRevision {...{ before, w, u, old, p, prior, index, assessment }} />}
    </details>
  )
}

function ChangedWork({ before, w, p, prior, index }) {
  const report = assessDelivery(w)
  const units = changes(before?.units ?? [], w.units)
  return (
    <div className="dwChangedWork">
      <h3>
        {w.title} · {medium(w.module)}
      </h3>
      <small>{workSummary(w, report)}</small>
      <ReaderChange work={w.id} reader={readerChange(prior, p, w.id)} />
      {report.remaining.length > 0 && (
        <p className="dwMissing">
          待补场次　
          {report.remaining
            .slice(0, 8)
            .map((u) => sceneName(u, index))
            .join('、')}
          {report.remaining.length > 8 && '…'}
        </p>
      )}
      {before && before.units.map((u) => u.id).join('\n') !== w.units.map((u) => u.id).join('\n') && (
        <p>
          <b>本作顺序</b>
          {w.units.map((u) => sceneName(u, index)).join(' → ')}
        </p>
      )}
      {units.map(({ id, before: old, after: u }, i) =>
        u ? (
          <ChangedUnit
            key={id}
            {...{ before, w, u, old, p, prior, index }}
            assessment={report}
            first={i === 0}
          />
        ) : (
          <p key={id}>移除场次　{id}</p>
        )
      )}
      {before?.style?.version !== w.style?.version && (
        <div className="dwProof">
          {before?.style && <small>原文风　{before.style.guide}</small>}
          <p>{w.style?.guide ?? '恢复默认文风'}</p>
          <StyleNotes work={w} p={p} />
        </div>
      )}
      {['screenplay', 'storyboard'].includes(w.module) && !!report.written && (
        <small>请复核动作能否表演、道具和视线是否接续，以及末态是否符合要求。</small>
      )}
    </div>
  )
}

export function ProductionReview({ proposal, diff }) {
  if (!diff.production.length) return null
  const prior = proposal.baseline.project,
    p = proposal.project
  const beats = changes(prior.beats ?? [], p.beats ?? [])
  const works = changes(prior.works ?? [], p.works ?? [])
  const index = scriptIndex(proposal)
  const oldIndex = beats.some((b) => b.before?.history) && scriptIndex(proposal.baseline)
  const directory = beats.length && readingDirectory(p, index)
  const previous = oldIndex && readingDirectory(prior, oldIndex)
  const decisions = changes(
    (prior.scriptDecisions ?? []).map((d) => ({ ...d, id: d.event })),
    (p.scriptDecisions ?? []).map((d) => ({ ...d, id: d.event }))
  )
  const onlyNodes = !diff.production.some((d) => d.work)
  return (
    <section className="dwProduction" aria-label="审阅剧本和作品">
      <header>
        <strong>{onlyNodes ? '剧情节点' : '作品审阅'}</strong>
        <small>
          {beats.length > 0 && '剧情节点 ' + beats.length + (works.length ? '　·　' : '')}
          {!!works.length && '作品 ' + works.length}
          {diff.fields.length === 1 && diff.fields[0] === 'works' && '　·　原手稿段落与世界事件不变'}
        </small>
      </header>
      <ProductionDiff
        proposal={proposal}
        rows={diff.production.filter(
          (d) =>
            d.work && (d.kind !== 'unit' || d.from || d.removal || d.publication || d.row || !works.length)
        )}
      />
      <div className={'dwProdSplit' + (!beats.length || onlyNodes ? ' dwNodeReader' : '')}>
        {!!works.length && (
          <div>
            {works.map(({ id, before, after: w }) =>
              w ? (
                <ChangedWork key={id} {...{ before, w, p, prior, index }} />
              ) : (
                <p key={id}>移除作品　{before.title}</p>
              )
            )}
          </div>
        )}
        {!!(beats.length || decisions.length) && (
          <div className="dwProdAside">
            {onlyNodes && !diff.fields.includes('passages') && <p>本次更新世界剧本，作品内容保持原样。</p>}
            {decisions.map(({ id, after }) => (
              <p key={id}>
                补建 · {id}　
                {after
                  ? { deferred: '暂缓', archived: '归档', uncertain: '存疑' }[after.status] +
                    ' · ' +
                    after.reason
                  : '已解除标记'}
              </p>
            ))}
            {beats.map(({ id, before, after }) => (
              <details key={id} open={onlyNodes && beats.length === 1}>
                <summary>
                  剧情节点 · {title(after ?? before)} · {after ? index.inspect(after).state : '移除'}
                </summary>
                {before && <p>原选择　{before.choice}</p>}
                {before?.story && before.story !== after?.story && <p>原剧本　{before.story}</p>}
                {before?.history && (
                  <details>
                    <summary>查看原现场</summary>
                    <HistoryScene beat={before} index={oldIndex} directory={previous} />
                  </details>
                )}
                {after && <Evidence beat={index.inspect(after)} {...{ directory, index }} />}
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
