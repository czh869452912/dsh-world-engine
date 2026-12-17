export function storyTracks(v) {
    const prose = new Set(v.project.passages.map((p) => p.event));
    const declared = new Set(v.project.entities?.filter((e) => e.kind === 'thread').map((e) => e.id));
    const lane = (e) => {
        if (e.fragment?.track === '暗线' && e.actor && !prose.has(e.id))
            return '暗线 · ' + e.actor;
        if (e.fragment?.offstage)
            return e.fragment.track;
        if (prose.has(e.id))
            return '正文';
        return e.fragment?.track || '场外';
    };
    const hidden = (e) => !!e.fragment?.offstage ||
        (!prose.has(e.id) &&
            (declared.has(lane(e)) || /^暗线|^场外/.test(lane(e)) || !!e.decision || !!e.routine || !!e.response));
    return { lane, hidden };
}
export function threads(v) {
    const latest = new Map();
    for (const e of v.events)
        if (e.fragment)
            latest.set(e.fragment.track, e.at);
    return (v.project.entities ?? [])
        .filter((e) => e.kind === 'thread')
        .map((e) => ({ id: e.id, name: e.name, last: latest.get(e.id), summary: e.summary?.slice(0, 100) }))
        .sort((a, b) => (a.last ?? -1) - (b.last ?? -1));
}
export function evolution(v, changed, addedProse) {
    const open = threads(v);
    const { hidden, lane } = storyTracks(v);
    const outcomes = changed.filter(hidden);
    if (!open.length && !outcomes.length)
        return;
    return {
        threads: open.length,
        candidates: open.slice(0, 5),
        advanced: outcomes.filter((e) => e.status === 'success').length,
        events: outcomes
            .slice(0, 8)
            .map((e) => ({ id: e.id, at: e.at, track: lane(e), origin: e.fragment?.origin, status: e.status })),
        check: addedProse && !!open.length && !outcomes.length
    };
}
