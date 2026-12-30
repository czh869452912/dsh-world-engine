import { createHash } from 'node:crypto';
export function lineRange(locator) {
    const m = /^L([1-9]\d*)(?:-L?([1-9]\d*))?$/.exec(locator);
    if (!m)
        return;
    const from = Number(m[1]);
    const to = Number(m[2] ?? m[1]);
    if (Number.isSafeInteger(from) && Number.isSafeInteger(to) && from <= to)
        return { from, to };
}
// Byte identity protects against checking a silently updated edition. Only
// matching text normalizes line endings. No paths, chapter model or file I/O.
export function decodeText(bytes) {
    return {
        text: new TextDecoder('utf-8', { fatal: true }).decode(bytes),
        version: 'sha256:' + createHash('sha256').update(bytes).digest('hex')
    };
}
export function quoteIndex(bytes) {
    const file = decodeText(bytes);
    const text = file.text.replace(/\r\n?/g, '\n');
    const starts = [0];
    for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1))
        starts.push(i + 1);
    if (starts.at(-1) === text.length)
        starts.pop();
    return {
        version: file.version,
        lines: starts.length,
        check(citation) {
            if (citation.version !== file.version)
                return 'version-mismatch';
            const range = lineRange(citation.locator);
            if (!range || range.to > starts.length)
                return 'invalid-locator';
            const { from, to } = range;
            if (!citation.quote)
                return 'missing-quote';
            const end = to < starts.length ? starts[to] - 1 : text.length;
            const span = text.slice(starts[from - 1], end);
            return span.includes(citation.quote.replace(/\r\n?/g, '\n')) ? 'verified' : 'quote-mismatch';
        }
    };
}
