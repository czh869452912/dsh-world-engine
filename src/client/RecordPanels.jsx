import React from 'react'
import { usePageState } from './usePagePosition.js'
import { mind, observe } from '../engine/index.ts'
import { participants } from './characters.js'
import { Attitudes } from './Insights.jsx'
import { toolLabels } from './toolLabels.js'

export function EmptyState({ title, children }) {
  return (
    <div className="dwEmpty">
      <strong>{title}</strong>
      {children}
    </div>
  )
}

export function ReviewQueue({ pending, request, inspect }) {
  const items = pending.filter((v) => v.request !== request)
  if (!items.length) return null
  const title = request ? '其他待审提案' : '待审提案'
  return (
    <section className="dwQueue" aria-label={title} data-compact={!!request}>
      <header>
        {title} · {items.length}
      </header>
      <div>
        {items.map((v) => (
          <button key={v.request} data-return-key={'review:' + v.request} onClick={() => inspect(v.request)}>
            <span>{v.label}</span>
            <small>{v.base ? '基于 v' + v.base : '首稿'}　›</small>
          </button>
        ))}
      </div>
    </section>
  )
}

export function History({ trace, inspect, memory }) {
  const [versions, filter] = usePageState(memory, 'versions', false)
  const readable = trace.filter((v) => v.request)
  if (!trace.length) return <EmptyState title="暂无操作记录" />
  return (
    <section className="dwJournal" aria-label="操作记录">
      <header>
        <strong>操作记录</strong>
        <small>最近 {trace.length} 条</small>
        <button aria-pressed={versions} onClick={() => filter(!versions)}>
          仅看有稿件的记录 · {readable.length}
        </button>
      </header>
      {versions && !readable.length && <p>最近的记录没有关联稿件。</p>}
      {(versions ? readable : trace).map((v) => (
        <article key={v.id} className="dwLogRow">
          <div>
            <strong>{toolLabels[v.source] ?? v.source}</strong>
            {v.base != null && <small>{v.base ? '基线 v' + v.base : '首版'}</small>}
            <small>{v.recorded} UTC</small>
            {toolLabels[v.source] && <code>{v.source}</code>}
          </div>
          {v.request && (
            <button data-return-key={'record:' + v.id} onClick={() => inspect(v.request)}>
              版本记录
            </button>
          )}
          {v.session ? (
            <details>
              <summary>调用信息</summary>
              <small>会话 {v.session}</small>
              {v.call && <small>调用 {v.call}</small>}
            </details>
          ) : (
            <small>来自工程包</small>
          )}
        </article>
      ))}
    </section>
  )
}

export function Topic({ panel, events, open, showEvent }) {
  if (!panel.rows.length) return <EmptyState title={'暂无' + panel.title} />
  return (
    <section className="dwJournal" aria-label={panel.title}>
      {panel.rows.map((row, i) => (
        <article key={i}>
          <strong>{row.title}</strong>
          <p>{row.detail}</p>
          {row.ref && (
            <button data-return-key={'ref:' + i} onClick={() => open(row.ref)}>
              对照依据
            </button>
          )}
          {row.event && events.has(row.event) && (
            <button data-return-key={'source:' + i} onClick={() => showEvent(row.event)}>
              查看来源 · T{events.get(row.event).at}
            </button>
          )}
        </article>
      ))}
    </section>
  )
}

export function People({ head, log, actor, view, name, open, focus, showEvent, label }) {
  const people = participants(head)
  const person = people.includes(actor) ? actor : ''
  const perspective = person && mind(log, person)
  const messages = person ? observe(log, person).reverse() : []
  const actions = head.events
    .filter((e) => e.actor === person)
    .slice(-8)
    .reverse()
  const relations = head.events.filter((e) => e.fragment?.relation)
  return (
    <div className="dwPeopleView">
      <div className="dwViewSwitch">
        <select aria-label="人物视角" value={person} onChange={(e) => view(e.target.value)}>
          <option value="">作者 · 关系记录</option>
          {people.map((n) => (
            <option key={n} value={n}>
              {name(n)}
            </option>
          ))}
        </select>
        {person && (
          <>
            <button onClick={() => open('character:' + person)}>人物资料 ↗</button>
            <button onClick={() => focus(person)}>聚焦关系 ↗</button>
          </>
        )}
      </div>
      {perspective ? (
        <>
          <section className="dwJournal">
            <header>
              <strong>当前判断 · T{head.through}</strong>
              <small>已记住 {perspective.memories.length} 段经历</small>
            </header>
            <div className="dwBeliefs">
              <Attitudes actor={perspective} name={name} />
              {perspective.trust.map((t) => (
                <div key={t.person}>
                  对{name(t.person)}的信任 {t.score}
                </div>
              ))}
              {Object.entries(perspective.beliefs).map(([k, v]) => (
                <div key={k}>
                  {k} · {String(v)}
                </div>
              ))}
              {!perspective.trust.length &&
                !Object.keys(perspective.beliefs).length &&
                !perspective.relations?.length && <small>暂无判断记录</small>}
            </div>
          </section>
          {!!actions.length && (
            <section className="dwJournal">
              <header>
                <strong>本人行动 · 作者记录</strong>
              </header>
              <div className="dwBeliefs">
                {actions.map((e) => (
                  <button key={e.id} data-return-key={'action:' + e.id} onClick={() => showEvent(e.id)}>
                    T{e.at} · {label(e)}
                  </button>
                ))}
              </div>
            </section>
          )}
          <section className="dwJournal">
            <header>
              <strong>已收到的消息</strong>
              <small>{messages.length} 条</small>
            </header>
            {!messages.length && <p>暂无消息记录。行动中的幕后信息不会自动写入人物记忆。</p>}
            {messages.map((m, i) => (
              <article key={i}>
                <small>
                  T{m.at} · {m.via}
                </small>
                {m.memory && (
                  <>
                    <p>{m.memory.note}</p>
                    {m.memory.trust && (
                      <small>
                        对{name(m.memory.trust.person)}的信任 {m.memory.trust.delta > 0 ? '+' : ''}
                        {m.memory.trust.delta}
                      </small>
                    )}
                  </>
                )}
                {m.fragment && <div>{m.fragment.detail}</div>}
                {Object.entries(m.beliefs).map(([k, v]) => (
                  <div key={k}>
                    {k} · {String(v)}
                  </div>
                ))}
              </article>
            ))}
          </section>
        </>
      ) : (
        <section className="dwJournal">
          <header>
            <strong>作者 · 关系记录</strong>
            <small>{relations.length} 条</small>
          </header>
          {!relations.length && <p>暂无互动记录。选择人物可核对其判断和已收到的消息。</p>}
          {relations.map((e) => (
            <article key={e.id}>
              {name(e.fragment.relation[0])} → {name(e.fragment.relation[1])}　{e.fragment.relation[2]}{' '}
              <button onClick={() => showEvent(e.id)}>T{e.at} 来源</button>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
