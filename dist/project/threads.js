export function threadNames(project) {
    const declarations = (project.entities ?? []).filter((e) => e.kind === 'thread');
    const ids = new Set(declarations.map((e) => e.id));
    const aliases = new Map();
    for (const t of declarations) {
        for (const name of [t.name, ...(t.aliases ?? [])]) {
            if (ids.has(name))
                continue;
            aliases.set(name, aliases.has(name) && aliases.get(name) !== t.id ? null : t.id);
        }
    }
    // Resolve explicit ids first. Names shared by several threads stay unassigned.
    const resolve = (track) => track ? (ids.has(track) ? track : (aliases.get(track) ?? undefined)) : undefined;
    return { resolve, declarations };
}
/** One author-side interpretation of scene and offstage labels, also for legacy manuscripts. */
export function storyTracks(v) {
    const prose = new Set(v.project.passages.map((p) => p.event));
    const { resolve, declarations } = threadNames(v.project);
    const lane = (e) => {
        const raw = e.fragment?.track;
        if (prose.has(e.id) && !e.fragment?.offstage)
            return '正文';
        const match = resolve(raw);
        if (match)
            return match;
        if (raw === '暗线' && e.actor)
            return '暗线 · ' + e.actor;
        return raw || '场外';
    };
    const hidden = (e) => !!e.fragment?.offstage ||
        (!prose.has(e.id) &&
            (!!resolve(e.fragment?.track) ||
                /^暗线|^场外/.test(lane(e)) ||
                !!e.decision ||
                !!e.routine ||
                !!e.response));
    return { lane, hidden, resolve, declarations, prose };
}
export function threads(v, tracks = storyTracks(v)) {
    const latest = new Map();
    const planned = new Map();
    for (const e of v.events) {
        const id = tracks.resolve(e.fragment?.track);
        if (id && tracks.hidden(e) && e.status === 'success' && e.at <= v.through)
            latest.set(id, Math.max(e.at, latest.get(id) ?? 0));
    }
    for (const a of v.project.actions) {
        const id = tracks.resolve(a.fragment?.track);
        if (id && !tracks.prose.has(a.id) && a.at > v.through)
            planned.set(id, Math.min(a.at, planned.get(id) ?? Infinity));
    }
    return tracks.declarations
        .map((e) => ({
        id: e.id,
        name: e.name,
        last: latest.get(e.id),
        next: planned.get(e.id),
        summary: e.summary?.slice(0, 100)
    }))
        .sort((a, b) => (a.last ?? -1) - (b.last ?? -1));
}
/** Author-only chronological evidence. Do not use in a reader or character projection. */
export function threadLedger(v) {
    const tracks = storyTracks(v);
    const declared = threads(v, tracks);
    const index = new Map();
    for (const t of declared)
        index.set(t.id, { ...t, key: 'thread:' + t.id, events: [], planned: [], loose: 0 });
    const other = new Map();
    const actions = new Set(v.project.actions.map((a) => a.id));
    const scenes = v.events.filter((e) => !tracks.hidden(e) && e.status === 'success' && actions.has(e.id));
    const sources = new Set(scenes.map((e) => e.id));
    const editable = new Set();
    const times = new Set(scenes.map((e) => e.at));
    const rowFor = (name, id) => {
        if (id)
            return index.get(id);
        if (!other.has(name))
            other.set(name, { key: 'other:' + name, name, events: [], planned: [], loose: 0 });
        return other.get(name);
    };
    let loose = 0, planned = 0;
    for (const e of v.events) {
        if (!tracks.hidden(e) || e.at > v.through)
            continue;
        const row = rowFor(tracks.lane(e), tracks.resolve(e.fragment?.track));
        row.events.push(e);
        times.add(e.at);
        if (e.status !== 'success')
            continue;
        row.last = Math.max(e.at, row.last ?? 0);
        if (!e.fragment || !actions.has(e.id) || tracks.prose.has(e.id) || e.fragment.track === '正文')
            continue;
        editable.add(e.id);
        if (!e.fragment.origin || !sources.has(e.fragment.origin)) {
            row.loose++;
            loose++;
        }
    }
    for (const action of v.project.actions) {
        if (action.at <= v.through || !action.fragment || tracks.prose.has(action.id))
            continue;
        const raw = action.fragment.track;
        const id = tracks.resolve(raw);
        if (!id && !action.fragment.offstage && !/^暗线|^场外/.test(raw))
            continue;
        const row = rowFor(raw === '暗线' && action.actor ? '暗线 · ' + action.actor : raw, id);
        row.planned.push(action);
        row.next = Math.min(action.at, row.next ?? Infinity);
        planned++;
    }
    const rows = [...index.values(), ...other.values()];
    for (const row of rows)
        row.planned.sort((a, b) => a.at - b.at);
    return {
        rows,
        scenes,
        editable,
        declared,
        loose,
        planned,
        started: declared.filter((t) => t.last !== undefined).length,
        times: [...times].sort((a, b) => a - b)
    };
}
/** Page past the author brief without leaking an action's effects or the manuscript. */
export function threadPage(v, offset = 0, query = '') {
    if (!Number.isSafeInteger(offset) || offset < 0)
        throw Error('offset 须为非负整数');
    const key = query.trim().toLowerCase();
    const log = threadLedger(v);
    const match = (s) => s?.toLowerCase().includes(key);
    const rows = key
        ? log.rows.filter((row) => match(row.id) ||
            match(row.name) ||
            match(row.summary) ||
            [...row.events, ...row.planned].some((e) => match(e.id) || match(e.actor) || match(e.fragment?.title)))
        : log.rows;
    const page = [];
    let size = 0;
    for (const row of rows.slice(offset, offset + 12)) {
        const e = row.events.at(-1);
        const value = {
            id: row.id,
            name: row.name,
            summary: row.summary,
            registered: !!row.id,
            last: row.last,
            next: row.next,
            loose: row.loose,
            latest: e && {
                id: e.id,
                at: e.at,
                title: e.fragment?.title,
                actor: e.actor,
                origin: e.fragment?.origin,
                status: e.status
            }
        };
        size += JSON.stringify(value).length;
        if (page.length && size > 4000)
            break;
        page.push(value);
    }
    const next = offset + page.length;
    return {
        through: v.through,
        offset,
        total: rows.length,
        threads: page,
        ...(next < rows.length && { nextOffset: next })
    };
}
/** Send only what is visible in the author's read-only draft ledger. */
export function threadPreview(v, changed) {
    const { editable, rows, scenes, ...summary } = threadLedger(v);
    const item = (e) => ({
        id: e.id,
        at: e.at,
        actor: e.actor,
        fragment: e.fragment && { title: e.fragment.title, detail: e.fragment.detail, origin: e.fragment.origin },
        ...('status' in e && { status: e.status }),
        changed: changed.has(e.id)
    });
    return {
        through: v.through,
        names: (v.project.entities ?? [])
            .filter((x) => x.kind === 'character')
            .map(({ id, kind, name }) => ({ id, kind, name })),
        log: {
            ...summary,
            editable: [...editable],
            rows: rows.map(({ events, planned, ...r }) => ({
                ...r,
                events: events.map(item),
                planned: planned.map(item)
            })),
            scenes: scenes.map((e) => ({ id: e.id, at: e.at, fragment: { title: e.fragment?.title ?? e.id } }))
        }
    };
}
export function evolution(v, changed, addedProse, previousTime = -1) {
    const tracks = storyTracks(v);
    const open = threads(v, tracks);
    const outcomes = changed.filter(tracks.hidden);
    if (!open.length && !outcomes.length)
        return;
    const progressed = new Set();
    const receipts = outcomes.map((e) => {
        const track = tracks.resolve(e.fragment?.track);
        if (track && e.status === 'success' && (!addedProse || e.at > previousTime))
            progressed.add(track);
        return { id: e.id, at: e.at, track: tracks.lane(e), origin: e.fragment?.origin, status: e.status };
    });
    const remaining = open.filter((t) => !progressed.has(t.id));
    return {
        threads: open.length,
        candidates: remaining.slice(0, 5),
        progressed: progressed.size,
        remaining: remaining.length,
        advanced: outcomes.filter((e) => e.status === 'success').length,
        unlinked: outcomes.filter((e) => !e.fragment?.origin && !e.causes.length && !e.informedBy.length).length,
        events: receipts.slice(0, 8),
        // Explicit legacy offstage events can stand alone. An unrelated automatic
        // receipt, unsuccessful attempt or historical correction cannot cover a chapter.
        check: addedProse &&
            !!open.length &&
            !outcomes.some((e) => e.at > previousTime &&
                e.status === 'success' &&
                (!!tracks.resolve(e.fragment?.track) ||
                    e.fragment?.offstage ||
                    /^暗线/.test(e.fragment?.track ?? '')))
    };
}
