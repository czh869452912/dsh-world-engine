export function stateAt(series, at) {
    return series.map(({ points, ref: _, ...b }) => {
        let lo = 0, hi = points.length;
        while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            if (points[mid].at <= at)
                lo = mid + 1;
            else
                hi = mid;
        }
        const point = points[lo - 1];
        return {
            ...b,
            ...(point ? { value: point.value, from: point.at, source: point.source } : { unknown: true })
        };
    });
}
export function projectState(e, rows, at) {
    if (!rows)
        return e;
    const state = stateAt(rows, at);
    const profile = { ...e.profile };
    for (const item of state)
        profile[item.field] = 'value' in item ? item.value : '待定';
    return { ...e, profile, state };
}
export const pairKey = (a, b) => JSON.stringify(a < b ? [a, b] : [b, a]);
const channelKey = (row) => JSON.stringify([row.from, row.layer, row.aspect]);
// An authored link doesn't move a simulation resource. Flag the exact
// conventions only. "制作", "携带" and other labels have independent meanings.
function mismatch(row, state) {
    if (row.layer !== '关系')
        return;
    const { from, to, label } = row;
    if (label === '持有' && to.startsWith('object:') && /^(character|faction):/.test(from)) {
        const held = state.get('持有/' + to.slice(7));
        if (held && held.value !== from.replace(/^character:/, ''))
            return held;
    }
    if (label === '位于' && from.startsWith('character:') && to.startsWith('location:')) {
        const site = state.get('位置/' + from.slice(10));
        if (site && site.value !== to.slice(9))
            return site;
    }
}
// Shared by the author tools and the interactive diagram. This module has no
// runtime dependencies on the engine, registry, UI or storage.
// Collapse a pair to a single visual edge. Each direction and attitude keeps its own state.
export function frame(map, at, mentions = true) {
    const nodes = new Map(map.nodes.filter((n) => n.at <= at).map((n) => [n.ref, n]));
    if (at !== map.through)
        for (const [ref, series] of map.timelines ?? []) {
            const n = nodes.get(ref);
            if (n)
                nodes.set(ref, projectState(n, series, at));
        }
    const state = new Map();
    for (const entry of map.assignments ?? [])
        if (entry.at <= at)
            state.set(entry.fact, entry);
    const pairs = new Map();
    for (const r of map.records) {
        if (r.at > at)
            break;
        if (!mentions && r.layer === '提及')
            continue;
        const key = pairKey(r.from, r.to);
        const pair = pairs.get(key) ?? {
            key,
            from: r.from,
            to: r.to,
            history: [],
            states: new Map(),
            hint: false,
            current: [],
            signature: ''
        };
        pairs.set(key, pair);
        const channel = channelKey(r);
        const last = pair.states.get(channel);
        let row = r;
        if (r.layer === '信任') {
            const same = last?.at === r.at;
            const base = same ? last.base : (last?.score ?? 0);
            const sum = (r.delta ?? 0) + (same ? last.sum : 0);
            const score = Math.max(-100, Math.min(100, base + sum));
            row = { ...r, base, sum, score, label: '信任 ' + score };
        }
        pair.history.push(row);
        if (r.ended || r.conflict)
            pair.states.delete(channel);
        else
            pair.states.set(channel, row);
    }
    const edges = new Map();
    for (const pair of pairs.values()) {
        const active = [...pair.states.values()].filter((r) => r.layer !== '提及');
        if (!active.length && pair.history.some((r) => r.layer !== '提及'))
            continue;
        pair.hint = !active.length;
        pair.current = active.length ? active : [pair.history.at(-1)];
        for (const [index, row] of pair.current.entries()) {
            const verify = mismatch(row, state);
            if (!verify)
                continue;
            const marked = { ...row, verify };
            pair.history[pair.history.lastIndexOf(row)] = marked;
            pair.states.set(channelKey(row), marked);
            pair.current[index] = marked;
        }
        // A repeated mention or a renamed scene changes evidence, not the relationship.
        pair.signature = JSON.stringify(pair.current
            .map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label, r.membership, r.verify?.value]))
            .sort());
        edges.set(pair.key, pair);
    }
    return { nodes, edges, pairs, state };
}
// Use a frame with mentions enabled. One pair has at most one open
// suggestion, regardless of how many times the names appeared together.
export function connectionIndex({ nodes, edges }) {
    const linked = new Set();
    const hints = new Map();
    let suggested = 0;
    for (const edge of edges.values()) {
        if (edge.hint)
            suggested++;
        for (const ref of [edge.from, edge.to]) {
            if (!edge.hint)
                linked.add(ref);
            else {
                const list = hints.get(ref) ?? [];
                list.push(edge);
                hints.set(ref, list);
            }
        }
    }
    const independent = [...nodes.values()]
        .filter((n) => n.registered && !linked.has(n.ref))
        .sort((a, b) => (hints.get(b.ref)?.length ?? 0) - (hints.get(a.ref)?.length ?? 0));
    return { independent, hints, suggested };
}
export function networkDiff(now, before) {
    const added = new Set(), touched = new Set(), edited = new Set(), changed = new Map(), removed = [], missing = [];
    if (before) {
        for (const [key, node] of now.nodes) {
            const prior = before.nodes.get(key);
            if (!prior)
                added.add(key);
            else if (prior.name !== node.name ||
                prior.summary !== node.summary ||
                JSON.stringify(prior.profile) !== JSON.stringify(node.profile) ||
                JSON.stringify(prior.state) !== JSON.stringify(node.state) ||
                JSON.stringify(prior.aliases) !== JSON.stringify(node.aliases)) {
                edited.add(key);
                touched.add(key);
            }
        }
        for (const [key, node] of before.nodes)
            if (!now.nodes.has(key))
                missing.push(node);
        for (const [key, e] of before.edges)
            if (!now.edges.has(key)) {
                removed.push(e);
                touched.add(e.from);
                touched.add(e.to);
            }
        for (const [key, e] of now.edges) {
            const old = before.edges.get(key);
            if (old?.signature === e.signature)
                continue;
            changed.set(key, old ? '变更' : '新增');
            touched.add(e.from);
            touched.add(e.to);
        }
    }
    return { added, edited, touched, changed, removed, missing };
}
export const kindOf = (ref) => ref.slice(0, ref.indexOf(':'));
export const isMembership = (row) => row?.layer === '任职' || (row?.layer === '关系' && row.membership === true);
export function relationKind(edge) {
    if (edge.hint)
        return 'hint';
    if (edge.current.some(isMembership))
        return 'member';
    // One colour per pair. Only the replayed state may be presented as an
    // actual holding or position. A free-text relation never changes it.
    if (edge.current.some((r) => r.layer === '位置' || r.layer === '持有'))
        return 'state';
    const a = kindOf(edge.from), b = kindOf(edge.to);
    if (a === b && a === 'character')
        return 'people';
    if (a === b && a === 'faction')
        return 'groups';
    if ((a === 'faction' && b === 'character') || (a === 'character' && b === 'faction'))
        return 'contact';
    for (const kind of ['thread', 'lore', 'object', 'location'])
        if (a === kind || b === kind)
            return kind;
    return 'other';
}
const rank = (a, b) => b.confirmed - a.confirmed || b.links.length - a.links.length || a.order - b.order;
// One index entry per entity. Each faction gets a pointer to a shared character,
// never a copy of the dossier. Do not infer a job from a contact or a mention.
export function overviewIndex(nodes, edges) {
    const index = new Map(nodes.map((node, order) => [
        node.ref,
        { ...node, order, kind: kindOf(node.ref), links: [], confirmed: 0, groups: new Map() }
    ]));
    for (const edge of edges) {
        const a = index.get(edge.from), b = index.get(edge.to);
        if (!a || !b)
            continue;
        const affiliation = edge.current.find(isMembership);
        for (const [entry, other] of [
            [a, b],
            [b, a]
        ]) {
            const link = { other, edge, affiliation, row: affiliation ?? edge.current[0] };
            entry.links.push(link);
            if (!edge.hint) {
                entry.confirmed++;
                if (other.kind === 'faction')
                    entry.groups.set(other.ref, link);
            }
        }
    }
    const list = [...index.values()].sort(rank);
    for (const n of list)
        n.links.sort((a, b) => Number(a.edge.hint) - Number(b.edge.hint) ||
            Number(!!b.affiliation) - Number(!!a.affiliation) ||
            b.other.groups.size - a.other.groups.size ||
            rank(a.other, b.other));
    const factions = list.filter((n) => n.kind === 'faction');
    const people = list
        .filter((n) => n.kind === 'character')
        .sort((a, b) => b.groups.size - a.groups.size || rank(a, b));
    const shared = people.filter((n) => n.groups.size > 1);
    const multiple = shared.filter((n) => n.links.filter((l) => l.affiliation && l.other.kind === 'faction').length > 1);
    return { list, factions, people, shared, multiple };
}
// Both DSH clients filter the complete effective frame before they apply
// their respective drawing and pagination limits.
export function networkLayer(now, delta, center, activeLayer) {
    const faction = (ref) => ref.startsWith('faction:');
    const person = (ref) => ref.startsWith('character:');
    const settings = (ref) => !person(ref) && !faction(ref);
    const category = activeLayer.startsWith('kind:') ? activeLayer.slice(5) : '';
    const near = new Set([center]);
    const matches = (e) => {
        if (center && e.from !== center && e.to !== center)
            return false;
        if (category)
            return relationKind(e) === category;
        const a = faction(e.from), b = faction(e.to);
        if (activeLayer === 'members')
            return (a && person(e.to)) || (b && person(e.from));
        if (activeLayer === 'people')
            return person(e.from) && person(e.to);
        if (activeLayer === 'groups')
            return a && b;
        if (activeLayer === 'settings')
            return settings(e.from) || settings(e.to);
        return true;
    };
    const eligible = [...now.edges.values()].filter((e) => matches(e) &&
        (activeLayer !== 'changes' || delta.changed.has(e.key)) &&
        (activeLayer !== 'linked' || !e.hint) &&
        (activeLayer !== 'hints' || e.hint));
    for (const e of eligible)
        if (e.from === center ||
            e.to === center ||
            (!center && (category || ['linked', 'members', 'hints', 'settings'].includes(activeLayer)))) {
            near.add(e.from);
            near.add(e.to);
        }
    const nodes = [...now.nodes.values()].filter((n) => (!center || near.has(n.ref)) &&
        (activeLayer === 'all' ||
            (activeLayer === 'changes' && (delta.touched.has(n.ref) || delta.added.has(n.ref))) ||
            (activeLayer === 'people' && person(n.ref)) ||
            (activeLayer === 'settings' && (settings(n.ref) || near.has(n.ref))) ||
            (activeLayer === 'groups' && faction(n.ref)) ||
            ((category || ['linked', 'members', 'hints'].includes(activeLayer)) && near.has(n.ref)) ||
            n.ref === center));
    return {
        nodes,
        edges: eligible,
        removed: delta.removed.filter((e) => matches(e) && (activeLayer !== 'hints' || e.hint))
    };
}
