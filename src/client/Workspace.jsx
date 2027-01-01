import { ReferenceButton } from './ReferenceButton.jsx'
import { passageReference, reference } from './composer.js'
import { DestinationIndex } from './DestinationIndex.jsx'
import { Directory, PagedManuscript, PagedTimeline, TimelineRows } from './Directory.jsx'
import { deskPages, landingPage, networkViews, routeTitle } from './navigation.js'
import { More, WorkspaceNavigation } from './WorkspaceNavigation.jsx'
import { usePagePosition, reveal } from './usePagePosition.js'
import { AuthorSettings } from './AuthorSettings.jsx'
import { ProjectFile } from './ProjectFile.jsx'
import { ProjectSync } from './Sync.jsx'
import { Versions, ReviewSource } from './Versions.jsx'
import { Claims } from './Claims.jsx'
import { useReviewNote } from './useReviewNote.js'
import { requestRevision, ReviewButtons, ReviewNote, ReviewRecord } from './DraftActions.jsx'
import { Chronology, Insertion } from './Chronology.jsx'
import { deliveryChanges } from '../project/deliveries.ts'
import { DeliveryChanges } from './DeliveryChanges.jsx'
import { trackNames } from './story.js'
import { storyTracks } from '../project/threads.ts'
import { authorEvent } from '../project/receipts.ts'
import { RunPanel } from './Progress.jsx'
import { MediaReview } from './Media.jsx'
import { LiveMovement, ReviewMovement } from './Movement.jsx'
import { cast } from './characters.js'
import { PlannedActions } from './PlannedActions.jsx'
import { TaskList } from './TaskList.jsx'
import { LineDesk } from './LineDesk.jsx'
import { LiveNetwork, ReviewNetwork } from './Network.jsx'
import { AnchorReview } from './Worldlines.jsx'
import { assessAnchors, changedGates, changedLocks } from '../project/anchors.ts'
import { Tracks } from './Tracks.jsx'
import { ThreadDesk, ThreadReview } from './Threads.jsx'
import { Production, ProductionReview } from './Production.jsx'
import { PassageMoves } from './ProductionDiff.jsx'
import { Masthead } from './Observatory.jsx'
import { Clues, ClueWarnings } from './Pulse.jsx'
import { Revisions, ReviewTrail } from './Revisions.jsx'
import { VolumeChoice, ViewReader } from './ViewReader.jsx'
import { DraftPreview } from './DraftPreview.jsx'
import { Manuscript } from './Manuscript.jsx'
import { ContinueWriting } from './ContinueWriting.jsx'
import { mergeChapter } from '../project/chapters.ts'
import { Digest, Catalog } from './Insights.jsx'
import { EmptyState, History, People, ReviewQueue, Topic } from './RecordPanels.jsx'
import { SettingChanges } from './SettingChanges.jsx'
import { settingChanges } from '../project/settingChanges.ts'
import { compare } from '../project/changes.ts'
import { atlas } from '../studio/atlas.ts'
import React, { useState, useRef, useEffect, useMemo } from 'react'
import { readWork } from '../engine/index.ts'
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

export function Workspace({ turn, mode, data, ask, send, run, fail, initialTab, followCards, reviewScope }) {
  const { book, head, directory, pending, trace } = data
  const version = head ?? directory
  const p = head?.project
  const total = directory?.passages ?? p.passages.length
  const base = version.base + 1
  const name = useMemo(() => (p ? cast(p) : (id) => id), [p])
  const trackTitle = useMemo(() => p && trackNames(p), [p])
  const tracks = useMemo(() => head && storyTracks(head), [head])
  const scripts = tracks?.beats
  const [stack, route] = useState(() => [
    { id: landingPage(initialTab, directory?.events ?? head.events.length), memory: {} }
  ])
  const screen = stack.at(-1)
  const { id: tab, object } = screen
  const primary = data.authorSettings?.primary ?? 'main'
  const volume = tab === 'manuscript' ? (screen.memory?.selection?.work ?? primary) : 'main'
  const { root, reset, position } = usePagePosition(screen)
  const [search, change] = useState({ query: '', type: '', start: 0, dossiers: true })
  const last = Math.max(0, total - 1)
  // A numeric position is only meaningful in the snapshot it came from.
  // Store the stable passage ID once the page has actually been read.
  const [cursor, setCursor] = useState(() => ({
    request: version.request,
    index: last,
    passage: p?.passages[last]?.id
  }))
  const jump = (index) => setCursor({ request: version.request, index, passage: p?.passages[index]?.id })
  const restore = cursor.request !== version.request
  const found = restore && p && cursor.passage ? p.passages.findIndex((v) => v.id === cursor.passage) : -1
  const index = restore ? (found >= 0 ? found : last) : Math.min(cursor.index, last)
  const anchor = (restore || cursor.byId) && cursor.passage
  const [selected, choose] = useState(''),
    [actor, view] = useState(''),
    [track, filter] = useState(''),
    [message, note] = useState('')
  const [draft, edit] = useState(null)
  const [quoted, rememberQuote] = useState(null)
  const [continuation, compose] = useState(null)
  const [settingsDraft, saveSettings] = useState(null)
  const [size, resize] = useState(18)
  const [reading, read] = useState(false)
  const active = data.panels.find((t) => t.id === tab)
  const side = initialTab === 'activity'
  const chart = useRef(null)
  const viewState = useRef({})
  const sequence = useRef(0)
  const activeScreen = useRef(screen)
  // The directory can navigate and read, but no editor may ever receive it
  // as a Project. Replay an intent only against the same accepted request.
  const [opening, setOpening] = useState(null)
  const expand = async (intent = {}) => {
    if (opening) return
    setOpening({ ...intent, request: version.request, screen })
    if (!(await run({ op: 'state' }))) setOpening(null)
  }
  React.useLayoutEffect(() => {
    activeScreen.current = screen
  }, [screen])
  const previousPrimary = useRef(primary)
  React.useLayoutEffect(() => {
    if (previousPrimary.current === primary) return
    previousPrimary.current = primary
    if (tab === 'manuscript' && !draft) {
      route((prev) => [...prev.slice(0, -1), { id: 'manuscript', entry: ++sequence.current, memory: {} }])
      reset()
    }
  }, [primary])
  const go = (id, ref, options = {}) => {
    // A completed submission should not redirect a reader who has moved on.
    if (activeScreen.current !== screen) return
    if (
      !head &&
      (!['activity', 'manuscript', 'timeline', 'history', 'tasks'].includes(id) ||
        (id === 'manuscript' &&
          (!total ||
            (options.selection?.work ?? primary) !== 'main' ||
            data.authorSettings?.views?.length > 1)))
    )
      return expand({ go: [id, ref, options] })
    compose(null)
    note('')
    if (id === 'catalog' && options.station) {
      change({ query: '', type: '', start: 0, dossiers: options.station !== 'all' })
    }
    if (id === 'people' && ref) view(ref)
    if (id === 'timeline') {
      if (ref) {
        choose(ref)
        if (tab !== 'timeline' || !entries.some((e) => e.id === ref)) filter('')
      } else if (tab === 'atlas') {
        const { viewer, key } = viewState.current
        choose(!viewer && head.events.some((e) => e.id === key) ? key : '')
        filter('')
      } else {
        choose('')
        filter(options.track ?? '')
      }
    }
    const entry = ++sequence.current
    if (
      tab === id &&
      ref === object &&
      !options.wide &&
      !options.display &&
      !options.selection &&
      !options.atlas
    ) {
      if (options.review?.preview) {
        route((prev) => [...prev.slice(0, -1), { entry, id, object: ref, memory: options }])
      }
      reset()
      return
    }
    const memory = { ...options }
    if (id === 'atlas' && !options.atlas) {
      const times = [...new Set(head.events.map((e) => e.at))]
      const at = tab === 'timeline' && head.events.find((e) => e.id === selected)?.at
      if (typeof at === 'number' && !viewState.current.viewer) {
        memory.atlas = {
          key: selected,
          offset: Math.floor((times.length - 1 - times.indexOf(at)) / 12) * 12,
          camera: { sky: viewState.current.camera?.sky ?? true }
        }
      } else {
        memory.atlas = { ...viewState.current, camera: structuredClone(viewState.current.camera) }
      }
    }
    const here = position()
    const saved = { selected, track, actor, cursor, search, request: version.request }
    route((prev) => [
      ...prev.slice(-16, -1),
      { ...prev.at(-1), ...here, saved },
      { entry, id, object: ref, memory, keyboard: here.keyboard }
    ])
  }
  const back = () => {
    const saved = stack.at(-2)?.saved
    if (!saved) return
    compose(null)
    note('')
    choose(
      (head ? head.events.some((e) => e.id === saved.selected) : saved.request === version.request)
        ? saved.selected
        : ''
    )
    filter(saved.track && head?.events.some((e) => lanes(e).includes(saved.track)) ? saved.track : '')
    view(saved.actor)
    if (!draft) setCursor(saved.cursor)
    change(saved.search)
    route((prev) => prev.slice(0, -1))
  }
  const open = (ref) => go('catalog', ref)
  const select = (t) => {
    if (tab !== 'timeline') return go('timeline', undefined, { track: t })
    filter(track === t ? '' : t)
    choose('')
  }
  const openPassage = (index) => {
    go('manuscript', undefined, { selection: { work: 'main' } })
    if (draft) return note('有一段正文正在编辑。请先送审或取消编辑，再定位原文。')
    jump(index)
    requestAnimationFrame(() => reveal(root.current?.querySelector('.dwSelected')))
  }
  const focus = (name) => go('network', 'character:' + name, { canon: true })
  useEffect(() => {
    if (tab !== 'atlas') return
    const target = chart.current
    const state = (viewState.current = screen.memory.atlas ??= {})
    state.camera ??= { sky: true }
    state.pinNode = async (focus) => {
      try {
        await ask(
          reference(
            '星图对象',
            focus.key + ' · T' + focus.time + (focus.viewer ? ' · ' + focus.viewer + ' 所知' : ''),
            { focus: { ...focus, base } },
            '仅用 world_read({line,base,focus}) 读取该时刻和视角内的对象。'
          )
        )
      } catch (e) {
        fail(String(e))
      }
    }
    state.inspectPerson = (name) => open('character:' + name)
    state.inspectEvent = (id) => open('event:' + id)
    state.inspectRef = open
    state.openScene = (id) => go('production', id)
    state.openLine = (event, at) => openDesk({ event, at })
    if (state.time === state.horizon) delete state.time
    state.horizon = head.through
    target.replaceChildren(
      atlas(
        head,
        (id) => {
          const pos = p.passages.findIndex((v) => v.id === id)
          if (pos >= 0) openPassage(pos)
        },
        state
      )
    )
    return () => {
      state.dispose?.()
      delete state.dispose
      delete state.pinNode
      delete state.inspectPerson
      delete state.inspectEvent
      delete state.inspectRef
      delete state.openScene
      delete state.openLine
      target.replaceChildren()
    }
  }, [version.request, screen])
  const page = p?.passages[index]
  React.useLayoutEffect(() => {
    if (p && restore && !draft) {
      if (tab === 'manuscript' && cursor.passage && found < 0) note('原段已移除，已回到当前手稿末段。')
      jump(index)
    }
  }, [p, restore, draft, cursor, index, tab])
  const events = useMemo(() => new Map(head?.events.map((e) => [e.id, e])), [head])
  const selectedEvidence = useMemo(() => {
    const event = events.get(selected)
    return event && authorEvent(head.events, head.project)(event)
  }, [head, events, selected])
  const releaseTime = (e) => events.get(e.occupation.release)?.at ?? e.occupation.until
  const current = events.get(page?.event)
  const log = useMemo(() => head && { ...head, world: p.world, branch: p.branch }, [head])
  const review = useMemo(
    () =>
      head && tab === 'manuscript' ? readWork({ ...p, id: p.world }, log, Math.min(index + 1, total)) : null,
    [head, tab, index, log, total]
  )
  const action = async (a) => {
    try {
      return await send({ ...a, book })
    } catch (e) {
      if (a.op === 'previewMedia' || a.op === 'importMedia') throw e
      fail(String(e))
    }
  }
  const request = tab === 'review' ? object : undefined
  const waiting = !!request && pending.some((entry) => entry.request === request)
  const [loaded, show] = useState(null)
  const [checkRun, recheck] = useState(0)
  const proposal = request && loaded?.request === request ? loaded : null
  const bound = waiting && proposal?.status === 'pending'
  const activeTask = bound && proposal.base === base && proposal.revision
  const [feedback, writeFeedback] = useReviewNote(reviewScope, book, request)
  const [lockId, confirmLock] = useState(null)
  // Only keep the current snapshot in memory. A history entry stores the
  // request ID, so returning after a decision reloads its actual status.
  useEffect(() => {
    let active = true
    confirmLock(null)
    show(null)
    if (!request) return
    action({ op: 'read', request }).then((item) => {
      if (active) show(item ?? false)
    })
    return () => {
      active = false
    }
  }, [request, waiting, checkRun, data.resourceStamp, data.mandate?.mode])
  const feedbackBox = useRef(null)
  const decisionBox = useRef(null)
  const [deciding, setDeciding] = useState(false)
  const deferPayoff = (title) => {
    const suggestion = '请保留「' + title + '」为未回收，等正文给出明确答案后再回收。'
    const next = [feedback.trimEnd(), suggestion].filter(Boolean).join('\n')
    if (!feedback.includes(suggestion)) {
      if (next.length > 1000) return fail('现有审核意见过长，请精简后再补充。')
      writeFeedback(next)
    }
    const box = feedbackBox.current
    if (box) {
      box.closest('details').open = true
      box.focus()
    }
  }
  const inspect = (request, preview) => go('review', request, { review: { request, preview } })
  const [desk, setDesk] = useState(null)
  const openDesk = (target) => {
    const chart = viewState.current
    const event =
      tab === 'atlas' &&
      !chart.viewer &&
      !target.event &&
      (!target.kind || target.kind === 'read') &&
      head?.events.find((e) => e.id === chart.key)
    const selection = event ? { ...target, event: event.id, at: event.at } : target
    return head ? setDesk(selection) : expand({ desk: selection })
  }
  const fromLine = (tab, id, at) => {
    setDesk(null)
    if (tab === 'atlas') go(tab, id, { atlas: { key: id, time: at, camera: { sky: true } } })
    else go(tab, id)
  }
  useEffect(
    () =>
      followCards?.((link) => {
        if (typeof link === 'string') return inspect(link)
        if (link.book !== book) return fail('请先切回原世界线。')
        if (link.review) return inspect(link.review, link.preview)
        if (link.passage) {
          if (!head) return expand({ passage: link.passage })
          const pos = p.passages.findIndex((v) => v.id === link.passage)
          if (pos < 0) return fail('正文已改动，请查看历史稿件。')
          return openPassage(pos)
        }
        openDesk(link)
      }),
    [followCards, book, version.request, head, draft, screen, index, search, selected, track, actor]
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
    if (!draft.id && data.scriptEnabled) {
      const unit = p.works?.find((w) => w.id === 'main')?.units.find((u) => u.id === draft.unit)
      if (!unit) return fail('请选择要追加正文的手稿场次。')
      const request = crypto.randomUUID()
      if (
        await run({
          op: 'production',
          book,
          base: draft.base,
          request,
          label: draft.chapter,
          changes: [
            {
              op: 'work.write',
              unit: unit.id,
              append: true,
              chapter: draft.chapter,
              paragraphs: [draft.text]
            }
          ]
        })
      ) {
        edit(null)
        await inspect(request)
      }
      return
    }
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
  const pin = async (el, source = page) => {
    const range = el.selectionStart !== el.selectionEnd
    const start = range ? el.selectionStart : 0,
      end = range ? el.selectionEnd : source.text.length
    try {
      await ask(passageReference(source, start, end))
      rememberQuote(range ? { base, passage: source.id, start, end } : null)
    } catch (e) {
      fail(String(e))
    }
  }
  const locateEvent = () => {
    const row = root.current?.querySelector('.dwEvent[data-selected=true]')
    row?.querySelector('.dwEventTitle')?.focus({ preventScroll: true })
    reveal(row, 'start')
  }
  const showEvent = (id) => {
    if (tab === 'timeline' && (id === selected || id === object)) {
      choose(id)
      if (!entries.some((e) => e.id === id)) filter('')
      requestAnimationFrame(locateEvent)
    } else go('timeline', id)
  }
  React.useLayoutEffect(() => {
    if (screen.scroll != null) return
    if (tab === 'timeline' && selected) locateEvent()
    if (tab === 'promises' && object)
      reveal(root.current.querySelector('.dwCheck[data-selected=true]'), 'start')
  }, [screen])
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
  const decide = async (approve, revise) => {
    if (deciding) return
    setDeciding(true)
    try {
      if (
        await run({
          op: 'decide',
          book,
          approve,
          revise,
          confirmLocks: lockId === proposal.request,
          note: feedback,
          request: proposal.request
        })
      ) {
        writeFeedback('')
        if (activeScreen.current !== screen) return
        if (revise) {
          try {
            await requestRevision({ ...revise, head: base, status: 'rejected', request }, ask, (a) =>
              send({ ...a, book })
            )
          } catch (e) {
            fail('已退回，引用失败。可在对话卡片重新引用。' + e.message)
            return
          }
          if (activeScreen.current !== screen) return
        }
        route((prev) => {
          const from = prev.at(-2)
          if (from?.id === 'review' && !from.object)
            return [...prev.slice(0, -2), { id: 'review', memory: {} }]
          return [...prev.slice(0, -1), { id: 'review', memory: {} }]
        })
        note(
          approve
            ? '已采纳'
            : revise
              ? '已退回并引用，请补充修改要求后发送'
              : activeTask
                ? '已退回，可引用草稿在对话中修订'
                : '已退回'
        )
      }
    } finally {
      setDeciding(false)
    }
  }
  const lanes = tracks?.lanes
  const topics = data.panels.filter((t) => ['timeline', 'attention'].includes(t.placement) && t.rows?.length)
  const entries = useMemo(
    () => (!head ? [] : track ? head.events.filter((e) => lanes(e).includes(track)) : head.events),
    [head, track]
  )
  const [showSettings, setSettings] = useState(false)
  const preferences = () => (head ? setSettings(true) : expand({ settings: true }))
  const [showIndex, setIndex] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [syncing, sync] = useState(false)
  const [versions, branches] = useState(false)
  const navigate = (id, term) => {
    setIndex(false)
    if (id === 'exportProject') return setExporting(true)
    if (id === 'syncProject') return sync(true)
    if (id === 'versions') return branches(true)
    if (deskPages.includes(id)) {
      openDesk({ kind: id === 'desk' ? 'read' : id })
      return
    }
    if (id === 'review' && pending.length === 1) return inspect(pending[0].request)
    if (id === 'network' && term) {
      if (term === '关系沙盘') return go(id, undefined, { wide: true })
      const display = networkViews.find(([, label]) => term === label)?.[0]
      if (display) return go(id, undefined, { display })
    }
    if (id === 'catalog' && term !== undefined)
      return go(id, undefined, { station: term === '全部资料' ? 'all' : true })
    if (id === 'manuscript' && term === '续写范围' && version.base >= 0 && !draft) {
      if (!head) return expand({ writing: true })
      go(id)
      compose(true)
      return
    }
    go(id)
  }
  React.useLayoutEffect(() => {
    if (!opening || !head) return
    setOpening(null)
    if (opening.screen !== screen) return
    if (opening.request !== head.request) return note('正史已更新，请重新选择。')
    if (opening.go) go(...opening.go)
    if (opening.settings) setSettings(true)
    if (opening.desk) setDesk(opening.desk)
    if (opening.writing) compose(true)
    if (opening.passage) {
      const pos = p.passages.findIndex((v) => v.id === opening.passage)
      if (pos < 0) return note('正文已变化，请重新选择。')
      openPassage(pos)
    }
    if (opening.edit) {
      if (page?.id !== opening.edit.id || page?.version !== opening.edit.version)
        return note('正文已变化，请重新选择。')
      edit({ ...page, chapter: page.chapter || '正文', base })
    }
    if (opening.event) {
      choose(opening.event)
      requestAnimationFrame(locateEvent)
    }
  }, [opening, head, screen])
  return (
    <div
      ref={root}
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
        title={data.shelfName ?? directory?.world ?? p.world}
        mode={mode}
        detail={
          <>
            {data.lines?.length > 0 && (
              <button className="dwLineLink" onClick={() => openDesk({})}>
                世界线 ↗
              </button>
            )}{' '}
            <span className="dwEditionStamp">
              {base ? (
                <>
                  <span className="dwBranch" title={directory?.branch ?? p.branch}>
                    {directory?.branch ?? p.branch}
                  </span>
                  {' · 正史 v' + base + ' · T' + version.through}
                </>
              ) : (
                '首稿 · 尚未采纳'
              )}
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
        <More
          panels={data.panels}
          {...{ tab, navigate }}
          preferences={data.scriptEnabled ? preferences : undefined}
        />
      </Masthead>
      {exporting && <ProjectFile {...{ data, send }} close={() => setExporting(false)} />}
      {syncing && <ProjectSync key={data.book} {...{ data, send }} close={() => sync(false)} />}
      {versions && (
        <Versions
          key={version.request}
          {...{ data, send, run, inspect, ask }}
          close={() => branches(false)}
        />
      )}
      {data.pendingGitSave && (
        <p role="status" className="dwWarnings">
          书库已保存，Git 引用更新待完成。<button onClick={() => branches(true)}>继续保存</button>
        </p>
      )}
      {showSettings && head && (
        <AuthorSettings
          key={head.request}
          {...{ data, action, run, ask }}
          running={turn?.status === 'open'}
          close={() => setSettings(false)}
        />
      )}
      {showIndex && <DestinationIndex {...{ data, tab, navigate }} close={() => setIndex(false)} />}
      {desk && (
        <LineDesk
          {...{ send, data, run, draft, ask, inspect }}
          fromLine={fromLine}
          trial={desk.trial}
          initial={desk}
          close={() => setDesk(null)}
        />
      )}
      <WorkspaceNavigation
        {...{ data, tab, active, back, navigate, draft }}
        previous={routeTitle(stack.at(-2), data.panels)}
        expanded={continuation !== null}
        toggleWriting={() => {
          if (!head) return expand({ writing: true })
          compose(continuation === null ? tab === 'activity' : null)
          reset()
        }}
      />
      {opening && <p role="status">正在读取完整版本…</p>}
      {continuation !== null && !draft && (
        <ContinueWriting
          {...{ head, book, ask }}
          initial={continuation}
          settings={settingsDraft}
          primary={primary}
          profiles={data.authorSettings?.views}
          save={saveSettings}
          close={() => compose(null)}
          running={turn?.status === 'open'}
        />
      )}
      {(tab === 'activity' || turn?.status === 'open') && <RunPanel turn={turn} name={name} />}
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
      {!draft && !reading && <DraftPreview {...{ data, tab, send, inspect, go }} />}
      {directory && tab === 'activity' && (
        <Directory {...{ data, go, openPassage, inspect, expand }} desk={openDesk} />
      )}
      {directory && tab === 'manuscript' && !total && (
        <button onClick={() => expand()}>本版还没有正文，打开完整手稿 ↗</button>
      )}
      {directory && tab === 'manuscript' && total > 0 && (
        <PagedManuscript
          key={version.request}
          memory={screen.memory}
          pinned={quoted ?? data.focus}
          {...{
            data,
            send,
            pin,
            index,
            jump,
            anchor,
            setCursor,
            expand,
            showEvent,
            size,
            resize,
            reading,
            read
          }}
        />
      )}
      {directory && tab === 'timeline' && (
        <PagedTimeline
          key={version.request}
          memory={screen.memory}
          {...{ data, send, expand, openPassage, selected, choose }}
        />
      )}
      {head && tab === 'activity' && (
        <Digest
          desk={setDesk}
          memory={screen.memory}
          viewPerson={(id) => go('people', id)}
          {...{ data, go, showEvent, open, openPassage, select, inspect, action }}
        >
          {data.tasks.length > 0 && <LiveMovement {...{ data, send, inspect, go }} />}
        </Digest>
      )}
      {tab === 'catalog' && (
        <Catalog
          key={object || 'list'}
          memory={screen.memory}
          {...{ data, action, ask, open, object, search, change, go, showEvent, openPassage, run, inspect }}
        />
      )}
      {active?.id === 'evidence' && head ? (
        <Claims view={head} key={head.request + data.resourceStamp} {...{ action, ask }} expanded />
      ) : (
        active?.rows && <Topic panel={active} {...{ events, open, showEvent }} />
      )}
      {tab === 'production' && (
        <Production
          key={head.request + '/' + screen.entry}
          memory={screen.memory}
          returning={screen.scroll != null}
          initial={object}
          preferences={preferences}
          {...{ data, send, run, action, inspect, ask, open, go, openPassage, showEvent }}
        />
      )}
      {tab === 'threads' && (
        <ThreadDesk
          key={screen.entry}
          returning={screen.scroll != null}
          data={data}
          {...{ head, book, send, go, showEvent, ask, inspect, open }}
          memory={screen.memory}
          desk={setDesk}
        />
      )}
      {tab === 'network' && (
        <LiveNetwork
          key={screen.entry}
          {...{ data, send, ask, open, run, inspect, showEvent }}
          memory={screen.memory}
          initial={object}
          desk={setDesk}
        />
      )}
      {tab === 'atlas' && (
        <>
          <div className="atlas" ref={chart} />
          {!head.events.length && (
            <div className="dwScene">
              <h3>设定阶段 · 还没有剧情事件</h3>
              <button onClick={() => go('network')}>查看人物与势力 ↗</button>{' '}
              <button onClick={() => go('catalog')}>浏览设定 ↗</button>
            </div>
          )}
        </>
      )}
      {message && (
        <p className="dwNotice" role="status">
          {message}
        </p>
      )}
      {head && tab === 'manuscript' && (
        <VolumeChoice
          head={head}
          settings={data.authorSettings}
          id={volume}
          disabled={!!draft}
          choose={(work) => go('manuscript', undefined, { selection: { work } })}
        />
      )}
      {head && tab === 'manuscript' && volume !== 'main' && (
        <ViewReader
          key={volume}
          {...{ head, action, go, preferences, size, resize, reading, read }}
          id={volume}
          settings={data.authorSettings}
          selection={screen.memory?.selection}
        />
      )}
      {head && tab === 'manuscript' && volume === 'main' && (
        <Manuscript
          memory={screen.memory}
          {...{ action, head }}
          edit={(value) => {
            compose(null)
            edit(value)
          }}
          {...{
            p,
            page,
            index,
            jump,
            base,
            draft,
            sendDraft,
            merge,
            size,
            resize,
            reading,
            read,
            pinned: quoted ?? data.focus,
            scripted: data.scriptEnabled,
            pin,
            review,
            current,
            showEvent,
            label,
            go
          }}
        />
      )}
      {head && tab === 'timeline' && (
        <>
          <Tracks key={JSON.stringify([selected, track])} {...{ head, showEvent, select, track, selected }} />
          {!head.events.length && (
            <div className="dwScene">
              <h3>还没有剧情事件</h3>
              <button onClick={() => go('network')}>查看设定关系 ↗</button>
            </div>
          )}
          {(topics.length > 0 || head.events.length > 0) && (
            <div className="dwFlex dwTimelineTools">
              {topics.length > 0 && (
                <select aria-label="按主题查看" value="" onChange={(e) => go(e.target.value)}>
                  <option value="" disabled>
                    专题分析
                  </option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              )}
              {head.events.length > 0 && (
                <select
                  aria-label="选择故事线"
                  value={track}
                  onChange={(e) => {
                    filter(e.target.value)
                    choose('')
                  }}
                >
                  <option value="">全部故事线</option>
                  {[...new Set(head.events.flatMap(lanes))].map((t) => (
                    <option value={t} key={t}>
                      {trackTitle(t)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
          <TimelineRows
            key={screen.entry}
            memory={screen.memory}
            request={version.request}
            {...{ entries, track, selected, choose }}
          >
            {(e) => (
              <section key={e.id} className="dwEvent" data-selected={selected === e.id}>
                <small>
                  <b>T{e.at}</b>　{lanes(e).map(trackTitle).join(' / ')}　{status[e.status]}
                </small>
                <div className="line">
                  <button
                    className="dwEventTitle"
                    aria-expanded={selected === e.id}
                    onClick={(event) => {
                      const row = event.currentTarget.closest('.dwEvent')
                      choose(e.id === selected ? '' : e.id)
                      requestAnimationFrame(() => reveal(row))
                    }}
                  >
                    {scripts.get(e.id)?.[0].title ?? label(e)}
                  </button>
                </div>
                {selected === e.id && (
                  <div className="dwEventJump">
                    {scripts.get(e.id)?.map((b) => (
                      <button key={b.id} onClick={() => go('production', b.id)}>
                        剧情节点 · {b.title ?? b.id} ↗
                      </button>
                    ))}
                    <button
                      data-return-key={'network:' + e.id}
                      onClick={() =>
                        go('network', e.actor ? 'character:' + e.actor : undefined, {
                          time: e.at,
                          canon: true
                        })
                      }
                    >
                      当时关系 · T{e.at}
                    </button>
                    {data.lines.length > 0 && (
                      <button onClick={() => setDesk({ at: e.at, event: e.id })}>定位世界线 ↗</button>
                    )}
                    <button onClick={reset}>回到脉络 ↑</button>
                  </div>
                )}
                {e.status === 'success'
                  ? e.decision?.pursuit && e.fragment?.detail === e.goal
                    ? null
                    : (scripts.get(e.id)?.[0].choice ?? e.fragment?.detail)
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
                      <ReferenceButton
                        ask={ask}
                        label="时间线事件"
                        title={'T' + e.at + ' · ' + label(e)}
                        refs={['event:' + e.id]}
                        at={e.at}
                      />
                      <button data-return-key={'event:' + e.id} onClick={() => open('event:' + e.id)}>
                        事件资料
                      </button>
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
                      ['消息', selectedEvidence?.informedBy ?? []],
                      ['仅查阅', selectedEvidence?.considered ?? []]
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
                            data-return-key={'passage:' + v.id}
                            onClick={() => openPassage(i)}
                          >
                            原文第 {i + 1} 段
                          </button>
                        )
                    )}
                  </>
                )}
              </section>
            )}
          </TimelineRows>
        </>
      )}
      {tab === 'people' && <People {...{ head, log, actor, view, name, open, focus, showEvent, label }} />}
      {tab === 'promises' && <Clues {...{ data, object, openPassage, ask }} key={head.request} />}
      {tab === 'tasks' && (
        <TaskList
          key={object}
          memory={screen.memory}
          tasks={data.tasks}
          resourceStamp={data.resourceStamp}
          mandate={data.mandate}
          refresh={() => run({ op: 'state' }, fail)}
          initial={object}
          {...{ base, ask, action, inspect, fail }}
        />
      )}
      {tab === 'history' && <History {...{ trace, inspect }} memory={screen.memory} />}
      {tab === 'review' && (
        <>
          <ReviewQueue {...{ pending, request, inspect }} />
          {request &&
            !proposal &&
            (loaded === false ? (
              <p role="alert">无法读取这份稿件。请返回记录重新选择。</p>
            ) : (
              <p role="status">正在读取稿件…</p>
            ))}
          {!pending.length && !request && (
            <EmptyState title="暂无待审提案">
              {data.tasks.length > 0 ? (
                <>
                  {data.draftCount > 0 && <p>另有 {data.draftCount} 份草稿尚未送审。</p>}
                  <button onClick={() => go('tasks')}>查看创作任务 ↗</button>
                </>
              ) : (
                <p>在对话中请 Agent 送审，或在手稿中编辑正文。</p>
              )}
              {!!trace.length && <button onClick={() => go('history')}>查看操作记录 ↗</button>}
            </EmptyState>
          )}
          {proposal && (
            <section className="dwProposal" key={proposal.request}>
              <header className="dwProposalHead" data-status={proposal.status}>
                <h2>{proposal.label}</h2>
                <small>
                  {base ? '当前正史 v' + base : '新故事'} ·{' '}
                  {proposal.base ? '对比基线 v' + proposal.base : '首版'} ·{' '}
                  {{ pending: '待审', accepted: '已采纳', rejected: '已退回' }[proposal.status]}
                </small>
                {bound && (
                  <button
                    onClick={() => {
                      decisionBox.current?.focus({ preventScroll: true })
                      reveal(decisionBox.current, 'center')
                    }}
                  >
                    前往决定 ↓
                  </button>
                )}
              </header>
              <ReviewRecord notes={proposal.reviewNotes} />
              {proposal.gitReview && <ReviewSource review={proposal.gitReview} />}
              <Claims
                key={proposal.request}
                view={proposal}
                {...{ action, ask }}
                readOnly={!bound}
                before={original}
                checks={proposal.deliveryChecks}
                pending
                expanded={diff?.fields.includes('claims')}
              />
              {proposal.pause && <p>场外暂缓 · {proposal.pause}</p>}
              {bound && proposal.base !== base && (
                <p className="dwWarnings" role="status">
                  正史版本已更新，请对照新版本修订后重新送审。
                </p>
              )}
              {diff && <ProductionReview {...{ proposal, diff }} />}
              <ReviewMovement
                key={screen.entry}
                {...{ proposal, action, head, open, showEvent }}
                memory={screen.memory}
              />
              <MediaReview {...{ proposal, action }} />
              {proposal.productionIssues?.map((item, i) => (
                <p className="dwWarnings" role="alert" key={i}>
                  {[item.beat, item.work, item.unit, item.reason].filter(Boolean).join(' · ')}
                </p>
              ))}
              {diff && <ThreadReview {...{ proposal, diff }} />}
              {proposal.project.entities?.length || original?.entities?.length ? (
                <ReviewNetwork {...{ proposal, book, send }} />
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
              {diff && (
                <Insertion
                  timeline={proposal.timeline}
                  through={diff.from === diff.to ? diff.to : undefined}
                />
              )}
              {diff && <Chronology timeline={proposal.timeline} />}
              {diff && <Revisions changes={diff.passages} timeline={proposal.timeline} />}
              {diff && <PassageMoves moves={diff.passageOrder} />}
              {diff && (
                <>
                  {(!!counts.length || diff.from !== diff.to || !!diff.planned.length) && (
                    <h3>
                      {diff.from === diff.to
                        ? '世界时刻 · T' + diff.to
                        : '世界变化 · T' + diff.from + ' → T' + diff.to}
                    </h3>
                  )}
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
                    if (
                      !part.passages.length &&
                      !part.assets.length &&
                      !part.paths.length &&
                      !part.units?.length
                    )
                      return null
                    return (
                      <details key={side}>
                        <summary>
                          {side === 'before' ? '原版' : '提案'}关联 · {part.passages.length} 段正文 ·{' '}
                          {part.promises.length} 条伏笔 · {part.assets.length} 项素材
                          {!!part.units?.length && ' · ' + part.units.length + ' 个场次'}
                        </summary>
                        {part.units?.map((u) => (
                          <div key={JSON.stringify([u.work, u.unit])}>
                            <b>
                              {p.works?.find((w) => w.id === u.work)?.title ??
                                (u.work === 'main' ? '原手稿' : u.work)}{' '}
                              · {u.unit}
                            </b>
                            {u.links?.map((link, i) => (
                              <p key={i}>
                                {link.beat} / {link.step} · {link.shot || '第 ' + link.row + ' 行'} · 「
                                {link.quote}」 · {link.active ? '有效' : '未生效'}
                              </p>
                            ))}
                          </div>
                        ))}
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
              <details>
                <summary>查看完整字段变化</summary>
                {(diff?.fields ?? Object.keys(proposal.project)).map((k) => (
                  <FullChange key={k} name={k} original={original?.[k]} next={proposal.project[k]} />
                ))}
              </details>
              {proposal.feedback && <p>作者意见 · {proposal.feedback}</p>}
              {bound && (
                <div ref={decisionBox} tabIndex={-1} className="dwReviewDecision">
                  {!!proposal.deliveryChecks?.length && (
                    <button disabled={deciding} onClick={() => recheck((n) => n + 1)}>
                      重新核验交付条件
                    </button>
                  )}
                  <ReviewNote {...{ feedback, writeFeedback, deciding, feedbackBox }} />
                  <div className="line dwDecide">
                    <ReviewButtons
                      {...{ decide, deciding }}
                      revision={ask && activeTask}
                      blocked={
                        proposal.base !== base ||
                        proposal.review.stale.length > 0 ||
                        proposal.deliveryChecks?.some((v) => !v.ok) ||
                        !!proposal.productionIssues?.length ||
                        assessAnchors(proposal).some((a) => a.blocked) ||
                        ((changedLocks(original, proposal.project).length > 0 ||
                          changedGates(original, proposal.project).length > 0) && lockId !== proposal.request)
                      }
                    />
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
