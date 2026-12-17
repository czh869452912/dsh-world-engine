// Bound the comparison matrix for long passages. Preserve exact text even in fallback.
export function redline(before, after) {
    const split = (s) => Array.from(new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(s), (v) => v.segment);
    const left = split(before), right = split(after);
    let start = 0, end = 0;
    while (start < Math.min(left.length, right.length) && left[start] === right[start])
        start++;
    while (end < Math.min(left.length, right.length) - start && left.at(-1 - end) === right.at(-1 - end))
        end++;
    const a = left.slice(start, left.length - end), b = right.slice(start, right.length - end);
    const parts = [];
    function emit(kind, text) {
        if (!text)
            return;
        const tail = parts.at(-1);
        if (tail?.kind === kind)
            tail.text += text;
        else
            parts.push({ kind, text });
    }
    emit('same', left.slice(0, start).join(''));
    if (!a.length || !b.length || a.length * b.length > 400000) {
        emit('remove', a.join(''));
        emit('add', b.join(''));
    }
    else {
        const w = b.length + 1;
        const lengths = new Uint32Array((a.length + 1) * w);
        for (let i = a.length - 1; i >= 0; i--)
            for (let j = b.length - 1; j >= 0; j--) {
                const k = i * w + j;
                lengths[k] = a[i] === b[j] ? 1 + lengths[k + w + 1] : Math.max(lengths[k + w], lengths[k + 1]);
            }
        let i = 0, j = 0;
        while (i < a.length || j < b.length) {
            const k = i * w + j;
            if (a[i] === b[j]) {
                emit('same', a[i++]);
                j++;
            }
            else if (j === b.length || (i < a.length && lengths[k + w] >= lengths[k + 1]))
                emit('remove', a[i++]);
            else
                emit('add', b[j++]);
        }
    }
    if (end)
        emit('same', left.slice(-end).join(''));
    return parts;
}
