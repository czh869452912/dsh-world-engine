import type { Context } from '@deepseek-ai/cordis'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import { z } from 'zod'
import { digest } from '../project/digest.js'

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
  if (!parsed.success || parsed.data.phase === 'complete') return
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
