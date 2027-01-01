import { z } from 'zod'
import { id, offeredRules } from './model.js'

export const draftRoleLimit = 6
const tick = z.number().int().nonnegative()
export const roleLimits = {
  step: '本步已用完两次委派',
  draft: '本稿已用完六次委派',
  operations: '本步没有剩余的操作名额',
  receipts: '本书已保存 500 次单刻回应',
  menu: '同一渠道的备选规则超过六条',
  input: '角色材料和选项超过输入上限'
}
export type RoleLimit = keyof typeof roleLimits

// Author audit data only. No child transcript, model response, session id,
// prompt, or authorization is needed to replay the selected operations.
export const roleLog = z
  .object({
    more: z.boolean(),
    limits: z
      .array(z.enum(['step', 'draft', 'operations', 'receipts', 'menu', 'input']))
      .max(6)
      .optional(),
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
            choices: offeredRules.optional(),
            contextVersion: z.literal(2).optional(),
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
