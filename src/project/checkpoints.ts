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
    reviewed: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-f0-9]{24}$/),
            reason: z.string().trim().min(1).max(240)
          })
          .strict()
      )
      .optional(),
    stage: id.optional()
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, '检查点至少需要一个字段')
export type Checkpoint = z.infer<typeof checkpoint>

// Bound one tool submission, not the cumulative snapshot read from an
// archive or a work branch. Stored decisions are keyed by active evidence.
export const checkpointInput = checkpoint.refine(
  (v) => (v.reviewed?.length ?? 0) <= 100,
  '每次最多核对 100 项。请分批提交，沿用最新 draft。'
)

// Return the current decisions with their evidence through reviewedRead.
// Never echo the entire ledger on every resume or author preview.
export function checkpointSummary(notes?: Checkpoint) {
  if (!notes?.reviewed?.length) return notes
  const { reviewed, ...other } = notes
  return Object.keys(other).length ? other : undefined
}

// A source describes one immutable step. It has no author grants and does
// not retire the original task, even when the two objectives now differ.
export const draftStep = z.object({ task: id, step: z.number().int().positive() }).strict()
export const draftOrigin = draftStep.extend({
  base: z.number().int().nonnegative(),
  objective: id,
  checks: z.number().int().nonnegative()
})
export type DraftOrigin = z.infer<typeof draftOrigin>
