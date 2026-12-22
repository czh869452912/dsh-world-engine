import { ReferenceButton } from './ReferenceButton.jsx'
import { occupations } from '../engine/occupation.ts'
import { inspectWork } from '../engine/work.ts'
import React from 'react'
import { usePageState } from './usePagePosition.js'

function clueHint(q, c) {
  if (q.state === '待复核') return '核对原文与揭晓顺序'
  if (q.state === '已回收') return '已回收'
  if (c.missing) return '还缺 ' + c.missing + ' 条证据'
  if (c.next) return '证据已齐 · 下一段进入回收期'
  if (c.remaining) return '还需 ' + c.remaining + ' 段进入回收期'
  return '已满足回收条件'
}

export function Pulse({ data, go, open, showEvent, memory }) {
  const [expanded, toggle] = usePageState(memory, 'pulse', false)
  const { pulse, panels, head } = data
  if (!pulse) return null
  const changed = new Set(pulse.changed)
  const events = new Map(head.events.map((e) => [e.id, e.fragment?.title ?? e.id]))
  const threads = panels
    .filter((p) => p.placement === 'attention')
    .flatMap((p) => (p.rows ?? []).map((r) => ({ ...r, panel: p.id })))
    .sort((a, b) => Number(changed.has(b.event)) - Number(changed.has(a.event)))
  const clues = pulse.clues
    .filter((c) => head.review.promises[c.index].state !== '已回收')
    .sort(
      (a, b) =>
        a.priority - b.priority || head.project.promises[a.index].due - head.project.promises[b.index].due
    )
  const busy = occupations(head.events, head.through).sort((a, b) => a.occupation.until - b.occupation.until)
  const failed = new Map(head.events.filter((e) => e.routine && e.status === 'failed').map((e) => [e.id, e]))
  const schedules = (panels.find((p) => p.id === 'routines')?.rows ?? []).filter((r) => failed.has(r.event))
  const gaps = panels.find((p) => p.id === 'gaps')?.rows ?? []
  const groups = [gaps, threads, pulse.trust, clues, busy, schedules]
  const count = groups.reduce((n, g) => n + g.length, 0)
  if (!count) return null
  const extra = count - groups.filter((g) => g.length).length
  const visible = (rows) => (expanded ? rows : rows.slice(0, 1))
  return (
    <div className="dwBlock dwPulse">
      <div className="dwFlex">
        <strong>世界动向</strong>
        <small>作者视角 · {head.base ? 'v' + head.base + ' → v' + (head.base + 1) : '首版'}</small>
      </div>
      {visible(gaps).map((row) => (
        <button
          className="dwItem dwGap"
          key={row.ref}
          data-return-key={row.ref}
          onClick={() => open(row.ref)}
        >
          <em>认知差异</em>
          <span>
            {row.title}
            <small>{row.detail}</small>
          </span>
          <b>›</b>
        </button>
      ))}
      {visible(threads).map((r, i) => (
        <button
          key={'thread' + i}
          className="dwItem"
          onClick={() => (r.event ? showEvent(r.event) : go(r.panel))}
        >
          <em>{changed.has(r.event) ? '推进' : '暗线'}</em>
          <span>
            {r.title}
            <small>{r.detail}</small>
          </span>
          <b>›</b>
        </button>
      ))}
      {visible(pulse.trust).map(({ actor, person, from, to, sources }, i) => (
        <div className="dwShift" key={'shift' + i}>
          <button className="dwItem" onClick={() => open('character:' + actor)}>
            <em>信任</em>
            <span>
              {actor} 对 {person}
              <small>
                {head.base ? '相比上一版' : '截至当前'} · {from} → {to}
              </small>
            </span>
            <strong className={to > from ? 'gain' : 'loss'}>
              {to > from ? '+' : ''}
              {to - from}
            </strong>
          </button>
          {sources.length === 0 ? (
            <small>旧版信任依据已撤回或尚未送达</small>
          ) : (
            <div className="dwSources">
              {sources.slice(0, 1).map(({ event, at }) => (
                <button key={event} onClick={() => showEvent(event)}>
                  T{at} 送达 · {events.get(event)} ↗
                </button>
              ))}
              {sources.length > 1 && (
                <details>
                  <summary>另有 {sources.length - 1} 条消息</summary>
                  {sources.slice(1).map(({ event, at }) => (
                    <button key={event} onClick={() => showEvent(event)}>
                      T{at} 送达 · {events.get(event)} ↗
                    </button>
                  ))}
                </details>
              )}
            </div>
          )}
        </div>
      ))}
      {visible(clues).map((c) => {
        const q = head.review.promises[c.index]
        return (
          <button
            key={'clue' + c.index}
            className="dwItem dwClue"
            data-return-key={'promise:' + c.index}
            onClick={() => go('promises', String(c.index))}
          >
            <em>{q.overdue ? '到期' : '伏笔'}</em>
            <span>
              {q.title}
              <small>
                {q.state === '待复核' ? '待复核 · ' : ''}
                {clueHint(q, c)}
              </small>
            </span>
            <b>›</b>
          </button>
        )
      })}
      {visible(schedules).map((row) => (
        <button key={row.event} className="dwItem dwSchedule" onClick={() => showEvent(row.event)}>
          <em>日程</em>
          <span>
            {row.title}
            <small>{row.detail}</small>
          </span>
          <b>›</b>
        </button>
      ))}
      {visible(busy).map((e) => {
        const { until, resources } = e.occupation
        const elapsed = head.through - e.at
        const used = Object.entries(e.spent ?? {}).map(([k, n]) => k + ' −' + n)
        return (
          <button key={e.id} className="dwItem dwBusy" onClick={() => showEvent(e.id)}>
            <em>{until === head.through ? '收尾' : '占用'}</em>
            <span>
              {e.fragment?.detail ?? e.actor}
              <small>{[...resources.filter((k) => !k.startsWith('位置/')), ...used].join(' · ')}</small>
              <progress aria-label={e.actor + '的行动进度'} value={elapsed} max={until - e.at} />
              <small className="dwFlex">
                <span>T{e.at} 开始</span>
                <span>T{until + 1} 可用</span>
              </small>
            </span>
            <b>›</b>
          </button>
        )
      })}
      {extra > 0 && (
        <button className="dwExpand" aria-expanded={expanded} onClick={() => toggle(!expanded)}>
          {expanded ? '收起' : '展开其余 ' + extra + ' 项'}
        </button>
      )}
    </div>
  )
}

export function Clues({ data, object, openPassage, ask }) {
  const { head, pulse } = data,
    p = head.project
  const clues = [...pulse.clues].sort((a, b) => a.priority - b.priority)
  const [checked, mark] = React.useState(() => {
    const initial = clues.find((c) => String(c.index) === object) ?? (clues.length === 1 ? clues[0] : null)
    return initial ? [initial.index] : []
  })
  if (!clues.length)
    return (
      <div className="dwEmpty">
        <strong>尚未埋设伏笔。</strong>
        <p>在对话里指定铺垫原句和回收时机，采纳后即可在这里核对。</p>
      </div>
    )
  return (
    <>
      <div className="dwFlex">
        <small>{checked.length ? '已选 ' + checked.length + ' 条' : '选择要讨论的伏笔'}　·　最多 8 条</small>
        <ReferenceButton
          ask={ask}
          disabled={!checked.length}
          label="伏笔"
          title={checked.map((i) => head.review.promises[i].title).join('、')}
          refs={checked.map((i) => 'promise:' + (p.promises[i].id ?? '@' + i))}
          guidance="用 world_read({line,base,refs}) 核对伏笔与原句。批量修改前说明范围和冲突，合并为一稿。"
        />
      </div>
      {clues.map((c) => {
        const r = p.promises[c.index],
          q = head.review.promises[c.index]
        const anchors = [r.seed, ...r.evidence, ...(r.payoff ? [r.payoff] : [])]
        const positions = [c.seed, ...c.evidence, c.payoff]
        return (
          <section key={c.index} className="dwCheck" data-selected={String(c.index) === object}>
            <div className="dwFlex">
              <label>
                <input
                  type="checkbox"
                  checked={checked.includes(c.index)}
                  disabled={checked.length === 8 && !checked.includes(c.index)}
                  onChange={(e) =>
                    mark(e.target.checked ? [...checked, c.index] : checked.filter((i) => i !== c.index))
                  }
                />
                <strong>{q.title}</strong>
              </label>
              <span>{q.state}</span>
            </div>
            <p>
              第 {r.earliest} – {r.due} 段 · {q.overdue ? '已到期 · ' : ''}
              {clueHint(q, c)}
            </p>
            <small>
              有效证据 {c.evidence.filter((n) => n > 0).length} / {c.evidence.length}　手稿共{' '}
              {p.passages.length} 段
            </small>
            {anchors.map((a, j) => {
              const n = positions[j],
                target = a ? p.passages.findIndex((v) => v.id === a.passage) : -1
              const role = j === 0 ? '铺垫' : j > r.evidence.length ? '兑现' : '证据 ' + j
              return (
                <button
                  className="dwItem"
                  key={j}
                  disabled={target < 0}
                  data-return-key={'clue:' + c.index + ':' + j}
                  onClick={() => openPassage(target)}
                >
                  <em>{role}</em>
                  <span>
                    {a?.quote || '尚未指定'}
                    <small>
                      {n > 0
                        ? '第 ' + n + ' 段'
                        : n < 0
                          ? target < 0
                            ? '原段落已移除'
                            : '原句或事件需复核'
                          : '等待补充'}
                    </small>
                  </span>
                  {target >= 0 && <b>›</b>}
                </button>
              )
            })}
          </section>
        )
      })}
    </>
  )
}

export function ClueWarnings({ proposal }) {
  if (!proposal.review.promises.some((q) => q.state === '待复核')) return null
  const { project: p } = proposal
  const { checks } = inspectWork({ ...p, id: p.world }, { ...proposal, world: p.world, branch: p.branch })
  return (
    <aside className="dwWarnings">
      <strong>采纳前请核对伏笔</strong>
      {checks.map(({ index, seed, evidence, payoff }) => {
        const q = p.promises[index]
        if (proposal.review.promises[index].state !== '待复核') return null
        const broken = [seed, ...evidence, payoff].flatMap((pos, i) => {
          if (pos >= 0) return []
          const role = i === 0 ? '铺垫' : i > evidence.length ? '兑现' : '证据 ' + i
          const anchor = [q.seed, ...q.evidence, q.payoff][i]
          return [role + '「' + anchor.quote + '」']
        })
        return (
          <p key={index}>
            {q.question} ·{' '}
            {broken.length
              ? broken.join('、') + ' 的段落版本、原句或事件依据已变化。'
              : '请核对揭晓顺序及最早回收段落。'}
          </p>
        )
      })}
    </aside>
  )
}
