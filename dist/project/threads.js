import { beatsBySource, describeChange, eventEvidence } from './evidence.js';
import { authorSources } from './receipts.js';
import { sceneOrder } from './sceneOrder.js';
import { storyText } from './history.js';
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
    const beats = beatsBySource(v.project);
    const linked = (e) => {
        const items = beats.get(e.id);
        if (items)
            return [...new Set(items.flatMap((b) => b.threads).filter((t) => t !== '正文'))];
        const legacy = resolve(e.fragment?.track);
        return legacy ? [legacy] : [];
    };
    const legacyLane = (e) => {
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
    const lanes = (e) => {
        const items = beats.get(e.id);
        return items ? [...new Set(items.flatMap((b) => b.threads))] : [legacyLane(e)];
    };
    const lane = (e) => lanes(e)[0];
    const hidden = (e) => beats.has(e.id)
        ? !lanes(e).includes('正文')
        : !!e.fragment?.offstage ||
            (!prose.has(e.id) &&
                (!!resolve(e.fragment?.track) ||
                    /^暗线|^场外/.test(lane(e)) ||
                    !!e.decision ||
                    !!e.routine ||
                    !!e.response));
    return { lane, lanes, hidden, resolve, declarations, prose, linked, beats };
}
export function threads(v, tracks = storyTracks(v), evidence = eventEvidence(v)) {
    const latest = new Map();
    const planned = new Map();
    const changed = new Map();
    const signals = new Map();
    const pending = new Map();
    for (const e of v.events) {
        if (e.at > v.through || (!tracks.beats.has(e.id) && (!tracks.hidden(e) || e.status !== 'success')))
            continue;
        for (const id of tracks.linked(e)) {
            latest.set(id, Math.max(e.at, latest.get(id) ?? 0));
            const proof = evidence.get(e.id);
            for (const [index, m] of (e.messages ?? []).entries()) {
                const at = e.at + (m.delay ?? 0);
                if (at <= v.through && at >= (signals.get(id)?.at ?? -1))
                    signals.set(id, { at, actor: m.to, via: m.via, source: e.id, index });
            }
            const delta = proof?.changes.at(-1);
            if (delta && delta.at >= (changed.get(id)?.at ?? -1))
                changed.set(id, {
                    at: delta.at,
                    event: e.id,
                    effect: describeChange(delta),
                    usedBy: proof?.uses.find((u) => u.changeIndices.includes(proof.changes.length - 1))?.id
                });
            const beat = tracks.beats.get(e.id)?.find((b) => b.threads.includes(id));
            if (beat)
                pending.set(id, beat.stakes.slice(0, 120));
        }
    }
    for (const a of v.project.actions) {
        if (!tracks.prose.has(a.id) && a.at > v.through)
            for (const id of tracks.linked(a))
                planned.set(id, Math.min(a.at, planned.get(id) ?? Infinity));
    }
    return tracks.declarations
        .map((e) => ({
        id: e.id,
        name: e.name,
        last: latest.get(e.id),
        next: planned.get(e.id),
        question: e.profile?.['核心问题']?.toString().slice(0, 160),
        stage: e.profile?.['阶段']?.toString().slice(0, 80),
        change: changed.get(e.id),
        signal: signals.get(e.id),
        stakes: pending.get(e.id),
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
        index.set(t.id, { ...t, key: 'thread:' + t.id, events: [], planned: [], loose: 0, beats: [] });
    const main = { key: 'main', name: '明线', main: true, events: [], planned: [], loose: 0, beats: [] };
    const scriptRow = (id) => (id === '正文' ? main : index.get(id));
    const withScript = (event, id) => {
        const b = tracks.beats.get(event.id).find((beat) => beat.threads.includes(id));
        return {
            ...event,
            fragment: { ...event.fragment, track: id, title: b.title ?? b.id, detail: storyText(b).slice(0, 4000) }
        };
    };
    for (const b of v.project.beats ?? []) {
        const ref = { id: b.id, title: b.title ?? b.id, sources: b.sources };
        for (const t of b.threads)
            scriptRow(t).beats.push(ref);
    }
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
            other.set(name, { key: 'other:' + name, name, events: [], planned: [], loose: 0, beats: [] });
        return other.get(name);
    };
    let loose = 0, planned = 0;
    for (const e of v.events) {
        if (tracks.beats.has(e.id) && e.at <= v.through) {
            for (const id of tracks.lanes(e)) {
                const row = scriptRow(id);
                row.events.push(withScript(e, id));
                row.last = Math.max(e.at, row.last ?? 0);
            }
            times.add(e.at);
            continue;
        }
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
        if (tracks.beats.has(action.id)) {
            if (action.at > v.through)
                for (const id of new Set(tracks.beats.get(action.id).flatMap((b) => b.threads))) {
                    const row = scriptRow(id);
                    row.planned.push(withScript(action, id));
                    row.next = Math.min(action.at, row.next ?? Infinity);
                }
            if (action.at > v.through)
                planned++;
            continue;
        }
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
    const rows = [...(main.beats.length ? [main] : []), ...index.values(), ...other.values()];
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
            match(row.question) ||
            match(row.stage) ||
            match(row.stakes) ||
            match(row.summary) ||
            row.beats.some((b) => match(b.id) || match(b.title)) ||
            [...row.events, ...row.planned].some((e) => match(e.id) || match(e.actor) || match(e.fragment?.title)))
        : log.rows;
    const page = [];
    let size = 0;
    for (const row of rows.slice(offset, offset + 12)) {
        const e = row.events.at(-1);
        const value = {
            id: row.id,
            ...(row.main && { main: true }),
            ...(row.beats.length && {
                beats: row.beats.slice(-4).map((b) => 'beat:' + b.id),
                totalBeats: row.beats.length,
                script: { script: true, thread: row.id ?? '正文' }
            }),
            name: row.name,
            summary: row.summary,
            question: row.question,
            stage: row.stage,
            change: row.change,
            signal: row.signal,
            stakes: row.stakes,
            registered: !!row.id,
            last: row.last,
            next: row.next,
            loose: row.loose,
            latest: e && {
                id: e.id,
                at: e.at,
                title: row.beats.find((b) => b.sources.includes('event:' + e.id))?.title ?? e.fragment?.title,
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
// Each scene is read once, at its last source. Do not use the event's
// short label as script text: one event can support several distinct scenes.
export function threadScript(v) {
    const times = new Map(v.events.map((e) => ['event:' + e.id, e.at]));
    const rows = sceneOrder(v.project.beats ?? [], (ref) => times.get(ref) ?? Infinity);
    return rows.flatMap(({ beat, at }) => {
        if (at > v.through)
            return [];
        const h = beat.history?.kind === 'scene' ? beat.history : undefined;
        const source = beat.sources.find((ref) => times.get(ref) === at);
        return [
            {
                id: beat.id,
                event: source.slice(6),
                at,
                title: beat.title ?? (beat.choice.length <= 42 ? beat.choice : beat.id),
                threads: beat.threads,
                stage: beat.history?.stage,
                ...(h
                    ? {
                        heading: h.heading,
                        start: h.start,
                        end: h.end,
                        steps: h.steps?.map(({ kind, actor, text }) => ({ kind, actor, text }))
                    }
                    : { text: storyText(beat) })
            }
        ];
    });
}
/** Send only what is visible in the author's read-only draft ledger. */
export function threadPreview(v, changed) {
    const { editable, rows, scenes, ...summary } = threadLedger(v);
    const script = threadScript(v);
    const shown = new Set(script.map((s) => s.event));
    const item = (e) => ({
        id: e.id,
        at: e.at,
        actor: e.actor,
        fragment: e.fragment && {
            title: e.fragment.title,
            ...(!shown.has(e.id) && { detail: e.fragment.detail }),
            origin: e.fragment.origin
        },
        ...('status' in e && { status: e.status }),
        changed: changed.has(e.id)
    });
    return {
        through: v.through,
        script,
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
export function evolution(v, changed, addedProse, previousTime = -1, scripted = false) {
    const tracks = storyTracks(v);
    const proof = eventEvidence(v);
    const open = threads(v, tracks, proof);
    const sources = authorSources(v.events, v.project);
    const affected = new Set(changed.map((e) => e.id));
    const recent = (at, id) => (previousTime < 0 ? affected.has(id) : at > previousTime);
    const outcomes = v.events.filter((e) => {
        if (!tracks.hidden(e) && !tracks.linked(e).length)
            return false;
        const p = proof.get(e.id);
        return (affected.has(e.id) ||
            p?.changes.some((d) => recent(d.at, e.id)) ||
            p?.uses.some((d) => recent(d.at, d.id)));
    });
    if (!open.length && !outcomes.length)
        return;
    const progressed = new Set();
    const changedThreads = new Set();
    const used = new Set();
    const recorded = new Set();
    let effective = 0;
    const receipts = outcomes.map((e) => {
        const links = tracks.linked(e);
        const evidence = proof.get(e.id);
        const delta = evidence?.changes.filter((d) => recent(d.at, e.id)) ?? [];
        const uses = evidence?.uses.filter((d) => recent(d.at, d.id)) ?? [];
        if (links.length && delta.length)
            effective++;
        for (const track of links) {
            recorded.add(track);
            if (delta.length)
                changedThreads.add(track);
            if (uses.length)
                used.add(track);
            // Compatibility count for old clients. It only measured successful entries.
            if (affected.has(e.id) && e.status === 'success' && (!addedProse || e.at > previousTime))
                progressed.add(track);
        }
        return {
            id: e.id,
            at: e.at,
            track: links[0] ?? tracks.lane(e),
            origin: e.fragment?.origin,
            status: e.status,
            ...(links.length > 1 && { threads: links }),
            effect: delta.length ? describeChange(delta[0]) : undefined,
            usedBy: uses.length
                ? uses.slice(0, 2).map(({ keys, changeIndices, ...use }) => ({
                    ...use,
                    keys: keys.slice(0, 3),
                    ...(keys.length > 3 && { moreKeys: keys.length - 3 })
                }))
                : undefined,
            recordOnly: !delta.length && !uses.length
        };
    });
    const withScript = !!v.project.beats?.length;
    const progress = withScript ? changedThreads : progressed;
    const remaining = open.filter((t) => !progress.has(t.id));
    return {
        threads: open.length,
        changedThreads: changedThreads.size,
        usedThreads: used.size,
        recordedOnly: [...recorded].filter((t) => !changedThreads.has(t) && !used.has(t)).length,
        candidates: remaining.slice(0, 5),
        successfulThreads: progressed.size,
        progressed: progress.size,
        remaining: remaining.length,
        advanced: withScript
            ? effective
            : outcomes.filter((e) => affected.has(e.id) && e.status === 'success').length,
        unlinked: outcomes.filter((e) => !e.fragment?.origin && !e.causes.length && !sources(e).length).length,
        events: receipts.sort((a, b) => Number(a.recordOnly) - Number(b.recordOnly)).slice(0, 8),
        // Explicit legacy offstage events can stand alone. An unrelated automatic
        // receipt, unsuccessful attempt or historical correction cannot cover a chapter.
        check: !scripted &&
            addedProse &&
            !!open.length &&
            !outcomes.some((e) => e.at > previousTime &&
                e.status === 'success' &&
                (!!tracks.resolve(e.fragment?.track) ||
                    e.fragment?.offstage ||
                    /^暗线/.test(e.fragment?.track ?? '')))
    };
}
