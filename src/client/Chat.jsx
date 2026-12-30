import { Chronology, Insertion, SceneMark } from './Chronology.jsx'
import { ProductionDiff, ReaderChange } from './ProductionDiff.jsx'
import { DeliveryChanges } from './DeliveryChanges.jsx'
import React, { useEffect, useState } from 'react'
import { useAppearance } from './Observatory.jsx'
import { PlannedActions } from './PlannedActions.jsx'
import { requestRevision, ReviewButtons, ReviewNote, ReviewRecord } from './DraftActions.jsx'
import { useReviewNote } from './useReviewNote.js'
import { describeCall, outcome } from './progress.js'
import { resultOf } from './turn.js'
import { Worldlines } from './Worldlines.jsx'
import { SettingChanges } from './SettingChanges.jsx'
import { Movement } from './Movement.jsx'
import { Revisions } from './Revisions.jsx'

const status = {
  blocked: '需要修订',
  pending: '等待审阅',
  validated: '校验通过',
  accepted: '已采纳',
  rejected: '已退回',
  stale: '基线过期'
}

function describe(v) {
  if (!v) return '已完成'
  if (v.paths?.length) return v.paths.length + ' 条候选路径'
  if (v.status && status[v.status])
    return [
      v.objective,
      v.status === 'validated' && v.acceptance?.checked === 0 ? '仅结构通过' : status[v.status]
    ]
      .filter(Boolean)
      .join(' · ')
  if (v.results) return v.results.length + ' 项资料'
  if (v.timeline) return '至 T' + v.until + ' · ' + v.timeline.length + ' 个事件'
  if (v.world) return v.world + (v.base ? ' · v' + v.base : '')
  if (v.next && v.base === 0) return '从新故事开始'
  if (v.events) return v.events.length + ' 个事件'
  if (v.observations) return v.observations.length + ' 条观察'
  if (v.passage) return v.passage.chapter || '已读取段落'
  return '已完成'
}

export function ToolRow({ label, tool, phase, block, inspect, openWorld, ActiveEdit, sessionId }) {
  const done = phase === 'result'
  const error = done && block.isError
  const value = done && !error ? resultOf(block) : null
  const title = describeCall(tool, block?.call?.argsRaw ?? block?.argsRaw) || label
  const summary =
    done &&
    (error ||
      ['world_edit', 'world_query', 'world_simulate', 'world_submit'].includes(tool) ||
      (tool === 'world_read' && (value?.passage || value?.mind || value?.results || value?.preflightReport)))
      ? outcome(tool, block, value).detail
      : null
  const request = tool === 'world_submit' && value?.request
  const paths = tool === 'world_simulate' && value?.paths?.length > 0
  return (
    <div className="dwTool" data-state={!done ? 'running' : error ? 'error' : 'done'}>
      <div className="dwStep">
        <span>{title}</span>
        <span title={summary || undefined}>{!done ? '进行中…' : summary || describe(value)}</span>
        {request && <button onClick={() => openWorld(request)}>查看送审稿</button>}
        {inspect && (
          <button aria-label={label + ' · 查看轨迹'} title="查看轨迹" onClick={inspect}>
            轨迹
          </button>
        )}
      </div>
      {tool === 'world_edit' && value?.draft && <ActiveEdit sessionId={sessionId} receipt={value.draft} />}
      {paths && (
        <div className="dwe dwTrial">
          <Worldlines report={value} save={openWorld} />
        </div>
      )}
    </div>
  )
}

const fields = {
  beats: '剧情节点',
  scriptDecisions: '补建核对',
  works: '作品与文风',
  entities: '人物与地点',
  domains: '世界属性',
  actions: '行动',
  goals: '目标',
  rules: '规则',
  promises: '伏笔',
  assets: '素材',
  storyAnchors: '故事锚点',
  gates: '长期规则',
  claims: '陈述与证据',
  extensions: '扩展设定',
  world: '书名',
  branch: '世界线'
}
export function Submission({ receipt, sessionId, send, openWorld, subscribe, ask, refresh, reviewScope }) {
  const mode = useAppearance()
  const [card, set] = useState(null)
  const [busy, saving] = useState(false)
  const [error, fail] = useState('')
  const [retry, reload] = useState(0)
  const [expanded, expand] = useState(false)
  const [feedback, writeFeedback] = useReviewNote(reviewScope, card?.book, card?.request)
  const [confirmed, confirm] = useState(null)
  useEffect(() => {
    let revision = 0
    let lastBook,
      settled = false
    const load = async (summary) => {
      if (settled && summary.book === lastBook) return
      lastBook = summary.book
      const start = ++revision
      try {
        const item = await send(sessionId, { op: 'card', call: receipt.call, request: receipt.request })
        if (start === revision) {
          settled = item.status === 'accepted' || (item.status === 'rejected' && !item.revision)
          set(item)
        }
      } catch (e) {
        if (start === revision) fail(String(e))
      }
    }
    const stop = subscribe(sessionId, load)
    return () => {
      revision++
      stop()
    }
  }, [sessionId, receipt.call, retry])
  const decide = async (approve, revision) => {
    if (busy) return
    saving(true)
    fail('')
    let returned = false
    try {
      const action = (a) => send(sessionId, { ...a, book: card.book })
      if (card.status === 'pending') {
        const result = await action({
          op: 'decide',
          request: card.request,
          call: receipt.call,
          approve,
          note: feedback,
          confirmLocks: confirmed === card.request,
          revise: revision && { task: revision.task, step: revision.step }
        })
        returned = !approve
        writeFeedback('')
        set({ ...card, ...result, revision: approve ? undefined : card.revision })
        refresh(sessionId)
      }
      if (revision)
        await requestRevision(
          { ...revision, status: 'rejected', request: card.request },
          (item) => ask(item, card.book, card.current),
          action
        )
    } catch (e) {
      fail((returned ? '已退回，可重新引用。' : '') + String(e))
      reload((n) => n + 1)
    } finally {
      saving(false)
    }
  }
  if (!card)
    return error ? (
      <div role="alert">
        {error}{' '}
        <button
          onClick={() => {
            fail('')
            reload(retry + 1)
          }}
        >
          重新读取
        </button>
      </div>
    ) : null
  if (card.unavailable) return <small>此稿不在当前会话的世界线上，请切回原世界线查看。</small>
  const pending = card.status === 'pending'
  const stale = pending && card.base !== card.current
  const { passages, events, clues } = card
  const chapter =
    new Set(passages.map((p) => p.after?.chapter || p.before?.chapter)).size === 1
      ? passages[0]?.after?.chapter || passages[0]?.before?.chapter
      : undefined
  const description = card.fields
    .filter(
      (f) =>
        !['entities', 'domains', 'rules', 'goals', 'storyAnchors', 'promises'].includes(f) &&
        !(card.production && ['beats', 'works'].includes(f)) &&
        (f !== 'actions' || !events.length)
    )
    .map((f) => fields[f])
    .filter(Boolean)
    .join('、')
  const chars = passages.reduce((n, p) => n + (p.after?.text.length ?? 0) + (p.before?.text.length ?? 0), 0)
  const removed = passages.filter((p) => !p.after).length
  const rewritten = passages.filter((p) => p.before && p.after && p.before.text !== p.after.text).length
  const relinked = passages.filter((p) => p.relink).length
  const added = passages.filter((p) => !p.before).length
  const long = chars > 450 || passages.length > 5
  const plain = passages.every((p) => !p.before)
  const starts = new Map(card.timeline?.insertion && card.timeline.groups.map((g) => [g.first, g]))
  const accepted = card.status === 'accepted'
  return (
    <article className="dwSubmission" aria-label="对话审阅" data-status={card.status} data-mode={mode}>
      <header>
        <span>
          {card.world} · {card.branch}
        </span>
        <strong role="status">
          {stale ? '版本已更新' : status[card.status]}
          {accepted && ' · v' + (card.base + 1)}
        </strong>
      </header>
      <h3>{chapter || card.label}</h3>
      {chapter && card.label !== chapter && card.label !== '创作草稿' && <small>{card.label}</small>}
      <Insertion timeline={card.timeline} through={card.from === card.to ? card.to : undefined} />
      {card.moved > 0 && <small>手稿段序变化 · {card.moved} 段，请在详情中核对。</small>}
      {card.production && (
        <div className="dwProof">
          <strong>{card.production.works.length ? '作品变更' : '剧情节点'}</strong>
          {card.production.beats.map((b) => (
            <details key={b.id} className="dwScriptChange">
              <summary>
                剧本 · {b.title ?? b.id} · {b.state}
                {b.history && ' · ' + b.history.state}
              </summary>
              {b.threads?.length > 0 && <small>{b.threads.join(' / ')}</small>}
              {b.story && <p>{b.story}</p>}
              {b.history?.gaps?.map((gap, i) => (
                <small key={i}>{gap}</small>
              ))}
              {b.intent && <small>意图 · {b.intent}</small>}
              {b.choice && b.choice !== b.story && <small>选择 · {b.choice}</small>}
              {b.stakes && <small>未决 · {b.stakes}</small>}
              {b.sources?.map((s) => (
                <div key={s.id}>
                  {s.at != null && 'T' + s.at + ' · '}
                  {{
                    success: '成功',
                    failed: '受阻',
                    expired: '过期',
                    planned: '尚未发生',
                    waiting: '等待条件'
                  }[s.status] ?? '待核对'}
                  {s.effect && ' · ' + s.effect}
                </div>
              ))}
            </details>
          ))}
          {card.production.omitted?.beats > 0 && (
            <small>另有 {card.production.omitted.beats} 个节点，请在详情中核对。</small>
          )}
          {card.production.works.map((w) => (
            <div key={w.id}>
              {w.title} · {w.module ? w.written + '/' + w.total + ' 场已写' : '移除'}
              {w.shots > 0 && ' · ' + w.shots + ' 镜'}
              {w.seconds !== undefined && ' · ' + w.seconds + ' 秒'}
              <ReaderChange work={w.id} reader={w.reader} />
            </div>
          ))}
          {card.production.omitted?.works > 0 && (
            <small>另有 {card.production.omitted.works} 部作品，请在详情中核对。</small>
          )}
          {card.production.omitted?.units > 0 && (
            <small>另有 {card.production.omitted.units} 场，请在详情中核对。</small>
          )}
          <ProductionDiff
            works={card.production.works}
            rows={card.production.diff?.changes}
            omitted={card.production.diff?.omitted}
            lossCount={card.production.diff?.losses}
          />
          {card.fields.length === 1 && card.fields[0] === 'works' && <small>原手稿段落与世界事件不变</small>}
          {!!(card.production.totalBeats || card.production.remaining) && (
            <small>
              {[
                card.production.totalBeats > 0 && card.production.totalBeats + ' 个节点有变动',
                card.production.remaining > 0 && '全作待补 ' + card.production.remaining + ' 场'
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
          )}
        </div>
      )}
      <Movement
        movement={card.movement}
        caption="提案变化"
        onObject={(ref, prior) =>
          openWorld({ book: card.book, review: card.request, preview: { ref, prior } })
        }
        onScene={(m) =>
          openWorld({
            book: card.book,
            review: card.request,
            preview: { id: m.id, after: !!m.after && (m.event || m.change !== '移除') }
          })
        }
      />
      {passages.length > 0 && (
        <>
          {!plain && (
            <small>
              {[
                added && '新增 ' + added + ' 段',
                rewritten && '改写 ' + rewritten + ' 段',
                relinked && '调整场景 ' + relinked + ' 段',
                removed && '删除 ' + removed + ' 段'
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
          )}
          {long && !expanded ? (
            <p className="dwExcerpt">
              {passages
                .filter((p) => p.after)
                .map((p) => p.after.text)
                .join(' ')
                .slice(0, 220)}
              {removed < passages.length ? '…' : '展开核对将要删除的段落'}
            </p>
          ) : plain ? (
            <div className="dwExcerpt">
              {passages.map(({ id, after }, i) => (
                <React.Fragment key={id}>
                  {i > 0 && after.chapter !== passages[i - 1].after.chapter && <h4>{after.chapter}</h4>}
                  <SceneMark group={starts.get(id)} />
                  <p>{after.text}</p>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <Revisions changes={passages} />
          )}
          {long && (
            <button className="dwExpandText" aria-expanded={expanded} onClick={() => expand(!expanded)}>
              {expanded
                ? '收起正文'
                : (card.timeline?.insertion ? '阅读本次新增 · ' : '阅读完整稿件 · ') +
                  passages.length +
                  ' 段'}
            </button>
          )}
        </>
      )}
      <Chronology timeline={card.timeline} />
      <SettingChanges compact rows={card.settings} movement={card.movement} />
      <ReviewRecord notes={card.reviewNotes} />
      {card.pause && <p>场外暂缓 · {card.pause}</p>}
      <PlannedActions items={card.planned} through={card.to} />
      <DeliveryChanges items={card.deliveries} />
      {clues.map((c) => (
        <details className="dwCluePath" key={c.id} open={pending && c.state === '已回收'}>
          <summary>
            伏笔 · {c.state}　{c.title}
          </summary>
          {[['铺垫', c.seed], ...(c.evidence ?? []).map((ref) => ['证据', ref]), ['回收', c.payoff]].map(
            ([label, ref], i) =>
              ref && (
                <div key={i}>
                  <b>{label}</b>
                  <span>
                    <small>
                      {ref.chapter} · 第 {ref.position} 段{ref.at != null && ' · T' + ref.at}
                    </small>
                    「{ref.quote}
                    {ref.truncated ? '…' : ''}」
                  </span>
                </div>
              )
          )}
          {c.state === '已回收' && <small>引文已核对，请确认正文回答了伏笔中的问题。</small>}
        </details>
      ))}
      <div className="dwConsequences">
        {events.length > 0 && (
          <details>
            <summary>
              {events.length} 个事件　T{card.from} → T{card.to}
            </summary>
            {events.map((e, i) => (
              <div key={i}>
                T{e.at} · {e.track && e.track + ' · '}
                {e.change} · {e.actor && e.actor + ' · '}
                {e.title}
                {e.outcome === 'failed' ? ' · 未成功' : e.outcome === 'expired' ? ' · 已过期' : ''}
                {e.detail && ' · ' + e.detail}
              </div>
            ))}
          </details>
        )}
        {description && <span>{description}</span>}
        {accepted && passages.some((p) => p.after) && (
          <button onClick={() => openWorld({ book: card.book, passage: passages.find((p) => p.after).id })}>
            {card.timeline?.insertion ? '读补写' : '在手稿中读'}
          </button>
        )}
        {accepted && card.timeline?.insertion?.anchors[0] && (
          <button
            onClick={() =>
              openWorld({ book: card.book, passage: card.timeline.insertion.anchors[0].passage })
            }
          >
            读原稿接点
          </button>
        )}
        {!pending && <button onClick={() => openWorld(card.request)}>查看详情</button>}
      </div>
      {card.feedback && <p>审核意见 · {card.feedback}</p>}
      {!pending && card.revision && (
        <button className="dwExpandText" disabled={busy} onClick={() => decide(false, card.revision)}>
          {busy ? '正在引用…' : '引用到对话修订'}
        </button>
      )}
      {!pending && error && <p role="alert">{error}</p>}
      {pending && (
        <>
          {stale && <p role="alert">正史已更新到 v{card.current}，请按新版修订。</p>}
          {card.stale > 0 && <p role="alert">{card.stale} 段正文依据失效，请先修订。</p>}
          {!!card.deliveryChecks?.length && (
            <button className="dwExpandText" disabled={busy} onClick={() => reload((n) => n + 1)}>
              重新核验交付条件
            </button>
          )}
          {card.deliveryChecks
            ?.filter((v) => !v.ok)
            .map((v, i) => (
              <p role="alert" key={i}>
                复验未通过 · {v.reason ?? v.check.kind}。请核对来源或退回修订。
              </p>
            ))}
          {card.blocked.length > 0 && <p role="alert">未满足锁定锚点 · {card.blocked.join('、')}</p>}
          {card.productionIssues?.map((issue, i) => (
            <p role="alert" key={i}>
              {[issue.beat, issue.work, issue.unit, issue.reason].filter(Boolean).join(' · ')}
            </p>
          ))}
          {!!card.gates?.length && (
            <details>
              <summary>本稿长期规则 · {card.gates.length}</summary>
              {card.gates.map((g) => <p key={g.id}>{g.title} · {g.kind}</p>)}
              <button onClick={() => openWorld(card.request)}>核对长期规则明细 ↗</button>
            </details>
          )}
          {card.locks.length > 0 && (
            <label>
              <input
                type="checkbox"
                checked={confirmed === card.request}
                disabled={busy}
                onChange={(e) => confirm(e.target.checked ? card.request : null)}
              />
              确认更改锁定条件 · {card.locks.join('、')}
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <ReviewNote {...{ feedback, writeFeedback }} deciding={busy} />
          <footer>
            <button onClick={() => openWorld(card.request)}>查看详情 ↗</button>
            <ReviewButtons
              decide={decide}
              deciding={busy}
              revision={ask && !stale && card.revision}
              blocked={
                stale ||
                card.stale > 0 ||
                card.blocked.length > 0 ||
                card.deliveryChecks?.some((v) => !v.ok) ||
                !!card.productionIssues?.length ||
                (card.locks.length > 0 && confirmed !== card.request)
              }
            />
          </footer>
        </>
      )}
    </article>
  )
}
