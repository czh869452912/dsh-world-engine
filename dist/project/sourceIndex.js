// Also loaded directly by the reader. Keep the planner and simulation out of this entry.
export const sourceId = (ref) => ref.slice('event:'.length);
export function beatsBySource(p) {
    const index = new Map();
    for (const beat of p.beats ?? []) {
        for (const ref of beat.sources) {
            const id = sourceId(ref);
            const group = index.get(id) ?? [];
            group.push(beat);
            index.set(id, group);
        }
    }
    return index;
}
export function describeChange(d) {
    const who = [d.actor, d.person].filter(Boolean).join('→');
    const to = d.conflict ? '说法冲突' : (d.after ?? '解除');
    return [who, d.kind === 'belief' ? '相信' : '', d.key, String(d.before ?? '未定') + ' → ' + String(to)]
        .filter(Boolean)
        .join(' ')
        .slice(0, 160);
}
