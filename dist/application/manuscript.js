import { inspectWork } from '../engine/index.js';
import { countChapters, countScenes, lastChapter, passageTimes } from '../project/chapters.js';
import { tail } from '../project/excerpts.js';
const excerpt = (s, n) => s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '');
function tracked(view) {
    const { project: p } = view;
    const clock = passageTimes(view);
    const { checks } = inspectWork({ ...p, id: p.world }, { ...view, world: p.world, branch: p.branch });
    return new Map(p.promises.map((q, i) => {
        const check = checks[i];
        const cite = (ref, position) => ref && position > 0
            ? {
                passage: ref.passage,
                chapter: p.passages[position - 1]?.chapter,
                position,
                at: clock.get(p.passages[position - 1].id),
                quote: excerpt(ref.quote, 120),
                ...(ref.quote.length > 120 && { truncated: true })
            }
            : undefined;
        const state = view.review.promises[i];
        return [
            q.id ?? '@' + i,
            {
                title: q.question,
                state: state.state,
                overdue: state.overdue,
                seed: cite(q.seed, check.seed),
                evidence: q.evidence.flatMap((e, index) => {
                    const citation = cite(e ?? undefined, check.evidence[index]);
                    return citation ? [citation] : [];
                }),
                payoff: cite(q.payoff, check.payoff)
            }
        ];
    }));
}
// Author-only. Never return a stale quote as verified evidence.
export function promiseChanges(before, after) {
    if (!before.project.promises.length && !after.project.promises.length)
        return [];
    const old = tracked(before);
    const next = tracked(after);
    return [...new Set([...next.keys(), ...old.keys()])].flatMap((id) => {
        const prior = old.get(id), now = next.get(id);
        if (JSON.stringify(prior) === JSON.stringify(now))
            return [];
        return [{ id, before: prior?.state, ...(now ?? { title: prior.title, state: '已移除', evidence: [] }) }];
    });
}
export function writingSummary(before, after, changes) {
    // The author UI can inspect every verified quote. Keep agent receipts
    // bounded regardless of how much evidence a long-running thread collected.
    const clues = promiseChanges(before, after).map(({ evidence, ...c }) => ({
        ...c,
        evidenceCount: evidence?.length ?? 0
    }));
    if (!changes.length && !clues.length)
        return;
    const changed = changes.flatMap((c) => (c.after ? [c.after] : []));
    const edited = changes.flatMap((c) => (c.after && c.after.text !== c.before?.text ? [c.after] : []));
    const last = edited.at(-1);
    const chapters = [...new Set(changed.flatMap((p) => (p.chapter ? [p.chapter] : [])))];
    const added = changes.filter((c) => !c.before).length;
    return {
        added,
        ...(added &&
            after.through > before.through && {
            scenes: countScenes(after, before.through),
            newChapters: countChapters(after, before.through),
            currentChapter: lastChapter(after.project.passages)
        }),
        revised: changes.filter((c) => c.before && c.after && c.before.text !== c.after.text).length,
        relinked: changes.filter((c) => c.relink).length,
        removed: changes.filter((c) => !c.after).length,
        characters: edited.reduce((n, p) => n + Array.from(p.text.trim()).length, 0),
        chapters: chapters.slice(0, 4),
        ...(last &&
            last.id === after.project.passages.at(-1)?.id && {
            ending: { id: last.id, text: tail(last.text, 220) }
        }),
        ...(clues.length && { promises: clues.slice(0, 6), morePromises: Math.max(0, clues.length - 6) })
    };
}
