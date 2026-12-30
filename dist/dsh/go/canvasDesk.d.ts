import { type AtlasPage } from './atlas.js';
import { type Desk, type Effect, type Page } from './ui.js';
export declare class DeskFeed {
    private emit;
    private nav;
    private session;
    private version;
    private ticket;
    private previous;
    private cleared;
    private map?;
    constructor(emit: (frame: object | null) => void);
    get showingDesk(): boolean;
    reopen(s: Desk): void;
    enter(s: Desk, target: AtlasPage): boolean;
    explore(s: Desk, value: Record<string, unknown>): [] | Page | Effect | undefined;
    tick(id: string, db: Desk['db']): void;
    clear(): void;
    update(s?: Desk, force?: boolean): void;
    handle(s: Desk, value: Record<string, unknown>): Page | Effect | [] | undefined;
}
