import { sourceId } from './evidence.js';
import { pickKey, stepsOf, stepSource } from './history.js';
import { outcome, quoteText, usageEvidence } from './historyReview.js';
import { scriptIndex } from './script.js';
function byUnit(p) {
    return new Map(p.works?.map((w) => [
        w.id,
        {
            work: w,
            units: new Map(w.units.map((u) => [u.id, u]))
        }
    ]));
}
// Search only the cited scene and surviving original pages. An unrelated
// occurrence of a short string elsewhere in the book is not evidence.
export function quotationLocations(before, after) {
    const prior = byUnit(before);
    const next = byUnit(after);
    const originalPages = new Map(before.passages.map((p) => [p.id, p]));
    const pages = new Map(after.passages.map((p, i) => [p.id, { page: p, position: i + 1 }]));
    const owners = new Map();
    for (const u of next.get('main')?.units.values() ?? [])
        u.result?.pages?.forEach((id, i) => owners.set(id, { unit: u.id, row: i + 1 }));
    const revised = new Map();
    for (const p of after.passages) {
        if (owners.has(p.id) || p.text === originalPages.get(p.id)?.text)
            continue;
        if (!revised.has(p.event))
            revised.set(p.event, []);
        revised.get(p.event).push(p.id);
    }
    return (ref) => {
        const { work, unit, quote } = ref;
        const result = next.get(work)?.units.get(unit)?.result;
        const old = prior.get(work)?.units.get(unit)?.result;
        if (work !== 'main') {
            const found = (result?.blocks ?? []).flatMap((b, i) => {
                if (!quoteText(b).includes(quote))
                    return [];
                const same = ref.shot ? b.shot?.id === ref.shot : ref.row === i + 1;
                const previous = b.shot ? old?.blocks?.find((v) => v.shot?.id === b.shot?.id) : old?.blocks?.[i];
                if (!same && previous && quoteText(previous).includes(quote))
                    return [];
                return [{ work, unit, row: i + 1, shot: b.shot?.id }];
            });
            return found;
        }
        const event = ref.page && originalPages.get(ref.page)?.event;
        const adjacent = ref.page && event && !owners.has(ref.page) ? revised.get(event) : undefined;
        const candidates = new Set([
            ref.page,
            ...(old?.pages ?? []),
            ...(result?.pages ?? []),
            ...(adjacent ?? [])
        ]);
        return [...candidates].flatMap((id) => {
            const match = id && pages.get(id);
            if (!id || !match || !match.page.text.includes(quote))
                return [];
            // An unchanged second mention is not a relocation.
            if (id !== ref.page && originalPages.get(id)?.text.includes(quote))
                return [];
            const original = old?.pages?.indexOf(id) ?? -1;
            const owner = owners.get(id);
            return [
                {
                    work,
                    unit: owner?.unit ?? unit,
                    page: id,
                    position: match.position,
                    row: owner?.row ?? (original >= 0 ? original + 1 : ref.row)
                }
            ];
        });
    };
}
const key = (r) => JSON.stringify([r.work, r.unit, r.page ?? r.shot ?? r.row, pickKey(r), r.quote]);
function losesPages(old, current) {
    const next = current?.result?.pages;
    return (old.result?.uses?.length && old.result.pages?.some((id, i) => old.id !== current?.id || next?.[i] !== id));
}
// Keep only citations that have lost their explicit location. Located but
// suspended links are already protected by repeatedOutcome. Nothing is
// resurrected if a later draft happens to contain the same words again.
export function retainedReview(before, after, prior, commit) {
    const issues = [];
    const kept = new Map();
    const previous = before.project.works?.find((w) => w.id === 'main');
    const units = after.project.works?.find((w) => w.id === 'main')?.units;
    // On ordinary saves repeatedOutcome already checks explicit uses. If a
    // scene loses its pages, also check moves to newly detached paragraphs.
    const detached = !commit && previous?.units.some((u, i) => losesPages(u, units?.[i]));
    if (!prior.length && (!before.project.works?.length || (!commit && !detached)))
        return { issues, kept: [] };
    let locate;
    let prev, next;
    const current = byUnit(after.project);
    const pages = new Map(after.project.passages.map((p) => [p.id, p]));
    const beats = new Map(after.project.beats?.map((b) => [b.id, b]));
    const linked = new Map();
    const hasLink = (w, u, ref) => {
        if (!u.result?.uses?.length)
            return false;
        let keys = linked.get(u);
        if (!keys) {
            keys = new Set();
            for (const e of usageEvidence(after.project, w, u, pages))
                if (e.reference && e.located)
                    keys.add(key({ ...e.reference, work: w.id, unit: u.id, page: e.page, ...e.link }));
            linked.set(u, keys);
        }
        return keys.has(key(ref));
    };
    const follow = (ref, explicitPages) => {
        const locations = (locate ??= quotationLocations(before.project, after.project))(ref);
        if (!locations.length)
            return;
        // Current explicit pages are covered by repeatedOutcome at both save
        // and acceptance. Only a move beyond those pages needs another check.
        const target = explicitPages
            ? locations.find((at) => at.page && !explicitPages.includes(at.page))
            : locations[0];
        if (target) {
            const b = beats.get(ref.beat);
            const f = b &&
                stepsOf(b)
                    .find((s) => s.id === ref.step)
                    ?.facets?.find((f) => f.id === ref.facet);
            const lost = ref.literal && !f?.text.includes(ref.quote);
            const changed = ref.source &&
                outcome((prev ??= scriptIndex(before)), ref.source) !==
                    outcome((next ??= scriptIndex(after)), ref.source);
            if (lost || changed) {
                const where = target.page ?? target.shot ?? '第 ' + target.row + ' 行';
                issues.push({
                    work: ref.work,
                    unit: target.unit,
                    beat: ref.beat,
                    reason: (changed ? '事件结果改变' : '片段已改或删除') +
                        '，' +
                        where +
                        ' 仍保留旧引文“' +
                        ref.quote +
                        '”。请核对 ' +
                        ref.step +
                        ' / ' +
                        ref.facet +
                        '。'
                });
                return;
            }
        }
        if (!commit)
            return;
        for (const at of locations) {
            const item = { ...ref, ...at };
            const w = current.get(item.work);
            const u = w?.units.get(item.unit);
            if (!w || !u || !hasLink(w.work, u, item))
                kept.set(key(item), item);
        }
    };
    for (const ref of prior)
        follow(ref);
    if (commit || detached) {
        const original = new Map(before.project.beats?.map((b) => [b.id, b]));
        const oldPages = new Map(before.project.passages.map((p) => [p.id, p]));
        for (const w of before.project.works ?? []) {
            if (!commit && w.id !== 'main')
                continue;
            const updated = current.get(w.id);
            for (const u of w.units) {
                if (!u.result?.uses?.length)
                    continue;
                const now = updated?.units.get(u.id);
                if (!commit && !losesPages(u, now))
                    continue;
                if (now?.version === u.version &&
                    now.result?.version === u.result.version &&
                    !u.result.pages?.some((id) => oldPages.get(id)?.version !== pages.get(id)?.version))
                    continue;
                for (const e of usageEvidence(before.project, w, u, oldPages)) {
                    if (!e.reference || !e.located)
                        continue;
                    const b = original.get(e.reference.beat);
                    const step = b && stepsOf(b).find((s) => s.id === e.reference.step);
                    if (!b || !step)
                        continue;
                    const facet = step.facets?.find((f) => f.id === e.reference.facet);
                    const literal = !!facet?.text.includes(e.link.quote);
                    const source = step.outcome || step.changes?.length || step.facts?.length ? stepSource(b, step) : undefined;
                    if (!literal && !source)
                        continue;
                    const ref = {
                        ...e.reference,
                        work: w.id,
                        unit: u.id,
                        row: e.link.row,
                        page: e.page,
                        shot: e.shot,
                        quote: e.link.quote,
                        literal,
                        source: source && sourceId(source)
                    };
                    if (updated && now && hasLink(updated.work, now, ref))
                        continue;
                    follow(ref, [...(u.result.pages ?? []), ...(now?.result?.pages ?? [])]);
                }
            }
        }
    }
    return { issues, kept: [...kept.values()] };
}
