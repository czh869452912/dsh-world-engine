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
import { manuscriptFollow } from '../application/follow.js';
import { hostGoal } from './goal.js';
import { visibleSetting } from '../project/settingGrants.js';
import { chronology } from '../project/chronology.js';
import { digest } from '../project/digest.js';
import { manuscriptPage, timelinePage, workspaceDirectory } from '../application/workspace.js';
import { encodeResponse } from './response.js';
import { observe } from '../engine/index.js';
import { previewSample, keepSample, sampleHistory, sampleSource } from '../application/samples.js';
import { exportWork } from '../project/works.js';
import { approveWriting, previewWriting, writingSource } from '../application/authorization.js';
import { historyLens } from '../project/history.js';
import { resolveActor } from '../knowledge/scope.js';
import { evidenceResolver, evidenceScope, recordOpinion } from '../application/evidenceReview.js';
import { claimPage } from '../project/claims.js';
import { taskControl } from '../application/taskControl.js';
import { mandate } from '../project/taskAccess.js';
import { activeDraft, authorRows, proposalCheck, taskCheck } from '../application/recovery.js';
import { compactChecks } from '../project/gates.js';
import { manifestPageSize } from '../project/manifest.js';
import { screenPage } from './readPage.js';
import { scriptIndex } from '../project/script.js';
import { applyBatch } from '../application/operations.js';
import { productionIssues } from '../project/productionReview.js';
import { productionSummary } from '../application/production.js';
import { authorSettings } from '../project/preferenceSchema.js';
import { modeIds } from '../project/preferences.js';
import { importMedia, previewMedia, proposeMedia, readMedia } from './media.js';
import { confirmProject, projectFile, projectImport, transferProject } from './projectFile.js';
import { versionAction, versionOpen, versions } from './versions.js';
import { syncAction, sync } from './sync.js';
import { deliveryChanges } from '../project/deliveries.js';
import { createSketch, sketchInput } from '../application/sketch.js';
import { trajectory } from '../knowledge/trajectory.js';
import { storyMap } from '../knowledge/storyMap.js';
import { lineSky } from '../knowledge/selection.js';
import { network } from '../knowledge/network.js';
import { reviewMap } from '../knowledge/reviewMap.js';
import { draftPreview, previewRequest } from '../application/draftPreview.js';
import { savedStep, candidate, editTask, reaffirmTask, confirmSuggestions } from '../application/tasks.js';
import { randomUUID } from 'node:crypto';
import { storyTracks, threadPreview } from '../project/threads.js';
import { contrast, lineDetails, planLines, recipe, saveTrialDraft } from '../application/lineage.js';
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
import { assessAnchors, changedGates, changedLocks, conditionLabel } from '../project/anchors.js';
import { promiseChanges } from '../application/manuscript.js';
import { TypertRemoteService, Remote, principalOf } from '@deepseek-ai/dsh-typert-protocol';
import { z } from 'zod';
import { preflightTask, review, submit, taskReviewItems } from '../application/tasks.js';
import { binding } from './binding.js';
import { blank, id } from '../project/schema.js';
import { livingHarbor, edition } from '../sample/harbor.js';
import { harborDossiers, sampleDossiers } from '../sample/dossiers.js';
const attachment = z.object({ event: id, origin: id, thread: id.optional(), sync: z.boolean() });
const evidenceTarget = z.union([
    z.object({ task: id, step: z.number().int().positive() }).strict(),
    z.object({ request: id }).strict()
]);
const preferenceRequest = z
    .object({
    book: id,
    base: z.number().int().nonnegative(),
    settings: authorSettings
})
    .strict();
const request = z.object({
    session: id,
    workspace: z.literal('directory').optional(),
    // Opt-in reuse of an immutable, already returned snapshot. Old clients
    // keep receiving the full head and pulse on every changed state.
    knownHead: z
        .object({ book: id, request: z.string().min(1).max(220) })
        .strict()
        .optional(),
    action: z.discriminatedUnion('op', [
        syncAction,
        projectFile,
        projectImport,
        versionAction,
        versionOpen,
        importMedia,
        previewMedia,
        z.object({ op: z.literal('trialDraft'), book: id, recipe }).strict(),
        z.object({ op: z.literal('linePlan'), book: id, recipe, token: z.string().optional() }),
        z.object({
            op: z.literal('lineRead'),
            book: id,
            scope: observation,
            offset: z.number().int().nonnegative().optional()
        }),
        z.object({ op: z.literal('sketchCreate'), book: id, plan: sketchInput }),
        z.object({ op: z.literal('sketchWatch'), book: id, source: id, task: id, cursor: id.optional() }),
        z.object({ op: z.literal('sketchRead'), book: id, source: id, task: id.optional() }),
        z.object({ op: z.literal('lineMap'), book: id, request: id }),
        z.object({ op: z.literal('linePlot'), book: id, requests: z.array(id).min(1) }),
        z.object({ op: z.literal('lineSky'), book: id, request: id, time: z.number().int().nonnegative() }),
        z.object({ op: z.literal('network'), book: id, base: z.number().int().nonnegative() }),
        previewRequest,
        z.object({ op: z.literal('movement'), book: id, base: z.number().int().nonnegative() }),
        z.object({ op: z.literal('reviewNetwork'), book: id, request: id }),
        z.object({ op: z.literal('threads'), book: id, base: z.number().int().nonnegative() }),
        z.object({ op: z.literal('workExport'), book: id, request: id, work: id }).strict(),
        z.object({ op: z.literal('previewWriting'), book: id, target: writingSource }).strict(),
        z.object({ op: z.literal('previewSample'), book: id, target: sampleSource }).strict(),
        z
            .object({
            op: z.literal('saveSample'),
            book: id,
            target: sampleSource,
            token: id,
            simulation: z.string().trim().min(1).max(2000).optional()
        })
            .strict(),
        z
            .object({
            op: z.literal('samples'),
            book: id,
            work: id,
            unit: id,
            offset: z.number().int().nonnegative().default(0)
        })
            .strict(),
        z
            .object({
            op: z.literal('reaffirmTask'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            token: id
        })
            .strict(),
        z
            .object({
            op: z.literal('approveWriting'),
            book: id,
            target: writingSource,
            token: id,
            allow: z.boolean()
        })
            .strict(),
        z
            .object({
            op: z.literal('requireScene'),
            book: id,
            base: z.number().int().nonnegative(),
            enabled: z.boolean()
        })
            .strict(),
        z
            .object({
            op: z.literal('historyLens'),
            book: id,
            request: id,
            actor: id,
            offset: z.number().int().nonnegative().optional(),
            at: z.number().int().nonnegative()
        })
            .strict(),
        z
            .object({
            op: z.literal('production'),
            book: id,
            base: z.number().int().positive(),
            request: id,
            label: id,
            changes: z.array(z.unknown()).min(1).max(20)
        })
            .strict(),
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
            at: z.number().int().nonnegative().optional(),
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
                kind: z.enum(['event', 'person', 'place', 'entity']),
                key: z.string().min(1).max(1200)
            })
                .nullable()
        }),
        z.object({ op: z.literal('state'), stamp: z.string().optional() }),
        z
            .object({
            op: z.literal('retainedQuotes'),
            book: id,
            request: id,
            offset: z.number().int().nonnegative().default(0)
        })
            .strict(),
        z
            .object({
            op: z.literal('manuscriptPage'),
            book: id,
            request: id,
            index: z.number().int().nonnegative().optional(),
            passage: id.optional(),
            menu: z.number().int().nonnegative().optional(),
            term: z.string().max(200).optional()
        })
            .strict(),
        z
            .object({
            op: z.literal('timelinePage'),
            book: id,
            request: id,
            offset: z.number().int().nonnegative().optional(),
            event: z.string().trim().min(1).max(1200).optional()
        })
            .strict(),
        z.object({ op: z.literal('summary'), token: z.string().optional() }),
        z.object({ op: z.literal('sources') }).strict(),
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
        z
            .object({
            op: z.literal('taskControl'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            command: z.enum(['select', 'copy', 'pause', 'resume', 'draft', 'review'])
        })
            .strict(),
        z
            .object({
            op: z.literal('mandate'),
            book: id.optional(),
            base: z.number().int().nonnegative(),
            value: mandate.nullable()
        })
            .strict(),
        z
            .object({
            op: z.literal('checkPage'),
            book: id,
            check: z.number().int().nonnegative(),
            task: id.optional(),
            step: z.number().int().positive().optional(),
            request: id.optional(),
            offset: z.number().int().nonnegative()
        })
            .strict(),
        z
            .object({
            op: z.literal('taskConsequences'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            reviewed: z.boolean(),
            offset: z.number().int().nonnegative()
        })
            .strict(),
        z
            .object({
            op: z.literal('taskPage'),
            book: id,
            base: z.number().int().nonnegative(),
            query: z.string().max(200),
            filter: z.enum(['all', 'past', 'current', 'tracked']),
            offset: z.number().int().nonnegative()
        })
            .strict(),
        z
            .object({
            op: z.literal('evidencePage'),
            book: id,
            target: evidenceTarget,
            select: id.optional(),
            scope: z.enum(['all', 'changes', 'review']),
            query: z.string().max(200),
            offset: z.number().int().nonnegative()
        })
            .strict(),
        z
            .object({
            op: z.literal('claimOpinion'),
            book: id,
            target: evidenceTarget,
            id,
            version: z.string().regex(/^[a-f0-9]{64}$/),
            note: z.string().trim().min(1).max(600).nullable()
        })
            .strict(),
        z
            .object({
            op: z.literal('taskClaims'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            scope: z.enum(['all', 'review', 'changes']),
            query: z.string().max(200),
            offset: z.number().int().nonnegative()
        })
            .strict(),
        z.object({
            op: z.literal('taskScene'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            work: id,
            unit: id
        }),
        preferenceRequest.extend({ op: z.literal('authorSettings') }),
        preferenceRequest.extend({ op: z.literal('followPreview') }),
        z
            .object({ op: z.literal('taskPreflight'), book: id, task: id, step: z.number().int().positive() })
            .strict(),
        z
            .object({
            op: z.literal('taskSubmit'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            preflight: id.optional(),
            offstage: z.string().optional(),
            relations: z.string().optional(),
            effects: z.string().optional()
        })
            .strict(),
        z
            .object({
            op: z.literal('confirmQuotes'),
            book: id,
            task: id,
            step: z.number().int().positive(),
            selected: z.array(z.number().int().nonnegative()).min(1).max(128)
        })
            .strict(),
        z.object({
            op: z.literal('decide'),
            book: id,
            request: id,
            approve: z.boolean(),
            call: z.string().min(1).max(1024).optional(),
            revise: z.object({ task: id, step: z.number().int().positive() }).strict().optional(),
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
export function dispatch(db, input, returnWorkspace = true, context) {
    const { session, action: a, knownHead, workspace } = request.parse(input);
    if (a.op === 'sync')
        return sync(db, session, a.sync);
    if (a.op === 'projectFile')
        return transferProject(db, session, a.transfer);
    if (a.op === 'versions')
        return versions(db, session, a.version);
    if (a.op === 'mandate' && !a.book) {
        if (db.bound(session) || a.base !== 0)
            throw Error('当前会话的作品已变化，请重新设置委托。');
        db.access.setTerms('', session, '', a.value ?? undefined);
        return { saved: true };
    }
    if (a.op === 'sources')
        return { sources: db.registry.domains.find((d) => d.id === 'sources')?.resources?.() ?? [] };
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
        const production = productionSummary(original, item, db.registry, 'card', diff.production);
        const settings = settingChanges(original.project, item.project);
        const people = new Map(item.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name]));
        const name = (actor) => (actor ? people.get(actor) || actor : undefined);
        const current = db.workingHead(book).base + 1;
        const target = item.status !== 'accepted' && item.base === current ? db.revisionTarget(book, key) : undefined;
        return {
            book,
            request: key,
            label: item.label,
            deliveryChecks: compactChecks(db.deliveryChecks(item), { request: key }),
            reviewNotes: db.reviewNotes(key),
            pause: db.pauseReason(key),
            world: item.project.world,
            branch: item.project.branch,
            status: item.status,
            base: item.base,
            current,
            revision: target && db.access.canRevise(book, session, target.task)
                ? { task: target.task, step: target.step, head: current, status: item.status }
                : undefined,
            feedback: db.feedback(key),
            from: diff.from,
            to: diff.to,
            planned: diff.planned,
            timeline: chronology(item, new Set(diff.passages.map((p) => p.id)), original.project, db.previousSubmission(book, item) ?? original.project),
            deliveries: deliveryChanges(original, item).map((m) => ({ ...m, actor: name(m.actor) })),
            passages: diff.passages,
            moved: diff.passageOrder.length,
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
            ...(production && { production: { ...production, next: undefined } }),
            movement: reviewMap(original, item, diff, settings),
            fields: diff.fields,
            clues: promiseChanges(original, item),
            stale: item.review.stale.length,
            productionIssues: productionIssues(item),
            blocked: assessAnchors(item)
                .filter((r) => r.blocked)
                .map((r) => r.title),
            gates: item.project.gates?.map((g) => ({ id: g.id, title: g.title, kind: g.check.kind })),
            locks: [
                ...changedLocks(original.project, item.project).map((a) => a.title + ' · ' + conditionLabel(a)),
                ...changedGates(original.project, item.project).map((g) => '长期规则 ' + g.title + ' · ' + g.check.kind)
            ]
        };
    }
    if (a.op === 'projectImport') {
        confirmProject(db, session, a);
    }
    else if (a.op === 'versionOpen') {
        if (process.env.DSH_WORLD_VIEWER)
            throw Error('仅限本机作者');
        db.versions.open(session, a.repository, a.branch, a.commit, a.title, a.tip, a.localBranch, a.token ?? null);
    }
    else if (a.op === 'create') {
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
        if (a.op === 'trialDraft')
            return saveTrialDraft(db, book, session, a.recipe);
        if (a.op === 'taskControl')
            return taskControl(db, session, book, a.task, a.step, a.command);
        if (a.op === 'taskConsequences')
            return screenPage(taskReviewItems(db, book, session, a.task, a.step, a.reviewed), a.offset);
        if (a.op === 'mandate') {
            if (db.currentRevision(book) !== a.base)
                throw Error('正史已变化，请重新确认委托。');
            db.access.setTerms(book, session, '', a.value ?? undefined);
            db.record(book, session, a.value ? '更新创作委托' : '取消创作委托', undefined, undefined, a.base);
            return { saved: true };
        }
        if (a.op === 'checkPage') {
            if (a.task && a.step && !a.request)
                return taskCheck(db, book, a.task, a.step, a.check, { offset: a.offset, limit: manifestPageSize });
            if (!a.request || a.task || a.step)
                throw Error('请指定唯一任务步骤或提案。');
            return proposalCheck(db, book, a.request, a.check, { offset: a.offset, limit: manifestPageSize });
        }
        if (a.op === 'taskSubmit' ||
            a.op === 'taskPreflight' ||
            a.op === 'confirmQuotes' ||
            a.op === 'reaffirmTask') {
            db.access.requireOwner(book, a.task, session);
            if (db.access.paused(book, a.task))
                throw Error('作者已暂停此稿。请先恢复。');
        }
        if (a.op === 'retainedQuotes') {
            if (db.head(book)?.request !== a.request)
                throw Error('正史已更新，请重新打开旧引文');
            const { items, page } = screenPage(db.retainedQuotes(a.request), a.offset);
            return { request: a.request, items, page };
        }
        if (a.op === 'manuscriptPage' || a.op === 'timelinePage') {
            const head = db.head(book);
            if (!head || head.request !== a.request)
                throw Error('正史已更新，请重新选择目录位置');
            if (a.op === 'manuscriptPage') {
                if ((a.passage === undefined) === (a.index === undefined))
                    throw Error('请按段落标识或序号选择位置');
                const index = a.index ?? head.project.passages.findIndex((p) => p.id === a.passage);
                return manuscriptPage(head, index, a.menu, a.term);
            }
            if (a.event && a.offset !== undefined)
                throw Error('请按事件或页码选择位置');
            return timelinePage(head, a.offset, a.event);
        }
        if (a.op === 'importMedia')
            return proposeMedia(db, session, a);
        if (a.op === 'previewMedia')
            return readMedia(db, a);
        if (a.op === 'previewWriting')
            return previewWriting(db, book, a.target);
        if (a.op === 'previewSample')
            return previewSample(db, book, a.target);
        if (a.op === 'saveSample')
            return keepSample(db, session, book, a.target, a.token, a.simulation);
        if (a.op === 'samples')
            return sampleHistory(db, book, a.work, a.unit, a.offset);
        if (a.op === 'reaffirmTask')
            return reaffirmTask(db, session, book, a.task, a.step, a.token);
        if (a.op === 'confirmQuotes')
            return confirmSuggestions(db, session, book, a.task, a.step, a.selected);
        if (a.op === 'approveWriting')
            return approveWriting(db, session, book, a.target, a.token, a.allow);
        if (a.op === 'followPreview') {
            const next = db.previewSettings(session, book, a.base, a.settings);
            const head = db.workingHead(book);
            const q = manuscriptFollow(head, head, next, true);
            const entities = new Map(head.project.entities?.map((e) => [e.kind + ':' + e.id, e]));
            return {
                volumes: q?.volumes ?? [],
                scene: q?.scene,
                remaining: q?.remaining ?? 0,
                cards: next.views?.map((v) => ({
                    work: v.work,
                    since: v.since,
                    expired: v.references?.flatMap((g, i) => (visibleSetting(entities.get(g.ref), g) ? [] : [i]))
                }))
            };
        }
        if (a.op === 'authorSettings') {
            db.setAuthorSettings(session, book, a.base, a.settings);
            return { settings: db.authorSettings(session, book) };
        }
        if (a.op === 'taskPreflight')
            return preflightTask(db, book, a.task, a.step, session);
        if (a.op === 'requireScene') {
            db.requireScene(session, book, a.base, a.enabled);
            return { required: a.enabled };
        }
        if (a.op === 'historyLens') {
            const head = db.head(book);
            if (!head || head.request !== a.request || a.at > head.through)
                throw Error('请核对世界线、已采纳版本和时刻');
            const actor = resolveActor(head, a.actor);
            const received = observe({ ...head, world: head.project.world, branch: head.project.branch }, actor, a.at).map((m) => ({
                at: m.at,
                via: '消息 · ' + m.via,
                text: m.memory?.note ?? m.fragment?.detail ?? JSON.stringify(m.beliefs)
            }));
            const rows = historyLens(scriptIndex(head), actor, a.at)
                .concat(received)
                .sort((x, y) => x.at - y.at);
            if (a.offset === undefined)
                return { rows };
            const { items, page } = screenPage(rows, a.offset);
            return { rows: items, page };
        }
        if (a.op === 'workExport') {
            const head = db.head(book);
            if (!head || a.request !== head.request)
                throw Error('请重新打开最新采纳版本后导出');
            const markdown = exportWork(head.project, db.registry, a.work);
            return { markdown: markdown + '\n\n---\n\n采纳版本 v' + (head.base + 1) + '\n' };
        }
        if (a.op === 'lineRead') {
            const result = scopedRead(db, book, a.scope);
            if (a.offset === undefined)
                return result;
            if ('mind' in result || 'facts' in result)
                throw Error('阅读分页只用于读者视角');
            if ('units' in result) {
                const { items, page } = screenPage(result.units, a.offset);
                return { ...result, units: items, page };
            }
            const { items, page } = screenPage(result.passages, a.offset);
            return { ...result, passages: items, page };
        }
        if (a.op === 'sketchCreate')
            return createSketch(db, session, book, a.plan);
        if (a.op === 'sketchWatch')
            return db.sketchProgress(session, book, a.source, a.task, a.cursor);
        if (a.op === 'sketchRead')
            return { sketch: db.sketch(session, book, a.source, a.task) };
        if (a.op === 'lineMap')
            return trajectory(db, book, a.request);
        if (a.op === 'linePlot')
            return storyMap(db, book, a.requests);
        if (a.op === 'lineSky')
            return lineSky(db, book, a.request, a.time);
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
            }, true, session);
            if (!report.validation.ok)
                throw Error('重算未通过，修订稿已保留。请在审阅的任务中核对事件和正文依据。');
            const result = submit(db, book, report.task, report.step);
            if (!result.request)
                throw Error('送审前基线已变化，请刷新');
            db.record(book, session, '修订暗线', undefined, result.request, report.base);
            return { request: result.request };
        }
        if (a.op === 'network' || a.op === 'threads' || a.op === 'movement' || a.op === 'draftPreview') {
            const head = db.workingHead(book);
            if (!head || head.base + 1 !== a.base)
                throw Error('版本已变化，请刷新后重试');
            const draft = activeDraft(db, book, session, a.base, 'agent', context);
            const live = draft && (!draft.status || draft.status === 'pending') ? draft : null;
            if (a.op === 'draftPreview') {
                if (!live || live.task !== a.task || live.step !== a.step)
                    return { draft: null };
                const { view, ops, paused, writes } = savedStep(db, book, live.task, live.step);
                return { draft: { paused: paused || live.paused, ...draftPreview(head, view, ops, a, writes) } };
            }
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
                return query(v, { query: a.query, type: a.type, offset: a.offset, limit: 20, at: a.at }, db.registry, true, a.dossiers ? (a.incomplete ? 'incomplete' : 'all') : undefined);
            const g = graph(v, a.at ?? v.through, db.registry), node = g.nodes.get(a.ref);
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
        else if (a.op === 'production') {
            const head = db.head(book);
            if (!head || head.base + 1 !== a.base)
                throw Error('正史已更新，请重新核对剧本和作品');
            const changes = z.array(db.registry.parser('op')).parse(a.changes);
            if (changes.some((c) => ![
                'work.profile',
                'work.plan',
                'work.write',
                'work.bind',
                'work.remove',
                'script.defer',
                'work.order',
                'beat.put',
                'beat.patch',
                'beat.step'
            ].includes(c.op) || c.attempt))
                throw Error('此处仅可引用已有事件编写剧本和作品');
            const v = applyBatch(head.project, changes, a.request, db.registry);
            const issue = productionIssues(v)[0];
            if (issue)
                throw Error([issue.beat, issue.work, issue.unit, issue.reason].filter(Boolean).join(' · '));
            const saved = db.propose(book, a.base, a.label, v.project, a.request, { requireScene: false });
            db.record(book, session, '剧本与作品送审', undefined, saved.request, a.base);
        }
        else if (a.op === 'taskPage') {
            if (db.currentRevision(book) !== a.base)
                throw Error('正史已更新，请重新读取创作任务');
            const rows = authorRows(db, book, session, a.base, db.tasks(book, a, session, context), context);
            return { total: rows[0]?.total ?? 0, rows: rows.map(({ total, ...row }) => row) };
        }
        else if (a.op === 'claimOpinion') {
            return recordOpinion(db, book, session, a.target, a.id, a.version, a.note);
        }
        else if (a.op === 'taskClaims' || a.op === 'evidencePage') {
            const target = a.op === 'evidencePage' ? a.target : { task: a.task, step: a.step };
            const { view, before } = evidenceScope(db, book, target);
            const resolve = evidenceResolver(db, book, view, true);
            return claimPage(view, before, a.scope, a.query, a.offset, resolve, a.op === 'evidencePage' ? a.select : undefined);
        }
        else if (a.op === 'taskScene') {
            const view = candidate(db, book, a.task, a.step);
            const work = view.project.works?.find((w) => w.id === a.work);
            const unit = work?.units.find((u) => u.id === a.unit);
            if (!work || (work.module !== 'screenplay' && work.module !== 'storyboard') || !unit?.result?.blocks)
                throw Error('这一步还没有对应的影视稿件');
            return { module: work.module, fps: unit.spec?.fps, rows: unit.result.blocks };
        }
        else if (a.op === 'task') {
            const result = review(db, book, a.task, a.step, true, session);
            const readOnly = !db.access.own(book, a.task, session);
            const paused = db.access.paused(book, a.task);
            const row = !readOnly && db.sessionTasks(book, session, a.task, a.step)[0];
            const own = !result.acceptance.readOnly &&
                result.base === result.head &&
                !result.followPause &&
                !result.validation.journey?.hold &&
                !!row;
            return {
                ...result,
                readOnly,
                paused,
                canManage: !!row,
                selected: !!row &&
                    db.access.preferred(book, session, result.base, context) === a.task,
                validation: {
                    ...result.validation,
                    results: compactChecks(result.validation.results, { draft: a.task + '@' + a.step })
                },
                ...(own && { canDerive: true }),
                history: db.taskHistory(book, a.task, a.step)
            };
        }
        else if (a.op === 'taskSubmit') {
            const current = review(db, book, a.task, a.step);
            if (current.latestStep || !['validated', 'pending'].includes(current.status))
                throw Error('只能送审当前正史上最新且校验通过的草稿');
            const result = submit(db, book, a.task, a.step, undefined, a);
            if ('reviewError' in result)
                throw Error(result.reviewError);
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
                const checks = compactChecks(db.deliveryChecks(item), { request: a.request });
                return {
                    ...item,
                    ...(checks.length && { deliveryChecks: checks }),
                    gitReview: db.versions.review(item.request),
                    revision: item.status === 'pending' &&
                        (() => {
                            const target = db.revisionTarget(book, item.request);
                            return target && db.access.canRevise(book, session, target.task) ? target : undefined;
                        })(),
                    productionIssues: productionIssues(item),
                    movement: baseline && diff && reviewMap(baseline, item, diff),
                    reviewNotes: db.reviewNotes(item.request),
                    pause: db.pauseReason(item.request),
                    feedback: db.feedback(item.request),
                    timeline: baseline &&
                        diff &&
                        chronology(item, new Set(diff.passages.map((p) => p.id)), baseline.project, db.previousSubmission(book, item) ?? baseline.project),
                    baseline
                };
            }
            if (a.call && db.submitted(book, session, a.call) !== a.request)
                throw Error('审阅卡片与本会话的送审记录不符，请刷新。');
            if (a.revise) {
                db.access.requireWrite(book, session, a.revise.task);
                const target = db.revisionTarget(book, a.request);
                if (a.approve ||
                    item.status !== 'pending' ||
                    item.base !== db.workingHead(book).base + 1 ||
                    target?.task !== a.revise.task ||
                    target.step !== a.revise.step)
                    throw Error('草稿状态或基线已变化，请刷新后再修订。');
            }
            const decision = db.decide(a.request, a.approve, a.note, a.confirmLocks);
            if (a.approve)
                db.versions.finishApproved(book, a.request);
            if (item.status === 'pending')
                db.record(book, session, a.approve ? '采纳' : '拒绝', undefined, a.request, item.base);
            if (a.call)
                return { status: decision.status, feedback: db.feedback(a.request) };
        }
        else if (a.op === 'pinNode')
            db.setNodeFocus(book, session, a.focus);
        else if (a.op === 'pin')
            db.setFocus(book, a, session);
        else {
            if (db.registry.domains.some((d) => d.id === 'script')) {
                const existing = new Set(db.head(book)?.project.passages.map((page) => page.id));
                const pages = z.object({ passages: z.array(z.object({ id })).default([]) }).parse(a.project).passages;
                if (pages.some((page) => !existing.has(page.id)))
                    throw Error('请先选择剧本场次，通过剧本与作品送审新增正文。');
            }
            const saved = db.propose(book, a.base, a.label, a.project, a.request, { requireScene: false });
            db.record(book, session, '面板送审', undefined, saved.request, a.base);
        }
    }
    // Native surfaces reload a small projection and never need the Web workspace.
    if (!returnWorkspace)
        return;
    const resourceStamp = db.resourceStamp();
    const goalStamp = context ? digest([context.key, context.objective]) : '';
    const token = db.changeToken(resourceStamp) + '/' + goalStamp;
    const recent = observed.get(db) ?? new Map();
    const prior = recent.get(session);
    if (a.op === 'state' &&
        prior?.token === token &&
        a.stamp === prior.stamp &&
        (!prior.stamp.startsWith('directory:') || (workspace && !knownHead)))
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
    const tasks = book
        ? authorRows(db, book, session, db.currentRevision(book) ?? 0, db.tasks(book, undefined, session, context), context)
        : [];
    for (const item of pending) {
        const task = tasks.find((t) => t.proposal === item.request);
        if (task?.caption)
            item.label = task.caption;
    }
    const accepted = entries.find((v) => v.book === book && v.status === 'accepted')?.request;
    const compact = workspace &&
        typeof accepted === 'string' &&
        !(knownHead?.book === book && knownHead?.request === accepted) &&
        db.snapshotBytes(accepted) >= 256 * 1024;
    const focus = book ? db.focus(book, session) : null;
    const nodeFocus = book ? db.nodeFocus(book, session) : null;
    const writingMode = db.writingMode(session);
    const scope = db.access.terms(book ?? '', session);
    const parts = [
        goalStamp,
        resourceStamp,
        scope && digest(scope),
        writingMode,
        db.registry.generation,
        lines.map((l) => [l.book, l.versions.length]),
        nodeFocus,
        focus,
        tasks.map((t) => [t.task, t.step, t.status, t.passed, t.paused, t.selected]),
        book,
        library,
        accepted,
        pending.map((v) => v.request),
        trace[0]?.id
    ];
    const stamp = compact ? 'directory:' + digest(parts) : JSON.stringify(parts);
    if (recent.size >= 64 && !recent.has(session))
        recent.delete(recent.keys().next().value);
    recent.set(session, { token, stamp });
    observed.set(db, recent);
    if (a.op === 'state' && a.stamp === stamp)
        return { unchanged: true };
    const head = book ? db.workingHead(book) : null;
    const latest = head && book && tasks.length ? db.liveDraft(book, session, head.base + 1, 'agent', context) : undefined;
    const liveDraft = latest && (!latest.status || latest.status === 'pending')
        ? {
            ...latest,
            paused: db.access.paused(book, latest.task),
            passed: tasks.find((row) => row.task === latest.task)?.passed ??
                activeDraft(db, book, session, head.base + 1, 'agent', context)?.passed
        }
        : undefined;
    const reuse = !!head && !!knownHead && knownHead.book === book && knownHead.request === head.request;
    const directory = compact && !reuse && head ? workspaceDirectory(head, focus ?? undefined) : undefined;
    const panels = head ? db.registry.panels(head, authorContext(db, head, session, tasks)) : [];
    const retained = head && db.retainedCount(head.request);
    return {
        stamp,
        resourceStamp,
        writingMode,
        ...(book && db.versions.hasPendingSave(book) && { pendingGitSave: true }),
        shelfName: book ? db.shelfName(book) : undefined,
        ...(retained ? { retained } : {}),
        // The directory needs counts and the previous version for navigation.
        // Line history and the library are loaded in full when opened.
        lines: directory ? lines.map(({ book, versions }) => ({ book, versions: versions.slice(-2) })) : lines,
        ...(directory
            ? { directory }
            : reuse
                ? { reuseHead: head.request }
                : {
                    head,
                    pulse: head ? authorPulse(head, head.base > 0 ? db.baseline(head) : undefined) : null
                }),
        tasks,
        liveDraft,
        draftCount: book ? db.draftCount(book, db.currentRevision(book) ?? 0) : 0,
        library: directory ? [] : library,
        book,
        samples: book ? db.sampleCounts(book) : [],
        authorSettings: book ? db.authorSettings(session, book) : undefined,
        mandate: scope,
        requireScene: !!(head && book && db.sceneRequired(session, book, head.base + 1)),
        workModules: db.registry.workModules.map(({ id, version, prose }) => ({ id, version, prose })),
        panels: directory ? panels.map(({ rows, ...p }) => ({ ...p, count: rows?.length })) : panels,
        scriptEnabled: db.registry.domains.some((d) => d.id === 'script'),
        pending,
        trace,
        nodeFocus,
        focus,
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
                const input = JSON.parse(request);
                const measure = process.env.WORLD_QA_TIMING === '1';
                const start = measure ? performance.now() : 0;
                const agent = typeof input?.session === 'string'
                    ? this.ctx.get('agents')?.get(input.session)
                    : undefined;
                const result = await dispatch(this.db, input, true, hostGoal(this.ctx, agent)?.stamp);
                const ready = measure ? performance.now() : 0;
                const json = JSON.stringify(result);
                const serialized = measure ? performance.now() : 0;
                const wire = await encodeResponse(json, input.encoding);
                if (measure) {
                    // Opt-in diagnostics for the local Web harness. Never log a session, book or text.
                    console.info('world-timing', JSON.stringify({
                        op: input.action.op,
                        query: ready - start,
                        serialize: serialized - ready,
                        encode: performance.now() - serialized,
                        chars: json.length,
                        wireChars: wire.length
                    }));
                }
                return wire;
            }
            catch (e) {
                return JSON.stringify({ error: String(e).slice(0, 400) });
            }
        }
    };
})();
export { WorldRemote };
