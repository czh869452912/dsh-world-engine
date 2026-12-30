import { claimLinks } from './claims.js';
const object = (v) => v !== null && typeof v === 'object';
const at = (v, key) => (object(v) && Object.hasOwn(v, key) ? v[key] : undefined);
const format = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
// Compare the actual differing leaf. A shared title or a long common
// prefix must never hide a change in text, order, or citation version.
export function difference(base, local, incoming) {
    const field = [];
    while (object(local) && object(incoming) && Array.isArray(local) === Array.isArray(incoming)) {
        const keys = new Set(['text', ...Object.keys(local), ...Object.keys(incoming)]);
        const key = [...keys].find((k) => JSON.stringify(at(local, k)) !== JSON.stringify(at(incoming, k)));
        if (key === undefined)
            break;
        field.push(key);
        base = at(base, key);
        local = at(local, key);
        incoming = at(incoming, key);
    }
    // Render the JSON representation only when equal-looking scalar values
    // have different types (for example, "1" versus 1).
    const encode = format(local) === format(incoming) ? (v) => JSON.stringify(v) : format;
    const a = encode(local), b = encode(incoming);
    let offset = 0, tail = 0;
    if (a != null && b != null && a !== b) {
        while (a[offset] === b[offset])
            offset++;
        if (offset && /[\uD800-\uDBFF]/.test(a[offset - 1]))
            offset--;
        while (tail < Math.min(a.length, b.length) - offset && a[a.length - 1 - tail] === b[b.length - 1 - tail])
            tail++;
        if (tail && /[\uDC00-\uDFFF]/.test(a[a.length - tail]))
            tail--;
    }
    const sample = (raw) => {
        if (raw === undefined)
            return { text: undefined, mark: undefined };
        let lo = Math.max(0, Math.min(offset, raw.length) - 36);
        if (lo && /[\uDC00-\uDFFF]/.test(raw[lo]))
            lo--;
        let hi = Math.min(raw.length, lo + 144);
        if (/[\uD800-\uDBFF]/.test(raw[hi - 1]))
            hi--;
        const prefix = lo ? '…' : '';
        const start = prefix.length + offset - lo;
        const end = prefix.length + Math.min(hi, raw.length - tail) - lo;
        return {
            text: prefix + raw.slice(lo, hi) + (hi < raw.length ? '…' : ''),
            ...(a !== undefined && b !== undefined && { mark: { start, end } })
        };
    };
    const left = sample(a), right = sample(b);
    return {
        field,
        offset,
        base: sample(encode(base)).text,
        local: left.text,
        incoming: right.text,
        marks: { local: left.mark, incoming: right.mark },
        change: local === undefined ? 'added' : incoming === undefined ? 'removed' : 'modified'
    };
}
export function conflictPage(request, values) {
    const sides = values.map((value) => {
        if (value === undefined)
            return;
        const text = JSON.stringify(value, null, 2);
        // Each page starts at a fixed UTF-16 offset adjusted for a split pair.
        const boundary = (n) => (/[\uDC00-\uDFFF]/.test(text[n]) ? n - 1 : n);
        const start = request.page * 2400;
        return {
            content: text.slice(boundary(start), boundary(start + 2400)),
            pages: Math.ceil(text.length / 2400)
        };
    });
    const pages = Math.max(...sides.map((s) => s?.pages ?? 0));
    if (request.page >= pages)
        throw Error('超出冲突内容范围');
    return { ...request, pages, base: sides[0], local: sides[1], incoming: sides[2] };
}
const kinds = {
    claims: 'claim',
    passages: 'passage',
    actions: 'event',
    beats: 'beat',
    works: 'work'
};
export function directImpact(project) {
    const links = new Map();
    const link = (key, label) => {
        if (!links.has(key))
            links.set(key, new Set());
        links.get(key).add(label);
    };
    for (const beat of project.beats ?? []) {
        const title = '场次 · ' + (beat.title ?? beat.id);
        link('beat:' + beat.id, title);
        for (const source of beat.sources)
            link(source, title);
        for (const person of beat.cast ?? [])
            link(person.ref, title);
        if (beat.place)
            link(beat.place, title);
    }
    for (const work of project.works ?? []) {
        for (const [i, unit] of work.units.entries()) {
            const scene = work.title + ' · 第 ' + (i + 1) + ' 场';
            const key = JSON.stringify([work.id, unit.id]);
            link('work:' + work.id, scene);
            link(key, scene);
            for (const id of unit.beats)
                link('beat:' + id, scene);
            for (const id of unit.result?.pages ?? [])
                link('passage:' + id, scene);
            for (const use of unit.result?.uses ?? []) {
                const pick = (unit.result?.evidence?.picks ?? unit.picks)?.[use.pick];
                if (!pick)
                    continue;
                const label = '引文 · ' + scene + ' · ' + use.quote.slice(0, 50);
                link('beat:' + pick.beat, label);
                link(key, label);
            }
        }
    }
    // Copy direct scene labels only. Reverse links from earlier passages
    // and claims must not propagate to every sibling sharing the same source.
    const scenes = new Map(Array.from(links, ([id, names]) => [id, [...names]]));
    for (const passage of project.passages) {
        const ref = 'passage:' + passage.id;
        const related = scenes.get('event:' + passage.event) ?? [];
        for (const name of related)
            link(ref, name);
        scenes.set(ref, [...(scenes.get(ref) ?? []), ...related]);
        link('event:' + passage.event, '正文 · ' + (passage.chapter ?? passage.id));
    }
    for (const claim of project.claims ?? []) {
        const ref = 'claim:' + claim.id;
        for (const source of claimLinks(claim)) {
            link(source.ref, '陈述 · ' + claim.text.slice(0, 48));
            if (source.ref.startsWith('beat:') ||
                source.ref.startsWith('event:') ||
                source.ref.startsWith('passage:')) {
                const related = scenes.get(source.ref);
                for (const label of related ?? [])
                    link(ref, label);
                if (!related?.length)
                    link(ref, source.ref);
            }
            else
                link(ref, source.ref);
        }
        for (const e of [...(claim.supports ?? []), ...(claim.counters ?? [])])
            if ('source' in e)
                link(ref, '引文 · ' + e.source + ' ' + e.locator);
            else if ('passage' in e)
                link(ref, '引文 · ' + e.passage + ' ' + e.version);
    }
    return ([kind, id, part, unit]) => {
        const values = links.get(kind === 'entities'
            ? id
            : kind === 'works' && part === 'units' && unit && unit !== '(order)'
                ? JSON.stringify([id, unit])
                : kinds[kind] + ':' + id);
        return values?.size ? { count: values.size, items: [...values].slice(0, 4) } : undefined;
    };
}
