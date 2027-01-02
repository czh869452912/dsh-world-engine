import { type Command, type Desk, type Page, type Screen, type Effect } from './ui.js';
import { type AtlasFeed, type AtlasPage } from './atlas.js';
import { type FormData } from './forms.js';
export type { Effect } from './ui.js';
type Canvas = Pick<AtlasFeed, 'enter'> & {
    readonly showingDesk?: boolean;
};
export declare const stale: Effect;
export declare class Navigation {
    private edits;
    private editor?;
    private selection;
    private releaseBranch?;
    private page;
    private history;
    private tickets;
    private destinations;
    private form;
    private values;
    private version;
    private launch?;
    private underlay?;
    private control;
    private path;
    private reset;
    open(page?: Page): void;
    move(page: Page): void;
    private sync;
    progress(s: Desk): any;
    atlasStart(s: Desk): AtlasPage | undefined;
    follow(s: Desk, page: Page, feed: Canvas): void;
    private onMap;
    detach(feed: Canvas): boolean;
    defaults(s: Desk): FormData;
    render(s: Desk, features?: readonly string[], components?: readonly string[], expand?: Screen['expand']): import("./ui.js").Node;
    navigate(s: Desk, event: Record<string, unknown>): Effect;
    inspect(s: Desk, ticket?: unknown): {
        page: Page;
        command: Command | undefined;
    };
    selected(s: Desk, value: Record<string, unknown>, read: (handle: string) => Uint8Array): Effect;
    image(s: Desk, value: Record<string, unknown>): Promise<Effect>;
    private read;
    transfer(s: Desk, value: Record<string, unknown>, authorized: () => boolean, refresh: () => void): Effect;
    invoke(s: Desk, value: Record<string, unknown>, control?: 'show-atlas' | 'locate-atlas' | 'run'): Effect;
}
