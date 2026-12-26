import { manuscriptTotals, participants } from '../project/overview.js';
import { manuscriptScenes } from '../project/chronology.js';
import { chaptersOf } from '../project/chapters.js';
import { storyTracks } from '../project/threads.js';
import { coverageCounts } from '../project/coverage.js';
import { workReview } from '../project/workReview.js';
const short = (text, limit = 240) => text.length <= limit ? text : text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '') + '…';
const titleOf = (head, event) => short(head.project.beats?.find((b) => b.sources.includes('event:' + event.id))?.title ||
    event.fragment?.title ||
    event.decision?.rule ||
    event.id);
// Local author UI only. This is a directory, never a Project, a working
// head, or an input for reader/character/independent-writer projections.
export function workspaceDirectory(head, focus) {
    const { project: p, events, through, base, request } = head;
    const pinned = focus?.base === base + 1;
    const index = pinned ? p.passages.findIndex((t) => t.id === focus.passage) : p.passages.length - 1;
    const page = p.passages[index];
    const last = events.at(-1);
    let upcoming = p.actions.filter((a) => a.at > through).length;
    for (const e of events)
        for (const m of e.messages)
            if (e.at + (m.delay ?? 0) > through)
                upcoming++;
    const versions = new Map(p.passages.map((t) => [t.id, t.version]));
    const review = (p.works ?? []).reduce((n, w) => n + workReview(w, versions).review.length, 0);
    return {
        request,
        base,
        through,
        world: p.world,
        branch: p.branch,
        beats: p.beats?.length ?? 0,
        works: p.works?.length ?? 0,
        events: events.length,
        passages: p.passages.length,
        entities: p.entities?.length ?? 0,
        cast: participants(head).length,
        upcoming,
        ...manuscriptTotals(head),
        review,
        coverage: coverageCounts(head),
        excerpt: page && {
            index,
            pinned,
            chapter: page.chapter || '正文',
            text: short((pinned && page.text.slice(focus.start, focus.end)) || page.text)
        },
        last: last && {
            at: last.at,
            title: titleOf(head, last)
        }
    };
}
// Only the selected chapter window contains prose. Directory offsets and
// passage indices are valid exclusively for the immutable request on the wire.
export function manuscriptPage(head, index, menu, term) {
    const { passages } = head.project;
    const page = passages[index];
    if (!page)
        throw Error('段落已变化，请重新选择');
    const chapters = chaptersOf(passages);
    const number = chapters.findIndex((c) => index >= c.start && index < c.start + c.items.length);
    const current = chapters[number];
    const needle = term?.trim().toLowerCase();
    const list = needle
        ? passages.flatMap((p, start) => {
            const at = p.text.toLowerCase().indexOf(needle);
            if (at < 0 && !p.chapter?.toLowerCase().includes(needle))
                return [];
            return [{ start, title: short(p.text.slice(Math.max(0, at - 12)), 50) }];
        })
        : chapters.map(({ start, title, characters }) => ({ start, title, characters }));
    const limit = 24;
    const offset = menu ?? (needle ? 0 : Math.floor(number / limit) * limit);
    if (offset && offset >= list.length)
        throw Error('目录页已变化，请重新选择');
    // Keep paragraphs whole, including a single unusually long one. Bound the
    // neighbouring text as well as the number of paragraphs on a page.
    let first = current.start, end = first, size = 0;
    for (const item of current.items) {
        if (end > first && (end - first >= 10 || size + item.text.length > 32768)) {
            if (end > index)
                break;
            first = end;
            size = 0;
        }
        size += item.text.length;
        end++;
    }
    // Keep even a single very long chapter bounded. The selected scene
    // and every heading on this window fit within this sliding menu.
    const scenes = manuscriptScenes(head).filter((g) => g.from > current.start && g.to <= current.start + current.items.length);
    const active = scenes.findIndex((g) => g.from <= index + 1 && g.to > index);
    const sceneStart = Math.max(0, Math.min(active - 11, scenes.length - limit));
    const event = head.events.find((e) => e.id === page.event);
    return {
        request: head.request,
        index,
        first,
        ...(scenes.length > 0 && {
            scenes: scenes.slice(sceneStart, sceneStart + limit).map((g) => ({ ...g, title: short(g.title, 100) }))
        }),
        chapter: {
            number: number + 1,
            start: current.start,
            title: current.title,
            count: current.items.length,
            characters: current.characters
        },
        menu: { offset, limit, total: list.length, items: list.slice(offset, offset + limit) },
        items: passages.slice(first, end).map(({ id, version, text }) => ({ id, version, text })),
        event: event && { id: event.id, at: event.at, title: titleOf(head, event) }
    };
}
export function timelinePage(head, offset, event) {
    const { events } = head;
    const limit = 20;
    const position = event ? events.findIndex((e) => e.id === event) : -1;
    if (event && position < 0)
        throw Error('事件已变化，请重新选择');
    const start = event ? Math.floor((events.length - 1 - position) / limit) * limit : (offset ?? 0);
    if (start && start >= events.length)
        throw Error('时间线页已变化，请重新选择');
    const { lanes, beats } = storyTracks(head);
    const names = new Map(head.project.entities?.filter((e) => e.kind === 'thread').map((e) => [e.id, e.name]));
    const label = (id) => names.get(id) ?? (id === '正文' && beats.size ? '明线' : id);
    const pages = new Map();
    head.project.passages.forEach((t, i) => {
        if (!pages.has(t.event))
            pages.set(t.event, i);
    });
    const end = events.length - start;
    return {
        request: head.request,
        offset: start,
        limit,
        total: events.length,
        items: events
            .slice(Math.max(0, end - limit), end)
            .reverse()
            .map((e) => {
            const beat = beats.get(e.id)?.[0];
            return {
                id: e.id,
                at: e.at,
                status: e.status,
                passage: pages.get(e.id),
                title: short(beat?.title || e.fragment?.title || e.decision?.rule || e.id),
                tracks: short(lanes(e).map(label).join(' / ')),
                detail: short(beat?.choice || e.fragment?.detail || '')
            };
        })
    };
}
