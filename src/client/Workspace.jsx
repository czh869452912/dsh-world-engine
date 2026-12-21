import { DestinationIndex } from './DestinationIndex.jsx'
import { tabs, sections, sectionOf } from './navigation.js'
import { Chronology } from './Chronology.jsx'
import { deliveryChanges } from '../project/deliveries.ts'
import { DeliveryChanges } from './DeliveryChanges.jsx'
import { trackNames } from './story.js'
import { storyTracks } from '../project/threads.ts'
import { RunPanel } from './Progress.jsx'
import { MediaReview } from './Media.jsx'
import { LiveMovement, ReviewMovement } from './Movement.jsx'
import { cast, participants } from './characters.js'
import { PlannedActions } from './PlannedActions.jsx'
import { TaskList } from './TaskList.jsx'
import { LineDesk } from './LineDesk.jsx'
import { LiveNetwork, ReviewNetwork } from './Network.jsx'
import { AnchorReview } from './Worldlines.jsx'
import { assessAnchors, changedLocks } from '../project/anchors.ts'
import { Tracks } from './Tracks.jsx'
import { ThreadDesk, ThreadReview } from './Threads.jsx'
import { Masthead } from './Observatory.jsx'
import { Clues, ClueWarnings } from './Pulse.jsx'
import { Revisions, ReviewTrail } from './Revisions.jsx'
import { Manuscript } from './Manuscript.jsx'
import { ContinueWriting } from './ContinueWriting.jsx'
import { mergeChapter } from '../project/chapters.ts'
import { Attitudes, Digest, Catalog } from './Insights.jsx'
import { SettingChanges } from './SettingChanges.jsx'
import { settingChanges } from '../project/settingChanges.ts'
import { compare } from '../project/changes.ts'
import { atlas } from '../studio/atlas.ts'
import React, { useState, useRef, useEffect, useMemo } from 'react'
import { readWork, observe, mind } from '../engine/index.ts'
const label = (e) => e?.fragment?.title || e?.decision?.rule || e?.routine?.slice(9) || e?.id
const status = { success: '成功', failed: '受阻', expired: '已过期' }
function ResponseEvidence({ event, events, name }) {
  const { source, via, delivered, reason, index } = event.response
  const origin = events.find((e) => e.id === source)
  const message = origin?.messages.find(
    (m, i) =>
      (index === undefined || i === index) &&
      m.to === event.actor &&
      m.via === via &&
      origin.at + (m.delay ?? 0) === delivered
  )
  return (
    <div className="dwPursuit dwResponse">
      <div className="dwFlex">
        <strong>
          {name(event.actor)} · {label(event)}
        </strong>
        <small>T{event.at} 行动</small>
      </div>
      <small>
        T{delivered} 收到 · {via}　/　{label(origin)}
      </small>
      {message?.memory?.note && <blockquote>{message.memory.note}</blockquote>}
      <p>
        <small>行动理由　</small>
        {reason}
      </p>
    </div>
  )
}

function Pursuit({ event, events, showEvent, open }) {
  const { rule, steps, pursuit, trust = [] } = event.decision
  const { thread, stage, total, completed, changedFrom } = pursuit
  const gate = changedFrom && trust.find((t) => t.rule === changedFrom && t.score < t.min)
  const key = event.goal.slice(7)
  return (
    <div className="dwPursuit">
      <div className="dwFlex">
        <strong>
          {event.actor} · {thread}
        </strong>
        <button onClick={() => open('drive:' + key)}>{key} ↗</button>
      </div>
      <small>
        阶段 {stage}/{total} ·{' '}
        {event.status !== 'success'
          ? '受阻'
          : completed
            ? stage === total
              ? '达成目标'
              : '完成阶段'
            : '进行中'}
      </small>
      <div className="dwSteps" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i
            key={i}
            className={
              i + 1 < stage || (i + 1 === stage && completed) ? 'done' : i + 1 === stage ? 'active' : ''
            }
          />
        ))}
      </div>
      {changedFrom ? (
        <p>
          调整计划　<del>{changedFrom}</del> → <strong>{rule}</strong>
        </p>
      ) : (
        <p>当时的计划　{steps.join(' → ')}</p>
      )}
      {gate && (
        <>
          <p>
            对{gate.person}的信任为 {gate.score}，低于所需的 {gate.min}。
          </p>
          {[...new Set(gate.sources)].map((id) => (
            <button key={id} onClick={() => showEvent(id)}>
              查看依据 · {label(events.get(id))}
            </button>
          ))}
        </>
      )}
    </div>
  )
}

function FullChange({ name, original, next }) {
  const [expanded, expand] = useState(false)
  return (
    <details onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>变更 · {name}</summary>
      {expanded && <pre>{JSON.stringify({ 原: original, 新: next }, null, 2)}</pre>}
    </details>
  )
}

export function Workspace({ turn, mode, data, ask, send, run, fail, initialTab, followCards }) {
  const { book, head, pending, trace } = data,
    p = head.project,
    name = cast(p),
    base = head.base + 1
  const trackTitle = trackNames(p)
  const [stack, route] = useState([
    { id: initialTab === 'atlas' && !head.events.length ? 'network' : initialTab, memory: {} }
  ])
  const screen = stack.at(-1)
  const { id: tab, object } = screen
  const [search, change] = useState({ query: '', type: '', start: 0, dossiers: true })
  const [index, jump] = useState(Math.max(0, p.passages.length - 1)),
    [selected, choose] = useState(''),
    [proposal, show] = useState(null),
    [actor, view] = useState(''),
    [track, filter] = useState(''),
    [message, note] = useState('')
  const [feedback, writeFeedback] = useState('')
  const [draft, edit] = useState(null)
  const [continuation, compose] = useState(null)
  const [size, resize] = useState(18)
  const [reading, read] = useState(false)
  const active = data.panels.find((t) => t.id === tab)
  const side = initialTab === 'activity'
  const go = (id, ref, options = {}) => {
    compose(null)
    if (id === 'catalog' && options.station) change({ query: '', type: '', start: 0, dossiers: true })
    if (!ref && id === 'timeline' && tab === 'atlas') {
      choose(
        !viewState.current.viewer && head.events.some((e) => e.id === viewState.current.key)
          ? viewState.current.key
          : ''
      )
      filter('')
    }
    if (id === 'atlas' && tab === 'timeline' && selected) {
      const times = [...new Set(head.events.map((e) => e.at))]
      const at = head.events.find((e) => e.id === selected)?.at
      viewState.current = {
        key: selected,
        offset: Math.floor((times.length - 1 - times.indexOf(at)) / 12) * 12
      }
    }
    note('')
    if (tab === id && ref === object) {
      if (options.review) route((prev) => [...prev.slice(0, -1), { id, object: ref, memory: options }])
      top.current?.closest('.dwe')?.scrollTo(0, 0)
      return
    }
    const scroll = top.current?.closest('.dwe')?.scrollTop || 0
    route((prev) => [
      ...prev.slice(-16, -1),
      { ...prev.at(-1), scroll, saved: { selected, track, actor, index, search } },
      { id, object: ref, memory: { ...options } }
    ])
  }
  const back = () => {
    compose(null)
    note('')
    const saved = stack.at(-2)?.saved
    if (saved) {
      choose(saved.selected)
      filter(saved.track)
      view(saved.actor)
      if (!draft) jump(Math.min(saved.index, Math.max(0, p.passages.length - 1)))
      change(saved.search)
    }
    route((prev) => prev.slice(0, -1))
  }
  const open = (ref) => {
    if (ref.startsWith('character:')) view(ref.slice(10))
    go('catalog', ref)
  }
  const select = (t) => {
    filter(track === t ? '' : t)
    choose('')
    if (tab !== 'timeline') go('timeline')
  }
  const focus = (name) => go('network', 'character:' + name)
  const chart = useRef(null)
  const viewState = useRef({})
  const top = useRef(null)
  React.useLayoutEffect(() => {
    const body = top.current
    const el = body?.closest('.dwe')
    if (!el) return
    const y = screen.scroll ?? 0
    el.scrollTo(0, y)
    if (el.scrollTop >= y - 1) return
    // Network and catalog rehydrate after the route mounts. Release the
    // observer as soon as the reader intervenes, even on a slower request.
    const observer = new ResizeObserver(() => {
      el.scrollTo(0, y)
      if (el.scrollTop >= y - 1) stop()
    })
    const events = ['wheel', 'pointerdown', 'keydown']
    const stop = () => {
      observer.disconnect()
      for (const event of events) el.removeEventListener(event, stop)
    }
    for (const event of events) el.addEventListener(event, stop, { passive: true })
    observer.observe(body)
    return stop
  }, [screen])
  useEffect(() => {
    if (tab !== 'atlas') return
    const target = chart.current
    const state = viewState.current
    state.camera ??= { sky: !side }
    state.pinNode = (focus) => run({ op: 'pinNode', book, focus: { ...focus, base } })
    state.inspectPerson = (name) => open('character:' + name)
    state.inspectEvent = (id) => open('event:' + id)
    if (state.time === state.horizon) delete state.time
    state.horizon = head.through
    target.replaceChildren(
      atlas(
        head,
        (id) => {
          const pos = p.passages.findIndex((v) => v.id === id)
          if (pos >= 0) {
            jump(pos)
            go('manuscript')
          }
        },
        state
      )
    )
    return () => {
      state.dispose?.()
      target.replaceChildren()
    }
  }, [head.request, tab])
  useEffect(() => {
    if (index >= p.passages.length) jump(Math.max(0, p.passages.length - 1))
  }, [p.passages.length, index])
  const page = p.passages[index]
  const events = new Map(head.events.map((e) => [e.id, e]))
  const releaseTime = (e) => events.get(e.occupation.release)?.at ?? e.occupation.until
  const current = events.get(page?.event)
  const log = { ...head, world: p.world, branch: p.branch }
  const perspective = tab === 'people' && actor ? mind(log, actor) : null
  const review = readWork({ ...p, id: p.world }, log, Math.min(index + 1, p.passages.length))
  const action = async (a) => {
    try {
      return await send({ ...a, book })
    } catch (e) {
      if (a.op === 'previewMedia' || a.op === 'importMedia') throw e
      fail(String(e))
    }
  }
  const inspection = useRef(0)
  const feedbackBox = useRef(null)
  const deferPayoff = (title) => {
    const suggestion = '请保留「' + title + '」为未回收，等正文给出明确答案后再回收。'
    const next = [feedback.trimEnd(), suggestion].filter(Boolean).join('\n')
    if (!feedback.includes(suggestion)) {
      if (next.length > 1000) return fail('现有审核意见过长，请精简后再补充。')
      writeFeedback(next)
    }
    feedbackBox.current?.focus()
  }
  const inspect = async (request, preview) => {
    const sequence = ++inspection.current
    const showReview = () => go('review', undefined, { review: { request, preview, sequence } })
    if (proposal?.request === request && proposal.status === 'pending' && bound) return showReview()
    const result = await action({ op: 'read', request })
    if (result && sequence === inspection.current) {
      confirmLock(null)
      writeFeedback('')
      show(result)
      showReview()
    }
  }
  const [desk, setDesk] = useState(null)
  useEffect(
    () =>
      followCards?.((link) => {
        if (typeof link === 'string') return inspect(link)
        if (link.book !== book) return fail('请先切回原世界线。')
        if (link.review) return inspect(link.review, link.preview)
        if (link.passage) {
          const pos = p.passages.findIndex((v) => v.id === link.passage)
          if (pos < 0) return fail('正文已改动，请查看历史稿件。')
          if (draft) return fail('请先完成当前段落的编辑。')
          jump(pos)
          return go('manuscript')
        }
        setDesk(link)
      }),
    [followCards, book, head.request, draft, tab]
  )
  const merge = async (chapter) => {
    const request = crypto.randomUUID()
    const project = mergeChapter(p, chapter)
    const label = '合并章节 · ' + chapter.title + ' 并入 ' + (p.passages[chapter.start - 1].chapter || '正文')
    if (await run({ op: 'propose', book, base, project, label: label.slice(0, 200), request }))
      await inspect(request)
  }
  const sendDraft = async () => {
    if (!draft?.text.trim()) return
    const copy = structuredClone(p)
    const id = draft.id || crypto.randomUUID()
    const old = copy.passages.find((t) => t.id === id)
    const event = old?.event || 'scene-' + id
    if (!old)
      copy.actions.push({
        id: event,
        at: p.horizon,
        fragment: { title: draft.chapter, track: '正文', detail: '创作场景' }
      })
    const v = {
      ...old,
      id,
      ...(old && !old.chapter && draft.chapter === '正文' ? {} : { chapter: draft.chapter }),
      text: draft.text,
      event,
      version: crypto.randomUUID(),
      reveals: old?.reveals ?? []
    }
    if (old) Object.assign(old, v)
    else copy.passages.push(v)
    const request = crypto.randomUUID()
    if (await run({ op: 'propose', book, base: draft.base, project: copy, label: draft.chapter, request })) {
      edit(null)
      await inspect(request)
    }
  }
  const pin = async (el) => {
    const range = el.selectionStart !== el.selectionEnd
    const start = range ? el.selectionStart : 0,
      end = range ? el.selectionEnd : page.text.length
    if (await run({ op: 'pin', book, base, passage: page.id, start, end }))
      note('已指定本会话选段，可在对话中要求使用工作台选段')
  }
  const showEvent = (id) => {
    choose(id)
    filter('')
    go('timeline', id)
  }
  const [lockId, confirmLock] = useState(null)
  const original = proposal?.baseline?.project
  const proposedName = proposal ? cast(proposal.project) : name
  const diff = useMemo(() => (original ? compare(proposal.baseline, proposal) : null), [proposal])
  const settings = useMemo(() => (original ? settingChanges(original, proposal.project) : []), [proposal])
  const counts = diff
    ? [
        ['正文', diff.passages.length],
        ['事件', diff.events.length],
        ['信任', diff.trust.length],
        ['待决', diff.waiting.length]
      ].filter(([, n]) => n)
    : []
  const bound = proposal && pending.some((v) => v.request === proposal.request)
  useEffect(() => {
    if (!proposal || proposal.status !== 'pending' || bound) return
    let live = true
    action({ op: 'read', request: proposal.request }).then((item) => {
      if (live && item) show(item)
    })
    return () => {
      live = false
    }
  }, [proposal?.request, bound, data.stamp])
  const decide = async (approve) => {
    if (
      await run({
        op: 'decide',
        book,
        approve,
        confirmLocks: lockId === proposal.request,
        note: feedback,
        request: proposal.request
      })
    ) {
      show(null)
      note(approve ? '已采纳' : '已拒绝')
    }
  }
  const { lane } = storyTracks(head)
  const entries = head.events.filter((e) => !track || lane(e) === track)
  const group = sectionOf(tab, active?.placement)
  const parent =
    active?.placement === 'diagnostics'
      ? ['review', '审阅']
      : ['timeline', 'attention'].includes(active?.placement)
        ? ['timeline', '时间线']
        : ['catalog', '资料库']
  const [showIndex, setIndex] = useState(false)
  const navigate = (id) => {
    setIndex(false)
    if (['desk', 'fork', 'parallel', 'meeting', 'sketch', 'compare'].includes(id)) {
      setDesk({ kind: id === 'desk' ? 'read' : id })
      return
    }
    if (id === 'review' && pending.length === 1 && proposal?.request !== pending[0].request)
      return inspect(pending[0].request)
    go(id)
  }
  const menu = (ids) =>
    ids.map(([id, title]) => (
      <button key={id} aria-pressed={tab === id} onClick={() => navigate(id)}>
        {title}
      </button>
    ))
  return (
    <div
      ref={top}
      className="dwBody"
      data-surface={side ? 'sidebar' : 'full'}
      data-view={tab}
      onKeyDown={(event) => {
        if (
          event.key !== '/' ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.nativeEvent.isComposing ||
          event.target.closest('input,textarea,select,dialog,[contenteditable=true]')
        )
          return
        event.preventDefault()
        event.stopPropagation()
        setIndex(true)
      }}
    >
      <Masthead
        title={p.world}
        mode={mode}
        detail={
          <>
            {data.lines?.length > 0 && (
              <button className="dwLineLink" onClick={() => setDesk({})}>
                世界线 ↗
              </button>
            )}{' '}
            <span title={p.branch}>
              {base ? p.branch + ' · 正史 v' + base + ' · T' + head.through : '首稿 · 尚未采纳'}
            </span>
          </>
        }
      >
        <button
          className="dwIndexButton"
          onClick={() => setIndex(true)}
          aria-label="功能索引"
          aria-haspopup="dialog"
          aria-keyshortcuts="/"
        >
          索引
        </button>
        <details className="dwMore">
          <summary aria-label="更多选项">•••</summary>
          <div
            onClick={(e) => {
              if (e.target.closest('button')) e.currentTarget.parentElement.open = false
            }}
          >
            {menu([...data.panels.filter((p) => p.placement === 'diagnostics').map((p) => [p.id, p.title])])}
            <small>换书请新建会话</small>
          </div>
        </details>
      </Masthead>
      {showIndex && <DestinationIndex {...{ data, tab, navigate }} close={() => setIndex(false)} />}
      {desk && (
        <LineDesk
          {...{ send, data, run, draft, ask, inspect }}
          trial={desk.trial}
          initial={desk}
          close={() => setDesk(null)}
        />
      )}
      <div className="dwNavigation">
        <nav aria-label="工作台">
          {sections.map(([id, title]) => (
            <button
              key={id}
              aria-pressed={group === id}
              onClick={() => navigate(id === 'atlas' && !head.events.length ? 'network' : id)}
            >
              {title}
              {id === 'review' ? ' ' + pending.length : ''}
            </button>
          ))}
        </nav>
        <div className="dwSubnav">
          {group === 'activity' ? (
            <small>
              {base
                ? p.passages.length + ' 段手稿 · ' + head.events.length + ' 个事件'
                : '采纳首稿后，作品将加入书库'}
            </small>
          ) : (
            menu(tabs[group])
          )}
          {base > 0 && !draft && ['activity', 'manuscript'].includes(tab) && (
            <button
              className="dwWriteMode"
              aria-expanded={continuation !== null}
              onClick={() => {
                compose(continuation === null ? tab === 'activity' : null)
                top.current?.closest('.dwe')?.scrollTo(0, 0)
              }}
            >
              指定场数
            </button>
          )}
          {stack.length > 1 && (
            <button className="dwBack" onClick={back}>
              ‹ 返回
            </button>
          )}
        </div>
      </div>
      {!tabs[group].some(([id]) => id === tab) && tab !== 'activity' && (
        <div className="dwTrail">
          <button onClick={() => go(parent[0])}>{parent[1]}</button> /{' '}
          {tab === 'people' ? '人物视角' : (active?.title ?? '专题')}
        </div>
      )}
      {continuation !== null && !draft && (
        <ContinueWriting
          {...{ head, book, ask }}
          initial={continuation}
          close={() => compose(null)}
          running={turn?.status === 'open'}
        />
      )}
      {(tab === 'activity' || turn?.status === 'open') && <RunPanel turn={turn} name={name} />}
      {tab === 'activity' && data.tasks.length > 0 && <LiveMovement {...{ data, send, inspect, go }} />}
      {data.nodeFocus && (
        <div className="dwAgentRef" role="status">
          <div>
            <strong>
              {data.nodeFocus.base === base ? '本会话已指定' : '指定对象已过期'} · {data.nodeFocus.title}
            </strong>
            <small>
              v{data.nodeFocus.base} / T{data.nodeFocus.time} ·{' '}
              {data.nodeFocus.viewer ? data.nodeFocus.viewer + ' 所知' : '作者视角'}　
              {data.nodeFocus.base === base ? '在对话中提及「选中对象」即可' : '请重新选择'}
            </small>
          </div>
          <button onClick={() => run({ op: 'pinNode', book, focus: null })}>取消指定</button>
        </div>
      )}
      {tab === 'activity' && (
        <Digest
          desk={setDesk}
          viewPerson={(id) => {
            view(id)
            go('people')
          }}
          {...{ data, go, showEvent, open, jump, select, inspect }}
        />
      )}
      {tab === 'catalog' && (
        <Catalog
          key={object || 'list'}
          memory={screen.memory}
          {...{ data, action, open, object, search, change, go, showEvent, jump, focus, run, inspect }}
        />
      )}
      {active?.rows && <h3>{active.title}</h3>}
      {active?.rows?.length === 0 && <p>暂无{active.title}</p>}
      {active?.rows?.map((row, i) => (
        <section key={i}>
          <strong>{row.title}</strong>
          <p style={{ whiteSpace: 'pre-wrap' }}>{row.detail}</p>
          {row.ref && <button onClick={() => open(row.ref)}>对照依据</button>}
          {row.event && events.has(row.event) && data.panels.some((t) => t.id === 'timeline') && (
            <button onClick={() => showEvent(row.event)}>查看来源 · T{events.get(row.event).at}</button>
          )}
        </section>
      ))}
      {tab === 'threads' && (
        <ThreadDesk
          data={data}
          {...{ head, book, send, go, showEvent, ask, inspect, open }}
          memory={screen.memory}
          desk={setDesk}
        />
      )}
      {tab === 'network' && (
        <LiveNetwork
          {...{ data, send, open, run, inspect, showEvent }}
          memory={screen.memory}
          initial={object}
          desk={setDesk}
        />
      )}
      {tab === 'atlas' && (
        <>
          {!head.events.length && (
            <div className="dwScene">
              <h3>设定阶段 · 还没有剧情事件</h3>
              <button onClick={() => go('network')}>查看人物与势力 ↗</button>{' '}
              <button onClick={() => go('catalog')}>浏览设定 ↗</button>
            </div>
          )}
          <div className="atlas" ref={chart} />
        </>
      )}
      {message && <p role="status">{message}</p>}
      {tab === 'manuscript' && (
        <Manuscript
          {...{
            p,
            page,
            index,
            jump,
            base,
            edit,
            draft,
            sendDraft,
            merge,
            size,
            resize,
            reading,
            read,
            pinned: data.focus,
            pin,
            review,
            current,
            showEvent,
            label,
            go
          }}
        />
      )}
      {tab === 'timeline' && (
        <>
          <Tracks key={JSON.stringify([selected, track])} {...{ head, showEvent, select, track, selected }} />
          {!head.events.length && (
            <div className="dwScene">
              <h3>还没有剧情事件</h3>
              <button onClick={() => go('network')}>查看设定关系 ↗</button>
            </div>
          )}
          <div className="dwFlex dwTimelineTools">
            <select aria-label="按主题查看" value="" onChange={(e) => go(e.target.value)}>
              <option value="" disabled>
                专题分析
              </option>
              {data.panels
                .filter((t) => ['timeline', 'attention'].includes(t.placement) && t.rows?.length)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </select>
            <select
              aria-label="选择故事线"
              value={track}
              onChange={(e) => {
                filter(e.target.value)
                choose('')
              }}
            >
              <option value="">全部故事线</option>
              {[...new Set(head.events.map(lane))].map((t) => (
                <option value={t} key={t}>
                  {trackTitle(t)}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      {tab === 'timeline' && (
        <>
          {entries
            .slice()
            .reverse()
            .sort((a, b) => Number(b.id === selected) - Number(a.id === selected))
            .map((e) => (
              <section key={e.id} className="dwEvent" data-selected={selected === e.id}>
                {selected === e.id && (
                  <div className="dwEventJump">
                    <button
                      onClick={() =>
                        go('network', e.actor ? 'character:' + e.actor : undefined, {
                          time: e.at,
                          canon: true
                        })
                      }
                    >
                      当时关系 · T{e.at}
                    </button>
                    <button onClick={() => setDesk({ at: e.at, event: e.id })}>定位世界线 ↗</button>
                  </div>
                )}
                <small>
                  T{e.at}　{trackTitle(lane(e))}　{status[e.status]}
                </small>
                <div className="line">
                  <button
                    className="dwEventTitle"
                    aria-expanded={selected === e.id}
                    onClick={() => choose(e.id === selected ? '' : e.id)}
                  >
                    {label(e)}
                  </button>
                </div>
                {e.status === 'success'
                  ? e.decision?.pursuit && e.fragment?.detail === e.goal
                    ? null
                    : e.fragment?.detail
                  : e.issues
                      .map(
                        (x) =>
                          x.key +
                          ' ' +
                          ({
                            interrupted: '触发停工',
                            busy: '已占用',
                            unknown: '状态未知',
                            deadline: '已过期',
                            mismatch: '条件不符',
                            belief: '尚未获知',
                            prerequisite: '前置行动未完成'
                          }[x.kind] ?? x.kind)
                      )
                      .join('、')}
                {selected === e.id && (
                  <>
                    {e.issues.some((i) => i.kind === 'interrupted') && (
                      <div className="dwPursuit dwInterrupted">
                        <div className="dwFlex">
                          <strong>
                            {name(e.actor)} · {label(e)}
                          </strong>
                          <small>T{e.at} 停工</small>
                        </div>
                        {e.causes.map((key) => {
                          const start = events.get(key)
                          return start?.occupation?.release === e.id ? (
                            <p key={key}>
                              T{start.at} 开工 ·{' '}
                              {Object.entries(start.spent ?? {})
                                .map(([k, n]) => k + ' −' + n + ' · ')
                                .join('')}
                              未产出
                            </p>
                          ) : null
                        })}
                        {e.issues
                          .filter((i) => i.kind === 'interrupted')
                          .map((i) => (
                            <button key={i.key} onClick={() => showEvent(i.source)}>
                              查看原因 · {label(events.get(i.source))}
                            </button>
                          ))}
                        {e.routine && <button onClick={() => go('routines')}>查看日程 ↗</button>}
                      </div>
                    )}
                    {Object.entries(e.produced ?? {}).map(([k, n]) => (
                      <p key={k}>
                        {k} +{n} · 余 {e.sets[k]}
                      </p>
                    ))}
                    {e.response && <ResponseEvidence event={e} events={head.events} name={name} />}
                    {e.occupation && (
                      <div className="dwPursuit">
                        <strong>
                          {name(e.actor)} · T{e.at} – T{releaseTime(e)}
                        </strong>
                        <p>可再次行动　T{releaseTime(e) + 1}</p>
                        {e.occupation.resources
                          .filter((k) => !k.startsWith('位置/'))
                          .map((k) => (
                            <p key={k}>占用　{k}</p>
                          ))}
                        {head.events
                          .filter((x) => x.issues.some((i) => i.kind === 'busy' && i.source === e.id))
                          .map((x) => (
                            <button key={x.id} onClick={() => showEvent(x.id)}>
                              受阻 · {name(x.actor)} · {label(x)} ↗
                            </button>
                          ))}
                      </div>
                    )}
                    {Object.entries(e.spent ?? {}).map(([k, n]) => (
                      <small key={k}>
                        {k} −{n} · 余 {e.sets[k]}
                      </small>
                    ))}
                    {e.issues
                      .filter((i) => i.kind === 'busy' && i.source)
                      .map((i) => (
                        <button key={i.key} onClick={() => showEvent(i.source)}>
                          查看占用 · {i.key}
                        </button>
                      ))}
                    {e.decision?.pursuit && <Pursuit event={e} {...{ events, showEvent, open }} />}
                    <div className="line">
                      <button onClick={() => open('event:' + e.id)}>事件资料</button>
                      {e.actor && (
                        <button onClick={() => open('character:' + e.actor)}>{name(e.actor)} ↗</button>
                      )}
                    </div>
                    {Object.entries(e.sets)
                      .filter(([k]) => !Object.hasOwn(e.spent ?? {}, k))
                      .map(([k, v]) => (
                        <div key={k}>
                          {k}　{String(v)}
                        </div>
                      ))}
                    {[
                      ['前因', e.causes],
                      ['消息', e.informedBy]
                    ].map(
                      ([type, refs]) =>
                        refs.length > 0 && (
                          <div className="line" key={type}>
                            {type}
                            {refs.map((id) => (
                              <button key={id} onClick={() => showEvent(id)}>
                                {label(events.get(id))}
                              </button>
                            ))}
                          </div>
                        )
                    )}
                    {p.passages.map(
                      (v, i) =>
                        v.event === e.id && (
                          <button
                            key={v.id}
                            onClick={() => {
                              jump(i)
                              go('manuscript')
                            }}
                          >
                            原文第 {i + 1} 段
                          </button>
                        )
                    )}
                  </>
                )}
              </section>
            ))}
        </>
      )}
      {tab === 'people' && (
        <>
          <select aria-label="人物视角" value={actor} onChange={(e) => view(e.target.value)}>
            <option value="">作者 · 关系记录</option>
            {participants(head).map((n) => (
              <option key={n} value={n}>
                {name(n)}
              </option>
            ))}
          </select>
          {actor && (
            <div className="dwEventJump">
              <button onClick={() => open('character:' + actor)}>人物资料 ↗</button>
              <button onClick={() => focus(actor)}>聚焦关系 ↗</button>
            </div>
          )}
          {perspective && (
            <>
              <h3>当前判断 · T{head.through}</h3>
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
              <small>已记住 {perspective.memories.length} 段经历</small>
              <h3>本人行动 · 作者记录</h3>
              {head.events
                .filter((e) => e.actor === actor)
                .slice(-8)
                .reverse()
                .map((e) => (
                  <button key={e.id} onClick={() => showEvent(e.id)}>
                    T{e.at} · {label(e)}
                  </button>
                ))}
              <h3>已收到的消息</h3>
              {!observe(log, actor).length && (
                <small>暂无消息记录。行动中的幕后信息不会自动写入人物记忆。</small>
              )}
            </>
          )}
          {actor
            ? observe(log, actor)
                .reverse()
                .map((m, i) => (
                  <section key={i}>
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
                  </section>
                ))
            : head.events.map(
                (e) =>
                  e.fragment?.relation && (
                    <section key={e.id}>
                      {name(e.fragment.relation[0])} → {name(e.fragment.relation[1])}　
                      {e.fragment.relation[2]} <button onClick={() => showEvent(e.id)}>T{e.at} 来源</button>
                    </section>
                  )
              )}
        </>
      )}
      {tab === 'promises' && <Clues {...{ data, object, jump, go }} />}
      {tab === 'tasks' && (
        <TaskList tasks={data.tasks} initial={object} {...{ base, ask, action, inspect, fail }} />
      )}
      {tab === 'history' &&
        trace.map((v) => (
          <section key={v.id}>
            <small>{v.recorded} UTC</small>
            <div>
              {v.source} {v.base != null ? '· v' + v.base : ''}
            </div>
            <small>
              会话 {v.session} {v.call && ' · 调用 ' + v.call}
            </small>
            {v.request && (
              <div>
                <button onClick={() => inspect(v.request)}>版本记录</button>
              </div>
            )}
          </section>
        ))}
      {tab === 'review' && (
        <>
          {pending
            .filter((v) => v.request !== proposal?.request)
            .map((v) => (
              <div key={v.request} className="dwQueue">
                <button onClick={() => inspect(v.request)}>
                  {v.label} · {v.base ? '基于 v' + v.base : '首稿'}
                </button>
              </div>
            ))}
          {!pending.length && !proposal && <p>暂无待审提案</p>}
          {proposal && (
            <section className="dwProposal">
              <h2>{proposal.label}</h2>
              {proposal.pause && <p>场外暂缓 · {proposal.pause}</p>}
              <small>
                {base ? '当前正史 v' + base : '新故事'} ·{' '}
                {proposal.base ? '对比基线 v' + proposal.base : '首版'} ·{' '}
                {{ pending: '待审', accepted: '已采纳', rejected: '已拒绝' }[proposal.status]}
              </small>
              <ReviewMovement
                key={proposal.request + '/' + screen.memory.review?.sequence}
                {...{ proposal, action, head, open, showEvent }}
                memory={screen.memory}
              />
              <MediaReview {...{ proposal, action }} />
              {diff && <ThreadReview {...{ proposal, diff }} />}
              {proposal.project.entities?.length || original?.entities?.length ? (
                <ReviewNetwork key={proposal.request} {...{ proposal, book, send }} />
              ) : null}
              <AnchorReview
                before={original}
                view={proposal}
                confirmed={lockId === proposal.request}
                onConfirm={(ok) => confirmLock(ok ? proposal.request : null)}
              />
              {!!counts.length && (
                <div
                  className="dwSummary"
                  style={{ gridTemplateColumns: 'repeat(' + counts.length + ', 1fr)' }}
                >
                  {counts.map(([text, n]) => (
                    <div key={text}>
                      <strong>{n}</strong>
                      <small>{text}</small>
                    </div>
                  ))}
                </div>
              )}
              {original && <SettingChanges rows={settings} movement={proposal.movement} />}
              {diff && <ReviewTrail {...{ proposal, diff }} defer={bound ? deferPayoff : undefined} />}
              <ClueWarnings proposal={proposal} />
              {diff?.events.map(
                ({ after }) =>
                  after?.response && (
                    <ResponseEvidence
                      key={after.id}
                      event={after}
                      events={proposal.events}
                      name={proposedName}
                    />
                  )
              )}
              {diff && <Revisions key={proposal.request} changes={diff.passages} />}
              {diff && (
                <>
                  {(!!counts.length || diff.from !== diff.to || !!diff.planned.length) && (
                    <h3>
                      世界变化 · T{diff.from} → T{diff.to}
                    </h3>
                  )}
                  <Chronology timeline={proposal.timeline} />
                  <PlannedActions items={diff.planned} through={diff.to} />
                  <DeliveryChanges items={deliveryChanges(proposal.baseline, proposal)} name={proposedName} />
                  {(!!diff.trust.length || !!diff.events.length) && (
                    <details>
                      <summary>核对事件与信任明细 · {diff.events.length + diff.trust.length} 项</summary>
                      {diff.trust.map((c) => {
                        const pair = c.after ?? c.before
                        return (
                          <p key={c.id}>
                            {proposedName(pair.actor)} 对 {proposedName(pair.person)} 的信任 ·{' '}
                            {c.before?.score ?? 0} → {c.after?.score ?? 0}
                          </p>
                        )
                      })}
                      {diff.events.map((change) => {
                        const event = change.after || change.before
                        return (
                          <details key={change.id}>
                            <summary>
                              {!change.before ? '新增' : !change.after ? '移除' : '改写'} · T{event.at} ·{' '}
                              {event.fragment?.track || '世界'} · {label(event)} · {status[event.status]}
                            </summary>
                            <p>{event.fragment?.detail}</p>
                            {Object.entries(event.sets).map(([k, val]) => (
                              <div key={k}>
                                {k} · {String(val)}
                              </div>
                            ))}
                            <details>
                              <summary>事件记录</summary>
                              <pre>{JSON.stringify(change, null, 2)}</pre>
                            </details>
                          </details>
                        )
                      })}
                    </details>
                  )}
                  {Object.entries(diff.impact).map(([side, part]) => {
                    if (!part.passages.length && !part.assets.length && !part.paths.length) return null
                    return (
                      <details key={side}>
                        <summary>
                          {side === 'before' ? '原版' : '提案'}关联 · {part.passages.length} 段正文 ·{' '}
                          {part.promises.length} 条伏笔 · {part.assets.length} 项素材
                        </summary>
                        {part.passages.map((v) => (
                          <p key={v.passage}>
                            第 {v.position} 段 · {v.edited ? '正文或段序变动' : '依据有变，请核对'} ·{' '}
                            {v.event}
                          </p>
                        ))}
                        {part.promises.map((q) => (
                          <p key={q.index}>
                            {q.question} · {q.anchors.map((a) => '「' + a.quote + '」').join('、')}
                          </p>
                        ))}
                        {part.assets.map((asset, i) => (
                          <p key={i}>
                            {asset.name} · v{asset.revision ?? 1}
                          </p>
                        ))}
                        {part.paths.map((path, i) => (
                          <small key={i} style={{ display: 'block' }}>
                            {path.type === 'cause' ? '前因' : '消息'} · {path.from} → {path.to}
                          </small>
                        ))}
                      </details>
                    )
                  })}
                  {diff.waiting.map((change) => (
                    <details key={change.id}>
                      <summary>
                        {!change.before ? '开始等待' : !change.after ? '结束等待' : '等待条件变化'} ·{' '}
                        {change.id}
                      </summary>
                      <pre>{JSON.stringify(change, null, 2)}</pre>
                    </details>
                  ))}
                </>
              )}
              {proposal.review.stale.length > 0 && <p>正文依据失效，无法采纳</p>}
              {!!proposal.review.promises.length && (
                <details>
                  <summary>全部伏笔 · {proposal.review.promises.length}</summary>
                  {proposal.review.promises.map((v, i) => (
                    <div key={i}>
                      {v.title} · {v.state}
                    </div>
                  ))}
                </details>
              )}
              <details key={proposal.request}>
                <summary>查看完整字段变化</summary>
                {(diff?.fields ?? Object.keys(proposal.project)).map((k) => (
                  <FullChange key={k} name={k} original={original?.[k]} next={proposal.project[k]} />
                ))}
              </details>
              {proposal.feedback && <p>作者意见 · {proposal.feedback}</p>}
              {bound && (
                <textarea
                  ref={feedbackBox}
                  aria-label="审核意见"
                  placeholder="给 Agent 留下审核意见（可选）"
                  rows={2}
                  maxLength={1000}
                  value={feedback}
                  onChange={(e) => writeFeedback(e.target.value)}
                />
              )}
              {bound && (
                <div className="line dwDecide">
                  <button onClick={() => decide(false)}>拒绝提案</button>
                  <button
                    className="primary"
                    disabled={
                      proposal.base !== base ||
                      proposal.review.stale.length > 0 ||
                      assessAnchors(proposal).some((a) => a.blocked) ||
                      (changedLocks(original, proposal.project).length > 0 && lockId !== proposal.request)
                    }
                    onClick={() => decide(true)}
                  >
                    采纳正文和世界
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
