import { assetId } from './model.js';
import { changes } from './changes.js';
import { conditionLabel } from './anchors.js';
import { memberships } from '../plugins/society.js';
const categories = {
    character: '人物',
    location: '地点',
    object: '物品',
    faction: '势力',
    thread: '故事线',
    lore: '世界观'
};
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
        add(categories[e.kind], e.kind + ':' + e.id, e.name, [alias, e.summary].filter(Boolean).join(' · '));
    }
    const names = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    for (const r of p.relations ?? [])
        add('关系', 'relation:' + r.id, (names.get(r.from) ?? r.from) + ' → ' + (names.get(r.to) ?? r.to), (r.ended ? '解除 · ' : '') + r.label + (r.event ? ' · 依据 ' + r.event : ' · 初始设定'));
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
    p.assets.forEach((a, i) => add('素材', 'asset:' + assetId(a, i), a.name, [a.target, ...(a.links ?? []).map((l) => l.kind + ':' + l.id)].filter(Boolean).join(' · ')));
    return rows;
}
export function settingChanges(before, after) {
    const rows = changes(settings(before), settings(after)).map(({ before, after }) => ({
        ...(after ?? before),
        change: !before ? '新增' : !after ? '移除' : '改写',
        previous: before && after ? [before.title, before.detail].filter(Boolean).join(' · ') : undefined
    }));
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
