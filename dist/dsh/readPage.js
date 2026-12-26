import { readWindow } from './readRequest.js';
// Reader controls page by complete passages, units or perceptions. Offset is
// opt-in so older clients still receive the full local projection.
export function screenPage(rows, offset) {
    const { limit } = readWindow(offset);
    const items = rows.slice(offset, offset + limit);
    return {
        items,
        page: {
            offset,
            size: items.length,
            total: rows.length,
            ...(offset && { previous: Math.max(0, offset - limit) }),
            ...(offset + limit < rows.length && { next: offset + limit })
        }
    };
}
// Page the filtered response, never the global event/step sequence. Interleave
// sections so a long list of facts cannot displace every recent perception.
// Reassemble unusually large individual rows by joining parts before JSON.parse.
export function readPage(sections, offset = 0, limit = 20) {
    const window = readWindow(offset, limit);
    const output = Object.fromEntries(Object.keys(sections).map((key) => [key, []]));
    const entries = Object.entries(sections);
    const parts = [];
    let cursor = 0, count = 0, size = 0, full = false;
    const take = (n) => {
        if (cursor++ < window.offset || full)
            return false;
        if (count >= window.limit || size + n > 11300) {
            full = true;
            return false;
        }
        count++;
        size += n;
        return true;
    };
    const length = Math.max(0, ...entries.map(([, rows]) => rows.length));
    for (let i = 0; i < length; i++) {
        for (const [key, rows] of entries) {
            if (i >= rows.length)
                continue;
            const text = JSON.stringify(rows[i]);
            if (text.length <= 11000) {
                if (take(text.length + 1))
                    output[key].push(rows[i]);
            }
            else {
                const total = Math.ceil(text.length / 4000);
                for (let j = 0; j < total; j++) {
                    const part = {
                        section: key,
                        row: i,
                        part: j,
                        count: total,
                        text: text.slice(j * 4000, j * 4000 + 4000)
                    };
                    if (take(JSON.stringify(part).length + 1))
                        parts.push(part);
                }
            }
        }
    }
    const next = offset + count;
    return {
        data: output,
        page: {
            ...(parts.length && {
                parts,
                assemble: '同 section、row 的 text 按 part 从 0 排列，集满 count 片后拼接并解析 JSON。'
            }),
            ...(offset || next < cursor
                ? { offset, omitted: Math.max(0, cursor - next), ...(next < cursor && { nextOffset: next }) }
                : {})
        }
    };
}
