import { profileFor, unknownField } from './dossier.js';
// Consolidate explicitly selected records only. Never substitute a name in
// prose, actor memories or a plugin's private payload. Final dependency checks
// run on the whole batch, so such references can be fixed in the same edit.
export function consolidate(p, from, into, prefer) {
    const find = (ref) => p.entities?.find((e) => e.kind + ':' + e.id === ref);
    const a = find(from), b = find(into);
    if (!a || !b || a === b || a.kind !== b.kind)
        throw Error('合并需要两个同类、不同的已登记档案');
    const conflicts = [];
    const profile = profileFor(b.kind, b.profile);
    for (const [key, value] of Object.entries(a.profile ?? {})) {
        if (value === unknownField)
            continue;
        const clash = Object.hasOwn(profile, key) && profile[key] !== value && profile[key] !== unknownField;
        if (clash && !prefer)
            conflicts.push(key);
        if (!clash || prefer === 'from')
            profile[key] = value;
    }
    if (a.summary && b.summary && a.summary !== b.summary && !prefer)
        conflicts.push('简介');
    if (conflicts.length)
        throw Error('档案字段冲突 ' + conflicts.join('、') + '。可同批逐项修正，或明确 prefer 为 from 或 into。');
    b.profile = profile;
    if (a.summary && (!b.summary || prefer === 'from'))
        b.summary = a.summary;
    b.aliases = [...new Set([...(b.aliases ?? []), a.name, ...(a.aliases ?? [])])].filter((n) => n !== b.name);
    for (const r of p.relations ?? []) {
        if (r.from === from)
            r.from = into;
        if (r.to === from)
            r.to = into;
    }
    for (const c of p.claims ?? []) {
        if (c.about?.includes(from))
            c.about = [...new Set(c.about.map((v) => (v === from ? into : v)))];
        for (const item of [...(c.supports ?? []), ...(c.counters ?? [])])
            if ('ref' in item && item.ref === from)
                item.ref = into;
    }
    p.entities = p.entities.filter((e) => e !== a);
}
