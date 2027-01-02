import { stateSeries, projectState } from '../project/state.js';
import { memberships } from '../plugins/society.js';
import { affiliation, orderedProfile } from '../project/dossier.js';
import { threadNames } from '../project/threads.js';
import { sceneParticipants } from '../project/history.js';
import { beatsBySource } from '../project/evidence.js';
import { passageTimes } from '../project/chapters.js';
// This index is for the author only. Never send it as a reader or character projection.
// Keep observations separate from changes of state, including in older, text-only books.
export function network(view, includeMentions = true) {
    const { project: p, through, events } = view;
    const nodes = new Map();
    const records = [];
    const assignments = [];
    const person = (actor) => 'character:' + actor;
    const ensure = (ref, at, name = ref.slice(ref.indexOf(':') + 1), summary) => {
        if (at > through)
            return;
        const current = nodes.get(ref);
        if (!current)
            nodes.set(ref, { ref, name, at, summary });
        else
            current.at = Math.min(current.at, at);
    };
    const add = (row) => {
        if (row.at > through || row.from === row.to)
            return;
        ensure(row.from, row.at);
        ensure(row.to, row.at);
        records.push(row.layer === '关系' && affiliation(row) ? { ...row, membership: true } : row);
    };
    const names = new Map();
    const entities = p.entities ?? [];
    for (const e of entities) {
        const ref = e.kind + ':' + e.id;
        ensure(ref, 0, e.name, e.summary);
        Object.assign(nodes.get(ref), {
            registered: true,
            profile: orderedProfile(e.profile),
            aliases: e.aliases
        });
        if (!includeMentions)
            continue;
        const parts = e.name.match(/^(.+?)[（(]([^）)]+)[）)]$/);
        for (const alias of [e.name, e.id, ...(e.aliases ?? []), ...(parts?.slice(1) ?? [])]) {
            if (alias.length < 2 || (/^\w+$/.test(alias) && alias !== e.name && !e.aliases?.includes(alias)))
                continue;
            names.set(alias, names.has(alias) && names.get(alias) !== ref ? null : ref);
        }
    }
    // Only verbatim, unambiguous mentions. Do not expand all names in a paragraph to a clique.
    const byFirst = new Map();
    for (const [name] of names) {
        const list = byFirst.get(name[0]) ?? [];
        list.push(name);
        byFirst.set(name[0], list);
    }
    for (const list of byFirst.values())
        list.sort((a, b) => b.length - a.length);
    const mention = (text, source, at, owner, event, passage) => {
        const seen = new Set();
        for (const part of text.split(/[。！？!?\n]|\.(?=\s|$)/)) {
            let subject = owner;
            for (let i = 0; i < part.length; i++) {
                const word = byFirst.get(part[i])?.find((w) => part.startsWith(w, i));
                if (!word)
                    continue;
                const ref = names.get(word);
                i += word.length - 1;
                if (!ref)
                    continue;
                if (!subject) {
                    subject = ref;
                    continue;
                }
                const pair = JSON.stringify([subject, ref]);
                if (ref === subject || seen.has(pair))
                    continue;
                seen.add(pair);
                add({
                    from: subject,
                    to: ref,
                    at,
                    label: owner ? '提及' : '同句出现',
                    source,
                    layer: '提及',
                    event,
                    ...(passage && { passage }),
                    detail: part.slice(Math.max(0, i - 120), i + 100)
                });
            }
        }
    };
    for (const e of entities) {
        if (!includeMentions)
            break;
        const ref = e.kind + ':' + e.id;
        if (e.summary)
            mention(e.summary, e.name, 0, ref);
        for (const [key, value] of Object.entries(e.profile ?? {}))
            if (typeof value === 'string')
                mention(value, e.name + ' · ' + key, 0, ref);
    }
    for (const f of memberships(p)) {
        const to = 'faction:' + f.id;
        ensure(to, 0, f.id, f.purpose);
        for (const m of f.members) {
            const row = { from: person(m.actor), to, at: m.at, layer: '任职', label: m.role, source: f.id };
            add(row);
            add({ ...row, at: m.until + 1, ended: true });
        }
    }
    // Apply explicit records at their own event, after that event's shorthand.
    // Two scenes at the same clock tick may still have different effects.
    const attached = new Map();
    for (const r of p.relations ?? []) {
        if (!r.event)
            add({ ...r, at: 0, layer: '关系', source: '初始设定' });
        else {
            if (!attached.has(r.event))
                attached.set(r.event, []);
            attached.get(r.event).push(r);
        }
    }
    const registered = new Set(entities.map((e) => e.kind + ':' + e.id));
    const tracks = threadNames(p);
    const scripts = beatsBySource(p);
    const current = new Map();
    for (const e of events) {
        const at = e.at, event = e.id, source = scripts.get(event)?.[0]?.title ?? e.fragment?.title ?? event;
        if (at > through)
            continue;
        if (e.actor)
            ensure(person(e.actor), at);
        // Use committed outcome sets, including actual failure effects. Neither
        // scheduled actions nor an actor's beliefs change the current holder.
        for (const [fact, value] of Object.entries(e.sets)) {
            const position = fact.startsWith('位置/');
            if (!position && !fact.startsWith('持有/'))
                continue;
            // Preserve the actual state even when it has no drawable endpoint
            // (in transit, lost, or the other party has no registered dossier).
            assignments.push({ fact, value, event, at });
            const id = fact.slice(3);
            const prior = current.get(fact);
            const layer = position ? '位置' : '持有';
            const owner = typeof value === 'string' ? value : '';
            const from = position ? person(id) : owner.startsWith('faction:') ? owner : person(owner);
            const to = position ? 'location:' + owner : 'object:' + id;
            if (prior && prior.from === from && prior.to === to)
                continue;
            if (prior) {
                add({ ...prior, fact, event, source, at, ended: true });
                current.delete(fact);
            }
            if (!owner || (position && owner === '在途') || !registered.has(from) || !registered.has(to))
                continue;
            const row = { from, to, layer, label: position ? '位于' : '持有' };
            current.set(fact, row);
            add({ ...row, fact, event, source, at });
        }
        const beats = scripts.get(e.id);
        const links = beats ? new Set(beats.flatMap((b) => b.threads)) : [tracks.resolve(e.fragment?.track)];
        for (const thread of links)
            if (thread && thread !== '正文' && e.actor && registered.has(person(e.actor))) {
                add({
                    from: person(e.actor),
                    to: 'thread:' + thread,
                    layer: '参与',
                    label: '参与过',
                    at,
                    event,
                    source
                });
            }
        // Extra roles link an entity to a storyline only. They do not create
        // encounters, acquaintances, possession, presence or knowledge.
        for (const beat of beats ?? [])
            for (const t of beat.threads)
                if (t !== '正文') {
                    for (const part of sceneParticipants(beat, event))
                        if (part.ref !== person(e.actor ?? ''))
                            add({ from: part.ref, to: 'thread:' + t, at, layer: '参与', label: part.role, source, event });
                    if (beat.place)
                        add({ from: beat.place, to: 'thread:' + t, at, layer: '参与', label: '事发地点', source, event });
                }
        const r = e.status === 'success' ? e.fragment?.relation : undefined;
        if (r)
            add({
                from: person(r[0]),
                to: person(r[1]),
                label: r[2],
                layer: '关系',
                at,
                source,
                event,
                detail: e.fragment?.detail
            });
        if (e.status === 'success')
            for (const relation of attached.get(event) ?? [])
                add({ ...relation, at, layer: '关系', source });
        if (includeMentions && e.fragment?.detail)
            mention(e.fragment.detail, source, at, e.actor ? person(e.actor) : undefined, event);
        for (const m of e.messages) {
            const delivered = at + (m.delay ?? 0);
            if (delivered > through)
                continue;
            const common = { from: person(m.to), at: delivered, event, source: m.via, detail: m.memory?.note };
            ensure(common.from, delivered);
            const trust = m.memory?.trust, attitude = m.memory?.attitude;
            if (trust)
                add({ ...common, to: person(trust.person), layer: '信任', delta: trust.delta, label: '信任' });
            if (attitude)
                for (const [aspect, value] of Object.entries(attitude.aspects))
                    add({
                        ...common,
                        to: person(attitude.person),
                        layer: '态度',
                        aspect,
                        value,
                        label: aspect + ' · ' + value
                    });
        }
    }
    // A scene actor is not necessarily the subject of a paragraph. Require
    // two explicitly named parties in one sentence and keep a paragraph id.
    // Skip manuscript scans entirely on the common confirmed-only path.
    if (includeMentions && names.size) {
        const occurred = passageTimes(view);
        p.passages.forEach((page, index) => {
            const at = occurred.get(page.id);
            if (at !== undefined)
                mention(page.text, '正文 · 第 ' + (index + 1) + ' 段', at, undefined, page.event, page.id);
        });
    }
    records.sort((a, b) => a.at - b.at);
    // Match engine.attitudes at every tick, including a third simultaneous
    // report that happens to agree with one of two conflicting reports.
    const opinions = new Map();
    for (const row of records) {
        if (row.layer !== '态度')
            continue;
        const key = JSON.stringify([row.from, row.to, row.aspect]);
        const prior = opinions.get(key);
        if (prior?.at === row.at && (prior.conflict || prior.value !== row.value))
            row.conflict = true;
        opinions.set(key, row);
    }
    const times = [...new Set([0, through, ...events.map((e) => e.at), ...records.map((e) => e.at)])].sort((a, b) => a - b);
    const series = stateSeries(view);
    const entries = [...nodes.values()].map((n) => projectState(n, series.get(n.ref), through));
    return {
        nodes: entries,
        records,
        assignments,
        times,
        through,
        ...(series.size && { timelines: [...series] })
    };
}
