import type { JournalPage } from './journal.js';
import type { Library } from '../../project/store.js';
import type { MovementPage, MovementCommand } from './movement.js';
import type { ConnectionsPage, ConnectionsCommand } from './connections.js';
import type { DirectoryPage, DirectoryCommand } from './directory.js';
import type { WritePage, WriteCommand } from './write.js';
import type { QuotesPage, QuotesCommand } from './quotes.js';
import type { ArrangePage, ArrangeCommand } from './arrange.js';
import type { StagePage, StageCommand } from './stage.js';
import type { ScriptPage, ScriptCommand } from './script.js';
import type { OrderPage, OrderCommand } from './order.js';
import type { ProfilePage, ProfileCommand } from './profile.js';
import type { SamplesPage, SamplesCommand } from './samples.js';
import type { StudioPage, StudioCommand } from './studio.js';
import type { LensPage, LensCommand } from './lens.js';
import type { AnchorsPage, AnchorsCommand } from './anchors.js';
import type { CluesPage, CluesCommand } from './clues.js';
import type { StoryPage, StoryCommand } from './story.js';
import type { ProofPage, ProofCommand } from './proof.js';
import type { RelationsPage, RelationsCommand } from './relations.js';
import type { DossierPage, DossierCommand } from './dossier.js';
import type { WritingMode } from '../../project/preferences.js';
import type { LinePage, LineCommand } from './lines.js';
import type { SketchPage, SketchCommand } from './sketch.js';
import type { AtlasPage, AtlasCommand } from './atlas.js';
import type { FilePage, FileCommand } from './files.js';
import type { SyncPage, SyncCommand, Transfer } from './sync.js';
import type { MediaPage } from './media.js';
import type { ManuscriptPage, ManuscriptCommand } from './manuscript.js';
import type { ContinuePage, ContinueCommand } from './continue.js';
import type { SettingsPage, SettingsCommand } from './settings.js';
import type { ImpactPage, ImpactCommand } from './proposals.js';
export type Sample = boolean | 'tide' | 'campus' | 'pact';
export type Verdict = 'approve' | 'reject' | 'revise';
export type Source = {
    request: string;
} | {
    task: string;
    step: number;
};
export type Page = (MovementPage | ConnectionsPage | DirectoryPage | import('./overview.js').OverviewPage | WritePage | QuotesPage | ArrangePage | StagePage | ScriptPage | OrderPage | ProfilePage | SamplesPage | StudioPage | LensPage | AnchorsPage | CluesPage | StoryPage | ProofPage | JournalPage | ImpactPage | RelationsPage | DossierPage | LinePage | SketchPage | AtlasPage | FilePage | SyncPage | MediaPage | ManuscriptPage | ContinuePage | SettingsPage | {
    kind: 'home' | 'shelf' | 'modes' | 'queue' | 'lines' | 'compose';
} | {
    kind: 'create';
    sample: Sample;
} | {
    kind: 'bind' | 'switch';
    target: string;
    revision: number;
} | {
    kind: 'versions';
    target: string;
} | {
    kind: 'review';
    request: string;
    detail?: number;
    path?: number[];
    raw?: boolean;
} | {
    kind: 'confirm';
    request: string;
    verdict: Verdict;
} | {
    kind: 'reader';
    source?: Source;
    section?: string;
    item?: number;
    archive?: boolean;
} | {
    kind: 'people';
    search?: string;
    ref?: string;
    edit?: boolean;
    at?: number;
} | {
    kind: 'events';
    lane?: string;
    event?: string;
}) & {
    offset?: number;
    part?: number;
};
export type Command = import('./media.js').PreviewImage | MovementCommand | ConnectionsCommand | DirectoryCommand | WriteCommand | QuotesCommand | ArrangeCommand | StageCommand | ScriptCommand | OrderCommand | ProfileCommand | SamplesCommand | StudioCommand | LensCommand | AnchorsCommand | CluesCommand | StoryCommand | ProofCommand | ImpactCommand | RelationsCommand | DossierCommand | LineCommand | SketchCommand | AtlasCommand | FileCommand | SyncCommand | Transfer | ManuscriptCommand | ContinueCommand | SettingsCommand | {
    op: 'page';
    page: Page;
} | {
    op: 'back';
} | {
    op: 'create';
    sample: Sample;
} | {
    op: 'bind' | 'switch';
    target: string;
    revision: number;
} | {
    op: 'mode';
    mode: WritingMode;
} | {
    op: 'search';
} | {
    op: 'edit';
    ref: string;
} | {
    op: 'insert';
    text: string;
} | {
    op: 'resume';
    task: string;
    step: number;
} | {
    op: 'decide';
    request: string;
    verdict: Verdict;
    revision?: {
        task: string;
        step: number;
    };
};
export type Link = {
    id: string;
    args: Record<string, string>;
};
export type Node = {
    type: string;
    [key: string]: unknown;
};
export type Block = Node | undefined | false;
export type SessionEdits = {
    write?: import('./write.js').WriteEdit;
    quotes?: import('./quotes.js').QuotesEdit;
    stage?: import('./stage.js').StageEdit;
    arrange?: import('./arrange.js').ArrangeEdit;
};
export type Desk = {
    folder?: string;
    db: Library;
    session: string;
    book: string;
    base: number;
    title: string;
    branch: string;
    mode: WritingMode;
    pending: ReturnType<Library['submissions']>;
    draft?: ReturnType<Library['liveDraft']>;
};
export type Screen = Desk & {
    edits: SessionEdits;
    features: readonly string[];
    fold: boolean;
    navigation?: 'chips' | 'segmented';
    expand?: Link;
    bindRoutes?: (key: string, tickets: string[]) => string;
    atlasOpen: boolean;
    action: (command: Command) => Link;
    goto: (page: Page) => Link;
    path: (name: string) => string;
};
export type Effect = {
    type?: 'pickFile' | 'pickImage';
    action?: string;
    maxFiles?: number;
    copy?: string;
    toast?: string;
    insert?: string;
    open?: string | {
        page: 'session';
        params: {
            sessionId: string;
        };
    } | {
        page: 'files';
        params: {
            sessionId: string;
            path: string;
        };
    };
    refresh?: boolean | string;
};
export type Flow = Desk & {
    edits: SessionEdits;
    read: (name: string, max: number, required?: boolean, verbatim?: boolean) => string;
    run: (action: object) => unknown;
    go: (page: Page) => Effect;
    finish: (toast: string, page?: Page) => Effect;
};
export declare function integer(raw: string, min: number, max: number, fallback: number): number;
export declare const toggleItem: <T>(items: T[], item: T) => T[];
export declare const pairs: (values: object) => string;
export declare function clip(text: string, limit?: number): string;
export declare const paragraph: (text: string) => Node;
export declare const caption: (text: string) => Node;
export declare const heading: (text: string) => Node;
export declare const panelTitle: (title: string, station?: number) => Node;
export declare const note: (text: string, tone?: string) => Node;
export declare const stack: (title: string, ...children: Block[]) => Node;
export declare const list: (items: object[]) => Node;
export declare const row: (title: string, subtitle?: string, action?: Link, icon?: string, trailing?: string) => {
    action?: Link | undefined;
    icon?: string | undefined;
    trailing?: string | undefined;
    subtitle?: string | undefined;
    title: string;
};
export declare const button: (label: string, action: Link, icon?: string) => {
    icon?: string | undefined;
    label: string;
    action: Link;
};
export declare const atlasButton: (s: Screen, label: string, page: Omit<AtlasPage, "kind">) => false | {
    icon?: string | undefined;
    label: string;
    action: Link;
};
type Choice = ReturnType<typeof button> | false | undefined;
export declare function buttons(...choices: Choice[]): Node;
export declare function shortcuts(s: Screen, ...choices: Choice[]): Node;
export declare function routes(s: Screen, key: string, label: string, ...choices: Choice[]): Node;
export declare function disclosure(s: Screen, label: string, ...blocks: Block[]): Node;
export declare const field: (bind: string, label: string, maxLength: number, required?: boolean, placeholder?: string, value?: string) => {
    placeholder?: string | undefined;
    multiline?: boolean | undefined;
    maxLines?: number | undefined;
    value?: string | undefined;
    type: string;
    label: string;
    bind: string;
    maxLength: number;
    required: boolean;
};
export declare const form: (submit: Link, submitLabel: string, ...children: Node[]) => Node;
export declare const home: Page;
export declare function frame(s: Screen, title: string, ...children: Block[]): Node;
export declare function pages<T>(s: Screen, page: Page, rows: T[], render: (item: T, i: number) => object, empty: string, size?: number): Block[];
export declare const lastPart: (page: Page, text: string) => boolean;
export declare function prose(s: Screen, page: Page, text: string): Block[];
export declare function textSlice(text: string, chunk?: number, width?: number): {
    total: number;
    part: string;
    start: number;
};
export declare function replaceSlice(text: string, chunk: number | undefined, value: string, limit: number, width?: number): string;
export declare function chunks(s: Screen, p: Page & {
    chunk?: number;
}, total: number): Block[];
export {};
