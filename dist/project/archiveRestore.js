import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import { draftReader } from './archiveDraft.js';
import { ArchiveMedia, archiveSources, openArchive } from './archive.js';
import { replayDigest } from './archiveExport.js';
import { digest } from './digest.js';
import { mediaLimit } from './media.js';
import { completeHistory } from './historyReview.js';
import { requireTaskChecks } from './gates.js';
import { id } from './model.js';
import { viewCards } from './preferences.js';
import { sketchInput, sketchPlan } from './sketchPlan.js';
import { insertStep } from './taskRows.js';
// Film delivery can bind a previously unknown work or fill a missing
// requested duration or speech constraint. No other inherited field changes.
function inheritedChecks(source, checks) {
    return source.every((check, i) => {
        if (!checks[i])
            return false;
        if (check.kind !== 'work.delivery')
            return isDeepStrictEqual(check, checks[i]);
        const copy = { ...checks[i] };
        for (const field of ['work', 'seconds', 'speech'])
            if (!Object.hasOwn(check, field))
                delete copy[field];
        return isDeepStrictEqual(check, copy);
    });
}
function restoreMedia(sql, root, media, item) {
    const { hash, mime, data } = item;
    if (data.length > 4 * Math.ceil(mediaLimit / 3))
        throw Error('工程中的单份素材超过 8 MiB');
    const bytes = Buffer.from(data, 'base64');
    if (bytes.toString('base64') !== data)
        throw Error('工程中的素材编码无效');
    media.verify(hash, mime, bytes);
    sql.prepare('INSERT INTO world_media(root,hash,mime,content) VALUES(?,?,?,?)').run(root, hash, mime, bytes);
}
function restoreSettings(sql, session, book, settings) {
    if (!settings)
        return;
    // Keep the author's configuration for inspection, never reactivate a grant.
    const views = viewCards(settings).map((v) => ({ ...v, paused: true }));
    const { offstage, ...saved } = settings;
    const paused = { ...saved, follow: false, ...(views.length && { views }) };
    sql.prepare('INSERT INTO author_settings VALUES(?,?,?)').run(session, book, JSON.stringify(paused));
}
function restoreSample(sql, book, data, source) {
    const target = z
        .object({
        adapter: id,
        status: z.literal('pending'),
        gaps: z.array(z.string()),
        input: z.object({ format: z.string(), lines: z.array(z.string()) }).optional(),
        simulation: z.string().optional(),
        provenance: z.object({
            target: z.object({ request: id, work: id, unit: id, row: z.number().int().positive() }),
            module: id,
            moduleVersion: id,
            reference: z.object({ mediaId: id, revision: z.number().int().positive() }).optional(),
            claims: z.array(z.object({ quote: z.string() }))
        })
    })
        .parse(data).provenance.target;
    const provenance = data.provenance;
    provenance.target.request = source(target.request);
    const payload = JSON.stringify(data);
    sql
        .prepare('INSERT INTO local_samples VALUES(?,?,?,?,?)')
        .run(book, target.work, target.unit, digest([book, payload]), payload);
}
const text = z.string();
const tick = z.number().int().nonnegative();
const lane = z.object({
    id: text,
    events: z.array(z.object({ id: text, at: tick, title: text, actor: text.optional() })),
    anchors: z.array(z.object({ id: text, title: text, state: text, when: tick.optional() }))
});
const sketchReport = z.object({
    from: tick,
    until: tick,
    firstDifference: tick.nullable(),
    repair: text.optional(),
    differentMinds: z.array(text),
    shared: z.array(z.object({ id: text, allMet: z.boolean() })),
    paths: z
        .array(lane.extend({
        facts: z.record(z.union([text, z.number(), z.boolean(), z.null()])),
        totalEvents: tick,
        valid: z.boolean(),
        blockers: z
            .array(z.object({
            title: text,
            planned: tick,
            actor: text.optional(),
            key: text.optional(),
            hint: text,
            basis: z.object({ delivered: tick, via: text }).optional()
        }))
            .optional()
    }))
        .min(1),
    replay: z
        .object({ frames: z.array(z.object({ at: tick, paths: z.array(lane) })), samples: tick })
        .optional()
});
function restoreSketch(db, sql, session, item, source, task) {
    const head = db.read(source);
    const plan = sketchInput.parse({ ...item.plan, source });
    const { saved, base } = sketchPlan(head, plan, task);
    // Rebuild the instruction from validated nodes with local book/task IDs.
    // A package may not inject a prompt, job, or running model invocation.
    if (item.report)
        sketchReport.parse(item.report);
    const report = item.report && { ...item.report, source, book: head.book, draft: task + '@1', base };
    sql
        .prepare('INSERT INTO world_sketches(task,session,book,source,plan,report) VALUES(?,?,?,?,?,?)')
        .run(task, session, head.book, source, JSON.stringify(saved), report && JSON.stringify(report));
}
// Called inside one Library transaction. Every reference supplied by the file
// resolves through these local maps, never against IDs in the destination.
export function restoreArchive(db, sql, session, file, title, checkBranch) {
    if (db.bound(session))
        throw Error('此会话已有世界，请在新会话中导入工程');
    const { info, rows } = openArchive(file);
    const root = randomUUID();
    const books = new Map([[info.root, root]]);
    const branches = new Map(info.branches.map((line) => [line.book, line]));
    for (const line of info.branches)
        books.set(line.book, randomUUID());
    const active = books.get(info.active);
    const requests = new Map();
    const resolve = (key, book, accepted = false) => {
        const row = requests.get(key);
        if (!row || (book && row.book !== book) || (accepted && row.status !== 'accepted'))
            throw Error('工程中有版本引用缺失或指向其他世界线');
        return row;
    };
    const media = new ArchiveMedia();
    if (info.start)
        sql.prepare('INSERT INTO world_starts VALUES(?,?)').run(root, info.start);
    const readDraft = draftReader(db.registry);
    const sketches = new Map();
    const key = (book, task) => JSON.stringify([book, task]);
    const taskId = (book, task) => sketches.get(key(book, task)) ?? task;
    const revisions = new Map();
    // Proposals with the same base can be created in any order. Defer the
    // decision until all siblings have been proposed, preserving row order.
    const commits = new Map();
    function commit(book) {
        const request = commits.get(book);
        if (request) {
            db.decide(request, true, undefined, true);
            commits.delete(book);
        }
    }
    function restoreEntry(book, item) {
        const { status, base } = item;
        if (requests.has(item.request))
            throw Error('重复的版本编号');
        const revision = revisions.get(book) ?? 0;
        if (base === revision)
            commit(book);
        else if (base !== revision - 1 || !commits.has(book))
            throw Error('工程中的版本顺序不连续');
        const line = branches.get(item.book);
        let parent;
        if (line && !revision) {
            if (status !== 'accepted' || item.project.branch !== line.name)
                throw Error('分支首版与世界线目录不符');
            for (const original of line.origin.parents) {
                const ref = resolve(original, undefined, true);
                commit(ref.book);
                parent ??= db.read(ref.request);
            }
        }
        const entry = db.propose(book, base, item.label, item.project, undefined, { requireScene: false });
        if (replayDigest(entry) !== item.replay)
            throw Error('历史版本重放结果不一致，请核对插件版本');
        media.reference(entry.project);
        const { request } = entry;
        if (parent && line)
            checkBranch(parent, entry, line.origin.kind);
        if (status === 'accepted') {
            if (commits.has(book))
                throw Error('同一基线有多个已采纳版本');
            commits.set(book, request);
            revisions.set(book, base + 1);
        }
        else if (status === 'rejected')
            db.decide(request, false);
        requests.set(item.request, { request, book, base, status });
        sql.prepare('UPDATE entries SET created=? WHERE request=?').run(item.created, request);
        if (item.note)
            sql.prepare('INSERT INTO review_notes VALUES(?,?)').run(request, item.note);
    }
    let history = true;
    const hasSources = db.registry.domains.some((d) => d.checks?.['source.quotes']);
    for (const item of rows()) {
        if (!hasSources && !archiveSources(item).next().done)
            throw Error('此工程需要原著引文检查器，请按导入预览在本机登记原著后重试。');
        if (item.type === 'entry') {
            if (!history)
                throw Error('工程中的历史版本顺序有误');
            restoreEntry(books.get(item.book), item);
            continue;
        }
        if (history) {
            for (const book of commits.keys())
                commit(book);
            history = false;
        }
        if (item.type === 'media') {
            restoreMedia(sql, root, media, item);
            continue;
        }
        const book = books.get(item.book);
        const source = (request) => resolve(request, book, true).request;
        switch (item.type) {
            case 'sketch': {
                const task = randomUUID();
                const ref = key(book, item.task);
                if (sketches.has(ref))
                    throw Error('重复的推演草图');
                sketches.set(ref, task);
                restoreSketch(db, sql, session, item, source(item.source), task);
                break;
            }
            case 'step': {
                const task = taskId(book, item.task);
                const { base, step } = item;
                const prior = db.taskState(book, task);
                if (base > (revisions.get(book) ?? 0) ||
                    (!base && (book !== root || !info.start)) ||
                    (prior && prior.base !== base) ||
                    (prior?.step ?? 0) + 1 !== step ||
                    (prior?.proposal && db.read(prior.proposal).status !== 'rejected'))
                    throw Error('工程中的草稿基线或步骤不连续');
                const draft = readDraft(item.data, item.own ? session : undefined);
                if (draft.settings)
                    delete draft.settings.offstage;
                if (draft.derivedFrom) {
                    const origin = draft.derivedFrom;
                    const original = taskId(book, origin.task);
                    const parent = sql
                        .prepare("SELECT base,json_extract(payload,'$.objective') objective,json_extract(payload,'$.checks') checks FROM creative_tasks WHERE book=? AND task=? AND step=?")
                        .get(book, original, origin.step);
                    const checks = parent && JSON.parse(String(parent.checks));
                    if (original === task ||
                        !parent ||
                        parent.base !== origin.base ||
                        origin.base > base ||
                        parent.objective !== origin.objective ||
                        !checks ||
                        checks.length !== origin.checks ||
                        !inheritedChecks(checks, draft.checks))
                        throw Error('工程中另起稿件的来源、目标或验收条件无效');
                    origin.task = original;
                }
                if (draft.rebasedFrom) {
                    const original = taskId(book, draft.rebasedFrom.task);
                    const row = db.task(book, original, draft.rebasedFrom.step);
                    if (!row || row.base !== draft.rebasedFrom.base || row.base >= base)
                        throw Error('工程中迁移草稿的来源或基线无效');
                    draft.rebasedFrom.task = original;
                }
                if (draft.reverted !== undefined && (draft.reverted < 2 || draft.reverted > base))
                    throw Error('工程中撤销目标的版本号无效');
                const proposal = item.proposal && resolve(item.proposal, book).request;
                if (proposal) {
                    const entry = db.read(proposal);
                    if (entry.base !== base || digest(entry.project) !== digest(draft.project))
                        throw Error('送审版本与原草稿不符');
                    if (entry.status === 'accepted')
                        requireTaskChecks(entry, draft.checks, db.registry);
                    if (draft.requireScene && entry.status === 'accepted') {
                        const gap = completeHistory(base ? db.baseline(entry).project : undefined, entry);
                        if (gap)
                            throw Error(gap);
                    }
                }
                media.reference(draft.project);
                insertStep(sql, book, task, base, step, draft, proposal, { imported: true });
                break;
            }
            case 'sample':
                restoreSample(sql, book, item.data, source);
                break;
            case 'trace': {
                const request = item.request && resolve(item.request, book).request;
                sql
                    .prepare('INSERT INTO world_trace(book,session,source,request,base,recorded) VALUES(?,?,?,?,?,?)')
                    .run(book, '', item.source, request, item.base, item.recorded);
                break;
            }
        }
    }
    for (const book of commits.keys())
        commit(book);
    media.check();
    for (const task of sketches.values()) {
        const row = sql.prepare('SELECT book FROM world_sketches WHERE task=?').get(task);
        if (!db.taskState(String(row.book), task))
            throw Error('推演草图缺少对应的草稿');
    }
    if (!revisions.has(root) && !info.start)
        throw Error('工程中缺少主线');
    const names = new Set([db.workingHead(root).project.branch]);
    restoreSettings(sql, session, root, info.settings);
    for (const line of info.branches) {
        const book = books.get(line.book);
        if (!revisions.has(book) || names.has(line.name))
            throw Error('世界线缺少首版或名称重复');
        names.add(line.name);
        const origin = line.origin;
        const parents = origin.parents.map((p) => resolve(p, undefined, true));
        if (origin.draft) {
            const at = origin.draft.lastIndexOf('@');
            const task = taskId(parents[0].book, origin.draft.slice(0, at));
            const step = Number(origin.draft.slice(at + 1));
            if (at < 1 ||
                !Number.isSafeInteger(step) ||
                db.task(parents[0].book, task, step)?.base !== parents[0].base + 1)
                throw Error('世界线引用的试演草稿缺失');
            origin.draft = task + '@' + step;
        }
        origin.parents = parents.map((p) => p.request);
        sql.prepare('INSERT INTO world_lines VALUES(?,?,?,?)').run(book, root, line.name, JSON.stringify(origin));
        restoreSettings(sql, session, book, line.settings);
    }
    // A shelf label distinguishes copies without changing a single historical
    // project name, simulation input, or saved path proof.
    sql.prepare('INSERT INTO world_titles VALUES(?,?)').run(root, id.parse(title));
    sql.prepare('INSERT INTO world_sessions VALUES(?,?)').run(id.parse(session), active);
    // A confirmed import creates new proposals, never a grant on the original
    // conversation. Only the importing session can review them in Go. Historical
    // traces retain their empty session and no original tool call is reactivated.
    for (const { request, book, base, status } of requests.values()) {
        if (status === 'pending')
            db.record(book, session, '接收待审稿', undefined, request, base);
    }
    db.record(active, session, '导入工程', undefined, db.head(active)?.request, db.currentRevision(active));
    return active;
}
