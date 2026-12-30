import { tick } from './model.js';
export function validateWorkload(a, world) {
    if (a.duration !== undefined) {
        if (!a.actor || a.hold || a.reaction || a.policy || !tick(a.duration))
            throw Error('Invalid duration ' + a.id);
        tick(a.at + a.duration);
    }
    if (a.hold) {
        const end = world.actions.find((b) => b.id === a.hold.release);
        if (!a.actor ||
            !end ||
            end.actor !== a.actor ||
            !end.after?.includes(a.id) ||
            end.at !== a.hold.until ||
            end.at <= a.at ||
            a.until !== a.at)
            throw Error('Invalid reservation ' + a.id);
    }
    if (a.interruptWhen && (!a.duration || !Object.keys(a.interruptWhen).length))
        throw Error('Interruption requires a duration and conditions');
    for (const k of Object.keys(a.produce ?? {}))
        if (Object.hasOwn(a.consume ?? {}, k))
            throw Error('Overlapping input and output ' + k);
    for (const [key, n] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
        const domain = world.domains[key];
        if ((!a.actor && Object.hasOwn(a.consume ?? {}, key)) ||
            !Number.isSafeInteger(n) ||
            n <= 0 ||
            !Object.hasOwn(world.domains, key) ||
            !domain.length ||
            domain.some((v) => typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0) ||
            Object.hasOwn(a.sets ?? {}, key))
            throw Error((Object.hasOwn(a.consume ?? {}, key) ? 'Invalid consumption ' : 'Invalid production ') + key);
    }
}
// One stock balance is written once per tick, just like any other world fact.
export function charge(a, reality, world, issues, sources) {
    const entries = [];
    for (const [key, amount] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
        const fact = reality.get(key);
        if (!fact) {
            issues.push({ kind: 'unknown', key, expected: amount });
            continue;
        }
        sources.push(fact.source);
        const left = Number(fact.value) + (Object.hasOwn(a.produce ?? {}, key) ? amount : -amount);
        if (left < 0 || !world.domains[key].includes(left)) {
            issues.push({ kind: 'mismatch', key, expected: amount, actual: fact.value, source: fact.source });
        }
        else
            entries.push([key, left]);
    }
    return {
        debit: Object.fromEntries(entries.filter(([key]) => Object.hasOwn(a.consume ?? {}, key))),
        credit: Object.fromEntries(entries.filter(([key]) => Object.hasOwn(a.produce ?? {}, key)))
    };
}
export function occupations(events, at) {
    const stopped = new Map(events
        .filter((e) => e.at <= at && e.issues.some((i) => i.kind === 'interrupted'))
        .map((e) => [e.id, e.at]));
    return events.flatMap((e) => {
        if (!e.occupation || e.at > at || e.occupation.until < at)
            return [];
        const end = stopped.get(e.occupation.release);
        if (end === undefined)
            return [e];
        return end < at ? [] : [{ ...e, occupation: { ...e.occupation, until: end } }];
    });
}
export function interruption(when, reality) {
    if (!when)
        return [];
    const matches = [];
    for (const [key, value] of Object.entries(when)) {
        const fact = reality.get(key);
        if (!fact || fact.value !== value)
            return [];
        matches.push({ kind: 'interrupted', key, actual: value, source: fact.source });
    }
    return matches;
}
// Resolve completion against the same pre-tick snapshot used by all other actions.
// The start record stays immutable so queries at earlier times remain valid.
export function settle(run, at, active, reality) {
    const results = [];
    if (!run.pending)
        return results;
    const conditions = new Map(active.map((e) => [e.occupation.release, e.occupation.interruptWhen]));
    run.pending = run.pending.filter((done) => {
        const issues = interruption(conditions.get(done.id), reality);
        if (issues.length) {
            const failed = {
                ...done,
                at,
                status: 'failed',
                issues,
                sets: {},
                messages: [],
                causes: [...new Set([...done.causes, ...issues.map((i) => i.source)])]
            };
            if (failed.decision?.pursuit)
                failed.decision.pursuit.completed = false;
            delete failed.produced;
            delete failed.fragment;
            results.push(failed);
        }
        else if (done.at === at)
            results.push(done);
        else
            return true;
        return false;
    });
    if (!run.pending.length)
        delete run.pending;
    return results;
}
export function startWork(run, a, event, debit) {
    if (event.status !== 'success')
        return event;
    if (a.consume) {
        event.spent = { ...a.consume };
        // A planner may hold an obsolete balance. Report only the actual debit at start.
        if (a.id.startsWith('@plan/'))
            event.messages.unshift({ to: a.actor, via: '领用', believes: debit });
    }
    if (!a.duration) {
        if (a.consume)
            event.sets = { ...event.sets, ...debit };
        if (a.hold)
            event.occupation = {
                ...a.hold,
                resources: [...new Set([...(a.uses ?? []), ...Object.keys(a.sets ?? {})])]
            };
        return event;
    }
    const at = tick(event.at + a.duration);
    const id = '@start/' + event.id;
    const resources = [...new Set([...(a.uses ?? []), ...Object.keys(event.sets)])];
    const messages = a.consume && a.id.startsWith('@plan/') ? event.messages.splice(0, 1) : [];
    const done = { ...event, at, causes: [id] };
    delete done.spent;
    (run.pending ??= []).push(done);
    const title = a.fragment?.title ?? a.decision?.rule ?? a.id;
    return {
        id,
        ...(event.routine && { routine: event.routine }),
        at: event.at,
        actor: a.actor,
        status: 'success',
        ...(a.choice && { choice: a.choice }),
        occupation: {
            until: at,
            release: event.id,
            resources,
            ...(a.interruptWhen && { interruptWhen: a.interruptWhen })
        },
        ...(a.consume && { spent: { ...a.consume } }),
        sets: debit,
        messages,
        issues: [],
        causes: event.causes,
        informedBy: event.informedBy,
        fragment: {
            track: a.fragment?.track ?? '行动',
            title: '开始' + title,
            detail: a.actor + ' · 预计 T' + at + ' 完成'
        }
    };
}
