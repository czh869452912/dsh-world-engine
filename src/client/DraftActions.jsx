import { Research } from './Research.jsx'
import { Insertion, Chronology } from './Chronology.jsx'
import { perspectiveNames } from '../project/preferences.ts'
import { reference } from './composer.js'
import React, { useState } from 'react'
import { Revisions } from './Revisions.jsx'
import { DraftMaterials } from './WritingPreview.jsx'
import { perception } from './characters.js'

export async function requestRevision({ task, step, head, status, request }, ask, action) {
  const latest = await action({ op: 'task', task, step })
  if (!latest) return
  if (latest.acceptance?.readOnly) throw Error(latest.acceptance.guidance)
  if (
    latest.latestStep ||
    latest.readOnly ||
    latest.paused ||
    latest.status !== status ||
    latest.head !== head ||
    (request && latest.request !== request) ||
    !['rejected', 'blocked', 'validated', 'stale'].includes(status)
  )
    throw Error('草稿已变化，请刷新后再继续。')
  if (status === 'stale') {
    await ask(
      reference(
        '迁移过期草稿',
        latest.objective + ' · 第 ' + step + ' 步',
        { draft: task + '@' + step, previous: latest.base, head },
        '先用 world_read({draft}) 核对旧稿和验收条件，再用 world_read({since:previous}) 查看正史变化。若基线或稿件再次变化，先告知作者。按本轮授权用 world_edit({draft,base:head,rebase:true,changes:[]}) 迁移为新稿。冲突时先说明影响，待作者选择。保留原稿，不送审。'
      )
    )
    return true
  }
  await ask(
    reference(
      '修订草稿',
      latest.objective + ' · 第 ' + step + ' 步',
      { draft: task + '@' + step },
      (latest.validation?.journey
        ? '沿用本稿的 validation.journey，从未完成的目标继续，保留已完成的场和人物视角。'
        : '') +
        '先用 world_read({line,base,draft}) 核对原稿和作者意见。按本轮要求用 world_edit({draft,changes}) 直接修订这份草稿，保留无关内容，只在作者允许送审时继续。有 preflight 则先用 world_read({draft,preflight:true}) 复核，再用最新 draft 和复核结果一次 world_submit 重新送审。仅讨论时不改稿，版本已变时先告知作者。'
    )
  )
  return true
}

export function ReviewNote({ feedback, writeFeedback, deciding, feedbackBox }) {
  return (
    <details className="dwReviewNote">
      <summary>附上审核意见{feedback ? ' · ' + feedback.length + ' 字' : '（可选）'}</summary>
      <textarea
        ref={feedbackBox}
        aria-label="审核意见"
        placeholder="随采纳或退回记录在本稿中"
        rows={2}
        maxLength={1000}
        disabled={deciding}
        value={feedback}
        onChange={(e) => writeFeedback(e.target.value)}
      />
    </details>
  )
}

export function ReviewButtons({ decide, deciding, revision, blocked }) {
  return (
    <>
      {revision && (
        <button
          disabled={deciding}
          title="退回这版并引用原稿到对话。补充要求后由你发送。"
          onClick={() => decide(false, revision)}
        >
          退回并修订
        </button>
      )}
      <button className="dwReject" disabled={deciding} onClick={() => decide(false)}>
        仅退回
      </button>
      <button className="primary dwAccept" disabled={deciding || blocked} onClick={() => decide(true)}>
        采纳本稿
      </button>
    </>
  )
}

const topics = { offstage: '场外行动', relations: '关系与态度', effects: '事实与消息' }
export function ReviewRecord({ notes }) {
  if (!notes) return null
  const rows = Object.entries(topics).filter(([key]) => notes[key])
  return (
    <details className="dwReviewRecord">
      <summary>送审前复核 · {rows.length ? rows.length + ' 项说明' : '已核对变化'}</summary>
      {rows.length ? (
        rows.map(([key, label]) => (
          <p key={key}>
            <b>{label}</b>　{notes[key]}
          </p>
        ))
      ) : (
        <p>场外行动、关系和事实消息均有变化依据。</p>
      )}
    </details>
  )
}

function Preflight({ check, ticket, notes, setNotes, busy }) {
  return (
    <div className="dwProof dwPreflight">
      <strong>
        剧情复核　T{check.from} → T{check.to}
      </strong>
      <small>
        场外进展 {check.offstage} · 故事线进展 {check.progressed} · 关系变化 {check.relations} · 状态变化{' '}
        {check.effects} · 消息送达 {check.delivered}
      </small>
      {!!check.untimed && (
        <details>
          <summary>{check.untimed} 条关系未标明生效事件，请确认属于初始设定</summary>
          {check.details.untimed.map((r) => (
            <p key={r.id}>
              {r.source} → {r.target} · {r.label}
            </p>
          ))}
        </details>
      )}
      {!!check.recordOnly && <p>{check.recordOnly} 个事件未记录事实、关系或消息变化。</p>}
      {!!check.idle && (
        <p>
          待核对的故事线　{check.details.threads.map((t) => t.name).join('、')}
          {check.idle > check.details.threads.length ? ' 等' : ''}
        </p>
      )}
      {!!check.details.moments.length && (
        <details>
          <summary>哪些事件仅有记录</summary>
          {check.details.moments.map((e) => (
            <p key={e.id}>
              T{e.at}　{e.title}
            </p>
          ))}
        </details>
      )}
      {!!(
        check.details.outside.length ||
        check.details.goals.length ||
        check.details.signals.length ||
        check.details.promises.length
      ) && (
        <details>
          <summary>场外人物、待回应消息与伏笔</summary>
          {check.details.outside.map((e) => (
            <p key={e.id}>
              {e.name}
              {e.lastSeen != null ? ' · 上次出场 T' + e.lastSeen : ''}
              {e.goal ? ' · ' + e.goal : ''}
            </p>
          ))}
          {check.details.goals.map((g) => (
            <p key={g.id}>
              {g.name} · 目标 T{g.at}–T{g.until}　{g.target.join('、')}
            </p>
          ))}
          {check.details.signals.map((s, i) => (
            <p key={i}>
              T{s.basis.delivered}　{s.name} · {s.summary || s.basis.via}
            </p>
          ))}
          {check.details.promises.map((title, i) => (
            <p key={i}>可回收 · {title}</p>
          ))}
        </details>
      )}
      {!!(check.details.evidence.length || check.details.deliveries.length) && (
        <details>
          <summary>查看变化依据</summary>
          {check.details.evidence.map((e, i) => (
            <p key={i}>
              T{e.at}　{e.detail}
            </p>
          ))}
          {check.details.deliveries.map((m, i) => (
            <p key={i}>
              T{m.at}　{m.name} 收到 · {m.via}
            </p>
          ))}
        </details>
      )}
      {ticket && (
        <>
          {!!check.required.length && <p>如有遗漏，请引用到对话修订。未变的部分请分别说明本场依据。</p>}
          {check.required.map((key) => (
            <label key={key}>
              {topics[key]}
              <textarea
                disabled={busy}
                maxLength={500}
                value={notes[key] ?? ''}
                onChange={(e) => setNotes({ ...notes, [key]: e.target.value })}
                rows={2}
              />
            </label>
          ))}
        </>
      )}
    </div>
  )
}

function ConsequenceList({ report, action }) {
  const [list, show] = useState(null)
  const [loading, wait] = useState(false)
  const { task, step, consequences: summary } = report
  if (!summary?.samples?.length && !summary?.reviewed) return null
  const load = async (reviewed, offset = 0) => {
    wait(true)
    try {
      const result = await action({ op: 'taskConsequences', task, step, reviewed, offset })
      if (result) show({ ...result, reviewed })
    } finally {
      wait(false)
    }
  }
  const page = list?.page
  const status = list
    ? list.reviewed
      ? '已判断'
      : '待判断及前置状态变化，逐场列出'
    : summary.samples?.length
      ? '优先核对'
      : '当前没有待核对项'
  return (
    <details>
      <summary>
        剧情后果 · {summary.pending} 项待判断 · {summary.dependencies} 组前置变化 · {summary.reviewed ?? 0}{' '}
        项已判断
      </summary>
      <div className="dwManifest">
        {summary.samples?.length > 0 && (
          <button disabled={loading} aria-pressed={list?.reviewed === false} onClick={() => load(false)}>
            查看全部待核对项
          </button>
        )}
        {!!summary.reviewed && (
          <button disabled={loading} aria-pressed={!!list?.reviewed} onClick={() => load(true)}>
            查看已判断理由
          </button>
        )}
        <small role="status">{loading ? '读取中…' : status}</small>
        <ol key={String(list?.reviewed) + page?.offset} start={(page?.offset ?? 0) + 1}>
          {(list?.items ?? summary.samples ?? []).map((r, i) => (
            <li key={r.id ?? i}>
              <b>{r.name ?? r.ref}</b>　
              {[r.role, r.key, r.reason !== r.role && r.reason].filter(Boolean).join(' · ')}
              <small>{['T' + r.at, r.beat, r.step, r.event].filter(Boolean).join(' · ')}</small>
              {r.text && <div>“{r.text}”</div>}
              {r.recorded?.length > 0 && <small>本事件已改变（最多三项）　{r.recorded.join('、')}</small>}
              {r.prior && (
                <small>
                  事前状态　
                  {r.prior.key}　{r.previousValue !== undefined && String(r.previousValue ?? '未知') + ' → '}
                  {String(r.prior.value ?? '未知')}
                </small>
              )}
              {r.reviewed && <div>判断理由　{r.reviewed}</div>}
            </li>
          ))}
        </ol>
        {page && (
          <div className="dwFlex">
            <button
              disabled={loading || page.previous == null}
              onClick={() => load(list.reviewed, page.previous)}
            >
              上一页
            </button>
            <small>
              {page.offset + 1}–{page.offset + page.size} / {page.total}
            </small>
            <button disabled={loading || page.next == null} onClick={() => load(list.reviewed, page.next)}>
              下一页
            </button>
          </div>
        )}
        <small>核对提示不影响验收。需要修订时，可在对话中指定场次和对象。</small>
      </div>
    </details>
  )
}

const choices = {
  selected: '选择行动', wait: '先等一等', review: '请作者判断', unavailable: '未收到有效选择',
  conflict: '未能并入本稿', invalidated: '依据已变，需重新核对'
}
const outcome = { success: '成功', failed: '受阻', expired: '过期' }
function Offstage({ scan }) {
  if (
    !scan?.details ||
    (!scan.actions && !scan.affected && !scan.decisions && !scan.deliveries && !scan.nameReview && !scan.messageReview)
  ) return null
  return (
    <details className="dwJourneyReview dwOffstageReview">
      <summary>
        场外行动 {scan.actions} 项 · 影响主戏 {scan.affected} 项
        {scan.attention || scan.nameReview || scan.messageReview ? ' · 待核对' : ''}
      </summary>
      <small>
        T{scan.from} → T{scan.to}　自主尝试 {scan.autonomous} · 日程 {scan.routines} · 尚无明确回应 {scan.open}
      </small>
      {scan.details.choices.map((c, i) => (
        <div key={i}>
          <b>T{c.at} · {c.person}</b>
          <p>{c.label || choices[c.state]}{c.result && ' · ' + outcome[c.result]}</p>
        </div>
      ))}
      {scan.decisions?.more && (
        <p>{scan.decisions.limits?.join('、') || '有候选超出本次委派限额'}，请核对尚未回应的消息。</p>
      )}
      {scan.nameReview && (
        <p>
          核对称呼 {scan.nameReview.count} 处。引文和消息里有姓名依据吗？从代称改用姓名时，视角人物是怎么认出对方的？
        </p>
      )}
      {scan.details.names?.map((n, i) => (
        <div key={i}>
          {n.person} · {n.unit} 第 {n.row} 段
        </div>
      ))}
      {scan.nameReview?.count > 3 && <small>仅列最近三处，可请主会话查阅完整的场外记录。</small>}
      {scan.messageReview && (
        <p>核对口信 {scan.messageReview.count} 处。对白或手稿出现了场外原话，发话人或视角人物从何得知？</p>
      )}
      {scan.details.messages?.map((m, i) => (
        <div key={i}>
          {m.unit ? m.unit + ' 第 ' + m.row + ' 段' : '剧本 ' + m.beat + ' · ' + m.step}
        </div>
      ))}
      {scan.messageReview?.count > 3 && <small>仅列最近三处，可请主会话查阅完整的场外记录。</small>}
      {scan.details.recent.map((e, i) => (
        <div key={i}>
          <b>主戏 · T{e.at} · {e.title}</b>
          <p>{outcome[e.status]}</p>
        </div>
      ))}
      {!!scan.moreMain && <small>另有 {scan.moreMain} 项影响，可请主会话核对完整场外记录。</small>}
    </details>
  )
}

export function DraftActions({ report, ask, action, inspect, fail }) {
  const [busy, setBusy] = useState(false)
  const [selected, choose] = useState([])
  const { task, step, status, writing } = report
  const writable = !report.readOnly && !report.paused && !report.latestStep
  const follow = report.validation.follow
  const [check, setCheck] = useState(null)
  const [notes, setNotes] = useState({})
  const ticket = check?.preflight
  const resume = async (submit) => {
    if (busy) return
    setBusy(true)
    try {
      if (submit) {
        if (report.preflight && !ticket) {
          const checked = await action({ op: 'taskPreflight', task, step })
          if (checked) setCheck(checked)
          return
        }
        const sent = await action({ op: 'taskSubmit', task, step, preflight: ticket, ...notes })
        if (sent) await inspect(sent.request)
        return
      }
      if (!(await requestRevision(report, ask, action))) return
    } catch (error) {
      fail(String(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {writing && (
        <>
          <small>
            新增 {writing.added} 段 · 改写 {writing.revised} 段 · 移除 {writing.removed} 段
            {!!writing.relinked && ' · 调整场景 ' + writing.relinked + ' 段'}
          </small>
          <Insertion
            timeline={report.timeline}
            through={report.changes?.from === report.changes?.to ? report.changes?.to : undefined}
          />
          {report.passageChanges?.length > 0 && (
            <details>
              <summary>查看草稿正文</summary>
              <Chronology timeline={report.timeline} />
              <Revisions changes={report.passageChanges} timeline={report.timeline} />
            </details>
          )}
        </>
      )}
      {report.dialogueNotes?.map((n, i) => (
        <small key={i}>
          {n.work} · {n.scene} · 未听到对方对白的依据　{n.unheard}
        </small>
      ))}
      {report.historyChange && (
        <p>
          涉及 T{report.historyChange.through} 及之前的 {report.historyChange.count} 个事件。
        </p>
      )}
      {report.feedback && <p>作者意见 · {report.feedback}</p>}
      {report.followPause && <p>跟随暂停 · {report.followPause}</p>}
      <Offstage scan={report.offstage} />
      {report.validation.journey && (
        <details className="dwJourneyReview">
          <summary>
            推进目标 · {report.validation.journey.done} / {report.validation.journey.total}　明线{' '}
            {report.validation.journey.scenes} 场 · 支线 {report.validation.journey.sideScenes} 场
          </summary>
          {report.validation.journey.hold && <p>暂停 · {report.validation.journey.hold}</p>}
          {report.validation.journey.records.map((r, i) => (
            <div key={i}>
              <b>
                {r.beat ? '已完成' : i === report.validation.journey.done ? '当前' : '待推进'}　{r.goal}
              </b>
              {r.beat && (
                <p>
                  {r.change}
                  <br />
                  <small>
                    {report.journeyLabels?.[i] ? (
                      <>
                        T{report.journeyLabels[i].at} · {report.journeyLabels[i].scene} ·{' '}
                        {report.journeyLabels[i].actor}
                        {r.change !== report.journeyLabels[i].action && (
                          <>
                            <br />
                            {report.journeyLabels[i].action}
                          </>
                        )}
                      </>
                    ) : (
                      r.beat + ' / ' + r.step
                    )}
                  </small>
                </p>
              )}
              {r.parallel && <small>并行现场 · {report.journeyLabels?.[i]?.parallel ?? r.parallel}</small>}
              {r.wait && <small>场外暂缓 · {r.wait}</small>}
            </div>
          ))}
        </details>
      )}
      {follow && (
        <details className="dwJourneyReview">
          <summary>
            手稿跟随 · 已定位 {follow.total - follow.remaining} / {follow.total} 场
            {!!follow.reviews && ' · 来源待复核 ' + follow.reviews + ' 场'}
            {!!follow.backlog && ' · 旧场待补 ' + follow.backlog}
            {follow.volumes?.length > 1 && ' · ' + follow.volumes.length + ' 个视角'}
          </summary>
          {follow.blocked && <p>{follow.blocked}</p>}
          {follow.repair && (
            <p>
              待核对 · {report.followLabels?.find((v) => v.work === follow.work)?.title} ·{' '}
              {follow.scene?.title}
            </p>
          )}
          {!!report.research?.length && (
            <details className="dwPastResearch">
              <summary>独立视角取材 · {report.research.length} 场</summary>
              {report.research.map(({ volume, scene, info }, i) => (
                <Research key={i} title={volume + ' · ' + scene} info={info} />
              ))}
            </details>
          )}
          {report.viewReviews?.map((r, i) => (
            <p key={i}>
              {r.work} · {r.scene} · {r.action === 'refresh' ? '已核对来源，保留原文' : '已由原视角重新成稿'}
            </p>
          ))}
          {follow.volumes?.map((v) => {
            const card = report.followLabels?.find((c) => c.work === v.work)
            const speech = follow.speechReview?.find((s) => s.work === v.work)
            return (
              <div key={v.work}>
                <b>
                  {card?.title ?? perspectiveNames[v.view] ?? v.pov}
                  {card?.primary && ' · 主稿'}
                </b>
                <p>
                  {v.total - v.remaining} / {v.total} 场{v.backlog > 0 && ' · 待补 ' + v.backlog + ' 场'}
                  {v.isolated && ' · 独立写作'}
                </p>
                {speech && (
                  <small>本场有 {speech.count} 句原话未标明哪方说。请核对写手能否分清问答，有意留白可略过。</small>
                )}
              </div>
            )
          })}
          {!!(
            follow.checkPerceptions?.length ||
            follow.dialogueReview?.length ||
            follow.timeReview?.length
          ) && <p>写稿前请核对本场能感知的问答、动作回应和转场线索。</p>}
        </details>
      )}
      <ConsequenceList report={report} action={action} />
      {writable && report.preflight && status === 'validated' && (
        <Preflight check={check ?? report.preflight} {...{ ticket, notes, setNotes, busy }} />
      )}
      <ReviewRecord notes={report.review} />
      {report.requireScene && <small>本任务要求完整现场</small>}
      {report.validation.production?.map(({ work, unit, beat, reason }, i) => (
        <p key={i}>{[work, unit, beat, reason].filter(Boolean).join(' · ')}</p>
      ))}
      {writable && report.suggestions && (
        <div className="dwProof dwSuggestedQuotes">
          <strong>{report.suggestions.title} · 写稿者建议的引文</strong>
          <p>核对感知和成稿原句。确认后只把勾选项记入下一步草稿。直接修订或送审将略过这些建议。</p>
          {report.suggestions.rows.map(({ at, via, scope, source, link }, i) => (
            <label key={i}>
              <input
                type="checkbox"
                disabled={busy}
                checked={selected.includes(i)}
                onChange={(e) =>
                  choose(e.target.checked ? [...selected, i] : selected.filter((n) => n !== i))
                }
              />
              <span>
                <small>
                  T{at} · {perception[via] ?? perspectiveNames[scope]} · {source}
                </small>
                {link.shot ? '镜头 ' + link.shot : '第 ' + link.row + ' 行'} · “{link.quote}”
              </span>
            </label>
          ))}
          <button
            disabled={busy || selected.length === 0}
            onClick={async () => {
              setBusy(true)
              try {
                await action({ op: 'confirmQuotes', task, step, selected })
              } catch (error) {
                fail(String(error))
              } finally {
                setBusy(false)
              }
            }}
          >
            确认 {selected.length} 条引文并另存一步
          </button>
        </div>
      )}
      {writable && report.confirmation && (
        <div className="dwProof">
          <strong>复核后保留原稿</strong>
          <p>历史有调整，以下场次的结果、可见材料和原文一致。确认后将另存一步，供你再审。</p>
          {report.confirmation.changes?.map(({ id, title, fields }) => (
            <details key={id}>
              <summary>{title}</summary>
              {fields.map(({ label, before, after }) => (
                <div key={label}>
                  <b>{label}</b>
                  <p>原　{before}</p>
                  <p>现　{after}</p>
                </div>
              ))}
            </details>
          ))}
          <ul>
            {report.confirmation.units.map(({ work, unit, title, number }) => (
              <li key={JSON.stringify([work, unit])}>
                {title ?? work} · 第 {number} 场
              </li>
            ))}
          </ul>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await action({ op: 'reaffirmTask', task, step, token: report.confirmation.token })
              } finally {
                setBusy(false)
              }
            }}
          >
            确认 {report.confirmation.units.length} 场沿用原稿
          </button>
        </div>
      )}
      {!!report.confirmed?.length && <p>作者已确认沿用 {report.confirmed.length} 场原稿。</p>}
      <DraftMaterials {...{ report, action }} />
      <div className="line">
        {report.request && (
          <button data-return-key={'task:' + task} onClick={() => inspect(report.request)}>
            查看送审版本
          </button>
        )}
        {writable && status === 'validated' && (
          <button className="primary" disabled={busy} onClick={() => resume(true)}>
            {report.preflight && !ticket ? '复核剧情' : '送审此稿'}
          </button>
        )}
        {ask &&
          writable &&
          !report.acceptance?.readOnly &&
          ['rejected', 'blocked', 'validated', 'stale'].includes(status) && (
            <button disabled={busy} onClick={() => resume(false)}>
              {busy ? '正在引用…' : status === 'stale' ? '引用到对话迁移' : '引用到对话修订'}
            </button>
          )}
      </div>
      {status === 'stale' && writable && !report.acceptance?.readOnly && (
        <small>正史已更新。可让 Agent 对照新版迁移这份草稿，原稿和验收条件都会保留。</small>
      )}
    </>
  )
}
