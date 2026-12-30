import { randomUUID } from 'node:crypto';
import { network } from '../../knowledge/network.js';
import { Navigation } from './actions.js';
import { AtlasFeed } from './atlas.js';
import { clip, home } from './ui.js';
// These pages are projections of the existing Go panel. Forms that edit
// anything, file access, author decisions and access grants stay in Go.
function browsable(page) {
    switch (page.kind) {
        case 'home':
        case 'queue':
        case 'review':
        case 'compose':
        case 'reader':
        case 'directory':
        case 'events':
        case 'atlas':
        case 'lines':
        case 'versions':
            return true;
        case 'people':
            return !page.edit;
        case 'continue':
            return page.count === undefined;
        case 'studio':
            return page.step === 'library';
        default:
            return false;
    }
}
function tab(page) {
    switch (page.kind) {
        case 'reader':
            return page.source ? 'review' : 'read';
        case 'queue':
        case 'review':
            return 'review';
        case 'atlas':
        case 'people':
        case 'events':
        case 'lines':
        case 'versions':
            return 'explore';
        default:
            return page.kind;
    }
}
function destination(s, key) {
    switch (key) {
        case 'home':
            return home;
        case 'index':
            return { kind: 'directory' };
        case 'read':
            return { kind: 'reader', section: 'main' };
        case 'explore':
            return { kind: 'people' };
        case 'atlas':
            return { kind: 'atlas' };
        case 'events':
            return { kind: 'events' };
        case 'lines':
            return { kind: 'lines' };
        case 'review':
            return s.pending.length === 1 ? { kind: 'review', request: s.pending[0].request } : { kind: 'queue' };
    }
}
const identity = (s) => JSON.stringify([s.session, s.book, s.base]);
const stamp = (s) => JSON.stringify([identity(s), s.title, s.branch, s.mode, s.pending, s.draft]);
export class DeskFeed {
    emit;
    nav = new Navigation();
    session = '';
    version = '';
    ticket = '';
    previous = '';
    cleared = false;
    map;
    constructor(emit) {
        this.emit = emit;
    }
    get showingDesk() {
        return !this.map;
    }
    // A quick reopen can reuse a cached stream for up to 30 s. An explicit
    // tap on the launcher's book should still start at its overview.
    reopen(s) {
        if (this.session !== s.session)
            return;
        this.map = undefined;
        this.nav.open();
        this.update(s, true);
    }
    // Go holds a single canvas lease. Opening world-atlas from world-desk
    // evicts the desk, so switch the projection inside the current lease.
    enter(s, target) {
        if (this.session !== s.session || this.version !== identity(s))
            return false;
        if (this.map)
            return this.map.enter(s, target);
        this.ticket = randomUUID();
        this.map = new AtlasFeed((map) => this.emit({ ticket: this.ticket, map }));
        this.map.update(s.session, s.db, () => target);
        return true;
    }
    explore(s, value) {
        return this.map?.handle(s, value);
    }
    tick(id, db) {
        if (id === this.session)
            this.map?.update(id, db);
    }
    clear() {
        if (this.cleared)
            return;
        this.cleared = true;
        this.map = undefined;
        this.ticket = this.previous = this.session = this.version = '';
        this.nav.open();
        this.emit(null);
    }
    update(s, force = false) {
        if (!s)
            return this.clear();
        this.cleared = false;
        const next = stamp(s);
        if (!force && next === this.previous)
            return;
        if (this.version !== identity(s)) {
            this.map = undefined;
            this.nav.open();
        }
        if (this.map) {
            this.previous = next;
            this.map.update(s.session, s.db);
            return;
        }
        this.version = identity(s);
        this.session = s.session;
        this.previous = next;
        this.ticket = randomUUID();
        const base = {
            ticket: this.ticket,
            title: clip(s.title, 80),
            branch: clip(s.branch, 40),
            revision: s.base,
            pending: s.pending.length
        };
        if (!s.book)
            return this.emit({ ...base, notice: '请先选择已有作品，或创建一个新世界。' });
        const { page } = this.nav.inspect(s);
        const view = this.nav.render(s, ['canvas'], ['segmented', 'collapsible']);
        const head = page.kind === 'home' ? s.db.head(s.book) : undefined;
        const frame = {
            ...base,
            kind: page.kind,
            tab: tab(page),
            view,
            inputs: this.nav.defaults(s).form,
            reading: page.kind === 'reader' && page.item !== undefined,
            ...(head && {
                stats: {
                    at: head.through,
                    passages: head.project.passages.length,
                    entries: network(head, false).nodes.length
                }
            })
        };
        // Leave headroom for the stream envelope. The same native view remains
        // available directly even when its auxiliary metadata would be too big.
        if (Buffer.byteLength(JSON.stringify(frame)) > 30720) {
            this.emit({ ...base, notice: '本页内容较多，请在原生面板中查看。' });
            return;
        }
        this.emit(frame);
    }
    handle(s, value) {
        if (this.session !== s.session || !this.ticket || this.ticket !== value.frame)
            return;
        if (this.map) {
            if (value.tab !== 'desk')
                return;
            this.map = undefined;
            this.update(s, true);
            return [];
        }
        if (this.previous !== stamp(s)) {
            this.update(s);
            return { toast: '作品已更新，请重新选择' };
        }
        const { page, command } = this.nav.inspect(s, value.ticket);
        if (value.tab === 'panel')
            return page;
        if (!s.book)
            return;
        const next = destination(s, value.tab);
        if (next) {
            this.nav.move(next);
            this.update(s, true);
            return [];
        }
        if (!command)
            return;
        if (command.op === 'page' && !browsable(command.page))
            return command.page;
        if (command.op === 'atlas' && command.step === 'canvas') {
            const target = command.target ?? (page.kind === 'atlas' ? page : undefined);
            if (target && this.enter(s, target))
                return [];
            return;
        }
        // Only explicit, non-mutating operations are callable in this surface.
        // No generic run handler, client-supplied pages or approval arguments.
        if (command.op !== 'page' &&
            command.op !== 'back' &&
            command.op !== 'search' &&
            command.op !== 'directory' &&
            command.op !== 'atlas' &&
            command.op !== 'insert' &&
            command.op !== 'resume')
            return page;
        const effect = this.nav.invoke(s, { ticket: value.ticket, values: value.values });
        if (effect.refresh)
            this.update(s, true);
        if (effect.toast || effect.insert)
            return { toast: effect.toast, insert: effect.insert };
        return [];
    }
}
