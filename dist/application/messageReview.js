import { passageTimes } from '../project/chapters.js';
import { messageExcerpts } from '../project/chronology.js';
import { sourceId } from '../project/evidence.js';
import { stepSource, stepsOf } from '../project/history.js';
// The author can intentionally disclose a secret. Flag its location without
// ever copying the message, the addressee or the hidden source to a role.
export function messageReview(before, after, tracks) {
    const found = [];
    const hidden = new Map();
    // The full stop can become a comma inside a line of dialogue. Retain a
    // substantial exact span, never approximate or paraphrased matches.
    const lines = (text) => text
        ? messageExcerpts(text)
            .map((s) => s.trim().replace(/[。！？.!?]$/u, ''))
            .filter((s) => s.length >= 6)
        : [];
    for (const event of after.events) {
        if (event.at > after.through || !event.messages.length || !tracks.hidden(event))
            continue;
        for (const m of event.messages)
            for (const text of lines(m.memory?.note))
                if (!hidden.has(text))
                    hidden.set(text, new Map());
    }
    if (!hidden.size)
        return found;
    // Match against every delivery, including a separate earlier notification
    // on the main thread. Repeated copies of the same note give one finding.
    const times = new Map();
    for (const event of after.events) {
        if (event.at > after.through)
            continue;
        times.set(event.id, event.at);
        for (const m of event.messages) {
            for (const text of lines(m.memory?.note)) {
                const known = hidden.get(text);
                if (!known)
                    continue;
                const at = event.at + (m.delay ?? 0);
                known.set(m.to, Math.min(known.get(m.to) ?? Infinity, at));
                if (event.actor)
                    known.set(event.actor, Math.min(known.get(event.actor) ?? Infinity, event.at));
            }
        }
    }
    function copied(actor, at, text) {
        for (const [quote, known] of hidden)
            if ((known.get(actor) ?? Infinity) > at && text.includes(quote))
                return true;
        return false;
    }
    const old = new Map(before.project.beats?.map((b) => [b.id, b]));
    for (const beat of after.project.beats ?? []) {
        if (!beat.threads.includes('正文') || beat.history?.kind !== 'scene' || beat.history.stage)
            continue;
        const previous = old.get(beat.id);
        if (previous && previous.version === beat.version)
            continue;
        for (const step of stepsOf(beat)) {
            if (step.kind !== 'dialogue' || !step.actor)
                continue;
            const source = stepSource(beat, step);
            const at = source && times.get(sourceId(source));
            if (typeof at === 'number' && copied(step.actor, at, step.text))
                found.push({ beat: beat.id, step: step.id, at });
        }
    }
    const main = after.project.works?.find((w) => w.id === 'main');
    if (!main)
        return found;
    const clock = passageTimes(after);
    const original = new Map(before.project.passages.map((p) => [p.id, p.text]));
    const pages = new Map(after.project.passages.map((p) => [p.id, p.text]));
    for (const unit of main.units) {
        if (!unit.pov || !unit.result?.pages || unit.result.draft)
            continue;
        for (const [i, id] of unit.result.pages.entries()) {
            const at = clock.get(id);
            const text = pages.get(id);
            if (at !== undefined && text && original.get(id) !== text && copied(unit.pov, at, text))
                found.push({ unit: unit.id, row: i + 1, at });
        }
    }
    return found;
}
