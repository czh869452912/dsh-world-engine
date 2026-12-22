var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
import { chronology } from '../project/chronology.js';
import { modeIds } from '../project/preferences.js';
import { importMedia, previewMedia, proposeMedia, readMedia } from './media.js';
import { deliveryChanges } from '../project/deliveries.js';
import { createSketch, sketchInput } from '../application/sketch.js';
import { trajectory } from '../knowledge/trajectory.js';
import { network } from '../knowledge/network.js';
import { reviewMap } from '../knowledge/reviewMap.js';
import { candidate, editTask } from '../application/tasks.js';
import { randomUUID } from 'node:crypto';
import { storyTracks, threadPreview } from '../project/threads.js';
import { contrast, lineDetails, planLines, recipe } from '../application/lineage.js';
import { observation, scopedRead } from '../knowledge/scope.js';
import { campus } from '../sample/campus.js';
import { authorPulse } from '../project/pulse.js';
import { graph } from '../knowledge/graph.js';
import { query } from '../knowledge/query.js';
import { pact } from '../sample/pact.js';
import { tide } from '../sample/tide.js';
import { authorContext } from '../services/context.js';
import { settingChanges } from '../project/settingChanges.js';
import { compare } from '../project/changes.js';
import { assessAnchors, changedLocks, conditionLabel } from '../project/anchors.js';
import { promiseChanges } from '../application/manuscript.js';
import { TypertRemoteService, Remote, principalOf } from '@deepseek-ai/dsh-typert-protocol';
import { z } from 'zod';
import { review, submit } from '../application/tasks.js';
import { binding } from './binding.js';
import { blank, id } from '../project/schema.js';
import { livingHarbor, edition } from '../sample/harbor.js';
import { harborDossiers, sampleDossiers } from '../sample/dossiers.js';
const attachment = z.object({ event: id, origin: id, thread: id.optional(), sync: z.boolean() });
const request = z.object({
    session: id,
    action: z.discriminatedUnion('op', [
        importMedia,
        previewMedia,
        z.object({ op: z.literal('linePlan'), book: id, recipe, token: z.string().optional() }),
        z.object({ op: z.literal('lineRead'), book: id, scope: observation }),
        z.object({ op: z.literal('sketchCreate'), book: id, plan: sketchInput }),
        z.object({ op: z.literal('sketchWatch'), book: id, source: id, task: id, cursor: id.optional() }),
        z.object({ op: z.literal('sketchRead'), book: id, source: id, task: id.optional() }),
        z.object({ op: z.literal('lineMap'), book: id, request: id }),
        z.object({ op: z.literal('network'), book: id, base: z.number().int().nonnegative() }),
        z.object({ op: z.literal('movement'), book: id, base: z.number().int().nonnegative() }),
        z.object({ op: z.literal('reviewNetwork'), book: id, request: id }),
        z.object({ op: z.literal('threads'), book: id, base: z.number().int().nonnegative() }),
        attachment.extend({ op: z.literal('attachStory'), book: id, request: id }),
        z.object({
            op: z.literal('attachStories'),
            book: id,
            request: id,
            items: z.array(attachment).min(1).max(20)
        }),
        z.object({ op: z.literal('lineInfo'), book: id, request: id, actor: id.optional() }),
        z.object({ op: z.literal('lineCompare'), book: id, left: id, right: id }),
        z.object({ op: z.literal('lineSwitch'), book: id, target: id }),
        z.object({
            op: z.literal('catalog'),
            dossiers: z.boolean().optional(),
            incomplete: z.boolean().optional(),
            book: id,
            base: z.number().int(),
            query: z.string().max(400).optional(),
            type: id.optional(),
            offset: z.number().int().nonnegative().optional(),
            ref: z.string().max(1200).optional()
        }),
        z.object({
            op: z.literal('pinNode'),
            book: id,
            focus: z
                .object({
                base: z.number().int().positive(),
                viewer: z.string().max(1200),
                time: z.number().int().nonnegative(),
                kind: z.enum(['event', 'person', 'place']),
                key: z.string().min(1).max(1200)
            })
                .nullable()
        }),
        z.object({ op: z.literal('state'), stamp: z.string().optional() }),
        z.object({ op: z.literal('summary'), token: z.string().optional() }),
        z.object({ op: z.literal('writingMode'), mode: z.enum(modeIds) }).strict(),
        z.object({ op: z.literal('card'), call: z.string().min(1).max(1024), request: id.optional() }),
        z.object({
            op: z.literal('create'),
            name: id,
            sample: z.union([z.boolean(), z.literal('tide'), z.literal('pact'), z.literal('campus')])
        }),
        z.object({ op: z.literal('bind'), book: id }),
        z.object({ op: z.literal('read'), book: id, request: id }),
        z.object({ op: z.literal('task'), book: id, task: id, step: z.number().int().positive() }),
        z.object({ op: z.literal('taskSubmit'), book: id, task: id, step: z.number().int().positive() }),
        z.object({
            op: z.literal('decide'),
            book: id,
            request: id,
            approve: z.boolean(),
            confirmLocks: z.boolean().optional(),
            note: z.string().max(1000).optional()
        }),
        z.object({
            op: z.literal('propose'),
            book: id,
            base: z.number().int(),
            request: id,
            project: z.unknown(),
            label: id
        }),
        z.object({
            op: z.literal('pin'),
            book: id,
            base: z.number().int(),
            passage: id,
            start: z.number(),
            end: z.number()
        })
    ])
});
// Cache only a bounded set of session stamps. Never cache author payloads.
const observed = new WeakMap();
export function dispatch(db, input) {
    const { session, action: a } = request.parse(input);
    if (a.op === 'writingMode') {
        db.setWritingMode(session, a.mode);
        return db.summary(session);
    }
    if (a.op === 'summary')
        return a.token === db.changeToken() ? { unchanged: true } : db.summary(session);
    if (a.op === 'card') {
        // Resolve from the author's trace, including when DSH clips a long tool result.
        const book = db.bound(session);
        const key = book && db.submitted(book, session, a.call);
        if (!book || !key || (a.request && key !== a.request))
            return { unavailable: true };
        const item = db.read(key);
        if (item.book !== book)
            return { unavailable: true };
        const original = db.baseline(item);
        const diff = compare(original, item);
        const settings = settingChanges(original.project, item.project);
        const people = new Map(item.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name]));
        const name = (actor) => (actor ? people.get(actor) || actor : undefined);
        const current = db.workingHead(book).base + 1;
        const target = item.status === 'rejected' && item.base === current
            ? db.tasks(book).find((t) => t.proposal === key)
            : undefined;
        return {
            book,
            request: key,
            label: item.label,
            pause: db.pauseReason(key),
            world: item.project.world,
            branch: item.project.branch,
            status: item.status,
            base: item.base,
            current,
            revision: target && { task: target.task, step: target.step, head: current, status: item.status },
            feedback: db.feedback(key),
            from: diff.from,
            to: diff.to,
            planned: diff.planned,
            timeline: chronology(item, new Set(diff.passages.map((p) => p.id)), db.previousSubmission(book, item) ?? original.project),
            deliveries: deliveryChanges(original, item).map((m) => ({ ...m, actor: name(m.actor) })),
            passages: diff.passages,
            events: diff.events.map(({ before, after, id }) => ({
                title: (after ?? before)?.fragment?.title ?? id,
                at: (after ?? before)?.at,
                actor: name((after ?? before)?.actor),
                outcome: after?.status,
                track: (after ?? before)?.fragment?.track,
                origin: (after ?? before)?.fragment?.origin,
                detail: (after ?? before)?.fragment?.detail,
                change: !before ? '新增' : !after ? '移除' : '改写'
            })),
            settings,
            movement: reviewMap(original, item, diff, settings),
            fields: diff.fields,
            clues: promiseChanges(original, item),
            stale: item.review.stale.length,
            blocked: assessAnchors(item)
                .filter((r) => r.blocked)
                .map((r) => r.title),
            locks: changedLocks(original.project, item.project).map((a) => a.title + ' · ' + conditionLabel(a))
        };
    }
    if (a.op === 'create') {
        const p = a.sample === 'campus'
            ? campus(a.name)
            : a.sample === 'pact'
                ? pact(a.name, db.registry)
                : a.sample === 'tide'
                    ? tide(a.name, db.registry)
                    : blank(a.name);
        if (typeof a.sample === 'string')
            p.entities = sampleDossiers[a.sample];
        if (a.sample === true) {
            const s = livingHarbor(), w = edition(s, true);
            Object.assign(p, s, {
                world: a.name,
                horizon: 8,
                passages: w.passages,
                promises: w.promises,
                entities: harborDossiers
            });
        }
        db.createBound(session, p);
    }
    else if (a.op === 'bind') {
        db.bind(session, a.book);
        db.record(a.book, session, '绑定会话');
    }
    else if (a.op !== 'state') {
        const book = binding(db, session);
        if (a.book !== book)
            throw Error('会话绑定已更新，请刷新');
        if (a.op === 'importMedia')
            return proposeMedia(db, session, a);
        if (a.op === 'previewMedia')
            return readMedia(db, a);
        if (a.op === 'lineRead')
            return scopedRead(db, book, a.scope);
        if (a.op === 'sketchCreate')
            return createSketch(db, session, book, a.plan);
        if (a.op === 'sketchWatch')
            return db.sketchProgress(session, book, a.source, a.task, a.cursor);
        if (a.op === 'sketchRead')
            return { sketch: db.sketch(session, book, a.source, a.task) };
        if (a.op === 'lineMap')
            return trajectory(db, book, a.request);
        if (a.op === 'attachStory' || a.op === 'attachStories') {
            const head = db.head(book);
            if (!head || head.request !== a.request)
                throw Error('请回到最新正史核对事件');
            const items = a.op === 'attachStory' ? [a] : a.items;
            const events = new Map(head.events.map((e) => [e.id, e]));
            const actions = new Set(head.project.actions.map((a) => a.id));
            const { hidden, prose } = storyTracks(head);
            if (new Set(items.map((i) => i.event)).size !== items.length)
                throw Error('同一行动只能关联一次');
            const changes = items.map(({ event: id, origin: key, thread, sync }) => {
                const event = events.get(id);
                const origin = events.get(key);
                if (!event?.fragment ||
                    !origin ||
                    !actions.has(id) ||
                    !actions.has(key) ||
                    !hidden(event) ||
                    hidden(origin) ||
                    prose.has(id) ||
                    origin.status !== 'success' ||
                    event.status !== 'success' ||
                    origin.at > event.at)
                    throw Error('请选择已发生的场外事件和同刻或更早的主场景');
                return { op: 'thread.attach', event: id, origin: key, thread, sync };
            });
            const report = editTask(db, book, {
                task: randomUUID(),
                step: 0,
                base: head.base + 1,
                objective: '修订暗线 · ' +
                    (items.length === 1
                        ? (events.get(items[0].event)?.fragment?.title ?? items[0].event).slice(0, 140)
                        : items.length + ' 项场外行动'),
                operations: changes,
                checks: items.map((i) => ({ kind: 'event', id: i.event, status: 'success' }))
            }, true);
            if (!report.validation.ok)
                throw Error('重算未通过，修订稿已保留。请在审阅的任务中核对事件和正文依据。');
            const result = submit(db, book, report.task, report.step);
            if (!result.request)
                throw Error('送审前基线已变化，请刷新');
            db.record(book, session, '修订暗线', undefined, result.request, report.base);
            return { request: result.request };
        }
        if (a.op === 'network' || a.op === 'threads' || a.op === 'movement') {
            const head = db.workingHead(book);
            if (!head || head.base + 1 !== a.base)
                throw Error('版本已变化，请刷新后重试');
            const draft = db.liveDraft(book, session, a.base);
            const live = draft && (!draft.status || draft.status === 'pending') ? draft : null;
            if (a.op === 'movement') {
                if (!live)
                    return { draft: null };
                return {
                    draft: {
                        task: live.task,
                        step: live.step,
                        status: live.status,
                        request: live.proposal,
                        passed: !!live.passed,
                        movement: reviewMap(head, candidate(db, book, live.task, live.step))
                    }
                };
            }
            if (a.op === 'threads') {
                if (!live)
                    return { draft: null };
                const v = candidate(db, book, live.task, live.step);
                const changed = new Set(compare(head, v).events.map((e) => e.id));
                return { draft: { ...live, ...threadPreview(v, changed) } };
            }
            return {
                canon: network(head),
                draft: live && { ...live, map: network(candidate(db, book, live.task, live.step)) }
            };
        }
        if (a.op === 'lineInfo')
            return lineDetails(db, book, a.request, a.actor);
        if (a.op === 'lineCompare')
            return contrast(db, book, a.left, a.right);
        if (a.op === 'linePlan') {
            const { lines, token, summaries } = planLines(db, book, a.recipe);
            if (!a.token)
                return { token, summaries };
            if (token !== a.token)
                throw Error('预览已变化，请重新核对');
            db.publishLines(session, book, lines);
        }
        else if (a.op === 'lineSwitch')
            db.switchLine(session, book, a.target);
        else if (a.op === 'catalog') {
            const v = db.workingHead(book);
            if (!v || v.base + 1 !== a.base)
                throw Error('正史已更新，请重新查询');
            if (!a.ref)
                return query(v, { query: a.query, type: a.type, offset: a.offset, limit: 20 }, db.registry, true, a.dossiers ? (a.incomplete ? 'incomplete' : 'all') : undefined);
            const g = graph(v, v.through, db.registry), node = g.nodes.get(a.ref);
            if (!node)
                throw Error('未找到对象');
            const links = new Map();
            for (const edge of g.links.get(a.ref) ?? []) {
                const key = edge.from === a.ref ? edge.to : edge.from;
                const n = g.nodes.get(key);
                links.set(key, {
                    ref: key,
                    type: n.type,
                    title: n.title,
                    summary: n.summary.slice(0, 120),
                    state: n.state,
                    at: n.at,
                    relation: edge.kind
                });
            }
            const offset = a.offset ?? 0;
            const related = [...links.values()];
            return { node, related: related.slice(offset, offset + 40), total: related.length };
        }
        else if (a.op === 'task') {
            return {
                ...review(db, book, a.task, a.step, true),
                history: db.taskHistory(book, a.task, a.step)
            };
        }
        else if (a.op === 'taskSubmit') {
            const current = review(db, book, a.task, a.step);
            if (current.latestStep || !['validated', 'pending'].includes(current.status))
                throw Error('只能送审当前正史上最新且校验通过的草稿');
            const result = submit(db, book, a.task, a.step);
            if (!result.request || result.status !== 'pending')
                throw Error('草稿状态已变化，请重新读取');
            if (!current.request)
                db.record(book, session, '草稿送审', undefined, result.request, result.base);
            return { request: result.request };
        }
        else if (a.op === 'read' || a.op === 'decide' || a.op === 'reviewNetwork') {
            const item = db.read(a.request);
            if (item.book !== book)
                throw Error('提案不属于本书');
            if (a.op === 'reviewNetwork') {
                const baseline = item.base ? db.baseline(item) : db.startingPoint(book);
                return { map: network(item), baseline: baseline && network(baseline) };
            }
            if (a.op === 'read') {
                const baseline = item.base ? db.baseline(item) : db.startingPoint(book);
                const diff = baseline && compare(baseline, item);
                return {
                    ...item,
                    movement: baseline && diff && reviewMap(baseline, item, diff),
                    pause: db.pauseReason(item.request),
                    feedback: db.feedback(item.request),
                    timeline: baseline &&
                        diff &&
                        chronology(item, new Set(diff.passages.map((p) => p.id)), db.previousSubmission(book, item) ?? baseline.project),
                    baseline
                };
            }
            db.decide(a.request, a.approve, a.note, a.confirmLocks);
            if (item.status === 'pending')
                db.record(book, session, a.approve ? '采纳' : '拒绝', undefined, a.request, item.base);
        }
        else if (a.op === 'pinNode')
            db.setNodeFocus(book, session, a.focus);
        else if (a.op === 'pin')
            db.setFocus(book, a, session);
        else {
            const saved = db.propose(book, a.base, a.label, a.project, a.request);
            db.record(book, session, '面板送审', undefined, saved.request, a.base);
        }
    }
    const token = db.changeToken();
    const recent = observed.get(db) ?? new Map();
    const prior = recent.get(session);
    if (a.op === 'state' && prior?.token === token && a.stamp === prior.stamp)
        return { unchanged: true };
    const book = db.bound(session);
    const lines = book ? db.lines(book) : [];
    const entries = db.list();
    const library = Array.from(new Map(entries
        .filter((v) => v.status === 'accepted')
        .reverse()
        .map((v) => [v.book, { book: v.book, world: v.world, branch: v.branch }])).values());
    const pending = entries.filter((v) => v.book === book && v.status === 'pending');
    const trace = book ? db.trace(book) : [];
    const tasks = book ? db.tasks(book) : [];
    for (const item of pending) {
        const task = tasks.find((t) => t.proposal === item.request);
        if (task?.caption)
            item.label = task.caption;
    }
    const stamp = JSON.stringify([
        db.registry.generation,
        lines.map((l) => [l.book, l.versions.length]),
        book ? db.nodeFocus(book, session) : null,
        book ? db.focus(book, session) : null,
        tasks.map((t) => [t.task, t.step, t.status]),
        book,
        library,
        entries.find((v) => v.book === book && v.status === 'accepted')?.request,
        pending.map((v) => v.request),
        trace[0]?.id
    ]);
    if (recent.size >= 64 && !recent.has(session))
        recent.delete(recent.keys().next().value);
    recent.set(session, { token, stamp });
    observed.set(db, recent);
    if (a.op === 'state' && a.stamp === stamp)
        return { unchanged: true };
    const head = book ? db.workingHead(book) : null;
    const panels = head ? db.registry.panels(head, authorContext(db, head, session)) : [];
    return {
        stamp,
        lines,
        pulse: head ? authorPulse(head, head.base > 0 ? db.baseline(head) : undefined) : null,
        tasks,
        library,
        book,
        head,
        panels,
        pending,
        trace,
        nodeFocus: book ? db.nodeFocus(book, session) : null,
        focus: book ? db.focus(book, session) : null,
        domains: head ? db.registry.forView(head).map((d) => d.id) : []
    };
}
let WorldRemote = (() => {
    let _classSuper = TypertRemoteService;
    let _instanceExtraInitializers = [];
    let _dispatch_decorators;
    return class WorldRemote extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _dispatch_decorators = [Remote];
            __esDecorate(this, null, _dispatch_decorators, { kind: "method", name: "dispatch", static: false, private: false, access: { has: obj => "dispatch" in obj, get: obj => obj.dispatch }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        static inject = ['typert', 'worldProject'];
        db = __runInitializers(this, _instanceExtraInitializers);
        constructor(ctx) {
            super(ctx, 'worldEngine');
            this.db = ctx.worldProject.db;
        }
        async dispatch(request) {
            if (principalOf(this.ctx.invocation) !== undefined || process.env.DSH_WORLD_VIEWER)
                throw Error('仅限本机作者');
            try {
                return JSON.stringify(dispatch(this.db, JSON.parse(request)));
            }
            catch (e) {
                return JSON.stringify({ error: String(e).slice(0, 400) });
            }
        }
    };
})();
export { WorldRemote };
