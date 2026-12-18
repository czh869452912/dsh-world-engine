import { memberships } from '../plugins/society.js';
import { orderedProfile } from '../project/dossier.js';
// This index is for the author only. Never send it as a reader or character projection.
// Keep observations separate from changes of state, including in older, text-only books.
export function network(view, includeMentions = true) {
    const { project: p, through, events } = view;
    const nodes = new Map();
    const records = [];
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
        records.push(row);
    };
    const names = new Map();
    const entities = p.entities ?? [];
    for (const e of entities) {
        if (e.kind !== 'character' && e.kind !== 'faction')
            continue;
        const ref = e.kind + ':' + e.id;
        ensure(ref, 0, e.name, e.summary);
        Object.assign(nodes.get(ref), { profile: orderedProfile(e.profile), aliases: e.aliases });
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
    const mention = (text, source, at, owner, event) => {
        const seen = new Set();
        for (const part of text.split(/[。！？\n]/)) {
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
                    detail: part.slice(Math.max(0, i - 120), i + 100)
                });
            }
        }
    };
    for (const e of entities) {
        if (!includeMentions || !e.summary)
            continue;
        const ref = e.kind + ':' + e.id;
        if (nodes.has(ref) || e.kind === 'lore')
            mention(e.summary, e.name, 0, nodes.has(ref) ? ref : undefined);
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
    for (const e of events) {
        const at = e.at, event = e.id, source = e.fragment?.title ?? event;
        if (e.actor)
            ensure(person(e.actor), at);
        if (e.status !== 'success')
            continue;
        const r = e.fragment?.relation;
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
    return { nodes: [...nodes.values()], records, times, through };
}
