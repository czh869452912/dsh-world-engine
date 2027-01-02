import { defaults } from '../plugins/index.js';
import { z } from 'zod';
import { graph } from './graph.js';
import { assertCharacterRefs, characterGraph } from './characterGraph.js';
import { beliefs } from '../engine/index.js';
import { isEntityKind, pendingFields } from '../project/dossier.js';
const ref = z.string().min(1).max(1200);
export const filters = z
    .object({
    query: z.string().max(400).optional(),
    type: z.string().optional(),
    types: z.array(ref).min(1).max(32).optional(),
    refs: z.array(ref).min(1).max(200).optional(),
    actor: z.string().trim().min(1).max(200).optional(),
    fields: z.array(ref).min(1).max(24).optional(),
    where: z
        .record(ref, z.union([z.string().max(1200), z.number().finite(), z.boolean()]))
        .refine((v) => Object.keys(v).length <= 16, '最多 16 个字段条件')
        .optional(),
    start: z.number().int().nonnegative().optional(),
    end: z.number().int().nonnegative().optional(),
    sort: z.enum(['relevance', 'time', 'title', 'ref']).default('relevance'),
    order: z.enum(['asc', 'desc']).default('asc'),
    state: z.string().optional(),
    at: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().default(0),
    limit: z.number().int().min(1).max(20).default(8),
    from: ref.optional(),
    to: ref.optional(),
    edges: z.array(ref).optional(),
    direction: z.enum(['in', 'out', 'both']).default('both'),
    depth: z.number().int().min(1).max(6).default(1),
    belief: z
        .object({
        key: ref,
        state: z.enum(['unknown', 'believed', 'mistaken', 'correct']),
        value: z.union([z.string(), z.number(), z.boolean()]).optional()
    })
        .strict()
        .optional()
})
    .strict();
function field(data, name) {
    // Own properties only, including custom profile fields containing dots.
    if (data && typeof data === 'object' && Object.hasOwn(data, name))
        return data[name];
    if (name.startsWith('profile.')) {
        const profile = field(data, 'profile');
        const requested = name.slice('profile.'.length);
        const series = field(data, 'state');
        const key = (Array.isArray(series) &&
            series.find((s) => Array.isArray(s?.aliases) && s.aliases.includes(requested))?.field) ||
            requested;
        if (profile && typeof profile === 'object' && Object.hasOwn(profile, key))
            return profile[key];
    }
    for (const part of name.split('.')) {
        if (!data || typeof data !== 'object' || !Object.hasOwn(data, part))
            return undefined;
        data = data[part];
    }
    return data;
}
// Author dossier filters and projections accept the same short names.
function selectedField(data, key, dossier) {
    const value = field(data, key);
    return dossier && value === undefined && !key.startsWith('profile.') ? field(data, 'profile.' + key) : value;
}
function pick(data, names, dossier = false) {
    return Object.fromEntries(names.flatMap((key) => {
        const value = selectedField(data, key, dossier);
        return value === undefined ? [] : [[key, value]];
    }));
}
function brief(n) {
    return {
        ref: n.ref,
        title: n.title,
        type: n.type,
        state: n.state,
        at: n.at,
        summary: n.summary.slice(0, 160)
    };
}
export function query(view, input, registry = defaults, includeTypes = false, dossiers, prior) {
    const f = filters.parse(input);
    if (f.actor && (f.from || f.to || f.belief || f.edges || dossiers))
        throw Error('人物查询仅含已收到的消息、感知和认知。关系路径与对照事实的 belief 筛选仅供作者使用。');
    if (f.start !== undefined && f.end !== undefined && f.start > f.end)
        throw Error('start 不能晚于 end');
    const project = (v, at) => f.actor ? characterGraph(v, f.actor, at) : graph(v, at, registry);
    const g = project(view, f.at);
    const { nodes } = g;
    const delta = new Map();
    if (prior) {
        const previous = project(prior, f.at === undefined ? undefined : Math.min(prior.through, f.at));
        for (const [ref, node] of nodes) {
            const old = previous.nodes.get(ref);
            if (!old)
                delta.set(ref, 'added');
            else if (JSON.stringify(node) !== JSON.stringify(old))
                delta.set(ref, 'modified');
        }
        for (const [ref, node] of previous.nodes)
            if (!nodes.has(ref)) {
                delta.set(ref, 'removed');
                nodes.set(ref, node);
            }
    }
    return select(view, g, f, includeTypes, dossiers, prior && delta);
}
function select(view, { nodes, links, at }, f, includeTypes = false, dossiers, delta) {
    const paths = new Map();
    let truncated = false;
    if (f.to && !f.from)
        throw Error('路径需要 from');
    if (f.from) {
        if (!nodes.has(f.from) || (f.to && !nodes.has(f.to)))
            throw Error('找不到节点，请搜索确认引用');
        paths.set(f.from, []);
        for (const [here, path] of paths) {
            if (path.length >= f.depth || paths.has(f.to ?? ''))
                break;
            for (const edge of links.get(here) ?? []) {
                if (f.edges && !f.edges.includes(edge.kind))
                    continue;
                if ((f.direction === 'out' && here !== edge.from) || (f.direction === 'in' && here !== edge.to))
                    continue;
                const next = here === edge.from ? edge.to : edge.from;
                if (paths.has(next))
                    continue;
                paths.set(next, [...path, edge]);
                if (paths.size >= 2000) {
                    truncated = true;
                    break;
                }
            }
            if (truncated)
                break;
        }
        paths.delete(f.from);
    }
    const q = f.query?.trim().toLowerCase() ?? '';
    const selected = f.refs && new Set(f.refs);
    const conditions = Object.entries(f.where ?? {});
    const rows = [];
    let incomplete = 0;
    for (const n of nodes.values()) {
        if ((dossiers && !isEntityKind(n.type)) ||
            (f.from && !paths.has(n.ref)) ||
            (f.to && f.to !== n.ref) ||
            (f.type && n.type !== f.type) ||
            (f.types && !f.types.includes(n.type)) ||
            (selected && !selected.has(n.ref)) ||
            (delta && !delta.has(n.ref)) ||
            (f.start !== undefined && (n.at === undefined || n.at < f.start)) ||
            (f.end !== undefined && (n.at === undefined || n.at > f.end)) ||
            conditions.some(([key, value]) => {
                const actual = selectedField(n.data, key, f.actor === undefined && isEntityKind(n.type));
                return Array.isArray(actual) ? !actual.includes(value) : actual !== value;
            }) ||
            (f.state && n.state !== f.state))
            continue;
        const b = f.belief;
        if (b) {
            if (n.type !== 'character')
                continue;
            const evidence = beliefs(view.events, n.ref.slice(10), at).get(b.key);
            const fact = nodes.get('fact:' + b.key)?.data;
            if (b.state === 'unknown'
                ? !!evidence
                : !evidence ||
                    (b.value !== undefined && evidence.value !== b.value) ||
                    (b.state === 'correct' && (!fact || evidence.value !== fact.value)) ||
                    (b.state === 'mistaken' && (!fact || evidence.value === fact.value)))
                continue;
        }
        const name = n.title.toLowerCase(), text = n.summary.toLowerCase();
        const aliases = n.data?.aliases;
        const matchedAlias = q && Array.isArray(aliases)
            ? aliases.find((a) => typeof a === 'string' && a.toLowerCase() === q)
            : undefined;
        const ref = n.ref.toLowerCase();
        const rank = !q || name === q || ref === q || ref.slice(ref.indexOf(':') + 1) === q || matchedAlias
            ? 0
            : name.includes(q) || ref.includes(q)
                ? 1
                : text.includes(q)
                    ? 2
                    : JSON.stringify(n.data).toLowerCase().includes(q)
                        ? 3
                        : 4;
        if (rank >= 4)
            continue;
        if (dossiers && isEntityKind(n.type)) {
            const pending = pendingFields(n.type, n.data?.profile);
            if (pending.length)
                incomplete++;
            else if (dossiers === 'incomplete')
                continue;
        }
        rows.push({ n, rank, matchedAlias, path: paths.get(n.ref) });
    }
    const direction = f.order === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
        if (f.sort === 'relevance')
            return direction * (a.rank - b.rank || (a.path?.length ?? 0) - (b.path?.length ?? 0));
        if (f.sort === 'time' && (a.n.at === undefined) !== (b.n.at === undefined))
            return a.n.at === undefined ? 1 : -1;
        const left = f.sort === 'time' ? (a.n.at ?? 0) : a.n[f.sort];
        const right = f.sort === 'time' ? (b.n.at ?? 0) : b.n[f.sort];
        return (direction *
            (left === right ? (a.n.ref === b.n.ref ? 0 : a.n.ref < b.n.ref ? -1 : 1) : left < right ? -1 : 1));
    });
    const results = rows.slice(f.offset, f.offset + f.limit).map(({ n, rank, matchedAlias, path }) => {
        const i = rank === 2 ? Math.max(0, n.summary.toLowerCase().indexOf(q) - 40) : 0;
        const data = f.fields && pick(n.data, f.fields, f.actor === undefined && isEntityKind(n.type));
        const json = data && JSON.stringify(data);
        return {
            ...brief(n),
            ...(delta && { change: delta.get(n.ref) }),
            ...(data && (json && json.length > 1000 ? { preview: json.slice(0, 1000), partial: true } : { data })),
            summary: n.summary.slice(i, i + 160),
            match: q ? ['exact', 'name', 'text', 'field'][rank] : undefined,
            ...(matchedAlias && { matchedAlias }),
            path
        };
    });
    return {
        at,
        total: rows.length,
        ...(dossiers && { incomplete }),
        ...(includeTypes && { types: [...new Set([...nodes.values()].map((n) => n.type))].sort() }),
        results,
        truncated,
        nextOffset: f.offset + results.length < rows.length ? f.offset + results.length : null
    };
}
// Select from the same projected graph as the detail, before edge pagination.
// A historical link is not evidence of a currently effective relationship.
function neighbors(view, g, from, types) {
    const input = { from, types, at: g.at, sort: 'time', order: 'desc', limit: 4 };
    const { total, results, nextOffset, truncated } = select(view, g, filters.parse(input));
    return {
        total,
        results,
        truncated,
        ...(nextOffset !== null && { nextQuery: { ...input, offset: nextOffset } })
    };
}
export function readNodes(view, refs, at, offset = 0, fields, registry = defaults, edgeOffset = 0, actor, include) {
    z.array(ref).min(1).max(8, 'refs 一次最多 8 项，请分批查询并保留原版本和筛选条件。').parse(refs);
    z.number().int().nonnegative().parse(offset);
    z.number().int().nonnegative().parse(edgeOffset);
    if (actor !== undefined) {
        if (include?.length)
            throw Error('关联摘要仅供作者查看');
        z.string().trim().min(1).max(200).parse(actor);
        assertCharacterRefs(refs);
    }
    const g = actor === undefined ? graph(view, at, registry) : characterGraph(view, actor.trim(), at);
    return refs.map((key) => {
        const n = g.nodes.get(key);
        if (!n)
            return { ref: key, missing: true };
        const data = fields ? pick(n.data, fields, actor === undefined && isEntityKind(n.type)) : n.data;
        const json = JSON.stringify(data), edges = g.links.get(key) ?? [];
        return {
            ...brief(n),
            ...(include?.length && { neighbors: neighbors(view, g, key, include) }),
            ...(json.length > 2400
                ? {
                    json: json.slice(offset, offset + 2400),
                    nextOffset: offset + 2400 < json.length ? offset + 2400 : null
                }
                : { data }),
            edges: edges.slice(edgeOffset, edgeOffset + 8),
            ...(edgeOffset + 8 < edges.length && { nextEdgeOffset: edgeOffset + 8 }),
            degree: edges.length
        };
    });
}
