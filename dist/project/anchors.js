import { evidenceIndex, firstAtOrAfter } from '../engine/evidenceIndex.js';
export function assessAnchors(view, at = view.through) {
    const list = view.project.storyAnchors ?? [];
    if (!list.length)
        return [];
    const log = { ...view, world: view.project.world, branch: view.project.branch };
    const events = view.events.filter((e) => e.at <= at && e.status === 'success');
    const byId = new Map(events.map((e) => [e.id, e]));
    const index = evidenceIndex(log, events);
    return list.map((anchor) => {
        const { id, title, strength, condition: c, after } = anchor;
        const end = c.kind === 'event' ? c.before - 1 : c.at;
        const report = (state, evidence, when) => ({
            id,
            title,
            strength,
            state,
            end,
            evidence,
            when,
            blocked: strength === 'locked' && state === 'violated',
            ...(state === 'pending' && { remaining: end - at })
        });
        const trigger = after ? byId.get(after) : undefined;
        if (after && !trigger)
            return report('dormant');
        if (c.kind === 'event') {
            const from = Math.max(c.from, trigger ? trigger.at + 1 : 0);
            const matches = Object.entries(c.sets ?? {});
            const candidates = c.event ? [byId.get(c.event)] : events;
            const start = c.event ? 0 : firstAtOrAfter(events, from);
            for (let i = start; i < candidates.length; i++) {
                const e = candidates[i];
                if (!e || e.at >= c.before)
                    break;
                if (e.at < from || (c.actor && e.actor !== c.actor))
                    continue;
                if (matches.every(([key, value]) => e.sets[key] === value))
                    return report(c.forbid ? 'violated' : 'met', e.id, e.at);
            }
            return report(at < end ? 'pending' : c.forbid ? 'met' : 'violated');
        }
        if (at < c.at)
            return report('pending');
        if (trigger && trigger.at >= c.at)
            return report('unknown');
        const fact = c.kind === 'fact' ? index.fact(c.key, c.at) : index.belief(c.actor, c.key, c.at);
        return fact ? report(fact.value === c.equals ? 'met' : 'violated', fact.source, c.at) : report('unknown');
    });
}
export function changedGates(before, after) {
    const next = new Map(after.gates?.map((g) => [g.id, g]));
    return (before?.gates ?? []).filter((g) => JSON.stringify(g) !== JSON.stringify(next.get(g.id)));
}
export function changedLocks(before, after) {
    const next = new Map(after.storyAnchors?.map((a) => [a.id, a]));
    return (before?.storyAnchors ?? []).filter((a) => a.strength === 'locked' && JSON.stringify(a) !== JSON.stringify(next.get(a.id)));
}
export const conditionLabel = (a) => {
    const c = a.condition;
    const scope = a.after ? '在 ' + a.after + ' 成功后 · ' : '';
    if (c.kind === 'event')
        return (scope +
            'T' +
            c.from +
            ' 至 T' +
            (c.before - 1) +
            ' · ' +
            (c.forbid ? '禁止' : '需发生') +
            ' ' +
            [c.actor, c.event, ...Object.entries(c.sets ?? {}).map(([k, v]) => k + '=' + v)]
                .filter(Boolean)
                .join(' · '));
    return scope + 'T' + c.at + ' · ' + (c.kind === 'belief' ? c.actor + ' 相信 ' : '') + c.key + '=' + c.equals;
};
