import { z } from 'zod';
import { id } from './model.js';
import { perspectives } from './preferences.js';
const viewGrant = z
    .object({
    ref: z.string().max(240),
    field: z.string().min(1).max(40).optional(),
    related: z.literal(true).optional(),
    from: z.number().int().nonnegative().max(1000000),
    until: z.number().int().nonnegative().max(1000000).optional(),
    stamp: z
        .string()
        .regex(/^[0-9a-f]{64}$/)
        .optional()
})
    .strict();
const followView = z
    .object({
    work: id,
    title: id.optional(),
    perspective: z.enum(perspectives),
    actor: id.optional(),
    isolated: z.boolean().optional(),
    paused: z.boolean().optional(),
    includeSide: z.boolean().optional(),
    voice: z.string().trim().min(1).max(600).optional(),
    references: z.array(viewGrant).max(256).optional(),
    range: z.literal('new').optional(),
    since: z.number().int().nonnegative().optional()
})
    .strict();
export const authorSettings = z
    .object({
    offstage: z.boolean().optional(),
    complete: z.boolean().optional(),
    follow: z.boolean(),
    perspective: z.enum(perspectives),
    actor: id.optional(),
    primary: id.optional(),
    views: z.array(followView).max(32).optional()
})
    .strict();
