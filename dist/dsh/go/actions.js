import { randomUUID } from 'node:crypto';
import { movementAction } from './movement.js';
import { connectionsAction } from './connections.js';
import { directoryAction } from './directory.js';
import { writeAction } from './write.js';
import { quotesAction } from './quotes.js';
import { arrangeAction } from './arrange.js';
import { stageAction } from './stage.js';
import { scriptAction } from './script.js';
import { orderAction } from './order.js';
import { profileAction } from './profile.js';
import { samplesAction } from './samples.js';
import { studioAction } from './studio.js';
import { lensAction } from './lens.js';
import { anchorsAction } from './anchors.js';
import { cluesAction } from './clues.js';
import { storyAction } from './story.js';
import { proofAction } from './proof.js';
import { sessionStep } from './journal.js';
import { relationsAction } from './relations.js';
import { dossierAction } from './dossier.js';
import { changedGates, changedLocks } from '../../project/anchors.js';
import { dispatch } from '../remote.js';
import { submission } from './review.js';
import { clip, home } from './ui.js';
import { lineAction } from './lines.js';
import { sketchAction } from './sketch.js';
import { atlasAction } from './atlas.js';
import { takeDefaults } from './forms.js';
import { FileSelection } from './files.js';
import { gitAction, runTransfer } from './sync.js';
import { mediaPreview } from './media.js';
import { manuscriptAction } from './manuscript.js';
import { continueAction } from './continue.js';
import { SettingsEditor } from './settings.js';
import { proposeProject, impactAction } from './proposals.js';
import { revisionText, workbench } from './workbench.js';
export const stale = { toast: '页面已更新，请核对后重新操作', refresh: true };
const inserted = (insert) => ({ insert, toast: '已填入输入框，请核对后发送' });
const isEditor = (page) => ['stage', 'arrange', 'quotes', 'write'].includes(page.kind);
// A conversation can be opened on several screens. Keep the same tickets on
// identical renders and retire the entire page on navigation or a write.
export class Navigation {
    edits = {};
    editor;
    selection = new FileSelection();
    releaseBranch;
    page = home;
    history = [];
    tickets = new Map();
    destinations = new Map();
    form = '';
    values = {};
    version = '';
    launch;
    // Go keeps the opener busy until its route is dismissed. When a canvas
    // opens a sheet, that sheet can reposition the live canvas underneath it.
    underlay;
    control(cmd) {
        if (cmd.op === 'previewImage')
            return 'preview-image';
        if (cmd.op === 'transfer')
            return 'transfer';
        if (cmd.op === 'atlas' && cmd.step === 'canvas')
            return this.underlay ? 'locate-atlas' : 'show-atlas';
        return 'run';
    }
    path = (name) => 'data.form.' + this.form + '_' + name;
    reset() {
        this.launch = undefined;
        this.values = {};
        if (!isEditor(this.page))
            this.edits = {};
        if (this.page.kind !== 'settings')
            this.editor = undefined;
        this.releaseBranch?.();
        this.releaseBranch = undefined;
        this.selection.clear();
        this.tickets.clear();
        this.destinations.clear();
        this.form = 'f' + randomUUID().slice(0, 8);
    }
    open(page = home) {
        this.edits = {};
        this.editor = undefined;
        this.version = '';
        this.page = page;
        this.history = [];
        this.reset();
    }
    move(page) {
        if (page.kind === 'home')
            return this.open();
        const prior = this.page;
        // Returning from a subform keeps one copy of the current edit, so the
        // back button never restores deleted rows or old form state.
        if (isEditor(page) && page.kind === prior.kind) {
            const at = this.history.map((v) => JSON.stringify(v)).lastIndexOf(JSON.stringify(page));
            if (at >= 0) {
                this.history = this.history.slice(0, at);
                this.page = page;
                this.reset();
                return;
            }
        }
        const replace = page.kind === prior.kind &&
            ((prior.kind === 'arrange' && prior.step === 'initial') ||
                (prior.kind === 'reader' &&
                    page.kind === 'reader' &&
                    prior.section === page.section &&
                    (prior.item === undefined) === (page.item === undefined)) ||
                (prior.kind === 'review' &&
                    page.kind === 'review' &&
                    !prior.path &&
                    !page.path &&
                    prior.detail === page.detail) ||
                (prior.kind === 'people' &&
                    page.kind === 'people' &&
                    prior.ref === page.ref &&
                    prior.edit === page.edit) ||
                (prior.kind === 'events' &&
                    page.kind === 'events' &&
                    prior.lane === page.lane &&
                    prior.event === page.event) ||
                (prior.kind === 'report' &&
                    page.kind === 'report' &&
                    prior.path === page.path &&
                    (prior.frame === undefined) === (page.frame === undefined)) ||
                ['directory', 'sketch', 'queue', 'shelf', 'lines', 'versions', 'confirm'].includes(page.kind) ||
                JSON.stringify({ ...prior, part: undefined, offset: undefined }) ===
                    JSON.stringify({ ...page, part: undefined, offset: undefined }));
        if (!replace)
            this.history = [...this.history.slice(-19), prior];
        this.page = page;
        this.reset();
    }
    sync(s) {
        const version = JSON.stringify([s.book, s.base]);
        if (this.version && this.version !== version)
            this.open();
        this.version = version;
        if (!this.form)
            this.reset();
    }
    progress(s) {
        const p = this.page;
        if (p.kind !== 'report' ||
            p.path !== undefined ||
            p.frame !== undefined ||
            s.book === '' ||
            this.version !== JSON.stringify([s.book, s.base]))
            return;
        const status = s.db.sketchProgress(s.session, s.book, p.source, p.task);
        return status?.report?.attempt ?? status?.cursor ?? 'waiting';
    }
    // Go opens a canvas by ID, without navigation parameters. Keep the
    // originating page server-side only for the short subscription handshake.
    atlasStart(s) {
        if (this.launch && Date.now() < this.launch.until && this.version === JSON.stringify([s.book, s.base]))
            return this.launch.target;
    }
    follow(s, page, feed) {
        this.sync(s);
        this.underlay = feed;
        // Each sheet launched from the desk starts a new detail flow. Back must
        // never restore an approval left behind in a previously dismissed sheet.
        if (feed.showingDesk !== undefined)
            this.open(page);
        else
            this.move(page);
    }
    onMap() {
        return ['atlas', 'movement', 'connections', 'home', 'version', 'lines', 'review'].includes(this.page.kind);
    }
    detach(feed) {
        if (this.underlay !== feed)
            return false;
        // Retire any hidden approval/edit form on exit.
        if (this.underlay.showingDesk !== undefined)
            this.open();
        this.underlay = undefined;
        return this.onMap();
    }
    defaults(s) {
        return this.version === JSON.stringify([s.book, s.base]) ? this.values : {};
    }
    render(s, features = [], components = [], expand) {
        this.sync(s);
        this.values = {};
        const current = new Map();
        const destinations = new Map();
        const existing = new Map(Array.from(this.tickets, ([id, cmd]) => [JSON.stringify(cmd), id]));
        const action = (command) => {
            const ticket = existing.get(JSON.stringify(command)) ?? randomUUID();
            current.set(ticket, command);
            return { id: this.control(command), args: { ticket } };
        };
        const navigation = components.includes('chips')
            ? 'chips'
            : components.includes('segmented')
                ? 'segmented'
                : undefined;
        const screen = {
            ...s,
            edits: this.edits,
            features,
            expand: this.underlay ? undefined : expand,
            fold: components.includes('collapsible'),
            navigation,
            bindRoutes: navigation
                ? (key, tickets) => {
                    const bind = this.path('nav_' + key);
                    if (destinations.has(bind))
                        throw Error('Duplicate navigation group');
                    for (const ticket of tickets) {
                        const cmd = current.get(ticket);
                        if (cmd?.op !== 'page' && cmd?.op !== 'back')
                            throw Error('Expected a page destination');
                    }
                    destinations.set(bind, new Set(tickets));
                    return bind;
                }
                : undefined,
            atlasOpen: !!this.underlay && !this.underlay.showingDesk && this.onMap(),
            action,
            goto: (page) => action({ op: 'page', page }),
            path: this.path
        };
        const view = this.page.kind === 'settings' && s.book
            ? (this.editor ??= new SettingsEditor(s)).view(screen, this.page)
            : workbench(screen, this.page);
        this.values = takeDefaults(view);
        this.destinations = destinations;
        this.tickets = current;
        return view;
    }
    // Go debounces onChange and grants it no gesture. Never dispatch a write,
    // a form submission or a host effect through this channel.
    navigate(s, event) {
        this.sync(s);
        const ticket = event.value;
        if (typeof ticket !== 'string' ||
            typeof event.bind !== 'string' ||
            !this.destinations.get(event.bind)?.has(ticket))
            return { refresh: true };
        const cmd = this.tickets.get(ticket);
        if (cmd?.op !== 'page' && cmd?.op !== 'back')
            return { refresh: true };
        return this.invoke(s, { ticket });
    }
    // Only the host inspects the current destination. The canvas sees the
    // same opaque links as the native panel and a separate set of tickets.
    inspect(s, ticket) {
        this.sync(s);
        return { page: this.page, command: typeof ticket === 'string' ? this.tickets.get(ticket) : undefined };
    }
    selected(s, value, read) {
        this.sync(s);
        return this.selection.receive(s, value, read, (page) => this.open(page));
    }
    async image(s, value) {
        this.sync(s);
        const ticket = value.ticket;
        if (typeof ticket !== 'string')
            return stale;
        const cmd = this.tickets.get(ticket);
        const current = this.page;
        if (cmd?.op !== 'previewImage' || current.kind !== 'media' || current.step !== 'detail')
            return stale;
        const picture = await mediaPreview(s, cmd);
        if (!this.tickets.has(ticket) || this.page !== current)
            return stale;
        if (!picture)
            return { toast: '暂时无法生成缩略图，可保存原件查看' };
        this.move({ ...current, step: 'image', picture });
        return { refresh: true };
    }
    read(value, name, max, required = false, verbatim = false) {
        const values = value.values;
        const input = values?.[this.path(name)] ?? '';
        if (typeof input !== 'string' || Array.from(input).length > max || input.includes('\0'))
            throw Error('请检查输入长度和格式');
        if (required && !input.trim())
            throw Error('请填写必填项');
        return verbatim ? input : input.trim();
    }
    // Native invocations have a short deadline. Consume the ticket immediately,
    // then refresh only the initiating surface if the author is still there.
    transfer(s, value, authorized, refresh) {
        this.sync(s);
        const ticket = typeof value.ticket === 'string' && this.tickets.get(value.ticket);
        if (!ticket || ticket.op !== 'transfer')
            return stale;
        const cmd = ticket.step === 'subscribe' && !ticket.url
            ? { ...ticket, url: this.read(value, 'url', 2000, true) }
            : ticket;
        const prior = this.page;
        const busy = { kind: 'sync', step: 'busy' };
        this.move(busy);
        const active = () => this.page === busy &&
            authorized() &&
            (s.db.bound(s.session) ?? '') === s.book &&
            (!s.book || s.db.currentRevision(s.book) === s.base);
        const validate = (discard) => {
            if (active())
                return;
            discard?.();
            throw Error('页面已更新，请重新操作');
        };
        const replace = (page) => {
            this.page = page;
            this.reset();
        };
        setImmediate(async () => {
            try {
                const result = await runTransfer(s, cmd, validate);
                const release = !('file' in result) && result.step === 'open'
                    ? () => s.db.versions.cancelPreview(s.session, result.source.token)
                    : undefined;
                validate(release);
                if ('file' in result)
                    this.selection.preview(s, result.file, replace, result.link);
                else {
                    if (prior.kind === 'sync' &&
                        (prior.step === result.step ||
                            (prior.step === 'publish' && result.step === 'project') ||
                            (prior.step === 'push' && result.step === 'branch')))
                        this.history.pop();
                    replace(result);
                    this.releaseBranch = release;
                }
            }
            catch (error) {
                if (this.page !== busy)
                    return;
                const message = error instanceof Error && /^[\u4e00-\u9fff]/.test(error.message)
                    ? clip(error.message, 180)
                    : '请检查订阅链接、仓库、版本和宿主 Git 配置后重试。';
                replace({ kind: 'sync', step: 'error', message });
            }
            if (authorized())
                refresh();
            else
                this.open();
        });
        return { refresh: true };
    }
    invoke(s, value, control = 'run') {
        this.sync(s);
        const cmd = typeof value.ticket === 'string' ? this.tickets.get(value.ticket) : undefined;
        if (!cmd || cmd.op === 'previewImage' || cmd.op === 'transfer' || this.control(cmd) !== control)
            return stale;
        const { session, book, db, base } = s;
        const read = (...args) => this.read(value, ...args);
        const run = (action) => dispatch(db, { session, action }, false);
        const finish = (toast, page = home) => {
            this.open(page);
            return { toast, refresh: true };
        };
        const go = (page) => {
            this.move(page);
            return { refresh: true };
        };
        const flow = { ...s, edits: this.edits, read, run, go, finish };
        switch (cmd.op) {
            case 'movement':
                return movementAction(flow, cmd);
            case 'connections':
                return connectionsAction(flow, cmd);
            case 'directory':
                return directoryAction(flow, cmd);
            case 'write':
                return writeAction(flow, cmd);
            case 'quotes':
                return quotesAction(flow, cmd);
            case 'arrange':
                return arrangeAction(flow, cmd);
            case 'stage':
                return stageAction(flow, cmd);
            case 'script':
                return scriptAction(flow, cmd);
            case 'order':
                return orderAction(flow, cmd);
            case 'profile':
                return profileAction(flow, cmd);
            case 'samples':
                return samplesAction(flow, cmd);
            case 'studio':
                return studioAction(flow, cmd);
            case 'lens':
                return lensAction(flow, cmd);
            case 'anchors':
                return anchorsAction(flow, cmd);
            case 'clues':
                return cluesAction(flow, cmd);
            case 'story':
                return storyAction(flow, cmd);
            case 'proof':
                return proofAction(flow, cmd);
            case 'impact':
                return impactAction(flow, cmd);
            case 'relations':
                return relationsAction(flow, cmd);
            case 'dossier':
                return dossierAction(flow, cmd);
            case 'settings':
                return this.editor?.invoke(flow, cmd) ?? stale;
            case 'continue':
                return continueAction(flow, cmd);
            case 'manuscript':
                return manuscriptAction(flow, cmd);
            case 'git':
                return gitAction(flow, cmd);
            case 'file':
                return this.selection.invoke(flow, cmd);
            case 'atlas':
                if (cmd.step === 'canvas') {
                    const target = cmd.target ?? (this.page.kind === 'atlas' ? this.page : undefined);
                    if (!target)
                        return stale;
                    if (this.underlay)
                        return this.underlay.enter(s, target) ? { toast: '图谱已定位，关闭面板即可查看' } : stale;
                    this.launch = { target, until: Date.now() + 30000 };
                }
                return atlasAction(flow, cmd);
            case 'line':
                return lineAction(flow, cmd);
            case 'sketch':
                return sketchAction(flow, cmd);
            case 'back':
                this.page = this.history.pop() ?? home;
                this.reset();
                return { refresh: true };
            case 'page':
                return go(cmd.page);
            case 'search':
                this.move({ kind: 'people', search: read('search', 60) });
                return { refresh: true };
            case 'create': {
                const name = read('title', 80);
                if (!name)
                    return { toast: '请填写书名' };
                if (book)
                    return stale;
                run({ op: 'create', name, sample: cmd.sample });
                return finish('世界已创建');
            }
            case 'bind':
            case 'switch':
                if (db.currentRevision(cmd.target) !== cmd.revision || (cmd.op === 'bind') !== !book)
                    return stale;
                run(cmd.op === 'bind'
                    ? { op: 'bind', book: cmd.target }
                    : { op: 'lineSwitch', book, target: cmd.target });
                return finish(cmd.op === 'bind' ? '已绑定作品' : '已切换世界线');
            case 'mode':
                run({ op: 'writingMode', mode: cmd.mode });
                return finish('已更新本会话的创作倾向');
            case 'resume': {
                const draft = sessionStep(s, cmd);
                if (!draft ||
                    draft.latest !== cmd.step ||
                    draft.base !== base ||
                    (draft.proposal && draft.status !== 'rejected'))
                    return stale;
                return inserted(revisionText(s, draft));
            }
            case 'insert':
                if (cmd.text.length > 2000)
                    return { toast: '引用过长，请在完整工作台操作' };
                return inserted(cmd.text);
            case 'edit': {
                const head = db.head(book);
                const entity = head?.project.entities?.find((e) => e.kind + ':' + e.id === cmd.ref);
                if (!head || !entity || head.base + 1 !== base)
                    return stale;
                const name = read('name', 80);
                const summary = read('summary', 700);
                if ((!name || name === entity.name) && (!summary || summary === entity.summary))
                    return { toast: '请填写要修改的名称或简介' };
                if (name)
                    entity.name = name;
                if (summary)
                    entity.summary = summary;
                return proposeProject(flow, '修改档案 · ' + clip(entity.name, 72), head.project);
            }
            case 'decide': {
                const proposal = submission(s, cmd.request);
                if (!proposal)
                    return stale;
                const { item, call, revision } = proposal;
                const approve = cmd.verdict === 'approve';
                const revise = cmd.verdict === 'revise';
                if ((approve || revise) && item.base !== base)
                    return stale;
                if (revise &&
                    (!revision || revision.task !== cmd.revision?.task || revision.step !== cmd.revision.step))
                    return stale;
                const original = db.baseline(item).project;
                const gates = changedGates(original, item.project).length > 0;
                const confirmLocks = approve && (gates || changedLocks(original, item.project).length > 0);
                if (confirmLocks && read('locks', 12) !== (gates ? '确认变更条件' : '确认变更锚点'))
                    return { toast: gates ? '请先确认长期规则等锁定条件的变更' : '请先确认锁定锚点的变更' };
                const note = read('note', 800);
                if (note.length > 1000)
                    return { toast: '意见过长，请精简后再试' };
                const prompt = revise && revision ? revisionText(s, revision) : undefined;
                if (prompt && prompt.length > 2000)
                    return { toast: '修订引用过长，请使用完整工作台' };
                run({
                    op: 'decide',
                    book,
                    call,
                    request: cmd.request,
                    approve,
                    note,
                    confirmLocks,
                    revise: revise ? cmd.revision : undefined
                });
                this.open();
                return prompt
                    ? { insert: prompt, toast: '已退回，核对修订要求后发送', refresh: true }
                    : { toast: approve ? '已采纳为正史' : '已退回，正史未变', refresh: true };
            }
        }
    }
}
