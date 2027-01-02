import { evidenceResolver } from './evidenceReview.js';
import { claimDiagnostics } from '../project/claims.js';
import { bindDeliveries } from './filmDelivery.js';
import { prepareSuggestions } from './quoteSuggestions.js';
import { deliveryChanges } from '../project/deliveries.js';
import { evolution } from '../project/threads.js';
import { chronology } from '../project/chronology.js';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { id, evaluate } from '../project/schema.js';
import { writingSummary } from './manuscript.js';
import { scriptEnding } from './continuity.js';
import { offstageSummary } from './offstage.js';
import { scriptIndex } from '../project/script.js';
import { productionSummary, productionDelta } from './production.js';
import { compare, impactSummary } from '../project/changes.js';
import { assetId } from '../project/model.js';
import { pendingFields } from '../project/dossier.js';
import { batchRelationId } from '../project/relationBatch.js';
import { reviewMap } from '../knowledge/reviewMap.js';
import { unlinkedClues } from '../knowledge/related.js';
import { applyBatch, validate } from './operations.js';
import { completeHistory, requestedHistory } from '../project/historyReview.js';
import { reaffirmable, retainOriginalEvidence, verifyProductionVersions } from '../project/productionReview.js';
import { viewCards } from '../project/preferences.js';
import { journeyFields, journeyProgress, journeyLabels, updateJourney } from './journey.js';
import { checkCatchUp, followTargets, insertionPages, manuscriptFollow, protectVolumes } from './follow.js';
import { consequences, consequenceSummary, reviewCheckpoint, reviewItems } from './consequences.js';
import { stateReader, bindingChanges, similarFields } from '../project/state.js';
import { sceneReview, ticketFor, reviewNotes } from './preflight.js';
import { sceneCueIssues } from '../project/sceneChecks.js';
import { digest } from '../project/digest.js';
import { checkpointInput, checkpointSummary, draftStep } from '../project/checkpoints.js';
import { changedGates } from '../project/anchors.js';
import { entityBlockers } from '../project/removal.js';
import { unitById } from '../project/script.js';
const edit = (db) => z
    .object({
    task: id,
    step: z.number().int().nonnegative(),
    base: z.number().int().nonnegative(),
    objective: id.optional(),
    fromDraft: draftStep.optional(),
    checkpoint: checkpointInput.optional(),
    checks: z.array(db.registry.parser('kind')).min(1).max(20).optional(),
    ...journeyFields,
    catchUp: z.literal(true).optional(),
    resume: z.literal(true).optional(),
    operations: z.array(db.registry.parser('op')).max(50)
})
    .strict()
    .refine((a) => a.operations.length ||
    a.milestones ||
    a.reached ||
    a.hold ||
    a.catchUp ||
    a.resume ||
    a.checkpoint ||
    a.fromDraft, '请提供 changes、推进目标或补写请求');
export function viewProof(u, revisions) {
    return digest([u.version, u.result, u.result?.pages?.map((id) => revisions.get(id))]);
}
// Compare definitions, not generated outcomes. Include a distinct step receipt
// when an agent undoes a mistake that never existed in the accepted baseline.
function removedReferences(before, after) {
    function refs(p) {
        return [
            ...(p.entities ?? []).map((e) => e.kind + ':' + e.id),
            ...(p.relations ?? []).map((r) => 'relation:' + r.id),
            ...Object.keys(p.domains).map((k) => 'domain:' + k),
            ...p.assets.map((a, i) => 'asset:' + assetId(a, i)),
            ...p.promises.map((q, i) => 'promise:' + (q.id ?? '@' + i)),
            ...p.passages.map((t) => 'passage:' + t.id),
            ...p.actions.map((a) => 'action:' + a.id),
            ...p.goals.map((g) => 'goal:' + g.id),
            ...p.rules.map((r) => 'rule:' + r.id),
            ...(p.beats ?? []).map((b) => 'beat:' + b.id),
            ...(p.works ?? []).map((w) => 'work:' + w.id),
            ...(p.storyAnchors ?? []).map((a) => 'anchor:' + a.id),
            ...(p.gates ?? []).map((g) => 'gate:' + g.id),
            ...(p.claims ?? []).map((c) => 'claim:' + c.id)
        ];
    }
    const next = new Set(refs(after));
    const removed = refs(before).filter((ref) => !next.has(ref));
    if (removed.length)
        return { total: removed.length, refs: removed.slice(0, 16) };
}
function load(db, book, task, step) {
    const row = db.task(book, task, step);
    if (!row)
        throw Error('找不到本书任务或步骤');
    const data = JSON.parse(row.payload);
    return { row, data };
}
// Check the original accepted baseline across every revision, including
// draft edits after rejection. Counterfactual simulations remain unrestricted.
function protectPast(before, after, settings) {
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const past = after.events.filter((e) => e.at <= before.through);
    for (let i = 0; i < Math.max(past.length, before.events.length); i++) {
        if (!same(past[i], before.events[i]))
            throw Error('续写影响已有时段 T' +
                before.through +
                '（' +
                [...new Set([before.events[i]?.id, past[i]?.id])].filter(Boolean).join('、') +
                '）。请将新事件和场景放在此后，改写历史可另建普通草稿');
    }
    const original = new Set(before.project.passages.map((p) => p.id));
    let inserted;
    let position = 0;
    for (const page of before.project.passages) {
        while (after.project.passages[position] && !original.has(after.project.passages[position].id)) {
            inserted ??= insertionPages(before, after, settings);
            if (!inserted.has(after.project.passages[position].id))
                throw Error('续写不能改动原段 ' + page.id + ' 的位置。补写请按跟随计划插入。');
            position++;
        }
        if (!same(page, after.project.passages[position++]))
            throw Error('续写不能改动原段 ' + page.id + '，改写请另建普通草稿');
    }
    const promises = new Map(after.project.promises.map((q, i) => [q.id ?? '@' + i, q]));
    for (const [i, q] of before.project.promises.entries()) {
        const id = q.id ?? '@' + i;
        const next = promises.get(id);
        if (!next || !same(q.seed, next.seed) || (q.payoff && !same(q.payoff, next.payoff)))
            throw Error('续写不能删除或改绑原伏笔 ' + id + '，请保留原铺垫和已有回收');
    }
}
// The same new action can arrive inline, in a separate command, or in an
// earlier step of this task. Resolve references against the accepted baseline.
function continuesHistory(db, before, after, operations, checks) {
    if (checks.some((c) => c.kind === 'scenes'))
        return true;
    if (operations.some((o) => db.registry.command(o.op).preserveHistory || (o.op === 'beat.put' && !!o.attempt)))
        return true;
    if (!after.project.beats?.length)
        return false;
    const known = new Set(before.project.actions.map((a) => a.id));
    const future = new Set(after.project.actions.flatMap((a) => (!known.has(a.id) && a.at > before.through ? ['event:' + a.id] : [])));
    return future.size > 0 && after.project.beats.some((b) => b.sources.some((id) => future.has(id)));
}
function validTask(db, prior, current, checks, requireScene, settings, journey, catchUp) {
    const result = validate(current, checks, db.registry);
    const gap = (requireScene || settings?.complete || journey) && completeHistory(prior.project, current, !requireScene);
    const problems = [...db.quoteIssues(prior, current), ...sceneCueIssues(prior.project, current.project)];
    const progress = journeyProgress(prior, current, journey);
    if (progress && !progress.complete)
        problems.push({
            reason: '自动推进 · ' +
                (progress.hold ?? (progress.current ? '待完成 ' + progress.current : '请补充本轮目标')) +
                '。见 validation.journey。'
        });
    const follow = manuscriptFollow(prior, current, settings, catchUp);
    if (follow?.order)
        problems.push({ reason: follow.next });
    if (follow?.remaining)
        problems.push({
            reason: '手稿自动跟随 · 另有 ' + follow.remaining + ' 场缺少本视角有效的成稿引用。见 validation.follow。'
        });
    try {
        verifyProductionVersions(prior.project, current.project);
    }
    catch (error) {
        problems.push({ reason: error.message });
    }
    if (gap)
        problems.push({ reason: gap });
    const historyIssue = gap || undefined;
    if (!problems.length)
        return { ...result, follow, journey: progress, historyIssue };
    const issues = [...problems, ...(result.production ?? [])];
    return {
        ...result,
        follow,
        historyIssue,
        journey: progress,
        ok: false,
        production: issues.slice(0, 12),
        totalProduction: problems.length + (result.totalProduction ?? 0)
    };
}
function taskSettings(data, through) {
    return data.settings?.follow && !data.followVersion
        ? {
            ...data.settings,
            views: viewCards(data.settings).map((v) => ({ ...v, range: 'new', since: through }))
        }
        : data.settings;
}
export function editTask(db, book, input, automatic = false, caller, writer, written) {
    return stageTask(db, book, input, automatic, caller, writer, written).commit();
}
// Validate a candidate without opening a transaction. A role can only choose
// from the staged view. Commit after re-checking the caller and replaying once.
export function stageTask(db, book, input, automatic = false, caller, writer, written, additions) {
    const session = typeof caller === 'string' ? caller : caller?.id;
    const args = edit(db).parse(input);
    const { task, step, base } = args;
    const head = db.workingHead(book);
    if (!head || head.base + 1 !== base)
        throw Error('基线过期，请读取 world_changes 后在最新版本新建任务');
    const prior = db.task(book, task);
    const from = args.fromDraft;
    if (session && prior)
        db.access.requireWrite(book, session, task);
    if (session && !prior)
        db.access.requireWrite(book, session, from?.task);
    if (from && (!session || step || from.task === task || args.resume || writer || written))
        throw Error('从旧步骤另起稿件需要当前作者会话和新的任务标识。');
    const retry = writer ? { ...args, writer } : args;
    const encoded = digest(retry);
    if (prior?.step === step + 1) {
        const previous = JSON.parse(prior.payload).input;
        if (previous === encoded || previous === JSON.stringify(retry))
            return { commit: () => review(db, book, task) };
    }
    if ((prior?.step ?? 0) !== step)
        throw Error(automatic ? '草稿步骤已变化。请用 world_read({draft}) 查看 latestDraft。' : '请先读取任务最新 step');
    const original = from && load(db, book, from.task, from.step);
    if (original) {
        const { data, row } = original;
        if (data.session !== session)
            throw Error('只能从本会话保存的步骤另起一稿。');
        if (row.base !== base)
            throw Error('原稿基线已更新，请先核对版本差异并迁移草稿。');
        if (data.journey?.hold || data.followPause)
            throw Error('原步骤处于暂停状态，请由作者核对后使用已恢复的步骤。');
        const now = db.authorSettings(session, book);
        if ((data.settings?.follow || now.follow || data.viewWrites?.length) &&
            digest(now) !== digest(data.settings ?? null))
            throw Error('跟随或独立视角授权已变化，不能沿用原稿授权。请核对本会话设置。');
    }
    const old = prior ? JSON.parse(prior.payload) : original?.data;
    // Record the actual applied operations while keeping the host's original
    // retry key independent of any internal choices.
    const operations = additions?.operations.length
        ? [...args.operations, ...additions.operations.map((item) => db.registry.parser('op').parse(item))]
        : args.operations;
    if (operations.length > 50)
        throw Error('单步最多 50 项操作');
    if (old?.session && old.session !== session && (session || args.checkpoint))
        throw Error('此任务检查点属于其他会话，请回到原会话修订');
    if (prior && prior.base !== base)
        throw Error('任务基线过期，请新建任务');
    if (args.checkpoint && (old?.journey?.hold || old?.followPause) && !args.resume)
        throw Error('此稿已暂停，按作者要求恢复后再更新检查点。');
    if (prior?.proposal && db.read(prior.proposal).status === 'pending')
        throw Error('任务已送审。请作者在审阅卡片点“退回并修订”后沿用原 draft，勿另建同名草稿。');
    if (prior &&
        old &&
        (args.checks || (args.objective !== undefined && (!automatic || args.objective !== old.objective))))
        throw Error('修订不可更换原目标与验收条件。请保留原 draft，仅传 changes。');
    const objective = original
        ? (args.objective ?? original.data.objective)
        : (old?.objective ?? args.objective);
    const checks = original
        ? [...original.data.checks, ...(args.checks ?? [])]
        : (old?.checks ?? args.checks ?? (automatic ? [] : undefined));
    if (!objective || !checks)
        throw Error('首步请指定 objective 和 checks');
    if (!prior && automatic && session) {
        const primary = db.authorSettings(session, book).primary;
        if (primary && primary !== 'main')
            for (const c of args.checks ?? [])
                if (c.kind === 'scenes' && !c.work)
                    c.work = primary;
    }
    // Once an author explicitly requests a draft, preserve its status through
    // acceptance and export. A later final delivery rewrites the reviewed scene.
    const prepared = operations.map((op) => {
        if (op.op !== 'work.write' || (!op.output && !op.paragraphs))
            return op;
        const draft = checks.some((c) => c.kind === 'work.delivery' &&
            c.stage === 'draft' &&
            c.work === (op.work ?? 'main') &&
            (!Array.isArray(c.units) || c.units.includes(op.unit)));
        return draft ? { ...op, draft: true } : op;
    });
    const version = additions?.version ?? randomUUID();
    const view = applyBatch(old?.project ?? head.project, prepared, version, db.registry);
    if (typeof caller === 'object' && caller.trialProof && caller.trialProof !== digest(view))
        throw Error('候选稿重放与选中试演不一致。未保存，请重新比较。');
    if (prepared.some((op) => op.op === 'work.write'))
        retainOriginalEvidence(head, old?.project ?? head.project, view);
    bindDeliveries(checks, operations, view.project, db.registry, prior ? undefined : objective);
    if (original && checks.length > 20)
        throw Error('继承与新增的任务条件合计超过 20 条，请减少本次新增条件。');
    const requireScene = prior && old?.requireScene !== undefined
        ? old.requireScene
        : old?.requireScene ||
            requestedHistory(objective) ||
            (!!session && db.sceneRequired(session, book, base));
    const settings = old
        ? taskSettings(old, head.through)
        : automatic && !writer && db.registry.domains.some((d) => d.id === 'script')
            ? db.authorSettings(session, book)
            : undefined;
    const auto = old ? !!old.auto : !!settings && db.writingMode(session) === 'auto';
    const catchUp = args.catchUp || old?.catchUp;
    if (args.catchUp && old && !old.catchUp)
        throw Error('补写请另起任务，不能更换当前草稿目标');
    if (catchUp && (args.milestones || args.reached))
        throw Error('补写时不推进剧情，请省略 milestones 和 reached');
    if (args.resume &&
        (!(old?.journey?.hold || old?.followPause) ||
            args.hold ||
            operations.length ||
            args.milestones ||
            args.reached ||
            args.catchUp ||
            old.session !== session))
        throw Error('仅在原会话恢复已暂停的稿件时单独传 resume:true 与 changes:[]。');
    const followPause = old?.settings?.follow && !old.journey && !args.milestones ? args.hold : undefined;
    const journey = updateJourney(head, view, old?.journey, auto, followPause ? { ...args, hold: undefined } : args);
    if (catchUp && !settings?.follow)
        throw Error('请先开启手稿自动跟随，在新任务中补写');
    const preserveHistory = old?.preserveHistory || !!journey || catchUp || continuesHistory(db, head, view, operations, checks);
    if (catchUp)
        checkCatchUp(head, view, settings, operations);
    if (preserveHistory) {
        protectPast(head, view, settings);
        if (settings?.follow)
            protectVolumes(head, view);
    }
    const test = validTask(db, head, view, checks, requireScene, settings, journey, catchUp);
    if (followPause && !test.follow?.remaining && !test.follow?.reviews && !test.follow?.order)
        throw Error('本稿没有待补场次，无需暂停跟随。');
    if (args.catchUp && !test.follow?.remaining && !operations.length)
        throw Error('所选视角没有缺场，无需另建补写稿');
    let viewWrites = old?.viewWrites;
    // A parent can change scene eligibility in the same edit as a removal.
    // Keep enforcing the original grants even if the follow queue vanishes.
    const volumes = test.follow?.volumes ?? (viewWrites?.length && settings ? followTargets(settings) : []);
    if (volumes.some((v) => v.isolated)) {
        const works = new Map(view.project.works?.map((w) => [w.id, w]));
        const approved = new Map(head.project.works?.map((w) => [w.id, new Map(w.units.map((u) => [u.id, u]))]));
        const revisions = new Map(view.project.passages.map((p) => [p.id, p.version]));
        const proofs = new Map(viewWrites?.map((w) => [JSON.stringify([w.work, w.unit]), w]));
        const next = [];
        for (const { work, isolated } of volumes) {
            if (!isolated)
                continue;
            for (const u of works.get(work)?.units ?? []) {
                const original = approved.get(work)?.get(u.id);
                if (original?.result || (!u.result && original?.version === u.version))
                    continue;
                if (!u.result) {
                    if (u.picks?.length)
                        throw Error('已授权独立视角，请勿手动编排跟随场次。用 writeView:true 调度下一场。');
                    continue;
                }
                const proof = viewProof(u, revisions);
                const saved = proofs.get(JSON.stringify([work, u.id]));
                const justWritten = written?.work === work && written.unit === u.id;
                if (!justWritten && saved?.proof !== proof)
                    throw Error('此稿已开启独立视角。请用 world_edit({draft,writeView:true,changes:[]}) 写稿，勿由主对话代写或替换分卷。');
                next.push({ ...(justWritten ? written : saved), proof });
            }
        }
        const retained = new Set(next.map((w) => JSON.stringify([w.work, w.unit])));
        if (viewWrites?.some((w) => !retained.has(JSON.stringify([w.work, w.unit]))))
            throw Error('不能删除或解绑本稿独立视角已经写出的场次。请按 validation.follow 核对原稿。');
        viewWrites = next;
    }
    const inherited = original && objective !== old?.objective ? undefined : old?.checkpoint;
    let checkpointData = args.checkpoint ? { ...inherited, ...args.checkpoint } : inherited;
    if (checkpointData?.reviewed?.length) {
        const reviewed = reviewCheckpoint(head, view, JSON.stringify([book, task, base]), inherited?.reviewed, args.checkpoint?.reviewed, old && (() => evaluate(old.project, db.registry)));
        checkpointData = { ...checkpointData, reviewed };
    }
    const data = {
        derivedFrom: original
            ? { ...from, base, objective: original.data.objective, checks: original.data.checks.length }
            : old?.derivedFrom,
        rebasedFrom: original ? undefined : old?.rebasedFrom,
        reverted: old?.reverted,
        checkpoint: checkpointData,
        viewWrites,
        roles: additions?.log ?? old?.roles,
        auto,
        journey,
        catchUp,
        followPause,
        followVersion: old ? old.followVersion : 2,
        settings,
        objective,
        checks,
        operations,
        removed: old && operations.some((o) => o.op === 'remove' || o.op === 'entity.merge')
            ? removedReferences(old.project, view.project)
            : undefined,
        project: view.project,
        suggestions: writer && prepareSuggestions(view, writer),
        requireScene,
        preserveHistory,
        session: old?.session ?? session,
        passed: test.ok,
        input: encoded
    };
    const context = typeof caller === 'object' && (args.checkpoint || !prior) ? caller.context : undefined;
    function commit() {
        db.saveStep(book, task, base, step + 1, data, context);
        // Later reads and submission validate the stored step again.
        return reviewStep(db, book, task, undefined, false, {
            step: step + 1,
            data,
            head: head,
            current: view,
            validation: test
        });
    }
    return { commit, data, view, head, previous: old?.project, version };
}
// Restore content, never the previous review decision or preflight ticket.
export function restoreWorkingDraft(db, book, session, data, task = randomUUID(), expected) {
    const head = db.workingHead(book);
    if (!head || db.bound(session) !== book || (expected !== undefined && head.request !== expected))
        throw Error('工作副本已切换');
    const view = evaluate(data.project, db.registry);
    const settings = taskSettings(data, head.through);
    if (data.catchUp) {
        if (!settings?.follow)
            throw Error('补写任务缺少原视角授权');
        checkCatchUp(head, view, settings, []);
    }
    if (data.preserveHistory) {
        protectPast(head, view, settings);
        if (settings?.follow)
            protectVolumes(head, view);
    }
    const available = new Set(view.project.entities?.map((e) => e.kind + ':' + e.id));
    const removed = new Set(head.project.entities?.map((e) => e.kind + ':' + e.id).filter((ref) => !available.has(ref)));
    if (removed.size) {
        const issue = entityBlockers(view.project, removed, db.registry, head.project)[0];
        if (issue)
            throw Error('工作稿将删除仍被引用的对象 ' + issue.ref + ' · ' + issue.source);
    }
    const test = validTask(db, head, view, data.checks, data.requireScene, settings, data.journey, data.catchUp);
    const next = {
        ...data,
        session,
        project: view.project,
        passed: test.ok,
        operations: [],
        input: '',
        review: undefined,
        pause: undefined,
        confirmed: undefined,
        suggestions: undefined,
        removed: removedReferences(head.project, view.project)
    };
    db.saveStep(book, task, head.base + 1, 1, next);
    return task;
}
export { load as loadDraft };
export function savedStep(db, book, task, step) {
    const { data } = load(db, book, task, step);
    return {
        view: evaluate(data.project, db.registry),
        ops: data.operations,
        writes: data.viewWrites,
        paused: !!(data.followPause || data.journey?.hold)
    };
}
export function candidate(db, book, task, step) {
    return evaluate(load(db, book, task, step).data.project, db.registry);
}
export function taskConsequences(db, book, task, step, session, base) {
    if (session)
        db.access.requireOwner(book, task, session);
    const head = db.workingHead(book);
    const { row, data } = load(db, book, task, step);
    if (!head || row.base !== head.base + 1 || (base !== undefined && base !== row.base))
        throw Error('正史已更新，请重新读取草稿基线');
    const latest = db.taskState(book, task);
    const readOnly = !!(session && !db.access.canRevise(book, session, task)) ||
        latest?.step !== step ||
        !!(latest.proposal && db.read(latest.proposal).status !== 'rejected');
    const view = evaluate(data.project, db.registry);
    const rows = consequences(head, view, JSON.stringify([book, task, row.base]), data.checkpoint?.reviewed);
    return { rows, base: row.base, readOnly, latest: latest?.step === step };
}
export function taskReviewItems(db, book, session, task, step, reviewed) {
    const result = taskConsequences(db, book, task, step, session);
    if (!result.latest)
        throw Error('草稿已更新，请打开最新一步');
    return reviewItems(result.rows, reviewed);
}
export function confirmSuggestions(db, session, book, task, step, selected) {
    const { row, data } = load(db, book, task);
    const { suggestions } = data;
    if (db.bound(session) !== book ||
        !suggestions ||
        row.step !== step ||
        row.proposal ||
        db.currentRevision(book) !== row.base)
        throw Error('候选引文或稿件版本已变化，请重新核对');
    const wanted = new Set(selected);
    const uses = suggestions.rows.flatMap((r, i) => (wanted.has(i) ? [r.link] : []));
    if (!uses.length || uses.length !== selected.length)
        throw Error('候选引文位置无效');
    const report = editTask(db, book, {
        task,
        step,
        base: row.base,
        operations: [{ op: 'work.write', work: suggestions.work, unit: suggestions.unit, uses }]
    }, true, session);
    db.record(book, session, '核对独立写稿引文', undefined, undefined, row.base);
    return { step: report.step, confirmed: uses.length };
}
function confirmation(book, task, step, rows) {
    if (!rows.length)
        return;
    return { token: digest([book, task, step, rows]), units: rows.map(({ work, unit }) => ({ work, unit })) };
}
function authorConfirmation(book, task, step, before, after) {
    const rows = reaffirmable(before, after);
    const target = confirmation(book, task, step, rows);
    if (!target)
        return;
    const relevant = new Set(rows.flatMap((r) => r.sources.map((s) => s.beat)));
    const original = new Map(before.project.beats?.map((b) => [b.id, b]));
    const names = {
        title: '标题',
        threads: '故事线',
        story: '经过',
        history: '现场',
        intent: '意图',
        choice: '选择',
        stakes: '未决',
        trigger: '起因',
        place: '地点',
        cast: '角色',
        turn: '转折',
        sources: '来源'
    };
    const describe = (item) => (typeof item === 'string' ? item : (JSON.stringify(item) ?? '（无）'));
    const changes = after.project.beats?.flatMap((b) => {
        const old = original.get(b.id);
        if (!old || !relevant.has(b.id) || old.version === b.version)
            return [];
        const fields = Object.keys(names).flatMap((key) => {
            const previous = describe(old[key]), next = describe(b[key]);
            return previous === next ? [] : [{ label: names[key], before: previous, after: next }];
        });
        return [{ id: b.id, title: b.title ?? b.id, fields }];
    });
    const works = new Map(after.project.works?.map((w) => [w.id, w]));
    return {
        ...target,
        changes,
        units: target.units.map((item) => {
            const work = works.get(item.work);
            return {
                ...item,
                title: work?.title,
                number: work && work.units.findIndex((u) => u.id === item.unit) + 1
            };
        })
    };
}
export function reaffirmTask(db, session, book, task, step, token) {
    const { row, data } = load(db, book, task);
    const head = db.workingHead(book);
    if (db.bound(session) !== book || !head || row.step !== step || row.proposal || row.base !== head.base + 1)
        throw Error('草稿已变化，请先刷新并核对最新步骤');
    const current = evaluate(data.project, db.registry);
    const rows = reaffirmable(head, current);
    const target = confirmation(book, task, step, rows);
    if (!target || target.token !== token)
        throw Error('原稿与最新依据不匹配，不能确认');
    const version = randomUUID();
    for (const item of rows) {
        const { unit } = unitById(current.project, item.work, item.unit);
        unit.result = { ...unit.result, version, basis: item.basis, sources: item.sources };
    }
    const candidate = evaluate(current.project, db.registry);
    const test = validTask(db, head, candidate, data.checks, data.requireScene, taskSettings(data, head.through), data.journey, data.catchUp);
    db.saveStep(book, task, row.base, step + 1, {
        ...data,
        input: JSON.stringify({ token, step }),
        operations: [],
        removed: undefined,
        project: candidate.project,
        confirmed: target.units,
        session,
        passed: test.ok
    });
    db.record(book, session, '复核原稿依据', undefined, undefined, row.base);
    return { task, step: step + 1, confirmed: target.units.length };
}
export function review(db, book, task, step, authorDetails = false, viewer) {
    const result = reviewStep(db, book, task, step, authorDetails, undefined, viewer);
    if (viewer && !db.access.own(book, task, viewer)) {
        const { mandate: _mandate, ...status } = result.acceptance;
        const guidance = '其他会话稿件，只能查阅。由作者在创作任务中复制为自己的稿件，或回原会话处理。';
        return {
            ...result,
            preflightTicket: undefined,
            consequences: undefined,
            readOnly: true,
            next: guidance,
            acceptance: { ...status, mode: 'read', readOnly: true, submission: 'unavailable', guidance }
        };
    }
    return result;
}
function evaluateStep(db, book, task, step, fresh) {
    const latest = fresh && db.taskState(book, task);
    const cached = fresh &&
        fresh.step === latest?.step &&
        !latest.proposal &&
        fresh.head.base + 1 === latest.base &&
        db.currentRevision(book) === latest.base
        ? { ...fresh, row: latest }
        : undefined;
    const { row, data } = cached ?? load(db, book, task, step);
    const head = cached?.head ?? db.workingHead(book);
    const saved = row.proposal ? db.read(row.proposal) : null;
    const current = saved ?? cached?.current ?? evaluate(data.project, db.registry);
    const outdated = head.base + 1 !== row.base;
    const original = outdated ? db.baseline({ book, base: row.base }) : head;
    const validation = cached?.validation ??
        validTask(db, original, current, data.checks, data.requireScene, taskSettings(data, original.through), data.journey, data.catchUp);
    const status = saved?.status === 'accepted'
        ? 'accepted'
        : outdated
            ? 'stale'
            : (saved?.status ?? (validation.ok ? 'validated' : 'blocked'));
    return { row, data, current, head, original, saved, outdated, validation, status };
}
// List and summary projections use the same validation as a full review,
// without building diagrams, prose differences or author-only details.
export function verifySavedStep(db, book, task, step) {
    const { status, validation } = evaluateStep(db, book, task, step);
    return { status, verified: validation.ok };
}
function reviewStep(db, book, task, step, authorDetails, fresh, viewer) {
    const { row, data, current, head, original, saved, outdated, validation, status } = evaluateStep(db, book, task, step, fresh);
    if (validation.claims) {
        const resolve = evidenceResolver(db, book, current);
        if (resolve)
            validation.claims = claimDiagnostics(current, resolve);
    }
    const latestStep = step === undefined ? row.step : db.taskState(book, task).step;
    const { mode, pinned: terms } = db.access.limits(book, viewer ?? data.session, task);
    const authorPaused = db.access.paused(book, task);
    const readOnly = mode === 'read' || authorPaused;
    const restricted = readOnly || mode === 'draft';
    const checked = validation.results.length;
    const acceptance = {
        checked,
        passed: validation.results.filter((v) => v.ok).length,
        coverage: checked ? 'registered-only' : 'unregistered',
        literaryJudgment: 'author',
        pendingReview: validation.claims?.total ?? 0,
        mode,
        readOnly,
        ...(data.checkpoint?.open?.length && { open: data.checkpoint.open.length }),
        ...(authorPaused && { paused: true }),
        ...(terms && { mandate: terms }),
        submission: status !== 'validated' || row.step !== latestStep || restricted
            ? 'unavailable'
            : mode === 'review'
                ? 'authorized'
                : 'confirm-intent',
        guidance: authorPaused
            ? '作者已暂停，等候作者恢复。'
            : readOnly
                ? '作者限定只查阅与试演，不可改稿或送审。'
                : row.step !== latestStep
                    ? '当前是历史步骤，请查阅最新稿。'
                    : status === 'accepted'
                        ? '作者已采纳该稿，查看 committed 对应的版本。'
                        : status === 'stale'
                            ? '基线已更新，核对差异并迁移后再写。'
                            : status === 'pending'
                                ? validation.ok
                                    ? '已送审，等待作者决定。'
                                    : '已送审，复验未通过。请核对失败项。'
                                : status === 'rejected'
                                    ? '作者已退回，先核对 feedback。'
                                    : status === 'blocked'
                                        ? '本步校验未通过，先处理 validation 中的阻塞项。'
                                        : restricted
                                            ? '当前委托不允许 Agent 送审。保留草稿，等候作者决定。'
                                            : !checked
                                                ? '尚无程序验收条件。仅完成结构检查，请核对目标、缺项与作者送审授权。'
                                                : '仅复验已登记条件。核对语义、未决项及作者授权后再送审。'
    };
    const preflight = data.settings
        ? sceneReview(original, current, db.registry.domains.some((d) => d.id === 'responses'))
        : undefined;
    const diff = compare(original, current);
    const edited = new Set(data.operations.flatMap((op) => {
        if (['entity.patch', 'state.bind', 'state.unbind'].includes(op.op))
            return [String(op.ref)];
        if (op.op !== 'entity.put')
            return [];
        const e = op.item;
        return [e.kind + ':' + e.id];
    }));
    const touched = new Set(data.operations.flatMap((op) => {
        if (op.op === 'relation.put')
            return [op.item.id];
        if (op.op === 'relation.patch')
            return [String(op.id)];
        if (op.op === 'relation.batch' && Array.isArray(op.to))
            return op.to.map((_, index) => batchRelationId(String(op.id), index));
        return [];
    }));
    // Keep first-touch order for the receipt, excluding records removed later
    // in this same atomic step.
    const remaining = new Set(touched.size ? current.project.relations?.map((r) => r.id) : []);
    const relations = [...touched].filter((id) => remaining.has(id));
    const readEntity = stateReader(current);
    const incomplete = (current.project.entities ?? []).flatMap((e) => {
        const ref = e.kind + ':' + e.id;
        const fields = pendingFields(e.kind, readEntity(e).profile);
        return edited.has(ref) && fields.length ? [{ ref, fields }] : [];
    });
    const time = chronology(current, new Set(diff.passages.map((p) => p.id)), original.project, db.previousSubmission(book, row) ?? original.project);
    const mail = deliveryChanges(original, current);
    const scenes = new Set(), pages = new Set();
    for (const op of data.operations) {
        if (op.op === 'chapter.append')
            scenes.add('scene-' + op.id);
        if (op.op === 'work.write' && (!op.work || op.work === 'main')) {
            const unit = current.project.works?.find((w) => w.id === 'main')?.units.find((u) => u.id === op.unit);
            for (const id of unit?.result?.pages ?? [])
                pages.add(id);
        }
        if (op.op === 'thread.step')
            scenes.add(String(op.id));
        if (op.op === 'scene.describe')
            scenes.add(String(op.event));
        if (op.op === 'passage.write')
            pages.add(String(op.id));
    }
    const clues = !saved &&
        !outdated &&
        row.step === latestStep &&
        db.registry.forView(current).some((d) => d.id === 'characters')
        ? unlinkedClues(current, edited, scenes, pages)
        : undefined;
    const past = diff.events.filter((e) => (e.before?.at ?? Infinity) <= diff.from || (e.after?.at ?? Infinity) <= diff.from);
    const activity = evolution(current, diff.events.flatMap((e) => (e.after ? [e.after] : [])), diff.passages.some((p) => !p.before && p.after) && current.through > original.through, original.through, !!current.project.works
        ?.find((w) => w.id === 'main')
        ?.units.some((u) => u.result?.pages?.some((id) => diff.passages.some((p) => p.id === id && !p.before && !!p.after))));
    const production = productionSummary(original, current, db.registry, 'tool', diff.production, !validation.totalProduction);
    return {
        task,
        acceptance,
        consequences: !outdated && data.settings && row.step === latestStep && status !== 'accepted'
            ? consequenceSummary(consequences(original, current, JSON.stringify([book, task, row.base]), data.checkpoint?.reviewed), task + '@' + row.step, readOnly || status === 'pending', data.preserveHistory ? original.through : -1)
            : undefined,
        preflight,
        ...(preflight &&
            status === 'validated' &&
            row.step === latestStep && {
            preflightTicket: ticketFor(book, task, row.base, row.step, preflight)
        }),
        review: data.review,
        ...(latestStep > row.step && { latestStep }),
        objective: data.objective,
        ...(data.derivedFrom && { derivedFrom: data.derivedFrom }),
        ...(data.rebasedFrom && { rebasedFrom: data.rebasedFrom }),
        ...(data.reverted && { reverted: data.reverted }),
        ...(data.catchUp && { catchUp: true }),
        ...(data.followPause && { followPause: data.followPause }),
        ...(data.requireScene && { requireScene: true }),
        step: row.step,
        base: row.base,
        head: head.base + 1,
        status,
        request: row.proposal,
        feedback: row.proposal ? db.feedback(row.proposal) : undefined,
        committed: status === 'accepted' ? row.base + 1 : undefined,
        next: {
            accepted: '完成，按 committed 核对采纳版本',
            stale: '先用 world_read({since:base}) 核对差异，再通过 world_edit 的 rebase 迁移。',
            pending: '等待作者决定',
            rejected: '根据反馈继续 world_edit',
            blocked: '根据证据修订 world_edit',
            validated: preflight
                ? '复核场外、关系、事实与消息。按需用 world_read({draft,preflight:true}) 展开依据。送审时传本步 preflight.ticket 和 required 各项理由。'
                : acceptance.guidance
        }[status],
        validation,
        ...(!row.proposal &&
            row.step === latestStep &&
            !outdated &&
            data.suggestions && {
            suggestedQuotes: data.suggestions.rows.length,
            ...(authorDetails && { suggestions: data.suggestions })
        }),
        ...(production && { production }),
        ...(activity && { evolution: { ...activity, pause: data.pause } }),
        writing: writingSummary(original, current, diff.passages),
        ...(data.settings && !data.catchUp && (authorDetails || (!row.proposal && !outdated && row.step === latestStep)) && {
            offstage: offstageSummary(original, current, db.registry, task + '@' + row.step, data.roles, authorDetails)
        }),
        ...(!row.proposal && !outdated && row.step === latestStep && current.through > original.through &&
            current.project.beats?.length && { scriptEnding: scriptEnding(scriptIndex(current)) }),
        // Keep the author's full passages and graph out of model tool receipts.
        ...(authorDetails && {
            ...(data.checkpoint && { checkpoint: checkpointSummary(data.checkpoint) }),
            ...((current.project.claims?.length || original.project.claims?.length) && { hasClaims: true }),
            ...(status === 'blocked' &&
                row.step === latestStep &&
                !row.proposal &&
                diff.fields.includes('beats') && {
                confirmation: authorConfirmation(book, task, row.step, original, current)
            }),
            ...(data.journey &&
                validation.journey && {
                journeyLabels: journeyLabels(current, data.journey, validation.journey.done)
            }),
            ...(validation.follow && {
                followLabels: validation.follow.volumes.map((v) => ({
                    work: v.work,
                    primary: v.work === (data.settings?.primary ?? 'main'),
                    title: current.project.works?.find((w) => w.id === v.work)?.title ??
                        data.settings?.views?.find((c) => c.work === v.work)?.title ??
                        current.project.entities?.find((e) => e.kind === 'character' && e.id === v.pov)?.name
                }))
            }),
            confirmed: data.confirmed,
            research: data.viewWrites?.flatMap(({ work, unit, research }) => {
                if (!research)
                    return [];
                const w = current.project.works?.find((w) => w.id === work);
                const scene = w?.units.find((u) => u.id === unit)?.beats[0];
                return [
                    {
                        volume: w?.title ?? work,
                        scene: current.project.beats?.find((b) => b.id === scene)?.title ?? scene,
                        info: research
                    }
                ];
            }),
            viewReviews: data.viewWrites?.flatMap(({ work, unit, action }) => {
                if (!action || action === 'write')
                    return [];
                const volume = current.project.works?.find((w) => w.id === work);
                const beat = volume?.units.find((u) => u.id === unit)?.beats[0];
                return [
                    {
                        work: volume?.title ?? work,
                        scene: current.project.beats?.find((b) => b.id === beat)?.title ?? beat,
                        action
                    }
                ];
            }),
            ...(status !== 'stale' &&
                !row.proposal &&
                row.step === latestStep && {
                writingTargets: current.project.works?.flatMap((w) => w.units.map((u) => ({
                    title: w.title,
                    work: w.id,
                    unit: u.id,
                    request: head.request,
                    draft: { task, step: row.step }
                })))
            }),
            passageChanges: diff.passages,
            timeline: time,
            dialogueNotes: data.viewWrites?.flatMap(({ work, unit, unheard }) => {
                if (!unheard)
                    return [];
                const volume = current.project.works?.find((w) => w.id === work);
                const beat = volume?.units.find((u) => u.id === unit)?.beats[0];
                return [
                    {
                        work: volume?.title ?? work,
                        scene: current.project.beats?.find((b) => b.id === beat)?.title ?? beat,
                        unheard
                    }
                ];
            }),
            // Keep film bodies out of the task list. Fetch only the scene opened
            // by the author, at this exact draft step, via the native remote.
            ...(production && {
                filmScenes: current.project.works?.flatMap((work) => {
                    if (work.module !== 'screenplay' && work.module !== 'storyboard')
                        return [];
                    const targets = data.checks.filter((c) => c.kind === 'work.delivery' && c.work === work.id);
                    if (!targets.length)
                        return [];
                    const all = targets.some((c) => !Array.isArray(c.units));
                    const scope = new Set(targets.flatMap((c) => (Array.isArray(c.units) ? c.units : [])));
                    return work.units.flatMap((u, i) => all || scope.has(u.id)
                        ? [
                            {
                                work: work.id,
                                title: work.title,
                                unit: u.id,
                                number: i + 1,
                                written: !!u.result
                            }
                        ]
                        : []);
                })
            }),
            movement: row.step === 1
                ? reviewMap(original, current, diff)
                : reviewMap(candidate(db, book, task, row.step - 1), current)
        }),
        ...(data.preserveHistory && { preserveHistory: true }),
        ...(past.length && {
            historyChange: {
                through: diff.from,
                impact: impactSummary(diff.impact),
                count: past.length,
                events: past.slice(0, 6).map((e) => e.id),
                hint: '本稿影响既有时段。若只续写，先 advance 到新时刻再追加段落，并核对 event.put 的时刻。若有意补叙，请向作者说明。'
            }
        }),
        changes: {
            fieldReview: similarFields(original.project, current.project, edited),
            ...(diff.fields.includes('stateBindings') && {
                bindings: bindingChanges(original.project, current.project)
            }),
            ...(diff.fields.includes('gates') && {
                gates: {
                    current: current.project.gates?.map((g) => g.id) ?? [],
                    confirm: changedGates(original.project, current.project).map((g) => g.id)
                }
            }),
            ...(relations.length && {
                relations: relations.slice(0, 20).map((id) => 'relation:' + id),
                totalRelations: relations.length
            }),
            ...(edited.size && { entities: [...edited].slice(0, 20), totalEntities: edited.size }),
            ...(clues && { unlinked: clues }),
            ...(incomplete.length && {
                incomplete: incomplete.slice(0, 8),
                totalIncomplete: incomplete.length,
                hint: '基础字段仍待定。静态资料用 entity.patch，动态字段用事件 sets。没有依据时留待作者确认。'
            }),
            removed: removedReferences(original.project, current.project),
            stepRemoved: data.removed,
            from: diff.from,
            to: diff.to,
            ...(time.insertion && { insertion: time.insertion }),
            ...(time.groups.length && {
                paragraphTimes: time.groups
                    .slice(0, 10)
                    .map(({ at, from, to, title }) => ({ at, from, to, ...(data.catchUp && { title }) }))
            }),
            ...(time.warnings.length && { earlyQuotes: time.warnings }),
            ...(time.scenes.length && {
                scenes: time.scenes
                    .sort((a, b) => Number(!!b.check) - Number(!!a.check))
                    .slice(0, 6)
                    .map(({ detail, ...scene }) => ({
                    ...scene,
                    detail: detail.length > 260 ? detail.slice(0, 260) + '…' : detail
                }))
            }),
            ...(mail.length && {
                mail: mail.slice(0, 6).map(({ at, actor, state }) => ({ at, actor, state })),
                totalMail: mail.length
            }),
            ...(diff.planned.length && {
                planned: diff.planned.slice(0, 8),
                totalPlanned: diff.planned.length,
                lastPlanned: diff.planned.at(-1).at
            }),
            fields: diff.fields,
            events: diff.events
                .slice(0, 12)
                .map((e) => ({ id: e.id, status: e.after?.status ?? 'removed', issues: e.after?.issues })),
            passages: diff.passages.slice(0, 12).map((e) => e.id),
            totalPassages: diff.passages.length,
            totalEvents: diff.events.length
        }
    };
}
export function historyRepair(issue) {
    const id = issue.split(' · ')[0];
    if (!issue.includes(' · '))
        return issue;
    return (issue +
        '。先用 world_read({draft,script:true,beat:' +
        JSON.stringify(id) +
        '}) 核对原节点和来源。' +
        (issue.includes('简记')
            ? '沿用同一 id 和 sources，以 beat.put 把这场补成完整的 history.kind="scene"，包括场头、在场人物、起止状态和有依据的连续动作。保留原事件，不要再造 attempt。'
            : '按现场 version 修订命中的步骤，保留未改部分和来源。') +
        '修好再继续，勿重复预检或送审。');
}
// Tickets are returned only by an explicit review of the latest validated
// step. The step is immutable and cannot be replaced or reverted in place.
export function preflightTask(db, book, task, step, session, call) {
    if (session)
        db.access.requireOwner(book, task, session);
    const report = review(db, book, task, step);
    if (report.latestStep || report.status !== 'validated' || !report.preflight)
        throw Error(report.latestStep
            ? '请先读取最新草稿'
            : report.status === 'validated'
                ? '本稿无需剧情复核，可直接送审。'
                : '本步 ' +
                    report.status +
                    '，尚不能预检。请按 validation 修订同稿，未出现 validated 前不要重试预检或送审。' +
                    (report.validation.historyIssue
                        ? historyRepair(report.validation.historyIssue)
                        : (report.validation.follow?.next ??
                            report.validation.journey?.next ??
                            report.validation.production?.[0]?.reason ??
                            report.next)));
    const { preflight: check, base } = report;
    if (session)
        db.record(book, session, '送审前复核', call, undefined, base);
    return {
        step,
        base,
        preflight: ticketFor(book, task, base, step, check),
        ...check,
        ...(report.consequences && { consequences: report.consequences })
    };
}
export function submit(db, book, task, step, pause, input, agentSession) {
    if (agentSession)
        db.access.requireWrite(book, agentSession, task, true);
    const { data, row } = load(db, book, task);
    if (step !== row.step)
        throw Error('请提交最新任务步骤');
    // Keep the public submit contract for a removed provider. A read of the
    // same draft remains possible and marks the unavailable check unverified.
    if (!row.proposal)
        for (const check of data.checks)
            db.registry.check(check.kind);
    const report = review(db, book, task);
    if (!row.proposal && report.status === 'validated') {
        let notes;
        if (report.preflight) {
            const result = reviewNotes(report.preflight, ticketFor(book, task, row.base, step, report.preflight), input);
            if (result.error)
                return { ...report, status: 'blocked', next: result.error, reviewError: result.error };
            notes = result.notes;
        }
        db.submitStep(book, task, step, data.objective, data.project, pause, notes);
        return review(db, book, task);
    }
    return report;
}
export function changesSince(db, book, since, window = { offset: 0, limit: 20 }) {
    const head = db.head(book);
    if (!head)
        throw Error('首稿尚未采纳，暂无可比较的正史版本');
    if (!Number.isSafeInteger(since) || since < 1 || since > head.base + 1)
        throw Error('版本范围无效');
    const to = Math.min(since + 1, head.base + 1);
    const after = db.baseline({ book, base: to });
    const before = db.baseline({ book, base: since });
    const d = compare(before, after);
    const production = productionDelta(d.production, window);
    const next = window.offset + (production.changes.length || window.limit);
    const moreRows = Math.max(d.passageOrder.length, d.production.length, d.events.length, d.passages.length, d.trust.length, d.impact.after.promises.length) > next;
    return {
        from: since,
        to,
        head: head.base + 1,
        more: to < head.base + 1,
        request: after.request,
        fields: d.fields,
        ...(moreRows && { nextOffset: next }),
        ...(d.production.length && { production }),
        ...(d.passageOrder.length && {
            passageOrder: d.passageOrder.slice(window.offset, next),
            moved: d.passageOrder.length
        }),
        removed: removedReferences(before.project, after.project),
        events: d.events.slice(window.offset, next).map((e) => e.id),
        eventCount: d.events.length,
        passages: d.passages.slice(window.offset, next).map((e) => e.id),
        trust: d.trust.slice(window.offset, next),
        promises: d.impact.after.promises.slice(window.offset, next).map((p) => p.question)
    };
}
