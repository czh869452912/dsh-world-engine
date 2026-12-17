import { z } from 'zod';
import { attitudes, reportBeliefs, received, snapshot } from '../engine/index.js';
import { condition } from '../services/registry.js';
import { id } from '../project/model.js';
// Only the author can compare private beliefs with objective facts.
export function perspectives(view, at = view.through) {
    const facts = snapshot({ ...view, world: view.project.world, branch: view.project.branch }, at);
    const actors = new Map();
    for (const event of view.events)
        for (const message of event.messages) {
            const delivered = event.at + (message.delay ?? 0);
            if (delivered > at || (!message.believes && !message.memory?.attitude))
                continue;
            if (!actors.has(message.to))
                actors.set(message.to, []);
            actors.get(message.to).push({ delivered, message, source: event.id });
        }
    const gaps = [];
    const relations = [];
    for (const [actor, reports] of actors) {
        reports.sort((a, b) => a.delivered - b.delivered);
        for (const row of attitudes(reports))
            relations.push({ actor, ...row });
        for (const [key, info] of reportBeliefs(reports)) {
            const fact = facts.get(key);
            if (fact && fact.value !== info.value)
                gaps.push({
                    actor,
                    key,
                    belief: info.value,
                    truth: fact.value,
                    source: info.source,
                    basis: fact.source
                });
        }
    }
    return { relations, gaps };
}
export const perspectivesDomain = {
    id: 'perspectives',
    nodes: ['attitude', 'gap'],
    appliesTo: (v, at) => v.events.some((e) => e.messages.some((m) => e.at + (m.delay ?? 0) <= at && (!!m.memory?.attitude || !!m.believes))),
    graph(view, at, { add, edge }) {
        const { relations, gaps } = perspectives(view, at);
        for (const r of relations) {
            const ref = add('attitude', JSON.stringify([r.actor, r.person, r.aspect]), r.actor + ' 对 ' + r.person + ' · ' + r.aspect, r, String(r.value), r.at);
            edge(add('character', r.actor), ref, 'feels');
            edge(ref, add('character', r.person), 'toward');
            edge('event:' + r.source, ref, 'evidence', r.source);
        }
        for (const g of gaps) {
            const ref = add('gap', JSON.stringify([g.actor, g.key]), g.actor + ' · ' + g.key, g, '以为是' + String(g.belief) + '，实际是' + String(g.truth));
            edge(add('character', g.actor), ref, 'believes');
            edge('event:' + g.source, ref, 'impression', g.source);
            edge('event:' + g.basis, ref, 'reality', g.basis);
        }
    },
    checks: {
        attitude: condition(z
            .object({
            kind: z.literal('attitude'),
            actor: id,
            person: id,
            aspect: id,
            equals: z.union([z.number(), z.string(), z.boolean()])
        })
            .strict(), 'attitude(actor,person,aspect,equals) 核对定向感受或意图', (v, c) => {
            const record = attitudes(received(v.events, c.actor, v.through)).find((r) => r.person === c.person && r.aspect === c.aspect);
            return { ok: record?.value === c.equals, actual: record?.value, source: record?.source };
        })
    },
    context: ({ view }) => {
        const { gaps } = perspectives(view);
        return gaps.length
            ? [
                {
                    priority: 72,
                    text: '人物认知与事实不符 ' +
                        gaps.length +
                        ' 项。world_query 可查 gap，人物所知用 world_read(actor)。'
                }
            ]
            : [];
    },
    panels: [
        {
            id: 'gaps',
            title: '认知差异',
            placement: 'timeline',
            order: 43,
            rows: (view) => perspectives(view).gaps.map((g) => ({
                title: g.actor + ' · ' + g.key,
                detail: '以为是' + g.belief + '，实际是' + g.truth,
                ref: 'gap:' + JSON.stringify([g.actor, g.key]),
                event: g.source
            }))
        }
    ]
};
