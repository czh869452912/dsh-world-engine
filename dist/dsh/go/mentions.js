import { templates } from '../../project/dossier.js';
import { memberships } from '../../plugins/society.js';
import { clip } from './ui.js';
const unsafe = /[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u;
const unsafeLabel = new RegExp(unsafe, 'gu');
const clean = (text) => text.replace(unsafeLabel, ' ').trim();
// The keyboard may call this on every keystroke. Only inspect the catalogue
// fields of the accepted snapshot, without building the full knowledge graph.
export function mentions(db, session, query) {
    const book = db.bound(session);
    if (!book)
        return [];
    const h = db.head(book);
    if (!h)
        return [];
    const base = h.base + 1;
    const q = query.trim().toLowerCase();
    const buckets = [[], [], []];
    const seen = new Set();
    function add(type, kind, id, title, aliases = []) {
        const ref = type + ':' + id;
        if (seen.has(ref) || unsafe.test(ref))
            return;
        seen.add(ref);
        const names = [id, ref, title, ...aliases].map((x) => x.toLowerCase());
        const rank = !q || names.includes(q)
            ? 0
            : names.some((x) => x.startsWith(q))
                ? 1
                : names.some((x) => x.includes(q))
                    ? 2
                    : -1;
        if (rank < 0 || buckets[rank].length >= 8)
            return;
        const insertText = 'world_read(' + JSON.stringify({ line: book, base, refs: [ref] }) + ')';
        if (Array.from(insertText).length > 256)
            return;
        buckets[rank].push({
            label: clip(clean(title) || id, 40),
            detail: clip(kind + ' · ' + ref, 60),
            insertText,
            icon: type === 'beat' ? 'document' : type === 'event' ? 'history' : 'book'
        });
    }
    for (const e of h.project.entities ?? [])
        add(e.kind, templates[e.kind].title, e.id, e.name, e.aliases);
    for (const f of memberships(h.project)) {
        add('faction', '势力', f.id, f.id);
        for (const m of f.members)
            if (m.at <= h.through && h.through <= m.until)
                add('character', '人物', m.actor, m.actor);
    }
    for (const e of h.events) {
        if (e.at > h.through)
            continue;
        if (e.actor)
            add('character', '人物', e.actor, e.actor);
        if (e.fragment?.track && e.fragment.track !== '正文')
            add('thread', '故事线', e.fragment.track, e.fragment.track);
    }
    for (const b of h.project.beats ?? [])
        add('beat', '剧本', b.id, b.title ?? b.id);
    for (const e of h.events)
        if (e.at <= h.through && (q || e.fragment?.title || e.decision?.rule))
            add('event', '事件 · T' + e.at, e.id, e.fragment?.title ?? e.decision?.rule ?? e.id);
    return buckets.flat().slice(0, 8);
}
