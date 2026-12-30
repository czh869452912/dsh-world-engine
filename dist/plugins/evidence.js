import { z } from 'zod';
import { claim, gate, id, storyAnchor } from '../project/model.js';
import { assessAnchors } from '../project/anchors.js';
import { manifestIssueLimit, manifestPageSize } from '../project/manifest.js';
import { assessClaims, claimLabels, claimLinks, projectRefs } from '../project/claims.js';
import { condition, operation } from '../services/registry.js';
import { byId, put, removeById } from './shared.js';
const unique = (v) => v.length === new Set(v).size;
const refs = z.array(z.string().trim().min(3).max(1208)).min(1).max(5000).refine(unique, '清单有重复引用');
const names = z.array(id).min(1).max(5000).refine(unique, '清单有重复编号');
export const evidence = {
    id: 'evidence',
    nodes: ['claim', 'gate'],
    appliesTo: (v) => !!(v.project.claims?.length || v.project.gates?.length),
    commands: {
        'gate.put': operation(z.object({ op: z.literal('gate.put'), item: gate }).strict(), 'gate.put(item:{id,title,check})。仅按作者明确要求，把已登记检查设为每个后续版本都必须满足的长期规则。单次验收用 checks。修改或移除已采纳规则须由作者单独确认。', (p, c, _, ctx) => {
            if (!ctx)
                throw Error('长期规则需要可用的检查器');
            const check = ctx.registry.parser('kind').parse(c.item.check);
            put((p.gates ??= []), { ...c.item, check }, byId);
        }),
        'claim.put': operation(z.object({ op: z.literal('claim.put'), item: claim }).strict(), 'claim.put(item:{id,text,status?:observed|reported|hypothesis|confirmed|refuted|unknown,at?,tags?,about?:["beat:b"],supports?,counters?,test?})。证据项 {source,version,locator,quote?}、{passage,version,quote} 或 {ref}。test 与锚点 condition 同形。独立于事实与人物所知。', (p, c) => put((p.claims ??= []), c.item, byId)),
        'claim.patch': operation(z
            .object({
            op: z.literal('claim.patch'),
            id,
            changes: claim
                .innerType()
                .omit({ id: true })
                .partial()
                .strict()
                .refine((v) => Object.keys(v).length > 0, '缺少修改字段')
        })
            .strict(), 'claim.patch(id,changes:{status?,text?,about?,tags?,supports?,counters?,at?,test?})。仅替换给定字段。', (p, c) => {
            const item = p.claims?.find((v) => v.id === c.id);
            if (!item)
                throw Error('未找到 claim:' + c.id);
            Object.assign(item, c.changes);
        })
    },
    removals: {
        claim: (p, id) => removeById(p.claims ?? [], id),
        gate: (p, id) => removeById(p.gates ?? [], id)
    },
    entityLinks(p, link) {
        for (const c of p.claims ?? []) {
            for (const { ref, field } of claimLinks(c)) {
                const i = ref.indexOf(':');
                link(ref.slice(0, i), ref.slice(i + 1), 'claim:' + c.id, field);
            }
            if (c.test && 'actor' in c.test)
                link('character', c.test.actor, 'claim:' + c.id, 'test.actor');
        }
    },
    checks: {
        'history.assert': condition(z.object({ kind: z.literal('history.assert'), expected: storyAnchor }).strict(), 'history.assert(expected:{id,title,condition}) 固定一项独立的锚点条件。仅 met 通过，未知、待发生、未触发均缺证。', (v, c) => {
            const [r] = assessAnchors({ ...v, project: { ...v.project, storyAnchors: [c.expected] } });
            return {
                ok: r.state === 'met',
                actual: r.state,
                end: r.end,
                evidence: r.evidence,
                when: r.when,
                ...(r.state !== 'met' && { reason: c.expected.title + ' · ' + r.state })
            };
        }),
        coverage: condition(z.object({ kind: z.literal('coverage'), refs }).strict(), 'coverage(refs:["passage:p","beat:b","claim:c"]) 核对实际登记清单。事件要求成功，正文要求非空。作品成稿用 work.delivery。', (v, c) => {
            const known = projectRefs(v.project);
            const delivered = new Set(v.events.filter((e) => e.status === 'success').map((e) => 'event:' + e.id));
            for (const p of v.project.passages)
                if (!p.text.trim())
                    known.delete('passage:' + p.id);
            const missing = c.refs.filter((r) => !(r.startsWith('event:') ? delivered : known).has(r));
            return {
                ok: !missing.length,
                expected: c.refs.length,
                actual: c.refs.length - missing.length,
                missing: missing.slice(0, manifestPageSize),
                ...(missing.length && { reason: '未交付 ' + missing.slice(0, 6).join('、') })
            };
        }),
        'claim.evidence': condition(z
            .object({ kind: z.literal('claim.evidence'), ids: names, require: z.enum(['quote', 'test', 'both']) })
            .strict(), 'claim.evidence(ids,require:quote|test|both)。quote 要求支持引文在指定正文版本逐字存在，外部出处不计。test 要求指定断言重放为 met。', (v, c) => {
            const rows = new Map(assessClaims(v).map((r) => [r.id, r]));
            const issues = c.ids.flatMap((id) => {
                const r = rows.get(id);
                const quote = r?.citations.some((s) => s.field === 'supports' && s.state === 'verified');
                const test = r?.result?.state ?? 'unknown';
                return (c.require !== 'test' && !quote) || (c.require !== 'quote' && test !== 'met')
                    ? [{ id, quote: !!quote, test, evidence: r?.result?.evidence }]
                    : [];
            });
            return {
                ok: !issues.length,
                expected: c.ids.length,
                actual: c.ids.length - issues.length,
                issues: issues.slice(0, manifestIssueLimit(c.ids.length)),
                ...(issues.length && { reason: '陈述缺证或断言未满足 · ' + issues[0].id })
            };
        })
    },
    graph(v, at, { add, edge }) {
        for (const g of v.project.gates ?? [])
            add('gate', g.id, g.title, g, g.check.kind);
        const reports = new Map(assessClaims(v, at).map((r) => [r.id, r]));
        for (const c of v.project.claims ?? []) {
            const report = reports.get(c.id);
            if (!report)
                continue;
            const ref = add('claim', c.id, c.text.slice(0, 80), { ...c, report }, c.text, c.at, c.status);
            for (const entry of claimLinks(c))
                edge(entry.ref, ref, entry.field);
            if (report.result?.evidence)
                edge('event:' + report.result.evidence, ref, 'tested');
        }
    },
    panels: [
        {
            id: 'gates',
            title: '长期规则',
            order: 47,
            placement: 'diagnostics',
            rows: (v) => (v.project.gates ?? []).map((g) => ({
                ref: 'gate:' + g.id,
                title: g.title,
                detail: g.check.kind
            }))
        },
        {
            id: 'evidence',
            title: '陈述与证据',
            order: 46,
            placement: 'diagnostics',
            rows(v) {
                const reports = new Map(assessClaims(v).map((r) => [r.id, r]));
                return (v.project.claims ?? []).map((c) => {
                    const r = reports.get(c.id);
                    const label = claimLabels[c.status];
                    return {
                        ref: 'claim:' + c.id,
                        title: label + ' · ' + c.text.slice(0, 80),
                        detail: [r?.review && '待复核', r?.result?.state, ...(c.tags ?? []), ...(c.about ?? [])]
                            .filter(Boolean)
                            .join(' · ')
                    };
                });
            }
        }
    ]
};
