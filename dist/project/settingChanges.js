import { assetId } from './model.js';
import { affiliation, orderedProfile, templates } from './dossier.js';
import { localUri } from './media.js';
import { changes } from './changes.js';
import { conditionLabel } from './anchors.js';
import { memberships } from '../plugins/society.js';
function profileChanges(old, next) {
    return [...new Set([...Object.keys(next ?? {}), ...Object.keys(old ?? {})])]
        .filter((key) => next?.[key] !== old?.[key])
        .map((key) => ({ key, before: old?.[key], after: next?.[key] }));
}
const facts = (values) => Object.entries(values)
    .map(([key, value]) => key + '为' + String(value))
    .join('，');
// Project author-facing differences only. Avoid sending either whole project
// to each historic turn in a long conversation.
function settings(p) {
    const rows = [];
    const add = (type, id, title, detail) => rows.push({ id, type, title, detail });
    for (const e of p.entities ?? []) {
        const alias = e.aliases?.length ? '又名' + e.aliases.join('、') : '';
        rows.push({
            type: templates[e.kind].title,
            id: e.kind + ':' + e.id,
            title: e.name,
            detail: [alias, e.summary].filter(Boolean).join(' · '),
            profile: orderedProfile(e.profile)
        });
    }
    for (const b of p.stateBindings ?? [])
        add('动态字段', 'state:' + JSON.stringify([b.ref, b.attribute]), b.ref + ' · ' + b.field, [
            '事实 ' + b.key,
            b.ordered && '有序',
            b.aliases?.length && '别名 ' + b.aliases.join('、'),
            b.archived && '收存旧资料 ' + facts(b.archived)
        ]
            .filter(Boolean)
            .join(' · '));
    for (const r of p.relations ?? [])
        rows.push({
            id: 'relation:' + r.id,
            type: '关系',
            title: '',
            pair: [r.from, r.to],
            detail: (r.ended ? '解除 · ' : '') +
                (affiliation(r) ? '隶属 · ' : r.membership === false ? '一般联系 · ' : '') +
                r.label +
                (r.event ? ' · 依据 ' + r.event : ' · 初始设定')
        });
    for (const [key, values] of Object.entries(p.domains))
        add('属性', 'domain:' + key, key, values.join(' / '));
    for (const g of p.goals)
        add('目标', 'goal:' + g.id, g.actor, facts(g.target) + ' · 期限 T' + g.until);
    for (const r of p.rules)
        add('规则', 'rule:' + r.id, r.fragment?.title || r.id, r.actor + ' · ' + (facts(r.needs) || '无前提') + ' → ' + facts(r.sets));
    for (const a of p.storyAnchors ?? [])
        add('锚点', 'anchor:' + a.id, a.title, conditionLabel(a));
    for (const f of memberships(p))
        for (const m of f.members)
            add('任职', 'member:' + JSON.stringify([f.id, m.actor]), m.actor + ' → ' + f.id, m.role + ' · T' + m.at + (m.until < 1000000 ? ' 至 T' + m.until : ' 起'));
    p.assets.forEach((a, i) => rows.push({
        type: '素材',
        id: 'asset:' + assetId(a, i),
        title: a.name,
        uri: a.uri,
        detail: [
            a.kind,
            a.target,
            ...(a.links ?? []).map((l) => l.kind + ':' + l.id + (l.version ? '@' + l.version : '')),
            a.credit,
            localUri.test(a.uri) ? '本地素材 v' + (a.revision ?? 1) : '外部引用'
        ]
            .filter(Boolean)
            .join(' · ')
    }));
    return rows;
}
export function settingChanges(before, after) {
    // Compare stable references first. A rename need not rewrite every edge.
    const names = new Map([...(before.entities ?? []), ...(after.entities ?? [])].map((e) => [e.kind + ':' + e.id, e.name]));
    const pairName = (pair) => pair.map((ref) => names.get(ref) ?? ref).join(' → ');
    const rows = changes(settings(before), settings(after)).map(({ before, after }) => {
        const { profile, uri, pair, ...row } = (after ?? before);
        const replaced = !!before && !!after && uri !== before.uri;
        if (pair)
            row.title = pairName(pair);
        if (replaced)
            row.detail += ' · 已更换引用';
        return {
            ...row,
            ...((profile || before?.profile) && { fields: profileChanges(before?.profile, after?.profile) }),
            change: !before ? '新增' : !after ? '移除' : '改写',
            previous: before &&
                after &&
                (pair || replaced || before.title !== after.title || before.detail !== after.detail)
                ? [before.pair ? pairName(before.pair) : before.title, before.detail].filter(Boolean).join(' · ')
                : undefined
        };
    });
    // A deleted future definition has neither an outcome nor a new plan.
    const actions = new Map(after.actions.map((a) => [a.id, a]));
    for (const a of before.actions) {
        const current = actions.get(a.id);
        if (!current && a.at > before.horizon) {
            rows.push({
                id: 'action:' + a.id,
                type: '未来安排',
                title: a.fragment?.title ?? a.id,
                detail: 'T' + a.at + (a.actor ? ' · ' + a.actor : ''),
                change: '移除',
                previous: undefined
            });
        }
        const r = a.fragment?.relation;
        if (current && a.fragment?.origin && !current.fragment?.origin)
            rows.push({
                id: 'origin:' + a.id,
                type: '场景关联',
                title: a.fragment.title,
                detail: a.id + ' → ' + a.fragment.origin,
                change: '移除',
                previous: undefined
            });
        if (current && r && !current.fragment?.relation)
            rows.push({
                id: 'action:' + a.id,
                type: '场景关系',
                title: r[0] + ' → ' + r[1],
                detail: r[2] + ' · ' + (a.fragment?.title ?? a.id),
                change: '移除',
                previous: undefined
            });
    }
    return rows;
}
