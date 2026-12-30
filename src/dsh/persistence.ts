import type { Context } from '@deepseek-ai/cordis'
import { createUserMessage, type ContextFormed } from '@deepseek-ai/dsh-llm'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import type { Library } from '../project/store.js'
import type { review } from '../application/tasks.js'
import type { goalRounds } from './goal.js'

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'world-progress': { kind: 'world-progress' } & ContextFormed
  }
}

type Agent = NonNullable<ToolExecution['agent']>
type Report = ReturnType<typeof review>
type Active = {
  book: string
  task: string
  step: number
  base: number
  mode: string
  progress: string
  text: string
}
type Turn = { turn: number; active?: Active; reminded?: string; interrupted?: boolean }

// Use only the official, synchronous end-of-turn boundary. Never start a
// background turn, poll an old draft or treat opening a draft as consent.
export function trackJourney(ctx: Context, db: Library, rounds: ReturnType<typeof goalRounds>) {
  const turns = new WeakMap<Agent, Turn>()
  ctx.on('agent/inbox/claimed', ({ agent, turn, message }) => {
    rounds.claim(agent, turn, message.source)
    const state = turns.get(agent)
    if (!state || state.turn !== turn) {
      turns.set(agent, { turn })
      return
    }
    if (message.source.kind === 'user' && state.active) {
      state.interrupted = true
      state.active = undefined
    }
  })
  ctx.on('agent/status', ({ agent, status }) => {
    if (status === 'idle') {
      turns.delete(agent)
      rounds.clear(agent)
    }
  })
  ctx.on('agent/turn-stopping', ({ agent, turn, signal }) => {
    const state = turns.get(agent)
    const item = state?.active
    if (
      !item ||
      state?.turn !== turn ||
      signal.aborted ||
      state.interrupted ||
      agent.inbox.nextTurn.length ||
      agent.inbox.nextStep.length ||
      state.reminded === item.progress
    )
      return
    const session = agent.session.id
    if (
      db.bound(session) !== item.book ||
      rounds.inspect(agent, item.book, item.task)?.hold ||
      !db.access.canRevise(item.book, session, item.task) ||
      db.writingMode(session) !== item.mode ||
      db.currentRevision(item.book) !== item.base
    )
      return
    const latest = db.taskState(item.book, item.task)
    if (!latest || latest.proposal || latest.step !== item.step) return
    state.reminded = item.progress
    agent.steer(
      createUserMessage({
        content: [{ type: 'text', text: item.text }],
        source: { kind: 'world-progress', form: 'notice', summary: '自动推进 · 继续未完成的创作目标' }
      })
    )
  })
  return (agent: Agent | undefined, book: string, r?: Report) => {
    if (!agent) return
    const state = turns.get(agent)
    if (!state || state.interrupted) return
    state.active = undefined
    if (!r) return
    const j = r.validation.journey
    const f = r.validation.follow
    if (
      (!j && !((f?.remaining || f?.reviews) && (r.catchUp || f.isolated))) ||
      f?.blocked ||
      r.followPause ||
      j?.hold ||
      r.latestStep ||
      r.request ||
      !['blocked', 'validated'].includes(r.status)
    )
      return
    const { task, step, base } = r
    // A no-op save or another explanation cannot buy a new retry.
    const progress = JSON.stringify([
      task,
      j?.done,
      j?.scenes,
      j?.sideScenes,
      r.changes.to,
      f?.total,
      f?.remaining,
      f?.reviews,
      r.status
    ])
    const draft = task + '@' + step
    state.active = {
      task,
      step,
      base,
      book,
      progress,
      mode: db.writingMode(agent.session.id),
      text:
        '本轮自动推进尚未完成。先 world_read({draft:"' +
        draft +
        '"}) 核对最新稿、作者原目标和 validation。优先执行最外层 next。校验未通过先修正，勿重复预检或送审。' +
        (!j || j.complete
          ? f?.remaining || f?.reviews
            ? '沿用 validation.follow，继续补齐手稿。'
            : '核对回执，依作者要求完成复核或送审。'
          : '按 journey.current 自然推进，检查场外机会和角色反应。不要按固定场数收尾。') +
        '沿用本稿，不代作者采纳。若作者已叫停、有重大分岔或无法继续，用 world_edit({draft,changes:[],hold:"具体原因"}) 保存暂停点，并说明卡在哪里。'
    }
  }
}
