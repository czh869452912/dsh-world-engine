import { assetId } from './model.js';
import { threadNames } from './threads.js';
import { entityRef } from './dossier.js';
// Only inspect structured references. Names in prose, dialogue, summaries and
// labels may be ambiguous and can never authorize an edit to another object.
export function actionLinks(a, source, link) {
    const person = (id, field) => link('character', id, source, field);
    person(a.actor, 'actor');
    if (a.duration && !a.fragment)
        link('thread', '行动', source, 'duration');
    for (const resource of a.uses ?? [])
        link('object', resource, source, 'uses');
    // Both the author atlas and observed locations infer participants from
    // position facts, including reports authored without position.put.
    function stateLinks(facts, field) {
        for (const [key, value] of Object.entries(facts ?? {})) {
            const path = field + '.' + key;
            if (key.startsWith('位置/')) {
                person(key.slice(3), path);
                if (typeof value === 'string' && value !== '在途')
                    link('location', value, source, path);
            }
            else if (key.startsWith('持有/')) {
                link('object', key.slice(3), source, path);
                if (typeof value === 'string') {
                    if (value.startsWith('faction:'))
                        link('faction', value.slice(8), source, path);
                    else
                        person(value, path);
                }
            }
        }
    }
    stateLinks(a.sets, 'sets');
    stateLinks(a.onFailure?.sets, 'onFailure.sets');
    stateLinks(a.needs, 'needs');
    stateLinks(a.expects, 'expects');
    function fragment(f, path) {
        if (!f)
            return;
        link('thread', f.track, source, path + '.track');
        if (f.relation) {
            person(f.relation[0], path + '.relation');
            person(f.relation[1], path + '.relation');
        }
    }
    fragment(a.fragment, 'fragment');
    function messages(items, prefix) {
        items?.forEach((m, i) => {
            const path = prefix + 'messages[' + i + '].';
            person(m.to, path + 'to');
            stateLinks(m.believes, path + 'believes');
            person(m.memory?.trust?.person, path + 'memory.trust.person');
            person(m.memory?.attitude?.person, path + 'memory.attitude.person');
            fragment(m.fragment, path + 'fragment');
        });
    }
    messages(a.messages, '');
    messages(a.onFailure?.messages, 'onFailure.');
}
export { entityRef };
export function removeEntity(p, ref) {
    if (!entityRef.test(ref))
        throw Error('删除实体须用完整引用，如 character:人物ID。请先用 world_query 核对 ref');
    const index = p.entities?.findIndex((e) => e.kind + ':' + e.id === ref) ?? -1;
    if (index < 0)
        throw Error('没有登记实体 ' + ref + '。派生节点请用 world_read({removal:"' + ref + '"}) 核对并修正来源');
    p.entities.splice(index, 1);
    // All directions and all changes, even ended and not-yet-effective ones.
    if (p.relations)
        p.relations = p.relations.filter((r) => r.from !== ref && r.to !== ref);
}
export function entityBlockers(p, targets, registry, original = p) {
    const blockers = [];
    const { resolve } = threadNames(original);
    const link = (kind, id, source, field) => {
        if (id === undefined)
            return;
        const ref = kind + ':' + (kind === 'thread' ? (resolve(id) ?? id) : id);
        if (targets.has(ref))
            blockers.push({ ref, source, field });
    };
    for (const b of p.stateBindings ?? [])
        if (targets.has(b.ref))
            blockers.push({ ref: b.ref, source: 'fact:' + b.key, field: 'state.bind · ' + b.field });
    for (const a of p.actions)
        actionLinks(a, 'action:' + a.id, link);
    for (const r of p.rules) {
        actionLinks(r, 'rule:' + r.id, link);
        link('character', r.trust?.person, 'rule:' + r.id, 'trust.person');
    }
    for (const g of p.goals) {
        const source = 'goal:' + g.id;
        link('character', g.actor, source, 'actor');
        link('character', g.trust?.person, source, 'trust.person');
        link('thread', g.motive?.thread, source, 'motive.thread');
    }
    for (const a of p.storyAnchors ?? []) {
        if ('actor' in a.condition)
            link('character', a.condition.actor, 'anchor:' + a.id, 'condition.actor');
        for (const track of a.tracks ?? [])
            link('thread', track, 'anchor:' + a.id, 'tracks');
    }
    p.assets.forEach((a, i) => {
        for (const l of a.links ?? [])
            link(l.kind === 'person' ? 'character' : l.kind, l.id, 'asset:' + assetId(a, i), 'links');
    });
    for (const domain of registry.domains)
        domain.entityLinks?.(p, link);
    return blockers;
}
export function removalPreview(p, ref, registry, offset = 0) {
    if (!entityRef.test(ref) || ref.length > 210)
        throw Error('请传完整实体引用，如 character:人物ID');
    if (!Number.isSafeInteger(offset) || offset < 0)
        throw Error('分页 offset 无效');
    const entity = p.entities?.find((e) => e.kind + ':' + e.id === ref);
    const available = registry.domains.some((d) => d.removals?.entity);
    const blockers = entityBlockers(p, new Set([ref]), registry);
    const relations = (p.relations ?? []).filter((r) => r.from === ref || r.to === ref);
    const rows = [
        ...blockers.map(({ source, field }) => ({ source, field, effect: '先修正引用' })),
        ...relations.map((r) => ({ source: 'relation:' + r.id, label: r.label, effect: '随实体移除' }))
    ];
    return {
        ref,
        registered: !!entity,
        ...(entity && {
            name: entity.name,
            aliases: entity.aliases?.slice(0, 6),
            summary: entity.summary?.slice(0, 160)
        }),
        ...(entity && available && { operation: { op: 'remove', type: 'entity', id: ref } }),
        ...(available && { check: { kind: 'absent', ref } }),
        blockers: blockers.length,
        relations: relations.length,
        references: rows.slice(offset, offset + 16),
        nextOffset: offset + 16 < rows.length ? offset + 16 : null,
        hint: !available
            ? '此配置未启用实体删除。'
            : !entity
                ? '无独立档案。若有派生节点，请只修正来源，不要另建同名实体。'
                : '同批处理引用，再移除档案及直接关系。正文和自由文本不变。行动可读 action:id 后用 event.put 整条替换，局部用 event.patch 或 message.remove。任职用 member.remove，素材关联用 asset.unlink。'
    };
}
// Scan action/plugin references once for the entire proposed edit. Both ends
// may be on the list, but removing the relation is a single side effect.
export function removalsPreview(p, refs, registry, offset = 0) {
    if (refs.length < 1 || refs.length > 40 || refs.some((ref) => !entityRef.test(ref) || ref.length > 210))
        throw Error('请传 1–40 个完整实体引用，如 character:人物ID');
    if (!Number.isSafeInteger(offset) || offset < 0)
        throw Error('分页 offset 无效');
    const targets = new Set(refs);
    if (targets.size !== refs.length)
        throw Error('删除预览的实体引用不可重复');
    const registered = new Set((p.entities ?? []).map((e) => e.kind + ':' + e.id));
    const counts = new Map(refs.map((ref) => [ref, { ref, registered: registered.has(ref), blockers: 0, relations: 0 }]));
    const blockers = entityBlockers(p, targets, registry);
    for (const hit of blockers)
        counts.get(hit.ref).blockers++;
    const relations = (p.relations ?? []).filter((r) => targets.has(r.from) || targets.has(r.to));
    for (const r of relations) {
        for (const ref of new Set([r.from, r.to])) {
            const row = counts.get(ref);
            if (row)
                row.relations++;
        }
    }
    const stop = offset + 16;
    const references = [
        ...blockers.slice(offset, stop).map((hit) => ({ ...hit, effect: '先修正引用' })),
        ...relations
            .slice(Math.max(0, offset - blockers.length), Math.max(0, stop - blockers.length))
            .map(({ id, from, to, label, event, ended }) => ({
            source: 'relation:' + id,
            from,
            to,
            label,
            event,
            ended,
            effect: '随实体移除'
        }))
    ];
    return {
        scope: 'author',
        targets: [...counts.values()],
        blockers: blockers.length,
        relations: relations.length,
        references,
        nextOffset: stop < blockers.length + relations.length ? stop : null,
        hint: registry.domains.some((d) => d.removals?.entity)
            ? '只移除误建档案。未登记的对象请核对来源。同批修正引用后每份用 {op:"remove",type:"entity",id:完整引用}。关系含已结束和计划中的记录，两端都删除时总数只计一次。正文和自由文本不变。'
            : '此配置未启用实体删除。'
    };
}
