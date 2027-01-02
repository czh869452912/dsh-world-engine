import { history, reportBeliefs } from './history.js';
import { tick } from './model.js';
function add(index, key, row) {
    const series = index.get(key) ?? [];
    series.push(row);
    index.set(key, series);
}
export function firstAtOrAfter(rows, at) {
    let lo = 0, hi = rows.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (rows[mid].at < at)
            lo = mid + 1;
        else
            hi = mid;
    }
    return lo;
}
function lookup(index, key, at) {
    const rows = index.get(key);
    if (!rows)
        return;
    return rows[firstAtOrAfter(rows, at + 1) - 1]?.evidence;
}
// Keep an explicit gap after contradictory simultaneous reports. Reuse the
// engine's tie rule and source ordering rather than picking a last writer.
function beliefsByTime(events) {
    const deliveries = new Map();
    for (const e of events) {
        for (const message of e.messages) {
            if (!message.believes)
                continue;
            const reports = deliveries.get(message.to) ?? [];
            reports.push({ delivered: e.at + (message.delay ?? 0), source: e.id, message });
            deliveries.set(message.to, reports);
        }
    }
    const indexes = new Map();
    for (const [actor, reports] of deliveries) {
        const index = new Map();
        reports.sort((a, b) => a.delivered - b.delivered);
        for (let start = 0; start < reports.length;) {
            const at = reports[start].delivered;
            let end = start + 1;
            while (reports[end]?.delivered === at)
                end++;
            const group = reports.slice(start, end);
            const result = reportBeliefs(group);
            const keys = new Set(group.flatMap(({ message }) => Object.keys(message.believes ?? {})));
            for (const key of keys)
                add(index, key, { at, evidence: result.get(key) });
            start = end;
        }
        indexes.set(actor, index);
    }
    return indexes;
}
// Scoped to a single immutable replay. Never share a cache between a trial,
// a prior edition and the accepted world, even when they have the same title.
export function evidenceIndex(log, delivered) {
    let facts;
    let accounts;
    return {
        fact(key, at) {
            if (tick(at) > log.through)
                throw Error('Outside simulated time');
            if (!facts) {
                facts = new Map();
                for (const { key, value, source, from } of history(log))
                    add(facts, key, { at: from, evidence: { key, value, source } });
            }
            return lookup(facts, key, at);
        },
        belief(actor, key, at) {
            accounts ??= beliefsByTime(delivered);
            const index = accounts.get(actor);
            return index && lookup(index, key, at);
        }
    };
}
