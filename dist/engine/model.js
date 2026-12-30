export function tick(n) {
    if (!Number.isSafeInteger(n) || n < 0)
        throw Error('Invalid tick ' + n);
    return n;
}
export function disclose(f) {
    const { title, detail, track, relation } = f;
    return {
        title,
        detail,
        track,
        ...(relation ? { relation: [...relation] } : {})
    };
}
