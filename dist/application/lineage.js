import { digest } from '../project/digest.js';
export { digest };
import { z } from 'zod';
import { id, evaluate } from '../project/schema.js';
import { mind, snapshot } from '../engine/index.js';
import { assessAnchors, changedGates, changedLocks } from '../project/anchors.js';
import { validate, applyBatch } from './operations.js';
import { candidate, editTask } from './tasks.js';
import { compare } from '../project/changes.js';
const parent = { source: id, name: id };
const pair = { ...parent, other: id, note: z.string().trim().min(1).max(5000) };
export const recipe = z.discriminatedUnion('kind', [
    z.object({ ...parent, kind: z.literal('fork'), anchors: z.array(id).max(128).default([]) }),
    z.object({
        ...parent,
        kind: z.literal('trial'),
        draft: z.string().optional(),
        path: id,
        anchors: z.array(id).max(128),
        changes: z.array(z.unknown()).max(50),
        until: z.number().int(),
        proof: id
    }),
    z.object({
        ...pair,
        kind: z.literal('meeting'),
        actor: id,
        alias: id,
        recipient: id,
        memories: z.array(z.number().int().nonnegative()).max(32),
        facts: z.array(z.object({ key: id, choice: z.enum(['local', 'incoming']) })).max(64)
    }),
    z.object({
        ...pair,
        kind: z.literal('parallel'),
        otherName: id,
        chapter: id,
        requires: z.array(id).max(64)
    })
]);
const log = (v) => ({ ...v, world: v.project.world, branch: v.project.branch });
const facts = (v) => Object.fromEntries([...snapshot(log(v)).values()].map((f) => [f.key, f.value]));
const actors = (v) => [
    ...new Set([
        ...v.events.flatMap((e) => [
            e.actor,
            ...e.messages.map((m) => m.to),
            ...(e.fragment?.relation?.slice(0, 2) ?? [])
        ]),
        ...[...v.project.actions, ...v.project.rules].flatMap((a) => [
            a.actor,
            ...(a.fragment?.relation?.slice(0, 2) ?? []),
            ...[...(a.messages ?? []), ...(a.onFailure?.messages ?? [])].map((m) => m.to)
        ]),
        ...v.project.goals.map((g) => g.actor),
        ...(v.project.entities ?? []).filter((e) => e.kind === 'character').map((e) => e.id)
    ])
].filter((a) => !!a);
export function lineDetails(db, book, request, actor) {
    const v = db.ancestor(book, request);
    return {
        people: actors(v),
        facts: facts(v),
        anchors: assessAnchors(v),
        memories: actor ? mind(log(v), actor).memories : []
    };
}
export function contrast(db, book, left, right) {
    const a = db.ancestor(book, left), b = db.ancestor(book, right);
    const av = facts(a), bv = facts(b);
    const diff = compare(a, b);
    const names = new Set([...actors(a), ...actors(b)]);
    const changes = [...names].flatMap((actor) => {
        const before = mind(log(a), actor), after = mind(log(b), actor);
        return digest(before) === digest(after) ? [] : [{ actor, before, after }];
    });
    const fa = assessAnchors(a), fb = assessAnchors(b);
    return {
        production: diff.production,
        passageOrder: diff.passageOrder,
        events: diff.events.map((e) => ({
            detailBefore: e.before?.fragment?.detail,
            detailAfter: e.after?.fragment?.detail,
            statusBefore: e.before?.status,
            statusAfter: e.after?.status,
            ...(e.before &&
                e.after && {
                changed: [
                    ['前因', e.before.causes, e.after.causes],
                    ['消息来源', e.before.informedBy, e.after.informedBy],
                    ['行动者', e.before.actor, e.after.actor],
                    ['事实', e.before.sets, e.after.sets],
                    ['送信', e.before.messages, e.after.messages],
                    ['决策', e.before.decision, e.after.decision]
                ].flatMap(([label, before, after]) => digest(before ?? null) !== digest(after ?? null) ? [label] : [])
            }),
            id: e.id,
            before: e.before?.fragment?.title ?? e.before?.status,
            after: e.after?.fragment?.title ?? e.after?.status,
            from: e.before?.at,
            to: e.after?.at
        })),
        passages: diff.passages.map((p) => ({
            id: p.id,
            before: p.before?.text,
            after: p.after?.text,
            chapterBefore: p.before?.chapter,
            chapterAfter: p.after?.chapter
        })),
        facts: [...new Set([...Object.keys(av), ...Object.keys(bv)])]
            .filter((k) => av[k] !== bv[k])
            .map((key) => ({ key, before: av[key], after: bv[key] })),
        minds: changes,
        anchors: [...fa, ...fb.filter((x) => !fa.some((y) => x.id === y.id))].map((item, i) => ({
            item,
            other: fb.find((r) => r.id === item.id),
            same: i < fa.length &&
                digest(a.project.storyAnchors[i]) ===
                    digest(b.project.storyAnchors?.find((r) => r.id === item.id) ?? null)
        }))
    };
}
function replayTrial(db, book, source, r) {
    let fromDraft;
    let v = source;
    if (r.draft) {
        const i = r.draft.lastIndexOf('@'), task = r.draft.slice(0, i), step = Number(r.draft.slice(i + 1));
        if (i < 1 || !Number.isSafeInteger(step) || db.task(book, task, step)?.base !== source.base + 1)
            throw Error('草稿基线不匹配');
        fromDraft = { task, step };
        v = candidate(db, book, task, step);
    }
    if (r.until < v.through || r.until > 1000000)
        throw Error('试演时间无效');
    const ops = r.changes.map((c) => db.registry.parser('op').parse(c));
    const next = applyBatch({ ...v.project, horizon: r.until }, ops, 'simulation', db.registry);
    if (digest(next.project.storyAnchors ?? []) !== digest(v.project.storyAnchors ?? []) ||
        digest(next.project.gates ?? []) !== digest(v.project.gates ?? []) ||
        next.project.branch !== v.project.branch ||
        next.through !== r.until ||
        r.anchors.some((key) => !next.project.storyAnchors?.some((a) => a.id === key)))
        throw Error('试演范围或锚点不匹配');
    if (digest(next) !== r.proof || digest(next.events.filter((e) => e.at <= v.through)) !== digest(v.events))
        throw Error('试演已变化，请重新比较');
    return { next, fromDraft, ops, through: v.through };
}
// Only an explicit author action can turn the selected trial into a local
// working draft. Verify the proof again after applying ordinary draft rules.
export function saveTrialDraft(db, book, session, input) {
    const r = recipe.parse(input);
    const source = db.workingHead(book);
    if (r.kind !== 'trial' || !source || source.request !== r.source || db.bound(session) !== book)
        throw Error('试演来源已变化。请在当前版本重新比较。');
    const { fromDraft, ops, through } = replayTrial(db, book, source, r);
    db.access.requireWrite(book, session, fromDraft?.task);
    const operations = through === r.until ? ops : [{ op: 'advance', to: r.until }, ...ops];
    if (!operations.length && !fromDraft)
        throw Error('该路径与正史相同，无需另存。');
    if (operations.length > 50)
        throw Error('本路径含 50 项改动及推进时刻，请缩短路径再保存。');
    const task = digest(['trial-draft', session, book, r.source, r.draft, r.path, r.proof]);
    const prior = db.taskState(book, task);
    if (prior)
        return { task, step: prior.step };
    const bound = fromDraft && db.sessionTasks(book, session, fromDraft.task, fromDraft.step)[0];
    const context = bound?.contextKey && bound.contextObjective && bound.contextRevision != null
        ? { key: bound.contextKey, objective: bound.contextObjective, revision: bound.contextRevision }
        : undefined;
    const result = editTask(db, book, {
        task,
        step: 0,
        base: source.base + 1,
        fromDraft,
        objective: ('试演 · ' + r.path).slice(0, 200),
        operations
    }, true, { id: session, trialProof: r.proof, context });
    const mandate = db.access.terms(book, session, task);
    db.access.setTerms(book, session, task, { ...mandate, mode: 'draft' });
    db.record(book, session, '另存试演 · ' + r.path, undefined, undefined, source.base + 1);
    return { task, step: result.step };
}
export function planLines(db, book, input) {
    const r = recipe.parse(input);
    const source = db.ancestor(book, r.source);
    if (source.book !== book)
        throw Error('起点必须属于当前世界线');
    const lines = [];
    const names = new Set(db.lines(book).map((l) => l.name));
    const add = (name, origin, project) => {
        if (names.has(name))
            throw Error('世界线名称已存在，请换一个名称');
        names.add(name);
        lines.push({ name, origin, project: { ...project, branch: name } });
    };
    if (r.kind === 'fork') {
        if (r.anchors.some((key) => !source.project.storyAnchors?.some((a) => a.id === key)))
            throw Error('来源锚点不存在');
        add(r.name, { kind: r.kind, parents: [r.source], anchors: r.anchors }, source.project);
    }
    else if (r.kind === 'trial') {
        const { next } = replayTrial(db, book, source, r);
        add(r.name, { kind: r.kind, parents: [r.source], draft: r.draft, path: r.path, anchors: r.anchors }, next.project);
    }
    else {
        const other = db.ancestor(book, r.other);
        if (other.book === book)
            throw Error('请选择另一条世界线');
        const event = 'cross-' + digest(r).slice(0, 16);
        const origin = { kind: r.kind, parents: [r.source, r.other], event, note: r.note };
        if (r.kind === 'parallel') {
            for (const key of r.requires) {
                const x = source.project.storyAnchors?.find((a) => a.id === key), y = other.project.storyAnchors?.find((a) => a.id === key);
                if (!x ||
                    !y ||
                    digest(x) !== digest(y) ||
                    [source, other].some((v) => assessAnchors(v).find((a) => a.id === key)?.state !== 'met'))
                    throw Error('共同锚点未满足或定义不同 ' + key);
            }
            for (const [v, name] of [
                [source, r.name],
                [other, r.otherName]
            ]) {
                const p = structuredClone(v.project);
                p.horizon++;
                p.actions.push({
                    id: event,
                    at: p.horizon,
                    fragment: { title: r.chapter, track: '正文', detail: '共同章节' }
                });
                p.passages.push({ id: event, version: event, chapter: r.chapter, event, reveals: [], text: r.note });
                add(name, { ...origin, parents: [v.request], anchors: r.requires }, p);
            }
        }
        else {
            const home = actors(source);
            if (!actors(other).includes(r.actor) || !home.includes(r.recipient) || home.includes(r.alias))
                throw Error('请指定人物及不重名的来访者身份');
            const memories = mind(log(other), r.actor).memories;
            const chosen = [...new Set(r.memories)].map((i) => {
                const m = memories[i];
                if (!m)
                    throw Error('来源记忆不存在');
                return { to: r.alias, via: '跨线记忆', memory: { note: m.note } };
            });
            const p = structuredClone(source.project), foreign = facts(other), sets = Object.create(null);
            if (new Set(r.facts.map((f) => f.key)).size !== r.facts.length)
                throw Error('同一事实只能裁决一次');
            for (const { key, choice } of r.facts) {
                if (!Object.hasOwn(foreign, key) || key.startsWith('位置/'))
                    throw Error('不能直接迁移身份或位置');
                if (choice === 'incoming') {
                    if (!Object.hasOwn(p.domains, key) || !p.domains[key].includes(foreign[key]))
                        throw Error('本线规则不支持该值 ' + key);
                    sets[key] = foreign[key];
                }
            }
            p.horizon++;
            p.actions.push({
                id: event,
                at: p.horizon,
                actor: r.alias,
                sets,
                fragment: {
                    title: r.actor + ' 跨线来访',
                    track: '交汇',
                    detail: r.note,
                    relation: [r.alias, r.recipient, '相遇']
                },
                messages: [...chosen, { to: r.recipient, via: '相遇', memory: { note: r.note } }]
            });
            add(r.name, {
                ...origin,
                transfer: {
                    actor: r.actor,
                    alias: r.alias,
                    recipient: r.recipient,
                    memories: r.memories,
                    facts: r.facts
                }
            }, p);
        }
    }
    const summaries = lines.map((line) => {
        const original = db.ancestor(book, line.origin.parents[0]);
        if (changedLocks(original.project, line.project).length || changedGates(original.project, line.project).length)
            throw Error('请先单独确认锁定条件变更');
        const v = evaluate(line.project, db.registry);
        if (!validate(v, [], db.registry).ok)
            throw Error('锚点、正文或行动依据未通过校验');
        if (line.origin.event &&
            !v.events.some((e) => e.id === line.origin.event && e.at === v.through && e.status === 'success'))
            throw Error('新增事件被占用或未成功');
        const diff = compare(original, v);
        return {
            name: line.name,
            through: v.through,
            origin: line.origin,
            anchors: assessAnchors(v),
            events: diff.events,
            passages: diff.passages,
            fields: diff.fields,
            proof: digest(v)
        };
    });
    return { lines, summaries, token: digest(summaries) };
}
