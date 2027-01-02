export const nodeRef = (kind, name) => kind === 'entity' ? name : (kind === 'person' ? 'character:' : 'location:') + name;
export function nodeFor(ref) {
    if (ref.startsWith('character:'))
        return { kind: 'person', name: ref.slice(10) };
    if (ref.startsWith('location:'))
        return { kind: 'place', name: ref.slice(9) };
    return { kind: 'entity', name: ref };
}
export function neighborhood(entries, catalog) {
    const people = new Map();
    const sites = new Map();
    const entities = new Map();
    const labels = new Map();
    const namesByKind = { person: people, place: sites, entity: entities };
    const records = new Map(catalog?.dossiers.map((d) => [d.ref, d]));
    const adjacent = new Map();
    for (const d of records.values()) {
        const { kind, name } = nodeFor(d.ref);
        labels.set(d.ref, d.name);
        namesByKind[kind].set(name, new Set());
    }
    for (const tie of catalog?.ties ?? []) {
        for (const ref of [tie.from, tie.to]) {
            const list = adjacent.get(ref) ?? [];
            const out = ref === tie.from;
            list.push({
                target: nodeFor(out ? tie.to : tie.from),
                caption: (out ? '→ ' : '← ') + tie.label,
                side: 1
            });
            adjacent.set(ref, list);
        }
    }
    const title = (target) => target.kind === 'event'
        ? target.entry.name
        : (labels.get(nodeRef(target.kind, target.name)) ?? target.name);
    const here = new Map();
    const occupants = new Map();
    const locations = new Map();
    const byId = new Map();
    const outgoing = new Map();
    const names = (v) => new Set([v.event?.actor, ...(v.relation?.slice(0, 2) ?? [])].filter((s) => !!s));
    function include(index, key, entry) {
        if (!index.has(key))
            index.set(key, new Set());
        index.get(key).add(entry);
    }
    const lastReport = new Map();
    for (const v of entries) {
        const e = v.event;
        if (e) {
            byId.set(e.id, v);
            for (const id of [...e.causes, ...e.informedBy]) {
                if (!outgoing.has(id))
                    outgoing.set(id, new Map());
                outgoing.get(id).set(v, e.informedBy.includes(id) ? '知情行动' : '直接影响');
            }
        }
        for (const c of v.scene?.credits ?? []) {
            labels.set(c.ref, c.name);
            const node = nodeFor(c.ref);
            include(namesByKind[node.kind], node.name, v);
        }
        for (const n of names(v))
            include(people, n, v);
        for (const n of v.recipients ?? [])
            include(people, n, v);
        const changes = new Map();
        const facts = e ? (e.status === 'success' ? e.sets : {}) : (v.positions ?? {});
        for (const [key, value] of Object.entries(facts)) {
            if (!key.startsWith('位置/') || typeof value !== 'string')
                continue;
            const actor = key.slice(3);
            if (!actor)
                continue;
            include(people, actor, v);
            changes.set(actor, value);
            const prev = here.get(actor);
            if (prev && prev !== '在途') {
                include(sites, prev, v);
                occupants.get(prev)?.delete(actor);
            }
            if (!e && lastReport.get(actor) === v.at && here.get(actor) !== value) {
                here.delete(actor);
                if (value !== '在途')
                    include(sites, value, v);
                continue;
            }
            lastReport.set(actor, v.at);
            here.set(actor, value);
            if (value !== '在途') {
                include(sites, value, v);
                if (!occupants.has(value))
                    occupants.set(value, new Set());
                occupants.get(value).add(actor);
            }
        }
        locations.set(v, changes);
    }
    function explore(target) {
        const links = [];
        const event = (entry, caption, side) => links.push({ target: { kind: 'event', entry }, caption, side });
        const person = (name, caption, side) => links.push({ target: { kind: 'person', name }, caption, side });
        const place = (name, caption) => links.push({ target: { kind: 'place', name }, caption, side: 1 });
        if (target.kind === 'event') {
            const v = target.entry, e = v.event;
            const prev = new Set([...(e?.causes ?? []), ...(e?.informedBy ?? [])]);
            for (const id of prev) {
                const source = byId.get(id);
                if (source)
                    event(source, e?.informedBy.includes(id) ? '消息来源' : '前因', 0);
            }
            if (e)
                for (const [item, caption] of outgoing.get(e.id) ?? [])
                    event(item, caption, 1);
            const changes = locations.get(v);
            for (const name of new Set([...names(v), ...changes.keys()])) {
                person(name, name === e?.actor ? '行动者' : (v.relation?.[2] ?? '人物'), 0);
            }
            const attached = new Set([...names(v), ...changes.keys()]);
            for (const c of v.scene?.credits ?? []) {
                const node = nodeFor(c.ref);
                if (node.kind === 'person') {
                    if (attached.has(node.name))
                        continue;
                    attached.add(node.name);
                }
                links.push({ target: node, caption: c.role, side: node.kind === 'person' ? 0 : 1 });
            }
            for (const who of v.recipients ?? [])
                if (!attached.has(who))
                    person(who, '已收信', 1);
            for (const [actor, site] of changes)
                if (site !== '在途')
                    place(site, actor + ' · 位置');
            const index = entries.indexOf(v);
            for (const side of [0, 1]) {
                if (links.some((l) => l.side === side))
                    continue;
                const step = side === 0 ? -1 : 1;
                const neighbor = entries[index + step];
                if (neighbor)
                    event(neighbor, side === 0 ? '上一记录' : '下一记录', side);
            }
        }
        else if (target.kind === 'person' || target.kind === 'entity') {
            const name = target.name;
            const site = target.kind === 'person' ? here.get(name) : undefined;
            if (site && site !== '在途')
                place(site, '当前位置');
            const seen = new Set();
            const ref = nodeRef(target.kind, name);
            for (const v of [...(namesByKind[target.kind].get(name) ?? [])].reverse()) {
                const credit = v.scene?.credits.find((c) => c.ref === ref);
                event(v, credit?.role ?? v.track, 0);
                for (const r of v.scene?.ties ?? []) {
                    if (r.from !== ref && r.to !== ref)
                        continue;
                    const other = r.from === ref ? r.to : r.from;
                    if (seen.has(other))
                        continue;
                    seen.add(other);
                    links.push({
                        target: nodeFor(other),
                        caption: (r.from === ref ? '→ ' : '← ') + (r.ended ? '解除 · ' : '') + r.label,
                        side: 1
                    });
                }
                if (v.scene || !v.relation)
                    continue;
                const [a, b, label] = v.relation;
                if (a !== name && b !== name)
                    continue;
                const other = a === name ? b : a;
                if (!seen.has(other) && other !== name)
                    person(other, a === name ? '→ ' + label : label + ' ←', 1);
                seen.add(other);
            }
        }
        else {
            for (const v of [...(sites.get(target.name) ?? [])].reverse())
                event(v, v.scene?.credits.find((c) => c.ref === 'location:' + target.name)?.role ?? '位置记录', 0);
            for (const actor of occupants.get(target.name) ?? [])
                person(actor, '当前在场', 1);
        }
        if (target.kind !== 'event') {
            const extra = adjacent.get(nodeRef(target.kind, target.name)) ?? [];
            for (const l of extra) {
                const t = l.target;
                if (t.kind === 'event')
                    continue;
                if (!links.some((v) => v.target.kind === t.kind && v.target.name === t.name && v.caption === l.caption))
                    links.push(l);
            }
        }
        return links;
    }
    return { people, sites, entities, here, explore, title, namesByKind, records, byId, catalog };
}
