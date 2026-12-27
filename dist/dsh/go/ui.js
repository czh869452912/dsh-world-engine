export function integer(raw, min, max, fallback) {
    const value = raw === '' ? fallback : Number(raw);
    if ((raw && !/^\d+$/.test(raw)) || !Number.isSafeInteger(value) || value < min || value > max)
        throw Error('请填写 ' + min + ' 至 ' + max + ' 的整数');
    return value;
}
export const toggleItem = (items, item) => items.includes(item) ? items.filter((x) => x !== item) : [...items, item];
export const pairs = (values) => Object.entries(values)
    .map(([key, value]) => key + '　' + String(value))
    .join('\n');
// Leave room for bridge envelopes and controls, even with escaped text.
// Text pages use Unicode scalars, never split a surrogate pair or drop prose.
export function clip(text, limit = 80) {
    const chars = Array.from(text.slice(0, limit * 2 + 1));
    return chars.length <= limit ? text : chars.slice(0, limit - 1).join('') + '…';
}
export const paragraph = (text) => ({ type: 'text', text });
export const caption = (text) => ({
    type: 'text',
    text: clip(text, 240),
    tone: 'muted',
    style: { size: 'caption' }
});
export const heading = (text) => ({
    type: 'text',
    text: clip(text, 120),
    style: { size: 'subtitle', weight: 'semibold', color: '#06685f' }
});
// Match the Web instrument's orange title marks and numbered stations.
// Keep native text, font scaling and compact layouts. The app adjusts
// contrast against its own light and dark surfaces.
export const panelTitle = (title, station) => {
    const text = clip(title, 120);
    return {
        type: 'text',
        text,
        style: { size: station ? 'body' : 'title', weight: 'bold' },
        spans: [
            {
                text: station ? String(station).padStart(2, '0') + '  ' : '/// ',
                mono: true,
                weight: 'bold',
                color: 'accent'
            },
            { text, weight: station ? 'semibold' : 'bold', ...(station && { color: '#06685f' }) }
        ]
    };
};
export const note = (text, tone = 'info') => ({ type: 'callout', text: clip(text, 500), tone });
export const stack = (title, ...children) => ({
    v: 2,
    type: 'stack',
    accent: '#a83a0a',
    title: clip(title),
    children: children.filter(Boolean)
});
export const list = (items) => ({ type: 'list', items });
export const row = (title, subtitle, action, icon, trailing) => ({
    title: clip(title.trim() || '未命名', 72),
    ...(subtitle && { subtitle: clip(subtitle, 96) }),
    ...(trailing && { trailing: clip(trailing, 22) }),
    ...(icon && { icon }),
    ...(action && { action })
});
export const button = (label, action, icon) => ({
    label,
    action,
    ...(icon && { icon })
});
// Descriptors stay in the navigation ticket map. A canvas is opened only
// after a native button tap, with no document identifiers in the payload.
export const atlasButton = (s, label, page) => s.features.includes('canvas') &&
    button(label, s.action({ op: 'atlas', step: 'canvas', target: { kind: 'atlas', ...page } }), page.lineage ? 'fork' : 'diagram');
export const buttons = (...items) => ({
    type: 'actions',
    items: items.filter(Boolean)
});
export const field = (bind, label, maxLength, required = false, placeholder, value) => ({
    type: 'textField',
    label,
    bind,
    maxLength,
    required,
    ...(value !== undefined && { value }),
    ...(maxLength > 100 && { multiline: true, maxLines: 5 }),
    ...(placeholder && { placeholder: clip(placeholder, 80) })
});
export const form = (submit, submitLabel, ...children) => ({
    type: 'form',
    submit,
    submitLabel,
    children
});
export const home = { kind: 'home' };
export function frame(s, title, ...children) {
    return stack(title, buttons(button('返回', s.action({ op: 'back' }), 'reply'), button('创作台', s.goto(home), 'home')), panelTitle(title), s.atlasOpen && caption('关闭面板即可回到图谱。'), ...children);
}
export function pages(s, page, rows, render, empty, size = 8) {
    if (!rows.length)
        return [note(empty)];
    const start = Math.min(page.offset ?? 0, Math.floor((rows.length - 1) / size) * size);
    const end = Math.min(rows.length, start + size);
    return [
        rows.length > size && caption(start + 1 + ' – ' + end + '　共 ' + rows.length + ' 项'),
        list(rows.slice(start, end).map((item, i) => render(item, start + i))),
        rows.length > size &&
            buttons(start > 0 && button('上一页', s.goto({ ...page, offset: start - size })), end < rows.length && button('下一页', s.goto({ ...page, offset: end })))
    ];
}
const pageSize = 1600;
export const lastPart = (page, text) => ((page.part ?? 0) + 1) * pageSize >= Array.from(text).length;
export function prose(s, page, text) {
    if (!text.trim())
        return [caption('暂无内容')];
    const chars = Array.from(text);
    const size = pageSize;
    const count = Math.ceil(chars.length / size);
    const part = Math.min(page.part ?? 0, count - 1);
    return [
        count > 1 && caption('第 ' + (part + 1) + ' / ' + count + ' 页'),
        paragraph(chars.slice(part * size, (part + 1) * size).join('')),
        count > 1 &&
            buttons(part > 0 && button('上一页', s.goto({ ...page, part: part - 1 })), part + 1 < count && button('下一页', s.goto({ ...page, part: part + 1 })))
    ];
}
export function textSlice(text, chunk = 0, width = 600) {
    const pieces = Array.from(text);
    const offset = chunk * width;
    if (offset > 0 && offset >= pieces.length)
        throw Error('选段已变化，请重新选择');
    return {
        total: Math.max(1, Math.ceil(pieces.length / width)),
        part: pieces.slice(offset, offset + width).join(''),
        start: pieces.slice(0, offset).join('').length
    };
}
export function replaceSlice(text, chunk, value, limit, width = 600) {
    const { start, part } = textSlice(text, chunk, width);
    const next = (text.slice(0, start) + value + text.slice(start + part.length)).trim();
    if (!next || next.length > limit)
        throw Error('内容须在 1 至 ' + limit + ' 个字符内');
    return next;
}
export function chunks(s, p, total) {
    const index = p.chunk ?? 0;
    const move = (chunk) => s.goto({ ...p, chunk });
    return total <= 1
        ? []
        : [
            caption('仅替换第 ' + (index + 1) + ' / ' + total + ' 部分，其他文字保留。'),
            buttons(index > 0 && button('上一部分', move(index - 1)), index + 1 < total && button('下一部分', move(index + 1)))
        ];
}
