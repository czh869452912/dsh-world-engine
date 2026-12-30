import { id } from '../project/model.js';
const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
// Only whole, directly stored titles are aliases. Never interpret a truncated
// excerpt, a fallback ID, or a title in an arbitrary nested object as a write.
const fields = new Map([
    ['entity.put', 'name'],
    ['asset.put', 'name'],
    ['entity.patch', 'name'],
    ['relation.put', 'label'],
    ['relation.batch', 'label'],
    ['relation.patch', 'changes.label']
]);
export function titleAliases(op) {
    const field = fields.get(op);
    if (field)
        return { title: field, ...(field.startsWith('changes.') && { 'changes.title': field }) };
}
function assignTitle(target, field, title, path, op) {
    const parsed = id.safeParse(title);
    if (!parsed.success || (Object.hasOwn(target, field) && id.safeParse(target[field]).data !== parsed.data)) {
        const reason = parsed.success
            ? '与 ' + fields.get(op) + ' 不一致。请核对后只填一个字段。'
            : '须为 1–200 字的非空文字。';
        throw Error(path +
            ' ' +
            reason +
            '\n' +
            JSON.stringify({
                code: 'invalid_input',
                path,
                saved: false,
                retry: 'after-correction',
                read: { capabilities: [op] }
            }));
    }
    return { ...target, [field]: parsed.data };
}
export function normalizeTitles(rows, scope = 'changes') {
    return rows.map((row, index) => {
        const op = row.op;
        if (typeof op !== 'string')
            return row;
        const field = fields.get(op);
        if (!field)
            return row;
        const path = scope + '.' + index;
        if (field.startsWith('changes.')) {
            const key = field.slice('changes.'.length);
            const changes = row.changes === undefined ? {} : row.changes;
            if (!record(changes))
                return row; // preserve malformed input for the strict operation parser
            let resolved = changes;
            if ('title' in changes) {
                const { title, ...rest } = changes;
                resolved = assignTitle(rest, key, title, path + '.changes.title', op);
            }
            if ('title' in row) {
                const { title, ...rest } = row;
                return { ...rest, changes: assignTitle(resolved, key, title, path + '.title', op) };
            }
            return resolved === changes ? row : { ...row, changes: resolved };
        }
        const wrapped = op !== 'relation.batch' && 'item' in row;
        const target = wrapped ? row.item : row;
        if (!record(target) || !Object.hasOwn(target, 'title'))
            return row;
        const { title, ...rest } = target;
        const normalized = assignTitle(rest, field, title, path + (wrapped ? '.item.title' : '.title'), op);
        return wrapped ? { ...row, item: normalized } : normalized;
    });
}
