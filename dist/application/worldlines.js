import { claimDiagnostics, reviewDelta } from '../project/claims.js';
import { blockers } from './blockers.js';
import { digest } from './lineage.js';
import { z } from 'zod';
import { id } from '../project/model.js';
import { trialChecks } from '../project/gates.js';
import { assessAnchors } from '../project/anchors.js';
import { editProject, validate } from './operations.js';
import { finishProject, parseProject, scenario } from '../project/schema.js';
import { verifyRelationBatches } from '../project/relationBatch.js';
import { snapshot, mind, advanceRounds } from '../engine/index.js';
const ids = z
    .array(id)
    .max(16)
    .refine((v) => new Set(v).size === v.length, '锚点选择重复');
const log = (v) => ({ ...v, world: v.project.world, branch: v.project.branch });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const brief = (e) => ({
    id: e.id,
    at: e.at,
    actor: e.actor,
    title: e.fragment?.title ?? e.id,
    status: e.status
});
// A path has a local ID within one comparison. The branch label is never a path ID.
// Replay every candidate separately. Matching an outcome conveys no identity or memory.
export function explorePaths(...args) {
    const rounds = exploreRounds(...args);
    let step = rounds.next();
    while (!step.done)
        step = rounds.next();
    return step.value;
}
export function* exploreRounds(source, registry, until, paths, shared = [], checks, resolve) {
    z.number().int().min(source.through).max(1000000).parse(until);
    const common = ids.parse(shared);
    const list = z
        .array(z
        .object({ id, anchors: ids.default([]), changes: z.array(registry.parser('op')).max(50).default([]) })
        .strict())
        .min(2)
        .max(4)
        .parse(paths);
    if (new Set(list.map((p) => p.id)).size !== list.length)
        throw Error('世界线 ID 重复');
    const catalog = source.project.storyAnchors ?? [];
    const requested = new Set([...common, ...list.flatMap((p) => p.anchors)]);
    for (const name of requested)
        if (!catalog.some((a) => a.id === name))
            throw Error('未知故事锚点 ' + name);
    const cursors = list.map((path) => {
        if (path.changes.some((c) => c.op === 'advance'))
            throw Error('请用 until 设置试演范围');
        const project = parseProject(editProject({ ...source.project, horizon: until }, path.changes, 'simulation', registry));
        if (!same(source.project.storyAnchors, project.storyAnchors) || !same(source.project.gates, project.gates) || source.project.branch !== project.branch)
            throw Error('先在共同基线定义锚点和分支');
        const rounds = advanceRounds(scenario(project, registry), until, { budget: 5000 });
        let step = rounds.next();
        function through(at) {
            while (!step.done && step.value.next <= at)
                step = rounds.next();
            if (step.done && step.value.paused)
                throw Error('推演超出 5000 轮，请缩短范围');
            return step.done ? step.value : step.value.run;
        }
        if (!same(through(source.through).events, source.events))
            throw Error(path.id + ' 改写了分岔前的历史，请从更早的基线试演');
        return { path, project, through, due: () => (step.done ? Infinity : step.value.next) };
    });
    // Merge wake queues by story time. A frame is published only after every
    // candidate has resolved the same instant. No future actions are serialized.
    const deadlines = new Set([until]);
    for (const a of catalog) {
        const t = a.condition.kind === 'event' ? a.condition.before - 1 : a.condition.at;
        if (t > source.through && t <= until)
            deadlines.add(t);
    }
    let firstDifference = null;
    let clock = source.through;
    while (clock < until) {
        clock = Math.min(...deadlines, ...cursors.map((c) => c.due()));
        const checkpoint = deadlines.delete(clock);
        const updates = cursors.map((c) => {
            const run = c.through(clock);
            let i = run.events.length;
            while (i > 0 && run.events[i - 1].at === clock)
                i--;
            return { run, events: run.events.slice(i) };
        });
        if (!checkpoint && !updates.some((u) => u.events.length))
            continue;
        if (firstDifference === null && updates.some((u) => !same(u.events, updates[0].events)))
            firstDifference = clock;
        yield {
            at: clock,
            firstDifference,
            paths: updates.map(({ run, events }, index) => {
                const { path, project } = cursors[index];
                const anchors = checkpoint
                    ? assessAnchors({ project, through: clock, events: run.events }, clock).filter((a) => a.end <= clock &&
                        (common.includes(a.id) || path.anchors.includes(a.id) || a.strength === 'locked'))
                    : undefined;
                return { id: path.id, events: events.map(brief), anchors };
            })
        };
    }
    const runs = cursors.map(({ path, project, through }) => {
        const view = finishProject(project, through(until));
        verifyRelationBatches(view, path.changes);
        const reports = assessAnchors(view);
        const selected = reports.filter((r) => path.anchors.includes(r.id) || common.includes(r.id) || r.strength === 'locked');
        const valid = validate(view, [], registry);
        return { path, view, selected, valid, values: snapshot(log(view), until) };
    });
    const first = runs[0];
    const previousReview = resolve?.(source);
    const factKeys = new Set(runs.flatMap((r) => [...r.values.keys()]));
    const differentFacts = [...factKeys].filter((k) => runs.some((r) => r.values.get(k)?.value !== first.values.get(k)?.value));
    const actors = new Set(runs.flatMap((r) => r.view.events.flatMap((e) => e.messages.filter((m) => e.at + (m.delay ?? 0) <= until).map((m) => m.to))));
    const differentMinds = [];
    for (const actor of actors) {
        const before = mind(log(first.view), actor, until);
        if (runs.slice(1).some((r) => !same(before, mind(log(r.view), actor, until))))
            differentMinds.push(actor);
        if (differentMinds.length === 12)
            break;
    }
    return {
        branch: source.project.branch,
        from: source.through,
        until,
        firstDifference,
        shared: common.map((id) => ({
            id,
            allMet: runs.every((r) => r.selected.find((a) => a.id === id)?.state === 'met')
        })),
        differentFacts: differentFacts.slice(0, 16),
        differentMinds,
        paths: runs.map(({ path, view, valid, selected, values }) => {
            const currentReview = resolve?.(view);
            const claims = currentReview ? claimDiagnostics(view, currentReview) : valid.claims;
            const events = view.events.filter((e) => e.at > source.through).map(brief);
            return {
                id: path.id,
                recipe: {
                    kind: 'trial',
                    path: path.id,
                    anchors: selected.map((a) => a.id),
                    changes: path.changes,
                    until,
                    proof: digest(view)
                },
                anchors: selected,
                valid: valid.ok,
                reviewDelta: reviewDelta(source, view, previousReview, currentReview),
                ...trialChecks(view, checks, registry),
                ...(valid.results.length && {
                    gates: valid.results.map(({ check, ok, reason, gate }) => ({ kind: check.kind, gate, ok, reason }))
                }),
                ...(claims && { claims }),
                ...(valid.production && { production: valid.production }),
                blockers: blockers(view, path.changes),
                stale: valid.stale,
                responses: valid.responses,
                facts: Object.fromEntries(differentFacts.slice(0, 16).map((k) => [k, values.get(k)?.value ?? null])),
                events: events.slice(0, 24),
                totalEvents: events.length,
                waiting: view.waiting.slice(0, 6).map((w) => ({ id: w.id, issues: w.issues.slice(0, 3) }))
            };
        })
    };
}
