// Keep exact substrings for review. Prefer a sentence break to a cut in
// dialogue, but don't lose the ending of an unusually long last sentence.
const boundary = /(?:\r?\n+|[。！？!?…]+[”’」』）】》"']*|\.(?=\s|$))\s*/gu;
export function tail(text, budget) {
    if (budget <= 0)
        return '';
    if (text.length <= budget)
        return text;
    const offset = text.length - budget;
    const raw = text.slice(offset).replace(/^[\uDC00-\uDFFF]/, '');
    const first = Math.max(0, offset - 4);
    for (const stop of text.slice(first).matchAll(boundary)) {
        const cut = first + stop.index + stop[0].length;
        if (cut >= offset && cut < text.length)
            return text.slice(cut);
    }
    return raw;
}
export function opening(text, budget) {
    if (text.length <= budget)
        return text;
    const raw = text.slice(0, budget).replace(/[\uD800-\uDBFF]$/, '');
    let end = 0;
    for (const match of text.slice(0, budget + 4).matchAll(boundary)) {
        const stop = match.index + match[0].trimEnd().length;
        if (stop > budget)
            break;
        end = stop;
    }
    return end > 0 ? text.slice(0, end) : raw;
}
// The caller has already checked the viewpoint, clocks, sources and pages.
// The two latest eligible scenes share one budget, in reading order.
export function previousScenes(eligible) {
    const latest = eligible.at(-1);
    if (!latest)
        return [];
    const other = eligible.at(-2);
    if (!other)
        return [tail(latest, 900)];
    const prior = tail(other, 280);
    const end = tail(latest, 900 - prior.length);
    return [tail(other, 900 - end.length), end].filter(Boolean);
}
