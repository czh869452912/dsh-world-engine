import { network } from './network.js';
import { frame } from './frame.js';
import { chaptersOf, passageTimes } from '../project/chapters.js';
import { publishedPages } from '../project/publication.js';
// Keep publication order independent from the story clock. Give a scene a
// single home in the overview even when it is retold in several chapters.
export function storyChapters(view, time = view.through) {
    const times = passageTimes(view);
    return chaptersOf(publishedPages(view.project).filter((p) => (times.get(p.id) ?? Infinity) <= time)).map((c) => ({ title: c.title, events: [...new Set(c.items.map((p) => p.event))] }));
}
// This catalog is only for the author. Other perspectives build the entire
// sky from their disclosed entries, including search, groups and counts.
export function atlasIndex(view, time, viewer, map) {
    if (viewer)
        return;
    const { nodes, edges } = frame(map ?? network(view, false), time, false);
    const dossiers = [...nodes.values()].map(({ ref, name, summary, aliases, registered }) => ({
        ref,
        name,
        summary,
        aliases,
        registered
    }));
    const ties = [...edges.values()].flatMap((pair) => pair.current.map(({ from, to, at, source, label, event }) => ({ from, to, at, source, label, event })));
    const mentions = [];
    const evidence = new Set();
    const notes = [];
    const words = new Map();
    for (const d of dossiers) {
        if (!d.registered)
            continue;
        for (const word of [d.name, ...(d.aliases ?? [])]) {
            if (word.length < 2)
                continue;
            words.set(word, words.has(word) && words.get(word) !== d.ref ? null : d.ref);
        }
    }
    const byFirst = new Map();
    for (const name of words.keys()) {
        const list = byFirst.get(name[0]) ?? [];
        list.push(name);
        byFirst.set(name[0], list);
    }
    for (const list of byFirst.values())
        list.sort((a, b) => b.length - a.length);
    // A literal reference provides a clickable source, never a relationship,
    // possession, or claim that a person was present at the scene.
    const scan = (text, event, source, passage) => {
        const seen = new Set();
        for (let i = 0; i < text.length; i++) {
            const word = byFirst.get(text[i])?.find((w) => text.startsWith(w, i));
            if (!word)
                continue;
            const ref = words.get(word);
            if (ref && !seen.has(ref)) {
                seen.add(ref);
                const quote = text.slice(Math.max(0, i - 34), i + word.length + 45);
                const key = JSON.stringify([ref, event, passage, quote]);
                if (!evidence.has(key)) {
                    evidence.add(key);
                    mentions.push({ ref, event, source, passage, quote });
                }
            }
            i += word.length - 1;
        }
    };
    for (const e of view.events) {
        if (e.at > time)
            continue;
        if (e.fragment)
            scan([e.fragment.title, e.fragment.detail].filter(Boolean).join(' · '), e.id, '事件');
        for (const m of e.messages) {
            const at = e.at + (m.delay ?? 0);
            if (at > time)
                continue;
            if (m.memory?.note)
                notes.push({ actor: m.to, at, note: m.memory.note });
            if (m.fragment || m.memory?.note)
                scan([m.fragment?.title, m.fragment?.detail, m.memory?.note].filter(Boolean).join(' · '), e.id, 'T' + at + ' 已送达');
        }
    }
    const times = passageTimes(view);
    for (const p of publishedPages(view.project))
        if ((times.get(p.id) ?? Infinity) <= time)
            scan(p.text, p.event, p.chapter ?? '正文', p.id);
    notes.sort((a, b) => a.at - b.at);
    return { dossiers, ties, chapters: storyChapters(view, time), mentions, notes };
}
