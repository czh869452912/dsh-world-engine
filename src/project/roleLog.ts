import { z } from 'zod'
import { id } from './model.js'

export const draftRoleLimit = 6
const tick = z.number().int().nonnegative()

// Author audit data only. No child transcript, model response, session id,
// prompt, or authorization is needed to replay the selected operations.
export const roleLog = z
  .object({
    more: z.boolean(),
    rows: z
      .array(
        z
          .object({
            actor: id,
            source: z.string().min(1).max(1200),
            via: id,
            index: tick,
            at: tick,
            delivered: tick,
            basis: z.string().regex(/^[a-f0-9]{64}$/),
            state: z.enum(['selected', 'wait', 'review', 'unavailable', 'conflict']),
            rule: id.optional(),
            goal: id.optional()
          })
          .strict()
      )
      .max(draftRoleLimit)
  })
  .strict()
export type RoleLog = z.infer<typeof roleLog>
