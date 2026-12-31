import { z } from 'zod'
import { checkpoint, draftOrigin } from './checkpoints.js'
import { authorSettings } from './preferenceSchema.js'
import { roleLog } from './roleLog.js'
import { evaluate, id } from './schema.js'
import type { Project } from './model.js'
import type { Registry } from '../services/registry.js'

const count = z.number().int().nonnegative()
const text = z.string()
const fingerprint = text.regex(/^[a-f0-9]{64}$/)
const unit = z.object({ work: id, unit: id })
const research = z.object({
  byKind: z.record(z.object({ searches: count, hits: count })).optional(),
  supplied: z.array(text),
  settings: count,
  perceptions: count,
  memories: count,
  facts: count,
  excerpts: count,
  manuscript: count,
  searches: count,
  hits: count
})
// Tool retry inputs and DSH child-session identities must stay on the source
// machine. The manuscript, evidence and counts are useful in a later review.
export function portableDraft(
  payload: { project: Project; session?: string; input?: unknown; viewWrites?: Record<string, unknown>[] },
  session: string
) {
  const { session: owner, input, viewWrites, ...data } = payload
  return {
    own: owner === session,
    data: viewWrites ? { ...data, viewWrites: viewWrites.map(({ child, ...write }) => write) } : data
  }
}

export function draftReader(registry: Registry) {
  const shape = z
    .object({
      project: z.unknown(),
      objective: id,
      checkpoint: checkpoint.optional(),
      derivedFrom: draftOrigin.optional(),
      reverted: count.positive().optional(),
      rebasedFrom: z.object({ task: id, step: count.positive(), base: count }).strict().optional(),
      passed: z.boolean(),
      checks: z.array(registry.parser('kind')),
      // The original commands are audit data. Never execute them on import.
      operations: z.array(z.object({ op: id }).passthrough()),
      settings: authorSettings.optional(),
      roles: roleLog.optional(),
      viewWrites: z
        .array(
          unit
            .extend({
              proof: fingerprint,
              scope: fingerprint.optional(),
              unheard: text.optional(),
              action: z.enum(['write', 'refresh', 'revise']).optional(),
              research: research.optional()
            })
            .strict()
        )
        .optional(),
      followVersion: z.literal(2).optional(),
      auto: z.boolean().optional(),
      journey: z
        .object({
          milestones: z.array(id).min(1),
          evidence: z.array(
            z.object({
              index: count.positive(),
              beat: id,
              step: id,
              change: text,
              basis: fingerprint,
              parallel: id.optional(),
              wait: text.optional()
            })
          ),
          hold: text.optional()
        })
        .optional(),
      catchUp: z.boolean().optional(),
      followPause: text.optional(),
      review: z.record(text).optional(),
      suggestions: unit
        .extend({
          title: text,
          rows: z.array(
            z.object({
              link: z.object({ pick: count, row: count.positive(), quote: text, shot: id.optional() }),
              at: count,
              via: text.optional(),
              scope: text.optional(),
              source: text
            })
          )
        })
        .optional(),
      requireScene: z.boolean().optional(),
      confirmed: z.array(unit).optional(),
      preserveHistory: z.boolean().optional(),
      pause: text.optional(),
      removed: z.object({ total: count, refs: z.array(text) }).optional()
    })
    .strict()
  return (data: Record<string, unknown>, session?: string) => {
    const parsed = shape.parse(data)
    const { project } = evaluate(parsed.project, registry)
    // Keep the JSON key order of frozen settings, operation logs, proofs and
    // journey evidence. Some identities are hashes of their serialization.
    return { ...(data as typeof parsed), project, session, input: '' }
  }
}
