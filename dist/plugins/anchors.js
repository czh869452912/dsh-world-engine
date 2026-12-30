import { z } from 'zod';
import { storyAnchor } from '../project/model.js';
import { assessAnchors, conditionLabel } from '../project/anchors.js';
import { operation } from '../services/registry.js';
import { put, byId, removeById } from './shared.js';
export const anchors = {
    id: 'anchors',
    nodes: ['anchor'],
    appliesTo: (v) => !!v.project.storyAnchors?.length,
    commands: {
        'anchor.put': operation(z.object({ op: z.literal('anchor.put'), item: storyAnchor }).strict(), 'anchor.put(item:{id,title,strength?:guided|locked|preferred|exploratory,after?:成功事件ID,condition})。condition 为 {kind:event,before,from?,event?,actor?,sets?,forbid?}（不含 before），或 {kind:fact|belief,key,equals,at,actor?}（belief 必填 actor）。只检查结果，不生成行动。', (p, c) => put((p.storyAnchors ??= []), c.item, byId))
    },
    removals: { anchor: (p, id) => removeById(p.storyAnchors ?? [], id) },
    graph(v, at, { add, edge }) {
        assessAnchors(v, at).forEach((report, i) => {
            const a = v.project.storyAnchors[i];
            const ref = add('anchor', a.id, a.title, { ...a, report }, conditionLabel(a), report.when, report.state);
            if (report.evidence)
                edge('event:' + report.evidence, ref, 'evidence', report.evidence);
        });
    },
    context: ({ view }) => {
        const risk = assessAnchors(view).filter((r) => r.strength !== 'exploratory' &&
            (r.state === 'unknown' || r.state === 'violated' || (r.remaining !== undefined && r.remaining <= 2)));
        return risk.length
            ? [
                {
                    priority: 85,
                    text: '有 ' + risk.length + ' 个故事锚点即将到期或需复核。用 world_query 查 anchor。'
                }
            ]
            : [];
    }
};
