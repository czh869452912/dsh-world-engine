import { sourceId } from './evidence.js';
import { publishedPages } from './publication.js';
const titleOf = (p) => p.chapter || '正文';
const size = (p) => Array.from(p.text.trim()).length;
export const continuationTitle = (pages) => (pages.length ? titleOf(pages.at(-1)) : '第一章');
// Match reader order, including unbound legacy pages. Filter stage drafts
// before finding boundaries, but keep the old chapter on the left of a cut.
export function countChapters(view, after) {
    const clock = after === undefined ? undefined : passageTimes(view);
    let previous;
    let count = 0;
    for (const page of publishedPages(view.project)) {
        const title = titleOf(page);
        if (title !== previous && (after === undefined || (clock.get(page.id) ?? -1) > after))
            count++;
        previous = title;
    }
    return count;
}
// A scene can contain many paragraphs. Only events that actually occurred
// and carry prose contribute to a writing target.
export function countScenes(view, after, workId = 'main') {
    if (workId !== 'main') {
        const work = view.project.works?.find((w) => w.id === workId);
        if (!work?.prose)
            return 0;
        const at = new Map(view.events.map((e) => [e.id, e.at]));
        const times = new Map(view.project.beats?.map((b) => [b.id, Math.max(...b.sources.map((s) => at.get(sourceId(s)) ?? -1))]));
        return work.units.filter((u) => {
            if (!u.result?.blocks?.length || u.result.draft)
                return false;
            const time = u.tellingAt ?? u.at ?? Math.max(...u.beats.map((b) => times.get(b) ?? -1));
            return time > after && time <= view.through;
        }).length;
    }
    const times = passageTimes(view);
    const scripted = new Map(view.project.works
        ?.find((w) => w.id === 'main')
        ?.units.flatMap((u) => (u.result?.pages ?? []).map((id) => [id, u.id])));
    const offstage = new Set(view.events.filter((e) => e.fragment?.offstage).map((e) => e.id));
    const scenes = new Set();
    for (const p of publishedPages(view.project)) {
        if (!p.text.trim() || (times.get(p.id) ?? -1) <= after)
            continue;
        const unit = scripted.get(p.id);
        if (unit)
            scenes.add('unit:' + unit);
        else if (!offstage.has(p.event))
            scenes.add('event:' + p.event);
    }
    return scenes.size;
}
// An approved writing unit can occur at a delivery later than its source action.
export function passageTimes(view) {
    const events = new Map(view.events.map((e) => [e.id, e]));
    const times = new Map();
    for (const t of view.project.passages) {
        const e = events.get(t.event);
        if (e && e.status === (t.outcome ?? 'success'))
            times.set(t.id, e.at);
    }
    for (const u of view.project.works?.find((w) => w.id === 'main')?.units ?? [])
        if (u.at !== undefined)
            for (const id of u.result?.pages ?? [])
                if (times.has(id))
                    times.set(id, Math.max(times.get(id), u.tellingAt ?? u.at));
    return times;
}
// Only walk the current chapter when building an agent context for a long book.
export function lastChapter(pages) {
    if (!pages.length)
        return;
    const title = continuationTitle(pages);
    let start = pages.length, characters = 0;
    while (start && titleOf(pages[start - 1]) === title)
        characters += size(pages[--start]);
    return { title, characters, paragraphs: pages.length - start };
}
// Adjacent headings form a chapter, matching manuscript export. Equal titles
// separated by another heading are distinct chapters.
export function chaptersOf(pages) {
    const chapters = [];
    pages.forEach((p, start) => {
        const title = titleOf(p);
        if (chapters.at(-1)?.title !== title)
            chapters.push({ title, start, items: [], characters: 0 });
        const chapter = chapters.at(-1);
        chapter.items.push(p);
        chapter.characters += size(p);
    });
    return chapters;
}
// Chapter headings are presentation metadata. Keep events, passage IDs and
// quoted versions intact even when the previous chapter had no heading.
export function mergeChapter(project, current) {
    const pages = project.passages.slice();
    const previous = pages[current.start - 1];
    if (!previous)
        throw Error('没有上一章');
    for (let i = current.start; i < current.start + current.items.length; i++) {
        const page = { ...pages[i] };
        if (previous.chapter)
            page.chapter = previous.chapter;
        else
            delete page.chapter;
        pages[i] = page;
    }
    return { ...project, passages: pages };
}
