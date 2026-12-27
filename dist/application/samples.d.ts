import { z } from 'zod';
import type { Library } from '../project/store.js';
export declare const sampleSource: z.ZodObject<{
    request: z.ZodString;
    work: z.ZodString;
    unit: z.ZodString;
    row: z.ZodNumber;
    reference: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    row: number;
    unit: string;
    work: string;
    request: string;
    reference?: string | undefined;
}, {
    row: number;
    unit: string;
    work: string;
    request: string;
    reference?: string | undefined;
}>;
type Target = z.infer<typeof sampleSource>;
export declare function previewSample(db: Library, book: string, target: Target): {
    token: string;
    adapter: string;
    input: {
        format: string;
        lines: string[];
    } | undefined;
    provenance: {
        target: {
            row: number;
            unit: string;
            work: string;
            request: string;
            reference?: string | undefined;
        };
        base: number;
        module: string;
        moduleVersion: string;
        style: string | undefined;
        plan: string;
        result: string;
        basis: string;
        page: string | undefined;
        pageVersion: string | undefined;
        shot: string | undefined;
        reference: {
            mediaId: string | undefined;
            revision: number;
            fingerprint: string;
        } | undefined;
        claims: {
            version: string;
            quote: string;
            step?: string | undefined;
            beat?: string | undefined;
            facet?: string | undefined;
        }[];
    };
    gaps: string[];
};
export declare function keepSample(db: Library, session: string, book: string, target: Target, token: string, simulation?: string): {
    id: string;
    status: "pending";
};
export declare function sampleHistory(db: Library, book: string, work: string, unit: string, offset: number): {
    nextOffset?: number | undefined;
    rows: {
        changes: string[];
        adapter: string;
        input: {
            format: string;
            lines: string[];
        } | undefined;
        provenance: {
            target: {
                row: number;
                unit: string;
                work: string;
                request: string;
                reference?: string | undefined;
            };
            base: number;
            module: string;
            moduleVersion: string;
            style: string | undefined;
            plan: string;
            result: string;
            basis: string;
            page: string | undefined;
            pageVersion: string | undefined;
            shot: string | undefined;
            reference: {
                mediaId: string | undefined;
                revision: number;
                fingerprint: string;
            } | undefined;
            claims: {
                version: string;
                quote: string;
                step?: string | undefined;
                beat?: string | undefined;
                facet?: string | undefined;
            }[];
        };
        gaps: string[];
        simulation?: string;
        status: "pending";
        id: string;
    }[];
};
export {};
