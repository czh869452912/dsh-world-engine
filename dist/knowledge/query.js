import { defaults } from '../plugins/index.js';
import { z } from 'zod';
import { graph } from './graph.js';
import { beliefs } from '../engine/index.js';
import { isEntityKind, pendingFields } from '../project/dossier.js';
const ref = z.string().min(1).max(1200);
export const filters = z
    .object({
    query: z.string().max(400).optional(),
    type: z.string().optional(),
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
export function query(view, input, registry = defaults, includeTypes = false, dossiers) {
    const f = filters.parse(input);
    const { nodes, links, at } = graph(view, f.at, registry);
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
    const rows = [];
    let incomplete = 0;
    for (const n of nodes.values()) {
        if ((dossiers && !isEntityKind(n.type)) ||
            (f.from && !paths.has(n.ref)) ||
            (f.to && f.to !== n.ref) ||
            (f.type && n.type !== f.type) ||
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
    rows.sort((a, b) => a.rank - b.rank || (a.path?.length ?? 0) - (b.path?.length ?? 0));
    const results = rows.slice(f.offset, f.offset + f.limit).map(({ n, rank, matchedAlias, path }) => {
        const i = rank === 2 ? Math.max(0, n.summary.toLowerCase().indexOf(q) - 40) : 0;
        return {
            ...brief(n),
            summary: n.summary.slice(i, i + 160),
            match: q ? ['exact', 'name', 'text', 'field'][rank] : undefined,
            ...(matchedAlias && { matchedAlias }),
            path
        };
    });
    return {
        at,
        ...(dossiers && { total: rows.length, incomplete }),
        ...(includeTypes && { types: [...new Set([...nodes.values()].map((n) => n.type))].sort() }),
        results,
        truncated,
        nextOffset: f.offset + results.length < rows.length ? f.offset + results.length : null
    };
}
export function readNodes(view, refs, at, offset = 0, fields, registry = defaults) {
    z.array(ref).min(1).max(8).parse(refs);
    z.number().int().nonnegative().parse(offset);
    const g = graph(view, at, registry);
    return refs.map((key) => {
        const n = g.nodes.get(key);
        if (!n)
            return { ref: key, missing: true };
        const data = fields
            ? Object.fromEntries(Object.entries(n.data).filter(([key]) => fields.includes(key)))
            : n.data;
        const json = JSON.stringify(data), edges = g.links.get(key) ?? [];
        return {
            ...brief(n),
            ...(json.length > 2400
                ? {
                    json: json.slice(offset, offset + 2400),
                    nextOffset: offset + 2400 < json.length ? offset + 2400 : null
                }
                : { data }),
            edges: edges.slice(0, 8),
            degree: edges.length
        };
    });
}
