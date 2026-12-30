import { insertReference } from './composer.js'
import { storyStyle } from './storyStyle.js'
import { progress, progressKey, latestTurn } from './progress.js'
import { RunPanel, RunLabel } from './Progress.jsx'
import { progressStyle } from './progressStyle.js'
import { lineStyle } from './lineStyle.js'
import { networkStyle } from './networkStyle.js'
import { dossierStyle } from './dossierStyle.js'
import { movementStyle } from './movementStyle.js'
import { threadStyle } from './threadStyle.js'
import { productionStyle } from './productionStyle.js'
import { navigationStyle } from './navigationStyle.js'
import { ToolRow, Submission } from './Chat.jsx'
import { submissions, turnKey } from './turn.js'
import { chatStyle } from './chatStyle.js'
import { fieldStyle } from './fieldStyle.js'
import { Library } from './Library.jsx'
import { workspaceStyle } from './workspaceStyle.js'
import { useAppearance } from './Observatory.jsx'
import { instrument } from './instrument.js'
import { Workspace } from './Workspace.jsx'
import { decodeResponse, responseEncoding } from './response.js'
import { ModePicker } from './ModePicker.jsx'
import React, { useEffect, useState, useRef } from 'react'
import { remote } from '../dsh/contract.ts'
export const inject = [
  'sessions',
  'uiConversation',
  'conversation',
  'slots',
  'sidebarRightTabs',
  'sidebarRight',
  'remote',
  'locale'
]
const id = '@czh869452912/dsh-world-engine'
import { theme } from './theme.js'
import { toolLabels } from './toolLabels.js'
const style =
  `
.dwe{font:14px/1.65 system-ui,sans-serif;color:inherit;height:100%;min-height:160px;overflow:auto;padding:18px;overflow-wrap:anywhere;box-sizing:border-box;container-type:inline-size}
.dwe h2{font:600 22px/1.5 Georgia,SimSun,serif;margin:8px 0}
.dwe .line{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}
.dwe input,.dwe select,.dwe textarea,.dwe button{max-width:100%;box-sizing:border-box;color:inherit;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:8px;background:transparent;padding:6px 10px;font:inherit}
.dwe button{cursor:pointer}.dwe button:hover,.dwe button[aria-pressed=true]{background:var(--tint,color-mix(in srgb,#30b29c 18%,transparent))}
.dwe small{opacity:.75}.dwe section{border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);padding:12px 0}
.dwe textarea{display:block;width:100%;margin:10px 0;font:17px/1.9 Georgia,SimSun,serif}.dwe pre{white-space:pre-wrap}.dwe button:disabled{opacity:.5;cursor:not-allowed}
.dwe .atlas{--edge:color-mix(in srgb,currentColor 12%,transparent);--tint:color-mix(in srgb,#30b29c 12%,transparent)}
.dwe .atlas .bar,.dwe .atlas .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dwe .atlas .bar{justify-content:space-between}
.dwe .atlas .stack,.dwe .atlas .cols{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:10px}
.dwe .atlas .cols{gap:22px}
.dwe .atlas .scroll{overflow:auto;max-height:55vh;overscroll-behavior:contain}
.dwe .atlas .laneDot{display:inline-block;margin-right:6px;width:7px;height:7px;border-radius:50%}
.dwe .atlas .currentLane{background:var(--tint)}
.dwe .atlas .relationshipHistory{max-height:260px;overflow:auto;padding:2px}
.dwe .atlas .scroll svg [role=button]:focus-visible{outline:2px solid var(--accent)}
.dwe .atlas .muted{opacity:.75;font-size:13px}
.dwe .atlas .pill{background:var(--tint);padding:2px 8px;border-radius:10px}
.dwe .atlas h2{font-size:18px;margin:0}
.dwe .atlas input[type=range]{accent-color:var(--accent);padding:0}
.dwe .atlas table{border-collapse:separate;width:100%;border-spacing:0}
.dwe .atlas th,.dwe .atlas td{border-bottom:1px solid var(--edge);padding:4px;text-align:center;white-space:nowrap}
.dwe .atlas td:first-child,.dwe .atlas th{font-weight:600;background:var(--tint)}
.dwe .atlas table button{display:block;margin:4px auto;background:var(--tint);border-color:transparent}
.dwe .atlas button.active{background:#15685e;color:white}
.dwe .atlas .warn,.dwe .atlas .notice,.dwe .atlas button.failed,.dwe .atlas button.expired{border:1px solid var(--gold)}
@container(min-width:780px){.dwe .atlas .cols{grid-template-columns:minmax(0,1.8fr) minmax(260px,1fr)}}
.dwe .primary{background:#15685e;color:white}.dwe .primary:hover{background:#19574d}
` +
  theme +
  instrument +
  fieldStyle +
  lineStyle +
  networkStyle +
  threadStyle +
  productionStyle +
  workspaceStyle +
  navigationStyle +
  dossierStyle
export async function apply(ctx) {
  const unmount = await ctx.remote.$mount(remote)
  ctx.inject(['remote.worldEngine'], (ctx) => {
    // A conversation may contain hundreds of tool calls. Share one stylesheet
    // across cards and both workspace surfaces for the lifetime of the plugin.
    ctx.effect(() => {
      const element = document.createElement('style')
      element.textContent = style + chatStyle + progressStyle + storyStyle + movementStyle
      document.head.append(element)
      return () => element.remove()
    }, 'world styles')
    const send = async (session, action, previous, workspace) => {
      const knownHead = previous?.head ? { book: previous.book, request: previous.head.request } : undefined
      const result = await ctx.remote.worldEngine.dispatch(
        JSON.stringify({ session, action, knownHead, workspace, encoding: responseEncoding() })
      )
      if (!result.ok) throw Error(result.error?.message || '无法连接世界服务')
      const data = await decodeResponse(result.value)
      if (data.error) throw Error(data.error)
      if (data.reuseHead) {
        if (!knownHead || knownHead.book !== data.book || knownHead.request !== data.reuseHead)
          return send(session, { op: 'state' })
        return { ...data, head: previous.head, pulse: previous.pulse }
      }
      return data
    }
    const ask = async (sessionId, book, base, item) => {
      const scope = ctx.sessions.scope(sessionId)
      if (!scope) throw Error('当前会话不可用，请重新打开对话')
      return insertReference(
        {
          get input() {
            const current = ctx.sessions.scope(sessionId)
            return current?.get('conversation')?.input?.for(current)
          },
          sidebar: ctx.sidebarRight,
          book,
          base,
          summary: () => send(sessionId, { op: 'summary' })
        },
        item
      )
    }
    // One lightweight watcher per session. Cards do not poll the entire book.
    const watches = new Map()
    const refresh = (session) => watches.get(session)?.check(true)
    function subscribe(session, listener) {
      if (!watches.has(session)) {
        const listeners = new Set()
        let summary,
          revision = 0
        let checking = false
        const check = async (force = false) => {
          if (checking && !force) return
          checking = true
          const sequence = ++revision
          try {
            const next = await send(session, { op: 'summary', token: force ? undefined : summary?.token })
            if (sequence !== revision || next.unchanged) return
            summary = next
            for (const fn of listeners) fn(next)
          } catch {
            // A dropped connection will retry on the next tick.
          } finally {
            if (sequence === revision) checking = false
          }
        }
        watches.set(session, { listeners, check, timer: setInterval(check, 2200), current: () => summary })
        check()
      }
      const watch = watches.get(session)
      watch.listeners.add(listener)
      if (watch.current()) {
        listener(watch.current())
        watch.check()
      }
      return () => {
        watch.listeners.delete(listener)
        if (!watch.listeners.size) {
          clearInterval(watch.timer)
          watches.delete(session)
        }
      }
    }
    // Some host surfaces (notably the sidebar) are global slots. Relay
    // the same immutable Turn snapshot from the session-scoped composer.
    const turns = new Map()
    function watchTurn(sessionId, listener) {
      if (!turns.has(sessionId)) turns.set(sessionId, { listeners: new Set() })
      const entry = turns.get(sessionId)
      entry.listeners.add(listener)
      return () => {
        entry.listeners.delete(listener)
        if (!entry.listeners.size) turns.delete(sessionId)
      }
    }
    function useTurn(sessionId, useConversation) {
      const turn = useConversation?.(latestTurn)
      const [fallback, publish] = useState(() => turns.get(sessionId)?.value)
      React.useLayoutEffect(() => {
        if (!sessionId) return
        const stop = watchTurn(sessionId, publish)
        const value = turns.get(sessionId).value
        if (value) publish(value)
        return stop
      }, [sessionId])
      React.useLayoutEffect(() => {
        const entry = turns.get(sessionId)
        if (!entry || !turn || turn === entry.value) return
        entry.value = turn
        for (const fn of entry.listeners) fn(turn)
      }, [sessionId, turn])
      return turn ?? fallback
    }
    function Panel({ sessionId, initialTab, useConversation }) {
      const turn = useTurn(sessionId, useConversation)
      const [data, set] = useState(null),
        [error, fail] = useState(''),
        writing = useRef(false),
        revision = useRef(0)
      const workspace = initialTab === 'activity' && !data?.head ? 'directory' : undefined
      const run = async (action, onError) => {
        if (writing.current) return false
        writing.current = true
        revision.current++
        try {
          // A direct state request from the directory opens the complete
          // workspace. Once open it stays complete, including during edits.
          const view =
            action.op === 'state'
              ? undefined
              : action.op === 'lineSwitch' && initialTab === 'activity'
                ? 'directory'
                : workspace
          const value = await send(sessionId, action, data, view)
          if (!value.unchanged) set(value)
          refresh(sessionId)
          fail('')
          return true
        } catch (e) {
          if (typeof onError === 'function') onError(e.message)
          else fail(String(e))
        } finally {
          writing.current = false
        }
      }
      useEffect(() => {
        let live = true,
          busy = false
        const refresh = async () => {
          if (busy || writing.current) return
          const start = revision.current
          busy = true
          try {
            const value = await send(sessionId, { op: 'state', stamp: data?.stamp }, data, workspace)
            if (live && start === revision.current && !value.unchanged) set(value)
          } catch (e) {
            if (live && start === revision.current) fail(String(e))
          } finally {
            busy = false
          }
        }
        refresh()
        const stop = subscribe(sessionId, refresh)
        return () => {
          live = false
          stop()
        }
      }, [sessionId, data?.stamp, workspace])
      const mode = useAppearance()
      const head = data?.head ?? data?.directory
      return (
        <div
          className="dwe dwTerminal"
          data-mode={mode}
          data-surface={initialTab === 'atlas' ? 'full' : 'sidebar'}
          style={
            initialTab === 'atlas'
              ? {
                  // This view spans the host's chat gutters. Keep it above their
                  // resize handles while leaving the floating composer accessible.
                  position: 'relative',
                  zIndex: 1,
                  paddingBottom: 'max(175px, 21vh)',
                  scrollPaddingBottom: 'max(175px, 21vh)'
                }
              : undefined
          }
        >
          {error && <p role="alert">{error}</p>}
          {!data && !error && <p>正在读取项目…</p>}
          {data && !head ? (
            <>
              <RunPanel turn={turn} />
              {turn?.status !== 'open' && (
                <Library
                  resourceStamp={data.resourceStamp}
                  library={data.library}
                  mode={mode}
                  writingMode={data.writingMode}
                  mandate={data.mandate}
                  fail={fail}
                  run={run}
                  send={(a) => send(sessionId, a)}
                />
              )}
            </>
          ) : (
            head && (
              <>
                <Workspace
                  key={data.book}
                  reviewScope={ctx.sessions.scope(sessionId)}
                  turn={turn}
                  mode={mode}
                  initialTab={initialTab}
                  followCards={initialTab === 'activity' ? (read) => followCards(sessionId, read) : undefined}
                  data={data}
                  ask={(item) => ask(sessionId, data.book, head.base + 1, item)}
                  send={(a) => send(sessionId, a)}
                  run={run}
                  fail={fail}
                />
              </>
            )
          )}
        </div>
      )
    }
    const Surface = ({ sessionId, useConversation }) => (
      <Panel key={sessionId} sessionId={sessionId} useConversation={useConversation} initialTab="activity" />
    )
    const FullView = ({ sessionId, useConversation }) => (
      <Panel key={sessionId} sessionId={sessionId} useConversation={useConversation} initialTab="atlas" />
    )
    const slot = (name, options, view) =>
      ctx.slots.inject(name, () => ctx.slots.register({ name, ...options }, view))
    ctx.effect(
      () =>
        ctx.sidebarRightTabs.register({
          id,
          kind: 'world',
          title: () => '世界动态',
          guide: [
            { id: 'world', order: 28, title: () => '世界动态', description: () => '创作与审阅当前会话的世界' }
          ]
        }),
      'world tab'
    )
    // The host may mount the sidebar only after the tool card was clicked.
    const links = new Map(),
      receivers = new Map()
    const deliver = (session) => {
      const receiver = receivers.get(session),
        link = links.get(session)
      if (!receiver || !link) return
      links.delete(session)
      if (Date.now() < link.expires) receiver(link.request)
    }
    const followCards = (session, read) => {
      receivers.set(session, read)
      deliver(session)
      return () => {
        if (receivers.get(session) === read) receivers.delete(session)
      }
    }
    const open = (session, request) => {
      if (request) links.set(session, { request, expires: Date.now() + 15000 })
      else links.delete(session)
      ctx.sidebarRight.openTab('world')
      deliver(session)
    }
    // The host emits turnTail after a turn closes. While it is open, only
    // the most recent saved world_edit row owns the live projection.
    function ActiveEdit({ sessionId, receipt }) {
      const watch = React.useCallback((notify) => watchTurn(sessionId, notify), [sessionId])
      const turn = React.useSyncExternalStore(watch, () => {
        const latest = turns.get(sessionId)?.value
        if (latest?.status !== 'open' || latest.end) return null
        const step = latest.data.get(progressKey)?.steps.findLast((s) => s.marker)
        return step?.tool === 'world_edit' && step.marker.draft === receipt ? latest : null
      })
      return turn && <RunPanel turn={turn} compact sessionId={sessionId} send={send} />
    }
    for (const [key, label] of Object.entries(toolLabels))
      slot('tool.call.toolview', { key }, (props) => (
        <ToolRow
          {...props}
          tool={key}
          label={label}
          ActiveEdit={ActiveEdit}
          openWorld={(request) => open(props.sessionId, request)}
        />
      ))
    ctx.uiConversation.events.register(submissions)
    ctx.uiConversation.events.register(progress)
    slot('conversation.chat.turnTail', { id: turnKey, order: 15 }, ({ sessionId, turn, seq }) => {
      const receipts = turn.data.get(turnKey)
      return (
        <>
          <RunPanel turn={turn} compact />
          {receipts
            ?.filter((v) => v.seq <= (turn.end?.seq ?? seq))
            .map((receipt) => (
              <Submission
                key={sessionId + receipt.call}
                {...{ sessionId, receipt, send, subscribe, refresh }}
                reviewScope={ctx.sessions.scope(sessionId)}
                ask={(item, book, base) => ask(sessionId, book, base, item)}
                openWorld={(request) => open(sessionId, request)}
              />
            ))}
        </>
      )
    })
    function Entry({ sessionId, useSessions, useConversation, first }) {
      const turn = useTurn(sessionId, useConversation)
      const preset = useSessions((state) => state.byId[sessionId]?.projectionValues?.agentPreset)
      const [summary, set] = useState(null)
      useEffect(() => {
        if (preset === 'world') return subscribe(sessionId, set)
      }, [sessionId, preset])
      if (preset !== 'world') return null
      const bound = summary?.world
      return (
        <div className="dwEntry">
          {first && !bound && (
            <span>{summary?.writingMode === 'analysis' ? '引用原著，或' : '直接说出故事构想，或'}</span>
          )}
          <button type="button" onClick={() => open(sessionId)} title="打开世界动态">
            {turn?.status === 'open' ? <RunLabel turn={turn} /> : <b>{bound || '选择世界'}</b>}
            {!!summary?.pending && <span>待审 {summary.pending}</span>}
          </button>
          <ModePicker
            mode={summary?.writingMode}
            running={turn?.status === 'open'}
            save={async (mode) => {
              const result = await send(sessionId, { op: 'writingMode', mode })
              set(result)
              refresh(sessionId)
            }}
          />
        </div>
      )
    }
    slot('sidebar.right.pane.tab', { key: id }, Surface)
    slot('conversation.view', { id: 'world', order: 20, label: () => '世界' }, FullView)
    slot('conversation.hero.options', { id, order: 15 }, (props) => (
      <Entry key={props.sessionId} {...props} first />
    ))
    slot('conversation.composer.dock', { id, order: 15 }, (props) => (
      <Entry key={props.sessionId} {...props} />
    ))
  })
  return unmount
}
