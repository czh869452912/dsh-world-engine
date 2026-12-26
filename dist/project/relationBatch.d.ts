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
    from: string;
    id: string;
    to: string[];
    label: string;
    op: "relation.batch";
    event?: string | undefined;
    membership?: boolean | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}, {
    from: string;
    id: string;
    to: string[];
    label: string;
    op: "relation.batch";
    event?: string | undefined;
    membership?: boolean | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}>, {
    from: string;
    id: string;
    to: string[];
    label: string;
    op: "relation.batch";
    event?: string | undefined;
    membership?: boolean | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}, {
    from: string;
    id: string;
    to: string[];
    label: string;
    op: "relation.batch";
    event?: string | undefined;
    membership?: boolean | undefined;
    ended?: boolean | undefined;
    replaces?: string | undefined;
}>;
type Batch = z.infer<typeof relationBatch>;
export declare function applyRelations(p: Project, batch: Batch): void;
export declare function verifyRelationBatches(view: View, ops: {
    op: string;
}[]): void;
export {};
