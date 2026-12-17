import { z } from 'zod';
import { schema, id } from '../project/model.js';
import { operation } from '../services/registry.js';
import { put } from './shared.js';
const fields = schema.shape;
export const assets = {
    id: 'assets',
    appliesTo: (v, at) => v.project.assets.length > 0,
    nodes: ['asset'],
    panels: [
        {
            id: 'assets',
            title: '素材',
            order: 75,
            rows: ({ project }) => project.assets.map((a) => ({
                title: a.name + ' · ' + a.kind + ' v' + (a.revision ?? 1),
                detail: [a.target, a.uri, a.credit].filter(Boolean).join(' · '),
                event: a.links?.find((l) => l.kind === 'event')?.id
            }))
        }
    ],
    context: ({ view }) => [{ priority: 10, text: `素材版本 ${view.project.assets.length}。` }],
    graph(view, at, { add, edge }) {
        const p = view.project;
        if (at === view.through) {
            p.assets.forEach((asset, i) => {
                const ref = add('asset', (asset.mediaId ?? '@' + i) + '@' + (asset.revision ?? 1), asset.name, asset);
                for (const l of asset.links ?? [])
                    edge(ref, (l.kind === 'person' ? 'character' : l.kind) + ':' + l.id, 'asset');
            });
        }
    },
    commands: {
        'asset.put': operation(z
            .object({
            op: z.literal('asset.put'),
            item: fields.assets.removeDefault().element.extend({ mediaId: id })
        })
            .strict(), 'asset.put(item:{mediaId,name,kind,target,uri,credit,links?})', (p, op) => {
            put(p.assets, op.item, (v) => JSON.stringify([v.mediaId, v.revision ?? 1]));
        })
    },
    checks: {}
};
