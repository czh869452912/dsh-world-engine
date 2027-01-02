// Render structured author data in the host's plain text component. Keep keys
// from optional modules, false values and array order, and paginate afterwards.
export function describe(value, labels = {}, depth = 0, name = '') {
    if (value === null || value === undefined)
        return '无';
    if (typeof value === 'boolean')
        return value ? '是' : '否';
    if (typeof value !== 'object')
        return String(value) || '（空）';
    const indent = '　'.repeat(Math.min(depth, 3));
    const array = Array.isArray(value);
    const zero = name === 'reports' || name === 'visible';
    return (Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => {
        const title = array
            ? '〔' + (Number(key) + (zero ? 0 : 1)) + '〕'
            : Object.hasOwn(labels, key)
                ? labels[key]
                : key;
        const nested = item && typeof item === 'object' && Object.keys(item).length;
        return indent + title + (nested ? '\n' : '　') + describe(item, labels, depth + 1, key);
    })
        .join('\n') || '无');
}
