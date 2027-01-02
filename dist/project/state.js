import { projectState } from '../knowledge/frame.js';
export { projectState, stateAt } from '../knowledge/frame.js';
import { fieldLimit, templates, unknownField } from './dossier.js';
const names = (b) => [b.field, ...(b.aliases ?? [])];
const entity = (p, ref) => p.entities?.find((e) => e.kind + ':' + e.id === ref);
const core = (e, field) => templates[e.kind].core.includes(field);
// One assignment belongs to the item or traveller. The value identifies
// the other side only when that party exists in the book.
export function assignmentSubject(key) {
    if (key.startsWith('持有/'))
        return 'object:' + key.slice(3);
    if (key.startsWith('位置/'))
        return 'character:' + key.slice(3);
}
export function assignmentEndpoint(key, value) {
    if (typeof value !== 'string' || !value)
        return;
    if (key.startsWith('持有/'))
        return value.startsWith('faction:') ? value : 'character:' + value;
    if (key.startsWith('位置/') && value !== '在途')
        return 'location:' + value;
}
// A binding describes a single source. The domain is the sole list of values,
// including its order when the author declares the scale ordered.
export function checkBindings(p) {
    if (!p.stateBindings?.length)
        return;
    const entries = new Map(p.entities?.map((e) => [e.kind + ':' + e.id, e]));
    const keys = new Set();
    const attributes = new Map();
    const used = new Set();
    const labels = new Map();
    for (const b of p.stateBindings) {
        const e = entries.get(b.ref);
        if (!e)
            throw Error('缺少绑定对象 ' + b.ref + '，请核对档案或先 state.unbind · ' + b.key);
        if (!Object.hasOwn(p.domains, b.key))
            throw Error('缺少值域 ' + b.key + '，用 state.bind 的 values 或 domain.set 定义');
        if (keys.has(b.key))
            throw Error('事实已绑定 ' + b.key + '，请共用原属性，勿重复登记');
        keys.add(b.key);
        const subject = assignmentSubject(b.key);
        if (subject && b.ref !== subject)
            throw Error('位置或持有必须绑定对应人物或物品 · ' + b.key);
        const values = p.domains[b.key];
        if (new Set(values).size !== values.length || values.includes(unknownField))
            throw Error(b.key + ' 的值域不可重复，未知时请省略初值，勿写待定');
        if (values.some((v) => typeof v === 'string' && (!v.trim() || v.trim() !== v || v.length > 800)))
            throw Error(b.key + ' 动态档案值须为 1–800 字，无首尾空格，请核对值域');
        if (core(e, b.field) && values.some((v) => typeof v !== 'string'))
            throw Error(b.key + ' 是档案核心字段，值域请使用文字');
        if (b.ordered && (values.length < 2 || values.some((v) => typeof v !== typeof values[0])))
            throw Error(b.key + ' 有序值域需至少两个同类型的值，按从低到高排列');
        const id = JSON.stringify([e.kind, b.attribute]);
        const pair = JSON.stringify([b.ref, b.attribute]);
        if (used.has(pair))
            throw Error(b.ref + ' 重复绑定 ' + b.attribute);
        used.add(pair);
        const spec = JSON.stringify([
            b.field,
            [...(b.aliases ?? [])].sort(),
            !!b.ordered,
            b.ordered ? values : undefined
        ]);
        if (attributes.has(id) && attributes.get(id) !== spec)
            throw Error('同类档案的 ' + b.attribute + ' 定义不一致，请统一字段、别名及有序值域，独立体系用不同编号');
        attributes.set(id, spec);
        const fields = names(b);
        if (new Set(fields).size !== fields.length)
            throw Error('字段与别名不能重复 · ' + b.field);
        if (Object.keys(b.archived ?? {}).some((k) => !fields.includes(k)))
            throw Error('旧档字段不属于绑定 · ' + b.field);
        for (const field of fields) {
            const label = JSON.stringify([e.kind, field]);
            if (labels.has(label) && labels.get(label) !== b.attribute)
                throw Error('动态字段或别名歧义 · ' + field + '，请使用包含体系的明确名称');
            labels.set(label, b.attribute);
            if (field !== b.field && core(e, field))
                throw Error('核心字段不能作别名，请用 field 指定 ' + field);
            if (e.profile &&
                Object.hasOwn(e.profile, field) &&
                !(core(e, field) && e.profile[field] === unknownField))
                throw Error(b.ref +
                    '「' +
                    field +
                    '」已绑定 ' +
                    b.key +
                    '，新变化写新事件，漏记才用 event.patch 的 sets 按键补原行动');
        }
    }
}
export function bindState(p, input, values) {
    const { ref, key, attribute } = input;
    const e = entity(p, ref);
    if (!e)
        throw Error('请先登记档案 ' + ref);
    if (key === '__proto__')
        throw Error('属性名无效');
    if (values) {
        if (Object.hasOwn(p.domains, key) && JSON.stringify(p.domains[key]) !== JSON.stringify(values))
            throw Error('已有值域 ' + key + '，用 refs 读取 domain:' + key + '，确认改动后用 domain.set');
        p.domains[key] = values;
    }
    const rows = (p.stateBindings ??= []);
    const template = rows.find((b) => b.ref.startsWith(e.kind + ':') && b.attribute === attribute);
    if (template) {
        input = {
            ...input,
            aliases: input.aliases ?? template.aliases,
            ordered: input.ordered ?? template.ordered
        };
        if (!values &&
            !Object.hasOwn(p.domains, key) &&
            template.ordered &&
            Object.hasOwn(p.domains, template.key))
            p.domains[key] = [...p.domains[template.key]];
    }
    const old = rows.find((b) => b.ref === ref && b.attribute === attribute);
    if (old) {
        if (old.key === key &&
            old.field === input.field &&
            !!old.ordered === !!input.ordered &&
            JSON.stringify(old.aliases ?? []) === JSON.stringify(input.aliases ?? []))
            return;
        throw Error(ref + ' 已绑定 ' + old.key + '，更换须先 state.unbind 并核对旧资料');
    }
    const archived = {};
    for (const k of names(input)) {
        if (!e.profile || !Object.hasOwn(e.profile, k))
            continue;
        archived[k] = e.profile[k];
        if (core(e, k))
            e.profile[k] = unknownField;
        else
            delete e.profile[k];
    }
    rows.push({ ...input, ...(Object.keys(archived).length && { archived }) });
}
// Only flag new static labels. Similar spelling is a reason to look again,
// never evidence that two properties describe the same thing.
export function similarFields(before, after, edited) {
    if (!edited.size)
        return;
    const prior = new Map(before.entities?.map((e) => [e.kind + ':' + e.id, e.profile]));
    const bound = new Map();
    for (const b of after.stateBindings ?? []) {
        if (!edited.has(b.ref))
            continue;
        const labels = bound.get(b.ref) ?? new Map();
        for (const name of names(b))
            labels.set(name, b.key);
        bound.set(b.ref, labels);
    }
    const normalized = (s) => s
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\s_-]+/gu, '');
    const close = (a, b) => {
        const x = normalized(a), y = normalized(b);
        if (x === y)
            return true;
        if (Math.min([...x].length, [...y].length) < 2)
            return false;
        return x.includes(y) || y.includes(x) || [...x].sort().join('') === [...y].sort().join('');
    };
    const items = [];
    for (const e of after.entities ?? []) {
        const ref = e.kind + ':' + e.id;
        if (!edited.has(ref) || !e.profile)
            continue;
        const old = prior.get(ref) ?? {};
        const known = bound.get(ref) ?? new Map();
        const fields = Object.keys(e.profile);
        const retained = fields.filter((k) => Object.hasOwn(old, k));
        const candidates = [...known.keys(), ...retained];
        for (const field of fields) {
            if (Object.hasOwn(old, field) || known.has(field) || e.profile[field] === unknownField)
                continue;
            const other = candidates.find((k) => close(k, field));
            candidates.push(field);
            if (!other)
                continue;
            items.push({ ref, field, similar: other, key: known.get(other) });
            if (items.length === 3)
                break;
        }
        if (items.length === 3)
            break;
    }
    if (items.length)
        return { items, hint: '仅列最多三组近似字段。核对是否同义或独立，勿凭名称归并。动态值查 state。' };
}
export function bindingChanges(before, after) {
    const prior = new Map(before.stateBindings?.map((b) => [b.key, b]));
    const next = new Map(after.stateBindings?.map((b) => [b.key, b]));
    const rows = [...new Set([...prior.keys(), ...next.keys()])].flatMap((key) => {
        const old = prior.get(key), current = next.get(key);
        if (JSON.stringify(old) === JSON.stringify(current))
            return [];
        const b = (current ?? old);
        return [
            {
                key,
                ref: b.ref,
                field: b.field,
                change: !current ? 'unbound' : !old ? 'bound' : 'changed',
                ...(b.archived && { legacyFields: Object.keys(b.archived) })
            }
        ];
    });
    if (!rows.length)
        return;
    return {
        total: rows.length,
        items: rows.slice(0, 6),
        next: '按 refs、at 查实际状态。legacyFields 是绑定时收存的旧资料，不作为初值，解除绑定后还原。'
    };
}
export function unbindState(p, ref, key) {
    const rows = p.stateBindings;
    const b = rows?.find((b) => b.ref === ref && b.key === key);
    if (!rows || !b)
        throw Error('找不到绑定 ' + ref + ' · ' + key);
    const e = entity(p, ref);
    if (e && b.archived) {
        e.profile = { ...e.profile, ...b.archived };
        if (Object.keys(e.profile).length > fieldLimit)
            throw Error('请先整理旧档，恢复后字段超过 ' + fieldLimit);
    }
    rows.splice(rows.indexOf(b), 1);
    if (!rows.length)
        delete p.stateBindings;
}
// Author-only. Never attach this index to a character or a reader payload.
export function stateSeries(view) {
    const groups = new Map();
    if (!view.project.stateBindings?.length)
        return groups;
    const keys = new Map();
    for (const { archived: _, ...b } of view.project.stateBindings) {
        const row = { ...b, points: [] };
        const group = groups.get(b.ref) ?? [];
        group.push(row);
        groups.set(b.ref, group);
        keys.set(b.key, row);
    }
    for (const e of view.events) {
        if (e.at > view.through)
            break;
        for (const [key, value] of Object.entries(e.sets)) {
            const points = keys.get(key)?.points;
            // Keep the beginning of each effective interval, in agreement with
            // eventChanges and the relationship timeline. Reassertions are not changes.
            if (points && points.at(-1)?.value !== value)
                points.push({ at: e.at, source: e.id, value });
        }
    }
    return groups;
}
export function stateReader(view, at = view.through) {
    const groups = stateSeries(view);
    return (e) => projectState(e, groups.get(e.kind + ':' + e.id), at);
}
