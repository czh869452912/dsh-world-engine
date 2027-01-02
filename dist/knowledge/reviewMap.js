import { network } from './network.js';
import { trustHistory } from '../engine/index.js';
import { changes, trustReports } from '../project/changes.js';
import { storyTracks } from '../project/threads.js';
import { settingChanges } from '../project/settingChanges.js';
import { assetId } from '../project/model.js';
import { assetTarget } from '../project/media.js';
import { isEntityKind } from '../project/dossier.js';
const clip = (v) => (v && v.length > 240 ? v.slice(0, 239) + '…' : v);
const difference = (old, next) => (!old ? '新增' : !next ? '移除' : '改写');
// Author-only. Compare effective directed states, never pair names, text mentions
// or the id of a superseding record. Network resolves failed/future events and
// delivery times. Trust comes from the engine, including simultaneous reports.
function states(v) {
    const map = network(v, false);
    const names = new Map(map.nodes.map((n) => [n.ref, n.name]));
    const edges = new Map();
    const scores = new Map([...trustReports(v)].map(([actor, list]) => [actor, trustHistory(list)]));
    for (const r of map.records) {
        const { from, to, at, layer, event, source, ended, id, conflict } = r;
        const key = JSON.stringify([from, to, layer, r.aspect]);
        const label = layer === '信任'
            ? '信任 ' + scores.get(from.slice(10)).get(to.slice(10)).score
            : (r.membership ? '隶属 · ' : '') + r.label;
        edges.set(key, { from, to, at, layer, label, event, source, ended, id, conflict, detail: clip(r.detail) });
    }
    for (const e of v.project.entities ?? [])
        names.set(e.kind + ':' + e.id, e.name);
    v.project.assets.forEach((a, i) => {
        const to = 'asset:' + assetId(a, i);
        names.set(to, a.name);
        for (const link of a.links ?? []) {
            const from = assetTarget(link);
            if (!isEntityKind(from.split(':')[0]) || !names.has(from))
                continue;
            edges.set(JSON.stringify([from, to, '素材']), {
                from,
                to,
                at: 0,
                layer: '素材',
                label: a.target,
                source: 'v' + (a.revision ?? 1),
                detail: clip(a.credit)
            });
        }
    });
    return { names, edges };
}
// Preserve long continuous ranges without putting unbounded lists in a
// chat card. For many separate ranges, explicitly indicate the omission.
function pageRange(numbers) {
    if (!numbers?.length)
        return;
    const parts = [];
    for (let i = 0; i < numbers.length; i++) {
        if (parts.length === 8)
            return parts.join('、') + '…';
        const start = numbers[i];
        while (numbers[i + 1] === numbers[i] + 1)
            i++;
        parts.push(start === numbers[i] ? String(start) : start + '–' + numbers[i]);
    }
    return parts.join('、');
}
function scenes(view) {
    const tracks = storyTracks(view);
    const threads = new Map(tracks.declarations.map((e) => [e.id, e.name]));
    const actors = new Map((view.project.entities ?? []).filter((e) => e.kind === 'character').map((e) => [e.id, e.name]));
    const events = new Map(view.events.map((e) => [e.id, e]));
    const sources = new Map();
    view.project.passages.forEach((p, i) => {
        const list = sources.get(p.event) ?? [];
        list.push(i + 1);
        sources.set(p.event, list);
    });
    const describe = (e) => {
        if (!e)
            return;
        const lane = tracks.lane(e);
        const origin = e.fragment?.origin;
        return {
            at: e.at,
            title: tracks.beats.get(e.id)?.[0].title ?? e.fragment?.title ?? e.decision?.rule ?? e.id,
            actor: e.actor && (actors.get(e.actor) ?? e.actor),
            actorId: e.actor,
            status: e.status,
            detail: clip(tracks.beats.get(e.id)?.[0].choice ?? e.fragment?.detail),
            lane: tracks
                .lanes(e)
                .map((id) => threads.get(id) ?? id)
                .join(' / '),
            laneId: lane,
            hidden: tracks.hidden(e),
            origin,
            scene: origin && (events.get(origin)?.fragment?.title ?? origin),
            passages: sources.get(e.id)?.slice(0, 8),
            pageRange: pageRange(sources.get(e.id))
        };
    };
    return { events, describe };
}
function storyDiff(before, after) {
    return {
        from: before.through,
        to: after.through,
        events: changes(before.events, after.events),
        passages: changes(before.project.passages, after.project.passages)
    };
}
export function reviewMap(before, after, diff = storyDiff(before, after), settings = settingChanges(before.project, after.project)) {
    const old = states(before), current = states(after);
    const rows = new Map(settings.filter((r) => current.names.has(r.id) || old.names.has(r.id)).map((r) => [r.id, r]));
    const affected = new Set(rows.keys());
    const links = [];
    const neighbors = [];
    for (const key of new Set([...current.edges.keys(), ...old.edges.keys()])) {
        const a = old.edges.get(key), b = current.edges.get(key);
        const from = a?.ended || a?.conflict ? undefined : a, to = b?.ended || b?.conflict ? undefined : b;
        if (!from && !to)
            continue;
        const { from: left, to: right, layer } = (to ?? from);
        const edge = {
            key,
            from: left,
            to: right,
            layer,
            before: from,
            after: to,
            end: b?.ended || b?.conflict ? b : undefined
        };
        if (from && to && from.label === to.label) {
            neighbors.push(edge);
            continue;
        }
        links.push({ ...edge, change: difference(from, to) });
        affected.add(left);
        affected.add(right);
    }
    // Include a few unchanged ties for orientation, without serializing the book.
    const context = neighbors.filter((e) => affected.has(e.from) || affected.has(e.to)).slice(0, 8);
    for (const e of context) {
        affected.add(e.from);
        affected.add(e.to);
    }
    const nodes = [...affected].map((ref) => {
        const row = rows.get(ref);
        return {
            ref,
            name: current.names.get(ref) ?? old.names.get(ref),
            change: row?.change,
            existed: old.names.has(ref),
            oldName: old.names.get(ref) !== current.names.get(ref) ? old.names.get(ref) : undefined,
            previous: clip(row?.previous),
            detail: row?.change === '改写' && !row.previous && row.fields?.length ? undefined : clip(row?.detail),
            fields: row?.fields?.map((f) => ({
                key: f.key,
                before: typeof f.before === 'string' ? clip(f.before) : f.before,
                after: typeof f.after === 'string' ? clip(f.after) : f.after
            }))
        };
    });
    return { from: diff.from, to: diff.to, nodes, links, context, moments: reviewMoments(before, after, diff) };
}
// The native event layer and timeline can compare just the affected scenes.
// Avoid building the relationship graph and material index on every page.
export function reviewMoments(before, after, diff = storyDiff(before, after)) {
    const left = scenes(before), right = scenes(after);
    const events = new Set(diff.events.map((e) => e.id));
    // An event may already exist even if none of its prose was written.
    // Derive the prose delta from stable passage ids, never event existence.
    const text = new Map();
    for (const { before: old, after: page } of diff.passages) {
        for (const id of new Set([old?.event, page?.event])) {
            if (!id)
                continue;
            const counts = text.get(id) ?? { added: 0, removed: 0, revised: 0, linked: 0 };
            if (!old)
                counts.added++;
            else if (!page)
                counts.removed++;
            else if (old.text !== page.text)
                counts.revised++;
            else
                counts.linked++;
            text.set(id, counts);
        }
    }
    const moments = [...new Set([...events, ...text.keys()])]
        .flatMap((id) => {
        const a = left.describe(left.events.get(id)), b = right.describe(right.events.get(id));
        if (!a && !b)
            return [];
        const proseChanges = text.get(id);
        const event = events.has(id);
        const change = event || !proseChanges
            ? difference(a, b)
            : proseChanges.revised || proseChanges.linked || (proseChanges.added && proseChanges.removed)
                ? '改写'
                : proseChanges.added
                    ? '新增'
                    : '移除';
        return [{ id, change, before: a, after: b, prose: !!proseChanges, proseChanges, event }];
    })
        .sort((a, b) => (a.after ?? a.before).at - (b.after ?? b.before).at);
    return moments;
}
