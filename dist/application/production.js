import { unitTitle } from '../project/chronology.js';
import { scriptIndex } from '../project/script.js';
import { storyText, historyState } from '../project/history.js';
import { describeChange } from '../project/evidence.js';
import { writingBrief } from '../project/works.js';
import { assessDelivery } from '../project/delivery.js';
import { productionIssues } from '../project/productionReview.js';
import { changes } from '../project/changes.js';
import { productionChanges, lostDisclosure } from '../project/productionChanges.js';
import { readerChange } from '../project/publication.js';
// Keep complete IDs and whole rows. A long batch must not displace the next scene.
export const productionLimit = 6144;
// Prioritize losses over excerpts when a brief must omit changes.
function priority(change) {
    return !!(change.removal || change.publication) || lostDisclosure(change);
}
export function productionDelta(rows, options) {
    const paged = 'offset' in options;
    const { limit } = options;
    const offset = paged ? options.offset : 0;
    const max = paged ? productionLimit - 140 : options.max;
    const changes = [];
    let size = 0;
    const ordered = [...rows.filter(priority), ...rows.filter((r) => !priority(r))];
    for (const row of ordered.slice(offset, offset + limit)) {
        const n = JSON.stringify(row).length + 1;
        // A receipt may omit any number of entries. A cursor must consume at
        // least one full row, even when an escaped source ID exceeds the budget.
        if (n + size > max && (!paged || changes.length))
            break;
        changes.push(row);
        size += n;
    }
    const losses = rows.filter(lostDisclosure).length;
    return {
        changes,
        total: rows.length,
        omitted: Math.max(0, rows.length - offset - changes.length),
        ...(losses && { losses })
    };
}
export function productionSummary(before, after, registry, target = 'tool', delta = productionChanges(before.project, after.project), alreadyChecked = false) {
    if (alreadyChecked && !delta.length)
        return;
    const changedBeats = new Set(delta.flatMap((d) => (d.kind === 'beat' && d.beat ? [d.beat] : [])));
    const changedWorks = new Set(delta.flatMap((d) => (d.work ? [d.work] : [])));
    const beats = changes((before.project.beats ?? []).filter((b) => changedBeats.has(b.id)), (after.project.beats ?? []).filter((b) => changedBeats.has(b.id)));
    const oldWorks = new Map(before.project.works?.map((w) => [w.id, w]));
    const newWorks = new Map(after.project.works?.map((w) => [w.id, w]));
    const changedUnits = new Map();
    for (const row of delta) {
        if (!row.work || !row.unit)
            continue;
        const set = changedUnits.get(row.work) ?? new Set();
        set.add(row.unit);
        changedUnits.set(row.work, set);
    }
    const problems = new Map();
    if (!alreadyChecked && after.project.works?.length) {
        for (const issue of productionIssues(after)) {
            if (!issue.work)
                continue;
            const problemsHere = problems.get(issue.work) ?? [];
            problemsHere.push(issue);
            problems.set(issue.work, problemsHere);
        }
        for (const id of problems.keys())
            changedWorks.add(id);
    }
    const works = [...changedWorks].map((id) => ({ id, before: oldWorks.get(id), after: newWorks.get(id) }));
    if (!beats.length && !works.length && !delta.length)
        return;
    const index = scriptIndex(after);
    const reports = new Map(works.flatMap((w) => (w.after ? [[w.id, assessDelivery(w.after, {}, problems.get(w.id))]] : [])));
    const scenes = works.flatMap((w) => (w.after?.units ?? []).flatMap((u, i) => {
        if (!changedUnits.get(w.id)?.has(u.id))
            return [];
        const issues = reports.get(w.id)?.byUnit.get(u.id);
        return [
            {
                work: w.id,
                unit: u.id,
                ...(w.after?.prose && { number: i + 1, title: unitTitle(u, index.beats).slice(0, 80) }),
                written: !!u.result,
                ...(u.result?.draft && { draft: true }),
                ready: !issues,
                ...(u.result && issues && { gaps: issues.slice(0, 2) }),
                notes: u.result?.notes?.slice(0, 2).map((note) => note.slice(0, 120)),
                style: u.result?.styleVersion
            }
        ];
    }));
    // Changed units are the immediate writing queue. Remaining includes scenes
    // carried forward from the accepted work, even if this step never edited them.
    const changed = scenes.filter((s) => !s.ready);
    const todo = [...reports].flatMap(([work, r]) => r.remaining.map((u) => ({ work, unit: u.id })));
    function nextScene() {
        if (!todo.length)
            return;
        const { work, unit } = changed[0] ?? todo[0];
        try {
            const brief = writingBrief(after, registry, work, unit, index);
            return { work, unit, ...(JSON.stringify(brief).length <= 2300 && { brief }) };
        }
        catch (err) {
            return { work, unit, reason: err.message.slice(0, 240) };
        }
    }
    const card = target === 'card';
    const next = card ? undefined : nextScene();
    let budget = card ? 256000 : productionLimit - 440 - JSON.stringify(next ?? null).length;
    function fit(rows, max) {
        const result = [];
        let available = Math.min(budget, max);
        for (const row of rows) {
            const size = JSON.stringify(row).length + 1;
            if (size > available)
                continue;
            result.push(row);
            budget -= size;
            available -= size;
        }
        return result;
    }
    const units = fit(scenes.slice(0, 8), 1350);
    const namedWorks = fit(works.slice(0, 6).map((w) => ({
        id: w.id,
        title: w.after?.title ?? w.before?.title,
        module: w.after?.module,
        total: reports.get(w.id)?.total,
        written: reports.get(w.id)?.written,
        ready: reports.get(w.id)?.ready,
        ...(delta.some((d) => d.work === w.id && (d.publication || d.removal)) && {
            reader: readerChange(before.project, after.project, w.id)
        }),
        ...(w.after?.module === 'storyboard' && {
            seconds: reports.get(w.id)?.seconds,
            shots: w.after.units.reduce((total, u) => total + (u.result?.blocks?.length ?? 0), 0)
        }),
        style: w.after?.style?.version,
        ...(w.before &&
            w.after &&
            JSON.stringify(w.before.units.map((u) => u.id)) !==
                JSON.stringify(w.after.units.map((u) => u.id)) && {
            order: w.after.units.slice(0, 6).map((u) => u.id)
        })
    })), 950);
    const detail = delta.filter((d) => d.kind !== 'beat' && d.kind !== 'work');
    const diff = detail.length
        ? productionDelta(detail, { max: card ? 8000 : Math.min(budget, 1100), limit: card ? 12 : 5 })
        : undefined;
    if (diff)
        budget -= JSON.stringify(diff).length;
    const labels = new Map(after.project.entities?.filter((e) => e.kind === 'thread').map((e) => [e.id, e.name]));
    const names = new Map(after.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const nodes = fit(beats.slice(0, card ? 50 : 6).map(({ id, after: b }) => {
        if (!b)
            return { id, state: '已移除' };
        const { state, evidence } = index.inspect(b);
        return {
            id,
            title: b.title,
            threads: card ? b.threads.map((id) => (id === '正文' ? '明线' : (labels.get(id) ?? id))) : b.threads,
            story: storyText(b, (ref) => names.get(ref)).slice(0, card ? 4000 : 150),
            ...(b.history && { history: historyState(b, index) }),
            ...(card && { intent: b.intent, choice: b.choice }),
            state,
            stakes: card ? b.stakes : b.stakes.slice(0, 100),
            sources: evidence.slice(0, card ? evidence.length : 3).map((e) => ({
                id: e.id,
                at: e.at,
                status: e.status,
                effect: e.changes.length ? describeChange(e.changes[0]) : undefined,
                delivered: e.delivered.length ? e.delivered.slice(0, 2) : undefined,
                usedBy: e.uses[0]?.id,
                issue: e.issues[0]?.key
            }))
        };
    }), budget);
    return {
        totalBeats: beats.length,
        beats: nodes,
        works: namedWorks,
        units,
        ...(diff && { diff }),
        ...(nodes.length < beats.length || namedWorks.length < works.length || units.length < scenes.length
            ? {
                omitted: {
                    beats: beats.length - nodes.length,
                    works: works.length - namedWorks.length,
                    units: scenes.length - units.length
                }
            }
            : {}),
        remaining: todo.length,
        changedRemaining: changed.length,
        next
    };
}
