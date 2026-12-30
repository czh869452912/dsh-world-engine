import type { Context } from '@deepseek-ai/cordis';
import type { Library } from '../../project/store.js';
import { type Effect } from './actions.js';
import { type Node } from './ui.js';
import { type Mention } from './mentions.js';
type Scope = {
    sessionId?: string;
    backend?: string;
};
type Action = (scope: Scope, event: {
    value?: Record<string, unknown>;
}) => Effect | [] | Promise<Effect>;
type Feed = (scope: Scope, emit: (data: object | null) => void) => () => void;
type Surface = {
    view: (scope: Scope, caps?: {
        features?: string[];
        components?: string[];
    }) => Node | Promise<Node>;
    data: Feed;
    actions: Record<string, Action>;
};
type Bridge = {
    readPickedFile?(handle: string): Uint8Array;
    canvas?(id: string, spec: Omit<Surface, 'view'>): void;
    panel(id: string, spec: Surface): void;
    dock?(id: string, spec: Surface): void;
    strip(id: string, feed: Feed): void;
    on(id: string, action: Action): void;
    mention?(id: string, handler: (query: string, scope: Scope) => Mention[]): void;
    fence?(id: string, render: (block: {
        content: string;
    }, scope: Scope) => Node): void;
    refresh(id: string, scope: Scope): void;
};
export declare function authorSession(ctx: Context, scope: Scope): string | undefined;
export declare function installGo(ctx: Context): void;
export declare function registerGo(go: Bridge, db: Library, authorize: (scope: Scope) => string | undefined, create?: () => Promise<{
    sessionId: string;
}>, folder?: (id: string) => string | undefined): (session?: string) => void;
export {};
