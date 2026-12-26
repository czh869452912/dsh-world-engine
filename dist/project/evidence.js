export const sourceId = (ref) => ref.slice('event:'.length);
export function beatsBySource(p) {
    const index = new Map();
    for (const beat of p.beats ?? []) {
        for (const ref of beat.sources) {
            const id = sourceId(ref);
            const group = index.get(id) ?? [];
            group.push(beat);
            index.set(id, group);
        }
    }
    return index;
}
/** Author projection. Compare effective values, never the requested effects of an action.
 * Deliveries are grouped by recipient, dimension and tick before comparing state. */
export function eventEvidence(v, at = v.through) {
    const index = new Map();
    const facts = new Map();
    const relations = new Map();
    const reports = new Map();
    const attached = new Map();
    const actions = new Map(v.project.actions.map((a) => [a.id, a]));
    for (const r of v.project.relations ?? []) {
        if (!r.event) {
            const key = JSON.stringify([r.from, r.to]);
            if (r.ended)
                relations.delete(key);
            else
                relations.set(key, r.label);
        }
        else {
            const list = attached.get(r.event) ?? [];
            list.push(r);
            attached.set(r.event, list);
        }
    }
    for (const e of v.events) {
        if (e.at > at)
            continue;
        const changes = [];
        index.set(e.id, { changes, uses: [] });
        for (const [key, after] of Object.entries(e.sets ?? {})) {
            const before = facts.get(key);
            if (before !== after)
                changes.push({ at: e.at, kind: 'fact', key, before, after });
            facts.set(key, after);
        }
        if (e.status === 'success') {
            const relation = (from, to, after) => {
                const key = JSON.stringify([from, to]);
                const before = relations.get(key);
                if (before === after)
                    return;
                changes.push({ at: e.at, kind: 'relation', key: from + ' → ' + to, before, after });
                if (after === undefined)
                    relations.delete(key);
                else
                    relations.set(key, after);
            };
            const r = e.fragment?.relation;
            if (r)
                relation('character:' + r[0], 'character:' + r[1], r[2]);
            for (const item of attached.get(e.id) ?? [])
                relation(item.from, item.to, item.ended ? undefined : item.label);
            if (e.occupation)
                changes.push({ at: e.at, kind: 'occupation', key: e.actor ?? e.id, after: e.occupation.release });
        }
        for (const m of e.messages ?? []) {
            const delivered = e.at + (m.delay ?? 0);
            if (delivered > at)
                continue;
            const report = (kind, key, after, person) => {
                const group = JSON.stringify([kind, m.to, key, person]);
                const items = reports.get(group) ?? [];
                items.push({ kind, key, after, at: delivered, actor: m.to, person, source: e.id });
                reports.set(group, items);
            };
            for (const [key, value] of Object.entries(m.believes ?? {}))
                report('belief', key, value);
            const { trust, attitude } = m.memory ?? {};
            if (trust)
                report('trust', '信任', trust.delta, trust.person);
            if (attitude)
                for (const [key, value] of Object.entries(attitude.aspects))
                    report('attitude', key, value, attitude.person);
        }
    }
    for (const list of reports.values()) {
        list.sort((a, b) => a.at - b.at);
        let before = list[0].kind === 'trust' ? 0 : undefined;
        for (let i = 0; i < list.length;) {
            const { source: _, ...change } = list[i];
            let end = i + 1;
            while (end < list.length && list[end].at === change.at)
                end++;
            const group = list.slice(i, end);
            if (change.kind === 'trust') {
                const sum = group.reduce((n, r) => n + Number(r.after), Number(before));
                change.after = Math.min(100, Math.max(-100, sum));
            }
            else if (group.some((r) => r.after !== change.after)) {
                change.after = undefined;
                change.conflict = true;
            }
            if (change.after !== before) {
                for (const id of new Set(group.filter((r) => r.kind !== 'trust' || r.after !== 0).map((r) => r.source)))
                    index.get(id).changes.push({ ...change, before });
            }
            before = change.after;
            i = end;
        }
    }
    for (const item of index.values())
        item.changes.sort((a, b) => a.at - b.at);
    // Ordering, explicit scene alignment and mere participation are not evidence of use.
    // Track the exact writer of each pre-tick fact. An explicit after edge may
    // mention an earlier writer even though another action superseded that value.
    const lastWriter = new Map();
    const events = new Map(v.events.map((e) => [e.id, e]));
    let cursor = 0;
    for (const e of v.events) {
        if (e.at > at || e.status === 'expired')
            continue;
        while (cursor < v.events.length && v.events[cursor].at < e.at) {
            const prior = v.events[cursor++];
            for (const key of Object.keys(prior.sets ?? {}))
                lastWriter.set(key, prior.id);
        }
        const a = actions.get(e.id) ?? (e.occupation && actions.get(e.occupation.release));
        for (const via of ['cause', 'observation']) {
            for (const source of via === 'cause' ? e.causes : e.informedBy) {
                const prior = index.get(source);
                if (!prior)
                    continue;
                const response = e.response?.source === source ? e.response : undefined;
                const origin = events.get(source);
                const report = response &&
                    origin?.messages.find((m, i) => m.to === e.actor &&
                        m.via === response.via &&
                        origin.at + (m.delay ?? 0) === response.delivered &&
                        (response.index === undefined || response.index === i));
                function related(d) {
                    if (d.at > e.at)
                        return false;
                    if (via === 'observation') {
                        if (!d.actor || d.actor !== e.actor || d.conflict)
                            return false;
                        if (report && response?.delivered === d.at) {
                            if (d.kind === 'belief' && Object.hasOwn(report.believes ?? {}, d.key))
                                return true;
                            if (d.kind === 'trust' && report.memory?.trust?.person === d.person)
                                return true;
                            const attitude = report.memory?.attitude;
                            if (d.kind === 'attitude' &&
                                attitude?.person === d.person &&
                                Object.hasOwn(attitude?.aspects ?? {}, d.key))
                                return true;
                        }
                        if (d.kind === 'trust')
                            return !!e.decision?.trust?.some((t) => t.person === d.person && t.sources.includes(source));
                        if (d.kind !== 'belief')
                            return false;
                        if (!a)
                            return !!e.decision;
                        return Object.hasOwn(a.expects ?? {}, d.key);
                    }
                    if (d.kind !== 'fact' || lastWriter.get(d.key) !== source)
                        return false;
                    if (e.issues.some((i) => i.source === source && i.key === d.key))
                        return true;
                    if (!a)
                        return !!e.decision;
                    return [a.needs, a.consume, a.produce].some((f) => Object.hasOwn(f ?? {}, d.key));
                }
                const changeIndices = prior.changes.flatMap((d, i) => (related(d) ? [i] : []));
                const keys = changeIndices.map((i) => prior.changes[i].key);
                // A deliberate response to a delivered letter is verifiable even
                // when no machine belief or trust change was encoded.
                if (!keys.length && !(via === 'observation' && e.response?.source === source))
                    continue;
                const { id, actor, status } = e;
                prior.uses.push({ id, at: e.at, actor, status, via, keys, changeIndices });
            }
        }
    }
    return index;
}
export function describeChange(d) {
    const who = [d.actor, d.person].filter(Boolean).join('→');
    const to = d.conflict ? '说法冲突' : (d.after ?? '解除');
    return [who, d.kind === 'belief' ? '相信' : '', d.key, String(d.before ?? '未定') + ' → ' + String(to)]
        .filter(Boolean)
        .join(' ')
        .slice(0, 160);
}
