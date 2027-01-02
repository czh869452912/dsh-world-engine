import { mind, observe } from '../engine/index.js';
import { scriptTimeline } from '../project/script.js';
import { sourceId } from '../project/evidence.js';
import { historyGaps, stepsOf, stepSource } from '../project/history.js';
// A display position alone cannot order concurrent scenes. Only an explicit
// within-act sequence can put another scene at T in this one's past.
export function earlierScene(index, beat, current, start) {
    const end = Math.max(...beat.sources.map((s) => index.events.get(sourceId(s))?.at ?? Infinity));
    if (end !== start)
        return end < start;
    const a = beat.history, b = current.history;
    return (!!a?.act &&
        a.act === b?.act &&
        a.order !== undefined &&
        b.order !== undefined &&
        a.order < b.order &&
        current.sources.every((s) => index.events.get(sourceId(s))?.at === start));
}
export function priorPerceptions(index, current, start, settings) {
    const rows = [];
    for (const { beat: b } of scriptTimeline(index)) {
        if (b === current || b.history?.kind !== 'scene' || b.history.stage || historyGaps(b, index).length)
            continue;
        const earlier = earlierScene(index, b, current, start);
        for (const s of stepsOf(b)) {
            const at = index.events.get(sourceId(stepSource(b, s))).at;
            if (at > start || (at === start && !earlier))
                continue;
            if (settings.perspective === 'global')
                rows.push({ kind: 'perception', at, text: s.text });
            else
                for (const f of s.facets ?? []) {
                    if (settings.perspective === 'character'
                        ? f.viewer === settings.actor
                        : f.scope === settings.perspective)
                        rows.push({
                            kind: 'perception',
                            at,
                            via: f.via,
                            text: f.text,
                            ...(settings.perspective === 'character' && f.spokenBy && { spokenBy: f.spokenBy })
                        });
                }
        }
    }
    return rows.sort((a, b) => a.at - b.at).reverse();
}
// Message text and beliefs have already been disclosed to the recipient.
// Structured relationship targets may still contain private library IDs.
// Keep a consistent local reference, without resolving an ungranted name.
export function actorMemories(log, pov, end, names) {
    const anonymous = new Map();
    function person(id) {
        const name = names.get(id);
        if (name)
            return name;
        if (!anonymous.has(id))
            anonymous.set(id, '未具名对象' + (anonymous.size + 1));
        return anonymous.get(id);
    }
    const state = mind(log, pov);
    const reports = observe({ ...log, through: end }, pov);
    for (const { memory, fragment } of reports) {
        // observe() builds fresh, public copies, including relation tuples.
        if (memory?.trust)
            memory.trust.person = person(memory.trust.person);
        if (memory?.attitude)
            memory.attitude.person = person(memory.attitude.person);
        if (fragment?.relation) {
            const [a, b, tie] = fragment.relation;
            fragment.relation = [person(a), person(b), tie];
        }
    }
    return [
        ...Object.entries(state.beliefs).map(([key, value]) => ({ kind: 'memory', belief: key, value })),
        ...state.trust.map(({ person: id, score }) => ({ kind: 'memory', trust: { person: person(id), score } })),
        ...(state.relations ?? []).map(({ person: id, ...other }) => ({
            kind: 'memory',
            attitude: { person: person(id), ...other }
        })),
        ...reports.reverse().map((report) => ({
            kind: 'memory',
            report,
            ...(report.at > log.through && { availableFrom: report.at })
        }))
    ];
}
// Links are relevance signals, never grants. Match only names already
// disclosed in a selected facet. An anonymous voice stays anonymous even
// if the author granted the speaker's profile and marked the real actor.
export function sceneFocus(beat, unit) {
    const steps = new Map(stepsOf(beat).map((s) => [s.id, s]));
    const names = new Set();
    const texts = [];
    for (const pick of unit.picks ?? []) {
        const step = steps.get(pick.step);
        const text = step.facets.find((f) => f.id === pick.facet).text;
        texts.push(text);
        if (step.actor)
            names.add('character:' + step.actor);
        for (const link of step.links ?? [])
            names.add(link.ref);
    }
    if (beat.place)
        names.add(beat.place);
    const visible = texts.join('\n');
    return {
        visible,
        priority(ref, name) {
            if (unit.pov && ref === 'character:' + unit.pov)
                return 3;
            if (!visible.includes(name))
                return 0;
            return names.has(ref) ? 2 : 1;
        }
    };
}
// Pull a small working set from the already filtered corpus. Preserve
// complete rows and reserve room for each class even in a long book.
export function continuity(settings, memories, perceptions, facts, visible) {
    const cues = [...new Set(settings.filter((s) => visible.includes(s.name)).map((s) => s.name))];
    const related = (s) => cues.some((name) => s.includes(name));
    const ranked = memories
        .map((row) => ({
        row,
        score: Number(related(JSON.stringify(row))) * 2 + Number('availableFrom' in row)
    }))
        .sort((a, b) => b.score - a.score)
        .map(({ row }) => row);
    const reports = ranked.filter((row) => 'report' in row);
    const beliefs = ranked.filter((row) => !('report' in row));
    const recent = perceptions.slice(0, 2);
    const past = [...recent, ...perceptions.slice(2).filter((p) => related(p.text))];
    const rows = [];
    let used = 0;
    for (const [source, budget] of [
        [settings, 950],
        [beliefs, 500],
        [reports, 750],
        [past, 900],
        [facts.filter((f) => visible.includes(f.fact)), 500]
    ]) {
        let count = 0;
        for (const item of source) {
            const size = JSON.stringify(item).length + 1;
            if (size + count > budget || used + size > 3100)
                continue;
            count += size;
            used += size;
            rows.push(item);
        }
    }
    return rows;
}
