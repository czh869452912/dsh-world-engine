import { z } from 'zod';
import { schema, id, assetId } from '../project/model.js';
import { assetTarget } from '../project/media.js';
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
                const ref = add('asset', assetId(asset, i), asset.name, asset);
                for (const l of asset.links ?? [])
                    edge(ref, assetTarget(l), 'asset');
            });
        }
    },
    removals: {
        asset: (p, id) => {
            const index = p.assets.findIndex((a, i) => assetId(a, i) === id);
            if (index < 0)
                throw Error('未找到素材版本，请用 asset: 后的完整 mediaId@版本 ' + id);
            // Preserve old positional references when another item is removed.
            p.assets.forEach((a, i) => (a.mediaId ??= '@' + i));
            p.assets.splice(index, 1);
        }
    },
    commands: {
        'asset.unlink': operation(z
            .object({
            op: z.literal('asset.unlink'),
            id: z.string().trim().min(1).max(224),
            ref: z
                .string()
                .regex(/^(character|faction|object|location|lore|thread|passage|chapter|event|other):.+$/s)
                .max(210)
        })
            .strict(), 'asset.unlink(id,ref) 解除某素材版本到一个对象的关联，如 id:"图@1",ref:"character:甲"。保留素材及其他链接。', (p, c) => {
            const asset = p.assets.find((a, i) => assetId(a, i) === c.id);
            if (!asset?.links)
                throw Error('未找到该素材关联 ' + c.id);
            const keep = asset.links.filter((l) => assetTarget(l) !== c.ref);
            if (keep.length === asset.links.length)
                throw Error('素材未关联到 ' + c.ref);
            asset.links = keep;
        }),
        'asset.put': operation(z
            .object({
            op: z.literal('asset.put'),
            item: fields.assets.removeDefault().element.extend({ mediaId: id })
        })
            .strict(), 'asset.put(item:{mediaId,name,kind,target,uri,credit,revision?,links?}) kind 选 image/audio/video/model3d/other。用 links:[{kind:"character",id:"人物ID"}] 关联档案，支持全部六类实体。target 是用途说明。只登记作者提供的素材，不编造路径。移除指定版本用 {op:"remove",type:"asset",id:"mediaId@1"}，保留文件及其他版本。', (p, op) => {
            put(p.assets, op.item, (v) => JSON.stringify([v.mediaId, v.revision ?? 1]));
        })
    },
    checks: {}
};
