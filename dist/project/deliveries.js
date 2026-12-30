import { changes } from './changes.js';
// Author-facing comparison. Re-evaluate the delivery boundary even for events
// present in both versions. A silent tick can deliver an older message.
function deliveries(view, previous) {
    const prior = new Map(previous?.events.map((e) => [e.id, e.messages]));
    return view.events.flatMap((e) => {
        const old = prior.get(e.id);
        // Match unchanged messages before pairing edits by position. A splice
        // must not turn every later delivery into an edit and remove the tail.
        // Fingerprints stay local, including for undelivered messages.
        const indexes = new Map();
        if (old) {
            for (let i = old.length - 1; i >= 0; i--) {
                const key = JSON.stringify(old[i]);
                if (!indexes.has(key))
                    indexes.set(key, []);
                indexes.get(key).push(i);
            }
        }
        const matched = e.messages.map((m) => (old ? indexes.get(JSON.stringify(m))?.pop() : undefined));
        const used = new Set(matched);
        let next = Math.max(old?.length ?? 0, e.messages.length);
        return e.messages.map((m, i) => {
            const at = e.at + (m.delay ?? 0);
            const delivered = at <= view.through;
            return {
                id: JSON.stringify([e.id, matched[i] ?? (used.has(i) ? next++ : i)]),
                source: e.id,
                at,
                actor: m.to,
                via: m.via,
                delivered,
                ...(delivered && { note: m.memory?.note, beliefs: m.believes })
            };
        });
    });
}
export function deliveryChanges(before, after) {
    return changes(deliveries(before), deliveries(after, before))
        .map(({ before, after }) => {
        const m = (after ?? before);
        return {
            ...m,
            state: !after ? '移除' : !after.delivered ? '在途' : before?.delivered ? '变更' : '送达'
        };
    })
        .sort((a, b) => a.at - b.at);
}
