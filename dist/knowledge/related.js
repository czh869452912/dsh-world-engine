import { z } from 'zod';
import { entityRef, kinds, templates } from '../project/dossier.js';
import { connectionIndex, frame } from './frame.js';
import { network } from './network.js';
export const relatedLimit = 12288;
const ref = z.string().max(210).regex(entityRef, 'related 只填实体引用，如 character:小周。查事实或事件用 refs。');
const entityKind = z.enum(kinds);
const input = z
    .object({
    related: z
        .array(ref)
        .min(1)
        .max(8, 'related 一次最多 8 个完整引用，请分批查询，保留原 draft 和筛选条件。')
        .optional(),
    unlinked: z.boolean().optional(),
    mentions: z.boolean().optional(),
    kind: entityKind.optional(),
    followKinds: z.array(entityKind).min(1).max(kinds.length).optional(),
    labels: z.array(z.string().trim().min(1).max(200)).min(1).max(12).optional(),
    fields: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
    direction: z.enum(['in', 'out', 'both']).optional(),
    at: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().default(0),
    limit: z.number().int().positive().max(40).optional(),
    query: z.string().max(200).optional()
})
    .strict();
const size = (v) => JSON.stringify(v).length;
const kindOf = (ref) => ref.slice(0, ref.indexOf(':'));
const clip = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '') + '…';
const profileKeys = {
    character: ['动机', '目标', '状态'],
    object: ['使用限制', '限制', '状态', '代价', '耐久'],
    location: ['进入条件', '环境'],
    faction: ['资源', '活动范围'],
    thread: ['冲突', '收束条件'],
    lore: ['代价', '例外']
};
function card(n, fields) {
    const kind = kindOf(n.ref);
    const keys = fields ?? [
        ...templates[kind].core,
        ...profileKeys[kind],
        ...(n.state ?? []).slice(0, 4).map((s) => s.field)
    ];
    const shortened = [];
    const text = (key, s) => {
        const result = clip(s, 88);
        if (result !== s)
            shortened.push(key);
        return result;
    };
    const profile = Object.fromEntries(keys.flatMap((key) => {
        const field = n.state?.find((s) => s.aliases?.includes(key))?.field ?? key;
        const value = n.profile && Object.hasOwn(n.profile, field) ? n.profile[field] : undefined;
        return value === undefined ? [] : [[key, typeof value === 'string' ? text(key, value) : value]];
    }));
    return {
        ref: n.ref,
        name: n.name,
        ...(!fields && n.summary && { summary: text('summary', n.summary) }),
        ...(Object.keys(profile).length > 0 && { profile }),
        ...(shortened.length && { shortened })
    };
}
function stateSummary(n, fields) {
    const rows = n.state?.filter((s) => !fields || fields.includes(s.field) || s.aliases?.some((a) => fields.includes(a)));
    if (!rows?.length)
        return {};
    return {
        state: rows
            .slice(0, 3)
            .map((s) => ({
            field: s.field,
            ...('value' in s
                ? {
                    value: typeof s.value === 'string' ? clip(s.value, 64) : s.value,
                    from: s.from,
                    source: clip(s.source, 64)
                }
                : { unknown: true })
        })),
        ...(rows.length > 3 && { stateCount: rows.length, more: '用 refs 查看完整状态和来源' })
    };
}
function evidence(row, via) {
    const { from, to, layer, label, at, id, event, fact, membership } = row;
    return {
        from,
        to,
        layer,
        label,
        at,
        id,
        event,
        fact,
        membership,
        ...(row.verify && { verify: row.verify }),
        ...(via && { hop: 2, via }),
        ...(layer === '提及' && {
            source: row.source,
            passage: row.passage,
            excerpt: row.detail && clip(row.detail, 160)
        })
    };
}
// The general graph intentionally preserves historical paths. The author
// needs a different question answered here: what is effective *now*?
// An optional second pass inspects the full first-hop set before paging.
// Emit real directed records, never an inferred edge from the root.
export function readRelated(view, args, stamp) {
    const f = input.parse(args);
    if (!!f.related === !!f.unlinked)
        throw Error('传 related 以及 1–8 个完整引用，或单独用 unlinked:true 盘点。');
    if (f.followKinds && (f.mentions || f.unlinked))
        throw Error('followKinds 只沿已确认的关系展开，请与提及和独立档案分开查询。');
    if (f.unlinked && (f.direction || f.labels || f.mentions))
        throw Error('盘点未关联档案请省略 direction、labels 和 mentions。');
    if (f.mentions && (f.labels || f.direction))
        throw Error('待核实提及没有确认方向和关系名，请省略 labels 和 direction。');
    const at = f.at ?? view.through;
    if (at > view.through)
        throw Error('超出当前推演时刻');
    const include = !!(f.unlinked || f.mentions);
    const current = frame(network(view, include), at, include);
    const { nodes, edges } = current;
    const focus = new Set(f.related);
    for (const ref of focus)
        if (!nodes.has(ref))
            throw Error('当前时刻没有对象 ' + ref + '，用 world_query 搜索完整引用。');
    const q = f.query?.trim().toLowerCase();
    const matches = (n, r) => {
        if (f.kind && kindOf(n.ref) !== f.kind)
            return false;
        return (!q ||
            [
                n.ref,
                n.name,
                n.summary,
                ...(n.aliases ?? []),
                ...Object.values(n.profile ?? {}),
                r?.label,
                r?.layer === '提及' ? r.detail : undefined
            ].some((s) => s != null && String(s).toLowerCase().includes(q)));
    };
    const rows = [];
    const index = f.unlinked ? connectionIndex(current) : null;
    if (index) {
        for (const n of index.independent)
            if (matches(n))
                rows.push({ entities: [n.ref] });
    }
    else {
        for (const edge of edges.values()) {
            const refs = [edge.from, edge.to];
            if (edge.hint !== !!f.mentions || !refs.some((ref) => focus.has(ref)))
                continue;
            for (const row of edge.current) {
                if (f.labels && !f.labels.includes(row.label))
                    continue;
                const neighbors = [];
                if (focus.has(row.from) && f.direction !== 'in')
                    neighbors.push(row.to);
                if (focus.has(row.to) && f.direction !== 'out')
                    neighbors.push(row.from);
                const entities = neighbors.filter((ref) => matches(nodes.get(ref), row));
                if (entities.length)
                    rows.push({ entities, row });
            }
        }
        rows.sort((a, b) => b.row.at - a.row.at);
    }
    const directTotal = rows.length;
    if (f.followKinds && directTotal) {
        const requested = new Set(f.followKinds);
        const nearby = new Set(rows.flatMap((r) => r.entities));
        const extra = [];
        for (const edge of edges.values()) {
            if (edge.hint || focus.has(edge.from) || focus.has(edge.to))
                continue;
            const { from, to } = edge;
            const via = nearby.has(from) && requested.has(kindOf(to))
                ? from
                : nearby.has(to) && requested.has(kindOf(from))
                    ? to
                    : undefined;
            if (!via)
                continue;
            for (const row of edge.current)
                extra.push({ via, row, entities: [from, to] });
        }
        extra.sort((a, b) => b.row.at - a.row.at);
        for (const r of extra)
            rows.push(r);
    }
    const mismatches = rows.filter((r) => r.row?.verify).length;
    const info = {
        ...stamp,
        at,
        scope: 'author',
        mode: f.unlinked ? 'unlinked' : f.mentions ? 'mentions' : 'current',
        focus: [...focus].map((ref) => ({
            ref,
            name: nodes.get(ref).name,
            ...stateSummary(nodes.get(ref), f.fields),
            ...(ref.startsWith('character:') && { position: current.state.get('位置/' + ref.slice(10))?.value }),
            ...(ref.startsWith('object:') && { holder: current.state.get('持有/' + ref.slice(7))?.value })
        })),
        total: rows.length,
        ...(f.followKinds && {
            directTotal,
            followTotal: rows.length - directTotal,
            note: 'hop 2 为相邻档案的联系，via 是中间对象。不可据此认定起点与终点有直接关系。'
        }),
        ...(f.mentions && { warning: '文字提及仅供核对，方向和关系均未确认。' }),
        ...(mismatches && {
            mismatches,
            warning: '标有 verify 的手录关系与推演结果不符。行动以 verify 中的实际状态为准，请核对后再改设定。'
        }),
        ...(index && { withMentions: rows.filter((x) => index.hints.has(x.entities[0])).length })
    };
    const entities = new Map();
    const relations = [];
    let next = f.offset;
    let used = size({ ...info, entities: [], relations: [], nextOffset: null }) + 32;
    const limit = f.limit ?? (f.followKinds ? 40 : 32);
    for (const { entities: refs, row, via } of rows.slice(f.offset, f.offset + limit)) {
        const extras = refs
            .filter((ref) => !entities.has(ref))
            .map((ref) => ({
            ...card(nodes.get(ref), f.fields),
            ...(index && { mentions: index.hints.get(ref)?.length ?? 0 })
        }));
        const record = row && evidence(row, via);
        used += extras.reduce((sum, n) => sum + size(n) + 1, 0) + (record ? size(record) + 1 : 0);
        if (used > relatedLimit)
            break;
        for (const n of extras)
            entities.set(n.ref, n);
        if (record)
            relations.push(record);
        next++;
    }
    const nextOffset = next < rows.length ? next : null;
    const result = { ...info, entities: [...entities.values()], relations, nextOffset };
    if (nextOffset === f.offset || size(result) > relatedLimit)
        throw Error('单条超出关联摘要预算，请减少 related 或用 fields:[] 只看引用。');
    return result;
}
// A small index into the most recent scene. Counts are distinct neighbors;
// samples are deliberately incomplete and never include text suggestions.
export function relationPreviews(view, focus, at = view.through) {
    if (!focus.length)
        return [];
    const { edges } = frame(network(view, false), at, false);
    const selected = new Set(focus);
    const byRef = new Map(focus.map((ref) => [ref, []]));
    for (const edge of edges.values()) {
        const row = edge.current.reduce((best, r) => (r.fact && !best.fact) || (!!r.fact === !!best.fact && r.at > best.at) ? r : best);
        byRef.get(edge.from)?.push({ ref: edge.to, row });
        byRef.get(edge.to)?.push({ ref: edge.from, row });
    }
    return [...byRef].flatMap(([ref, contacts]) => {
        if (!contacts.length)
            return [];
        const counts = {};
        for (const other of contacts) {
            const kind = kindOf(other.ref);
            counts[kind] = (counts[kind] ?? 0) + 1;
        }
        const sample = contacts
            .sort((a, b) => Number(!!b.row.fact) - Number(!!a.row.fact) ||
            Number(selected.has(b.ref)) - Number(selected.has(a.ref)) ||
            b.row.at - a.row.at)
            .slice(0, 2)
            .map(({ ref: other, row }) => ({
            ref: other,
            direction: row.from === ref ? 'out' : 'in',
            label: clip(row.label, 28),
            at: row.at,
            layer: row.layer,
            ...(row.verify && { verify: row.verify })
        }));
        return [{ ref, counts, sample }];
    });
}
// Most author reads go directly to a passage or full dossiers. Keep these
// entry points useful even when the author has skipped the general brief.
// Reserve room for counts before adding any sample, and never clip an ID.
export function contextContacts(registry, view, focus, at = view.through) {
    const refs = focus.filter((ref) => entityRef.test(ref));
    if (!refs.length || !registry.forView(view, at).some((d) => d.id === 'characters'))
        return {};
    const contacts = relationPreviews(view, refs, at);
    if (!contacts.length)
        return {};
    const connections = [];
    let budget = 640 - size([]);
    for (const { ref, counts } of contacts) {
        const summary = { ref, counts, sample: [] };
        const length = size(summary) + 1;
        if (length > budget)
            continue;
        connections.push(summary);
        budget -= length;
    }
    const samples = new Map(contacts.map((r) => [r.ref, r.sample]));
    for (const row of connections) {
        const first = samples.get(row.ref)[0];
        const length = size(first);
        if (length > budget)
            continue;
        row.sample.push(first);
        budget -= length;
    }
    const omitted = contacts.length - connections.length;
    return { connections, ...(omitted && { omittedConnections: omitted }) };
}
// Offer a review route only for changed dossiers or new scene evidence. A
// deliberately isolated entry does not block drafting or require a reply.
export function unlinkedClues(view, edited, scenes, passages) {
    if (!edited.size && !scenes.size && !passages.size)
        return;
    const { independent, hints } = connectionIndex(frame(network(view), view.through, true));
    const candidates = independent.filter(({ ref }) => {
        const pairs = hints.get(ref);
        if (!pairs)
            return false;
        if (edited.has(ref))
            return true;
        return pairs.some((pair) => pair.history.some((r) => (r.event && scenes.has(r.event)) || (r.passage && passages.has(r.passage))));
    });
    if (!candidates.length)
        return;
    return {
        total: candidates.length,
        refs: candidates.slice(0, 5).map(({ ref }) => ref),
        hint: '可用 world_read({draft,related:refs,mentions:true}) 核对线索，也可保留独立设定。'
    };
}
