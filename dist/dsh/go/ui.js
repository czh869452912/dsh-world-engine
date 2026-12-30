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
    style: { size: 'body', weight: 'semibold', color: '#06685f' }
});
// Match the Web instrument's orange title marks and numbered stations.
// Keep native text, font scaling and compact layouts. The app adjusts
// contrast against its own light and dark surfaces.
export const panelTitle = (title, station) => {
    const text = clip(title, 120);
    return {
        type: 'text',
        text,
        style: { size: station ? 'caption' : 'body', weight: 'semibold' },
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
export const note = (text, tone = 'info') => ({
    type: 'callout',
    text: clip(text, 500),
    tone,
    ...(tone === 'info' && { style: { size: 'caption' } })
});
export const stack = (title, ...children) => ({
    v: 2,
    type: 'stack',
    accent: '#a83a0a',
    style: { gap: 'S' },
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
// after a tap, with no document identifiers in the payload.
export const atlasButton = (s, label, page) => s.features.includes('canvas') &&
    button(label, s.action({ op: 'atlas', step: 'canvas', target: { kind: 'atlas', ...page } }), page.lineage ? 'fork' : 'diagram');
const visible = (item) => !!item;
// Go lays out three or more actions as a single full-width column. Keep
// direct gestures (submit, insert, open canvas, etc.) on real buttons.
export function buttons(...choices) {
    const items = choices.filter(visible);
    if (items.length <= 2)
        return { type: 'actions', items };
    const children = [];
    for (let i = 0; i < items.length; i += 2)
        children.push({ type: 'actions', items: items.slice(i, i + 2) });
    return { type: 'stack', style: { gap: 'S' }, children };
}
// Secondary one-tap actions can open a canvas or fill the composer, so
// they require a direct gesture. Use the same icon and chevron rows as
// the launcher, reserving full-width action buttons for explicit commits.
export function shortcuts(s, ...choices) {
    const items = choices.filter(visible);
    if (s.navigation !== 'chips')
        return buttons(...items);
    return list(items.map(({ label, action, icon }) => row(label, undefined, action, icon ?? 'document', icon === 'quote' ? '仅填入' : action.id === 'show-atlas' ? '画布' : undefined)));
}
// Chips have independent outlines, content width and a 40 dp face inside
// a 48 dp touch target. Older Go builds may only offer segmented controls.
export function routes(s, key, label, ...choices) {
    const items = choices.filter(visible);
    // Go merges a single chip with the whole group in the accessibility
    // tree, but only the small visible chip actually responds. A chevron row
    // makes the icon, verb, metadata and full hit area one native action.
    if (s.navigation === 'chips' && items.length === 1 && Array.from(items[0].label).length <= 8) {
        const item = items[0];
        // Long page counts can squeeze the only action down to an ellipsis.
        if (key === 'pages' || key === 'prose')
            return list([row(item.label, label, item.action, 'book')]);
        const hint = Array.from(label).length <= 4 && Array.from(item.label).length <= 5 ? label : undefined;
        return list([row(item.label, undefined, item.action, item.icon ?? 'document', hint)]);
    }
    if (!s.navigation || !s.bindRoutes || items.length < 2)
        return buttons(...items);
    const options = items.map(({ label, action }) => ({ label, value: action.args.ticket }));
    return {
        type: s.navigation,
        label: clip(label, 120),
        bind: s.bindRoutes(key, options.map((option) => option.value)),
        onChange: { id: 'navigate' },
        options
    };
}
export function disclosure(s, label, ...blocks) {
    const children = blocks.filter(Boolean);
    return s.fold ? { type: 'collapsible', label, children } : { type: 'stack', style: { gap: 'S' }, children };
}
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
    return stack(title, !s.bindRoutes && panelTitle(title), routes(s, 'top', s.navigation === 'chips' ? '///  ' + title : title, button('返回', s.action({ op: 'back' }), 'reply'), button('创作台', s.goto(home), 'home'), s.navigation === 'chips' &&
        !!s.book &&
        title !== '功能索引' &&
        button('功能索引', s.goto({ kind: 'directory' }), 'search')), s.atlasOpen && caption('关闭面板即可回到图谱。'), ...children);
}
export function pages(s, page, rows, render, empty, size = 8) {
    if (!rows.length)
        return [note(empty)];
    const start = Math.min(page.offset ?? 0, Math.floor((rows.length - 1) / size) * size);
    const end = Math.min(rows.length, start + size);
    const range = start + 1 + ' – ' + end + '　共 ' + rows.length + ' 项';
    const last = Math.floor((rows.length - 1) / size) * size;
    const to = (offset) => s.goto({ ...page, offset });
    return [
        rows.length > size && s.navigation !== 'chips' && caption(range),
        list(rows.slice(start, end).map((item, i) => render(item, start + i))),
        rows.length > size &&
            (s.navigation
                ? routes(s, 'pages', range, start > size && button('首页', to(0)), start > 0 && button('上一页', to(start - size)), end < rows.length && button('下一页', to(end)), end < last && button('末页', to(last)))
                : buttons(start > 0 && button('上一页', to(start - size)), end < rows.length && button('下一页', to(end))))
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
    const range = '第 ' + (part + 1) + ' / ' + count + ' 页';
    return [
        count > 1 && s.navigation !== 'chips' && caption(range),
        paragraph(chars.slice(part * size, (part + 1) * size).join('')),
        count > 1 &&
            routes(s, 'prose', range, part > 0 && button('上一页', s.goto({ ...page, part: part - 1 })), part + 1 < count && button('下一页', s.goto({ ...page, part: part + 1 })))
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
            routes(s, 'chunk', '分段编辑', index > 0 && button('上一部分', move(index - 1)), index + 1 < total && button('下一部分', move(index + 1)))
        ];
}
