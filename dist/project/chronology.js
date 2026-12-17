// An author-side hint, not a semantic verdict. Match a substantial literal
// quotation, only for an actor whose own scene predates its delivery.
function excerpts(note) {
    const quoted = Array.from(note.matchAll(/[「『“"]([^」』”"\n]{6,180})[」』”"]/gu), (m) => m[1]);
    return [...new Set([note, ...quoted])].filter((v) => v.length >= 6 && v.length <= 180);
}
export function chronology(view, changed, previous) {
    const scenes = new Map(view.events.map((e) => [e.id, e]));
    const oldPages = new Map(previous?.passages.map((page) => [page.id, page]));
    const oldDetails = new Map(previous?.actions.map((a) => [a.id, a.fragment?.detail]));
    const linked = new Map();
    const quotes = new Map();
    for (const e of view.events)
        for (const m of e.messages) {
            if (!m.memory?.note)
                continue;
            const lines = quotes.get(m.to) ?? new Map();
            for (const text of excerpts(m.memory.note))
                lines.set(text, Math.min(lines.get(text) ?? Infinity, e.at + (m.delay ?? 0)));
            quotes.set(m.to, lines);
        }
    const groups = [];
    const warnings = [];
    for (const [i, page] of view.project.passages.entries()) {
        if (!changed.has(page.id))
            continue;
        const e = scenes.get(page.event);
        if (!e || e.status !== 'success')
            continue;
        if (e.fragment?.detail && e.fragment.detail !== '创作场景') {
            const scene = linked.get(e.id) ?? { event: e.id, at: e.at, detail: e.fragment.detail };
            const old = oldPages.get(page.id);
            if (old?.event === e.id && old.text !== page.text && oldDetails.get(e.id) === scene.detail)
                scene.check ??= i + 1;
            linked.set(e.id, scene);
        }
        const previous = groups.at(-1);
        if (previous && previous.at === e.at && previous.to === i)
            previous.to = i + 1;
        else
            groups.push({ at: e.at, from: i + 1, to: i + 1, title: e.fragment?.title ?? e.id });
        if (!e.actor || warnings.length >= 8)
            continue;
        for (const [text, delivered] of quotes.get(e.actor) ?? []) {
            if (delivered <= e.at || !page.text.includes(text))
                continue;
            warnings.push({ passage: page.id, position: i + 1, at: e.at, delivered });
            break;
        }
    }
    return { groups, warnings, scenes: [...linked.values()] };
}
