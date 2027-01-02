import { randomUUID } from 'node:crypto';
import { writingModes } from '../../project/preferences.js';
import { Navigation, stale } from './actions.js';
import { watchSession } from './cards.js';
import { button, buttons, caption, clip, heading, home, note, stack } from './ui.js';
import { desk } from './desk.js';
import { AtlasFeed } from './atlas.js';
import { DeskFeed } from './canvasDesk.js';
import { protectCanvasBytes } from './transport.js';
import { FormChannel } from './forms.js';
import { mentions } from './mentions.js';
const panel = 'world';
const detail = 'world-detail';
const dock = 'world-dock';
const strip = 'world-status';
const receipt = 'world-receipt';
const presetHint = '请在「世界创作」主会话中打开';
const inactive = () => stack('世界创作', note(presetHint + '。如果刚切换会话，请等会话加载完成。'));
const openPanel = { open: 'panel:' + panel };
function status(s) {
    if (!s.book)
        return '世界创作 · 选择作品';
    const suffix = s.pending.length
        ? '待审 ' + s.pending.length
        : s.draft?.status === 'rejected'
            ? '待修订'
            : s.draft && !s.draft.proposal
                ? '草稿 ' + s.draft.step
                : writingModes[s.mode].title;
    return clip(clip(s.title, 10) + (s.base ? ' v' + s.base : ' 首稿') + ' · ' + suffix, 24);
}
function dockView(s) {
    return stack('世界创作', caption(status(s)), buttons(button('创作台', { id: 'open', args: {} }, 'home'), !!s.book &&
        (s.pending.length
            ? button('查看待审', { id: 'review', args: {} }, 'diff')
            : button('阅读作品', { id: 'read', args: {} }, 'book'))));
}
const initial = (s) => s.pending.length === 1
    ? { kind: 'review', request: s.pending[0].request }
    : s.pending.length
        ? { kind: 'queue' }
        : home;
export function authorSession(ctx, scope) {
    const id = scope.sessionId;
    if (!id || id.length > 200 || (scope.backend && scope.backend !== 'dsh') || process.env.DSH_WORLD_VIEWER)
        return;
    const session = ctx.sessions.get(id);
    if (!session || session.id !== id || session.header.delegationDepth)
        return;
    const presets = ctx
        .agentPresets;
    if (presets.presetForSession(session) === 'world')
        return id;
}
export function installGo(ctx) {
    // A deferred injection keeps ordinary DSH and the offline atlas independent
    // of Go. Cordis owns all registrations and unmounts them with the bridge.
    ctx.inject(['dshGo', 'sessions', 'agentPresets', 'sessionController', 'worldProject'], (c) => {
        const host = c;
        if (host.dshGo.canvas)
            protectCanvasBytes(c);
        const dispose = registerGo(host.dshGo, c.worldProject.db, (scope) => authorSession(c, scope), () => host.sessionController.create({ agentPreset: 'world' }), (id) => c.sessions.get(id)?.header.cwd);
        c.on('session/disposed', (session) => dispose(session.id));
        c.effect(() => () => dispose(), 'world native subscriptions');
    });
}
export function registerGo(go, db, authorize, create, folder) {
    const states = new Map();
    // Go caches a panel by surface and session. Keep sheets above the desk
    // independent from the launcher's back stack, fields and approval tickets.
    const details = new Map();
    const inputs = new Map();
    const maps = new Set();
    const desks = new Set();
    const starters = new Set();
    const subscriptions = new Map();
    const stackFor = (surface) => (surface === detail ? details : states);
    const navigation = (id, surface = panel) => {
        const screens = stackFor(surface);
        const nav = screens.get(id) ?? new Navigation();
        screens.delete(id);
        if (screens.size >= 64)
            forget(screens.keys().next().value);
        screens.set(id, nav);
        return nav;
    };
    const forget = (id) => {
        states.get(id)?.open();
        states.delete(id);
        details.get(id)?.open();
        details.delete(id);
        for (const [channel, { scope }] of inputs)
            if (scope.sessionId === id)
                channel.publish({});
    };
    const resolve = (scope) => {
        const id = authorize(scope);
        if (!id) {
            if (scope.sessionId)
                forget(scope.sessionId);
            return;
        }
        return { ...desk(db, id), folder: folder?.(id) };
    };
    const on = (fn) => (scope, event) => {
        try {
            const s = resolve(scope);
            if (!s)
                return { toast: presetHint, refresh: panel };
            return fn(s, event.value ?? {}, scope);
        }
        catch (error) {
            // Never return a database diagnostic, a full validation dump or paths.
            const message = error instanceof Error && /^[\u4e00-\u9fff]/.test(error.message)
                ? clip(error.message, 40)
                : '暂时无法操作，请刷新后重试';
            return { toast: message };
        }
    };
    const reveal = (s, surface = panel) => {
        // A sheet underneath the canvas or a mounted session tab can share
        // Go's view controller with the newly opened sheet. Its data revision
        // won't change for navigation alone. Invalidate that session's view.
        go.refresh(surface, { sessionId: s.session });
        return { open: 'panel:' + surface };
    };
    const open = (s, page = home) => {
        navigation(s.session).open(page);
        return reveal(s);
    };
    const expand = on((s) => {
        if (!s.book || !go.canvas)
            return open(s);
        for (const screen of desks)
            screen.reopen(s);
        return { open: 'canvas:world-desk' };
    });
    // Only live subscribers poll the cheap SQLite change token. It also sees
    // commits by another connection. A document is never pushed as feed data.
    const feed = (id) => (scope, emit) => {
        const fields = id === panel || id === detail ? new FormChannel(emit) : undefined;
        if (fields)
            inputs.set(fields, { scope, surface: id });
        let previous;
        let displayed;
        let active;
        let unwatch;
        const send = () => {
            try {
                const session = authorize(scope);
                const token = session ? session + ':' + db.changeToken() : '';
                if (previous === token)
                    return;
                if (active !== session) {
                    unwatch?.();
                    if (active)
                        forget(active);
                    active = session;
                    unwatch = session ? watchSession(db, session) : undefined;
                }
                const s = session ? desk(db, session) : undefined;
                if (id === strip) {
                    emit(s ? { text: status(s), icon: 'book' } : null);
                }
                else {
                    // A tool read or another book's write must not interrupt the
                    // author's keyboard, selection or scroll position on this page.
                    const stamp = s && s.book
                        ? JSON.stringify([
                            s.book,
                            s.base,
                            s.title,
                            s.branch,
                            s.mode,
                            s.pending,
                            s.draft,
                            !!fields && stackFor(id).get(s.session)?.progress(s)
                        ])
                        : token;
                    if (fields)
                        fields.publish((s && stackFor(id).get(s.session)?.defaults(s)) ?? {});
                    else if (previous === undefined)
                        emit({});
                    if (previous !== undefined && stamp !== displayed)
                        go.refresh(id, { sessionId: scope.sessionId });
                    displayed = stamp;
                }
                previous = token;
            }
            catch {
                previous = undefined;
                if (fields)
                    fields.publish({});
                else
                    emit(null);
            }
        };
        send();
        const timer = setInterval(send, 900);
        timer.unref();
        const stop = () => {
            if (!subscriptions.delete(stop))
                return;
            clearInterval(timer);
            if (fields)
                inputs.delete(fields);
            unwatch?.();
        };
        subscriptions.set(stop, scope.sessionId);
        return stop;
    };
    // On the empty chat screen Go has no Session yet, even after selecting
    // a preset. Only an explicit tap creates a fresh, empty author Session.
    // No existing book or session data is accessible through this path.
    const canStart = (scope) => scope.sessionId === undefined &&
        (!scope.backend || scope.backend === 'dsh') &&
        !process.env.DSH_WORLD_VIEWER;
    const start = async (scope, event) => {
        const ticket = event.value?.ticket;
        if (!create || !canStart(scope) || typeof ticket !== 'string' || !starters.delete(ticket))
            return stale;
        try {
            const { sessionId } = await create();
            if (authorize({ sessionId, backend: 'dsh' }) === sessionId)
                return { open: { page: 'session', params: { sessionId } } };
        }
        catch {
            // The author preset may have been unloaded since we rendered.
        }
        return { toast: '请先选择「世界创作」预设并发送第一条消息' };
    };
    const bind = (surface, scope, tree, s) => {
        if (!scope.sessionId)
            return tree;
        const pending = [];
        const values = s && stackFor(surface).get(s.session)?.defaults(s);
        for (const [channel, { scope: target, surface: id }] of inputs) {
            if (id !== surface || target.sessionId !== scope.sessionId)
                continue;
            const flush = channel.publish(values && authorize(target) === scope.sessionId ? values : {});
            if (flush)
                pending.push(flush);
        }
        if (!pending.length)
            return tree;
        return Promise.all(pending).then(() => {
            if (s && authorize(scope) !== s.session) {
                forget(s.session);
                return inactive();
            }
            return tree;
        });
    };
    const view = (fn, surface) => (scope, caps) => {
        try {
            if (surface === detail && !scope.sessionId)
                return stack('创作详情', caption('从「全屏创作台」打开作品、编辑内容或确认审阅决定。'));
            if (canStart(scope)) {
                if (!create || !caps?.features?.includes('open-params'))
                    return note('选择「世界创作」预设并发送第一条消息后，即可打开书架。');
                const ticket = randomUUID();
                if (starters.size >= 64)
                    starters.delete(starters.keys().next().value);
                starters.add(ticket);
                return stack('世界创作', caption('使用宿主默认目录和模型，先选书，无需发送消息。'), buttons(button('新建世界创作会话', { id: 'start', args: { ticket } })));
            }
            const s = resolve(scope);
            const tree = s ? fn(s, caps?.features ?? [], caps?.components ?? []) : inactive();
            return surface ? bind(surface, scope, tree, s) : tree;
        }
        catch {
            const tree = stack('世界创作', note('当前内容已变化，请从创作台重新打开。', 'warn'), buttons(button('回到创作台', { id: 'reset', args: {} })));
            return surface ? bind(surface, scope, tree) : tree;
        }
    };
    const reset = on((s) => {
        navigation(s.session).open();
        return { refresh: true };
    });
    const openWorld = on((s) => open(s));
    const launch = (scope, event) => (canStart(scope) ? openPanel : openWorld(scope, event));
    go.on('world-open', launch);
    go.on('world-command', launch);
    go.on('world-command-read', on((s) => open(s, { kind: 'reader' })));
    go.on('world-command-write', on((s) => open(s, { kind: 'compose' })));
    go.on('world-command-review', on((s) => open(s, s.pending.length === 1 ? initial(s) : { kind: 'queue' })));
    go.mention?.('world-mention', (query, scope) => {
        try {
            const id = authorize(scope);
            return id ? mentions(db, id, query) : [];
        }
        catch {
            return [];
        }
    });
    go.strip(strip, feed(strip));
    go.on(strip, on((s) => open(s, initial(s))));
    for (const surface of [panel, detail]) {
        const current = (s) => navigation(s.session, surface);
        go.panel(surface, {
            view: view((s, features, components) => current(s).render(s, features, components, surface === panel && go.canvas && features.includes('canvas')
                ? { id: 'expand', args: {} }
                : undefined), surface),
            data: feed(surface),
            actions: {
                run: on((s, value) => current(s).invoke(s, value)),
                transfer: on((s, value, scope) => {
                    const nav = current(s);
                    return nav.transfer(s, value, () => stackFor(surface).get(s.session) === nav && authorize(scope) === s.session, () => go.refresh(surface, { sessionId: s.session }));
                }),
                ...(surface === panel && { expand }),
                navigate: on((s, value) => current(s).navigate(s, value)),
                'preview-image': on((s, value) => current(s)
                    .image(s, value)
                    .catch(() => stale)),
                'locate-atlas': on((s, value) => current(s).invoke(s, value, 'locate-atlas')),
                'show-atlas': on((s, value) => {
                    const nav = current(s);
                    const result = nav.invoke(s, value, 'show-atlas');
                    if (result.open === 'canvas:world-atlas') {
                        const start = nav.atlasStart(s);
                        if (start)
                            for (const feed of maps)
                                feed.enter(s, start);
                    }
                    return result;
                }),
                reset: on((s) => {
                    current(s).open();
                    return { refresh: true };
                }),
                start,
                selected: on((s, value) => current(s).selected(s, value, (handle) => go.readPickedFile(handle)))
            }
        });
    }
    go.dock?.(dock, {
        view: view(dockView),
        data: feed(dock),
        actions: {
            open: on((s) => open(s)),
            read: on((s) => open(s, { kind: 'reader' })),
            review: on((s) => open(s, initial(s))),
            reset,
            start
        }
    });
    if (go.canvas) {
        const deskAction = (method) => on((s, value) => {
            for (const screen of desks) {
                const result = screen[method](s, value);
                if (!result)
                    continue;
                if (!('kind' in result))
                    return result;
                if (!s.book)
                    return open(s);
                navigation(s.session, detail).follow(s, result, screen);
                return reveal(s, detail);
            }
            return { toast: '创作台已更新，请重新选择' };
        });
        go.canvas('world-desk', {
            data(scope, emit) {
                const screen = new DeskFeed(emit);
                desks.add(screen);
                const detach = () => {
                    if (scope.sessionId && details.get(scope.sessionId)?.detach(screen))
                        go.refresh(detail, { sessionId: scope.sessionId });
                };
                let token;
                const update = () => {
                    try {
                        const id = authorize(scope);
                        const next = id && id + ':' + db.changeToken();
                        if (id && next === token)
                            return screen.tick(id, db);
                        token = next;
                        if (id)
                            screen.update(desk(db, id));
                        else {
                            detach();
                            screen.clear();
                        }
                    }
                    catch {
                        token = undefined;
                        detach();
                        screen.clear();
                    }
                };
                update();
                const timer = setInterval(update, 950);
                timer.unref();
                const stop = () => {
                    if (!subscriptions.delete(stop))
                        return;
                    clearInterval(timer);
                    desks.delete(screen);
                    detach();
                    screen.clear();
                };
                subscriptions.set(stop, scope.sessionId);
                return stop;
            },
            actions: {
                activate: deskAction('handle'),
                explore: deskAction('explore')
            }
        });
        go.canvas('world-atlas', {
            data(scope, emit) {
                const feed = new AtlasFeed(emit);
                maps.add(feed);
                const detach = () => {
                    if (scope.sessionId && states.get(scope.sessionId)?.detach(feed))
                        go.refresh(panel, { sessionId: scope.sessionId });
                };
                const update = () => {
                    try {
                        const id = authorize(scope);
                        if (!id)
                            detach();
                        feed.update(id, db, (s) => states.get(s.session)?.atlasStart(s));
                    }
                    catch {
                        detach();
                        feed.clear();
                    }
                };
                update();
                const timer = setInterval(update, 950);
                timer.unref();
                const stop = () => {
                    if (!subscriptions.delete(stop))
                        return;
                    clearInterval(timer);
                    maps.delete(feed);
                    detach();
                };
                subscriptions.set(stop, scope.sessionId);
                return stop;
            },
            actions: {
                explore: on((s, value) => {
                    for (const feed of maps) {
                        const result = feed.handle(s, value);
                        if (result && 'kind' in result) {
                            navigation(s.session).follow(s, result, feed);
                            return reveal(s);
                        }
                        if (result)
                            return result;
                    }
                    return { toast: '图谱已更新，请重新选择' };
                })
            }
        });
    }
    if (go.fence) {
        go.fence(receipt, ({ content }, scope) => {
            const request = content.trim();
            const s = resolve(scope);
            const item = s?.pending.find((x) => x.request === request && x.call);
            if (!s || !item)
                return caption('稿件已处理或不在当前会话。');
            return stack('送审记录', heading(item.label), caption((item.base ? '基于 v' + item.base : '首稿') + ' · 送审记录'), buttons(button('查看审阅', { id: 'review', args: { request } })));
        });
        go.on(receipt, on((s, value) => {
            const item = s.pending.find((x) => x.request === value.request && x.call);
            return item ? open(s, { kind: 'review', request: item.request }) : { toast: stale.toast };
        }));
    }
    return (session) => {
        if (session)
            forget(session);
        else {
            for (const id of states.keys())
                forget(id);
            for (const id of details.keys())
                forget(id);
            starters.clear();
        }
        for (const [stop, id] of subscriptions)
            if (!session || session === id)
                stop();
    };
}
