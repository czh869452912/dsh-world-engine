import { z } from 'zod'
import { id } from './model.js'

// Working notes are editable. They cannot change a task's objective, checks,
// author permissions or the evidence recorded by deterministic validation.
export const checkpoint = z
  .object({
    next: z.string().trim().min(1).max(800).optional(),
    open: z.array(z.string().trim().min(1).max(400)).max(24).optional(),
    done: z.array(z.string().trim().min(1).max(400)).max(24).optional(),
    refs: z.array(z.string().trim().min(1).max(1208)).max(32).optional(),
    stage: id.optional()
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, '检查点至少需要一个字段')
export type Checkpoint = z.infer<typeof checkpoint>
