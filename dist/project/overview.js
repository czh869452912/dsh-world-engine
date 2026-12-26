// Counts in the short and complete author views must agree, including
// characters known only from an event or an already delivered message.
export function participants(view) {
    const all = new Set();
    for (let i = view.events.length - 1; i >= 0; i--) {
        const e = view.events[i];
        if (e.actor)
            all.add(e.actor);
        for (const name of e.fragment?.relation?.slice(0, 2) ?? [])
            all.add(name);
        for (const m of e.messages)
            if (e.at + (m.delay ?? 0) <= view.through)
                all.add(m.to);
    }
    for (const e of view.project.entities ?? [])
        if (e.kind === 'character')
            all.add(e.id);
    return [...all];
}
export function manuscriptTotals({ project: p, review }) {
    return {
        chapters: p.passages.filter((v, i, all) => !i || (v.chapter || '正文') !== (all[i - 1].chapter || '正文'))
            .length,
        characters: p.passages.reduce((n, v) => n + Array.from(v.text).length, 0),
        open: review.promises.filter((q) => q.state !== '已回收').length
    };
}
