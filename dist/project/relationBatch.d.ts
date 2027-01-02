import { z } from 'zod';
import type { View } from '../knowledge/graph.js';
import { type Project } from './model.js';
export declare const relationBatch: z.ZodEffects<z.ZodObject<{
    from: z.ZodString;
    label: z.ZodString;
    membership: z.ZodOptional<z.ZodBoolean>;
    event: z.ZodOptional<z.ZodString>;
    ended: z.ZodOptional<z.ZodBoolean>;
} & {
    op: z.ZodLiteral<"relation.batch">;
    id: z.ZodString;
    to: z.ZodArray<z.ZodString, "many">;
    replaces: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    id: string;
    from: string;
    to: string[];
    label: string;
    op: "relation.batch";
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}, {
    id: string;
    from: string;
    to: string[];
    label: string;
    op: "relation.batch";
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}>, {
    id: string;
    from: string;
    to: string[];
    label: string;
    op: "relation.batch";
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}, {
    id: string;
    from: string;
    to: string[];
    label: string;
    op: "relation.batch";
    membership?: boolean | undefined;
    event?: string | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}>;
type Batch = z.infer<typeof relationBatch>;
export declare const batchRelationId: (id: string, index: number) => string;
export declare function applyRelations(p: Project, batch: Batch): void;
export declare function verifyRelationBatches(view: View, ops: {
    op: string;
}[]): void;
export {};
