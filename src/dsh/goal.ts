import type { Context } from '@deepseek-ai/cordis'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import { z } from 'zod'
import { digest } from '../project/digest.js'
import type { Library } from '../project/store.js'

const goal = z.object({
  id: z.string().min(1),
  objective: z.string(),
  revision: z.number().int().positive(),
  phase: z.enum(['active', 'paused', 'blocked', 'complete']),
  activation: z.enum(['armed', 'disarmed']),
  roundsStarted: z.number().int().nonnegative(),
  maxGoalRounds: z.number().int().positive()
})

// The optional host owns continuation. A task can remember which goal it
// served, but cannot arm a driver, change its budget or mark it complete.
export function hostGoal(ctx: Context, agent: ToolExecution['agent']) {
  if (!agent || typeof ctx.get !== 'function') return
  const service = ctx.get('goals')
  if (!service?.get) return
  const parsed = goal.safeParse(service.get(agent))
  if (!parsed.success) return
  const { id, objective, ...current } = parsed.data
  return {
    current,
    stamp: {
      key: digest(id),
      objective: digest(objective),
      revision: current.revision
    }
  }
}

type Agent = NonNullable<ToolExecution['agent']>
const source = z.object({
  kind: z.literal('goal'),
  goalId: z.string().min(1),
  revision: z.number().int().positive(),
  round: z.number().int().positive()
})
type Origin = { turn: number; manual: boolean; round?: z.infer<typeof source>; starts?: Map<string, number> }
export type GoalPolicy = { hold?: string; blocked?: string }

// DSH supplies the turn origin out-of-band. Never infer it from prompt text,
// a checkpoint, a tool argument or the fact that a goal happens to be armed.
export function goalRounds(ctx: Context, db: Library) {
  const origins = new WeakMap<Agent, Origin>()
  function claim(agent: Agent, turn: number, message: { kind: string }) {
    const prior = origins.get(agent)
    if (prior?.turn !== turn) origins.set(agent, { turn, manual: false })
    const round = source.safeParse(message)
    if (round.success) origins.set(agent, { turn, manual: false, round: round.data })
    else if (message.kind === 'user' && !origins.get(agent)?.round) origins.set(agent, { turn, manual: true })
  }

  function inspect(agent: Agent | undefined, book?: string, task?: string) {
    if (!agent) return
    const live = hostGoal(ctx, agent)
    const origin = origins.get(agent)
    const round = origin?.round
    if (!live && !round) return
    let hold: string | undefined
    if (
      !live ||
      (round &&
        (digest(round.goalId) !== live.stamp.key ||
          round.revision !== live.stamp.revision ||
          round.round !== live.current.roundsStarted))
    )
      hold = '本轮宿主目标或版本已变化。停止自动续接，等待作者指示。'
    else if (live.current.phase !== 'active' || live.current.activation !== 'armed')
      hold =
        live.current.phase === 'complete'
          ? '宿主目标已完成，仅核对进度。等待作者提出新的要求。'
          : '宿主目标暂停、遇阻或尚未激活。仅核对进度，等待作者指示。'
    else if (book && task) {
      const session = agent.session.id
      const rows = db.sessionTasks(book, session)
      const row = rows.find((r) => r.task === task)
      const { key, objective } = live.stamp
      if (!row || row.contextKey !== key || row.contextObjective !== objective)
        hold = '本稿未关联当前目标或目标内容已改变。先核对宿主目标、原范围和验收条件，等待作者指示。'
      else if (!origin?.manual) {
        const candidates = rows.filter(
          (r) =>
            r.base === row.base &&
            r.status !== 'accepted' &&
            r.contextKey === key &&
            r.contextObjective === objective
        )
        if (candidates.length > 1 && db.access.selected(book, session, row.base, key, objective) !== task)
          hold = '同一目标有多份稿件。本稿未被选定，请用 world_read({resume:true}) 核对作者选择。'
      }
    }
    return { live, hold, blocked: hold && !origin?.manual ? hold : undefined }
  }
  function requireWrite(agent: Agent | undefined, book?: string, task?: string) {
    const state = inspect(agent, book, task)
    if (state?.blocked) throw Error(state.blocked)
    return state?.live
  }
  // A draft may span many user turns. Count world time from the first
  // successful edit in this turn, including when the prose is saved later.
  // This is a receipt only. The author can request any number of scenes.
  function progress(
    agent: Agent | undefined,
    book: string,
    report: { task: string; base: number; changes: { to: number } },
    from?: number
  ) {
    const origin = agent && origins.get(agent)
    if (!agent || !origin?.manual || db.writingMode(agent.session.id) !== 'story') return
    const starts = (origin.starts ??= new Map())
    const key = JSON.stringify([book, report.task, report.base])
    const start = starts.get(key) ?? from
    // Idempotent repeats and independent writer deliveries never open a
    // time interval in a later turn by themselves.
    if (start === undefined) return
    starts.set(key, start)
    const to = report.changes.to
    if (to <= start) return
    return { from: start, to, advanced: to - start }
  }
  return { claim, clear: (agent: Agent) => origins.delete(agent), inspect, requireWrite, progress }
}
