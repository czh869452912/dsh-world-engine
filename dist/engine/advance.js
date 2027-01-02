import { validateWorkload, charge, occupations, startWork, interruption, settle } from './occupation.js';
import { assessReports } from './agency.js';
import { checkReaction, react } from './reactions.js';
import { reportBeliefs, snapshot } from './history.js';
import { intents, planningWindow } from './planner.js';
import { tick } from './model.js';
function check(world) {
    if (!world.world || !world.branch)
        throw Error('Missing world or branch');
    const byId = new Map(world.actions.map((a) => [a.id, a]));
    if (byId.size !== world.actions.length)
        throw Error('Duplicate action identity');
    function values(facts) {
        for (const [key, v] of Object.entries(facts ?? {})) {
            if (!key ||
                !Object.hasOwn(world.domains, key) ||
                !world.domains[key].includes(v) ||
                !['boolean', 'number', 'string'].includes(typeof v) ||
                (typeof v === 'number' && !Number.isFinite(v)))
                throw Error('Invalid value for ' +
                    key +
                    ' · ' +
                    (Object.hasOwn(world.domains, key)
                        ? '允许值 ' + JSON.stringify(world.domains[key].slice(0, 8)).slice(0, 150)
                        : '属性尚未定义'));
        }
    }
    for (const list of [world.goals ?? [], world.rules ?? []]) {
        if (new Set(list.map((x) => x.id)).size !== list.length || list.some((x) => !x.id || !x.actor))
            throw Error('Invalid planner identity');
    }
    const motives = new Map();
    for (const g of world.goals ?? []) {
        if (g.motive) {
            const { id, stage, thread } = g.motive;
            const steps = motives.get(id) ?? new Map();
            if (!id ||
                !thread ||
                !Number.isSafeInteger(stage) ||
                stage < 1 ||
                steps.has(stage) ||
                (steps.size && ![...steps.values()].includes(g.actor)))
                throw Error('Invalid motive ' + id);
            steps.set(stage, g.actor);
            motives.set(id, steps);
        }
        if (tick(g.at) > tick(g.until) || !Object.keys(g.target).length || !Number.isSafeInteger(g.priority ?? 0))
            throw Error('Invalid goal ' + g.id);
        if (g.withdraw) {
            if (!g.withdraw.via.trim())
                throw Error('Invalid withdrawal ' + g.id);
            values(g.withdraw.believes);
        }
        values(g.target);
        if (g.trigger) {
            if (!g.trigger.via.trim())
                throw Error('Invalid trigger ' + g.id);
            const exact = g.trigger.exact;
            if (exact) {
                tick(exact.index);
                if (!exact.rule.trim() || !exact.source.trim() || g.at !== g.until || tick(exact.delivered) > g.at)
                    throw Error('Invalid exact trigger ' + g.id);
            }
            values(g.trigger.believes);
        }
    }
    for (const [id, steps] of motives)
        if (Math.max(...steps.keys()) !== steps.size)
            throw Error('Missing motive stage ' + id);
    for (const { trust } of [...(world.goals ?? []), ...(world.rules ?? [])])
        if (trust && (!trust.person.trim() || !Number.isInteger(trust.min) || Math.abs(trust.min) > 100))
            throw Error('Invalid trust requirement');
    for (const r of world.rules ?? [])
        if (!(tick(r.cost ?? 1) > 0) || (!Object.keys(r.sets).length && !Object.keys(r.produce ?? {}).length))
            throw Error('Invalid rule ' + r.id);
    for (const a of [...world.actions, ...(world.rules ?? []).map((r) => ({ ...r, at: 0 }))]) {
        if (a.routine || a.id.startsWith('@cycle/'))
            throw Error('Reserved routine identity');
        if (a.repeat &&
            (!tick(a.repeat.every) ||
                (a.repeat.end !== undefined && tick(a.repeat.end) < a.at) ||
                a.until !== undefined ||
                a.after ||
                a.choice ||
                a.reaction ||
                a.policy ||
                a.hold ||
                a.decision))
            throw Error('Invalid recurrence ' + a.id);
        if (a.response) {
            const { source, delivered, via, reason } = a.response;
            if (!a.actor || a.repeat || source === a.id || !source.trim() || !via.trim() || !reason.trim())
                throw Error('Invalid response ' + a.id);
            tick(delivered);
            if (a.response.index !== undefined)
                tick(a.response.index);
        }
        validateWorkload(a, world);
        values(a.interruptWhen);
        if (a.checkpoint) {
            const excluded = a.checkpoint.unless;
            const references = [...(a.after ?? []), ...excluded];
            if (a.actor ||
                !a.after?.length ||
                !a.messages?.length ||
                a.needs ||
                a.sets ||
                a.onFailure ||
                a.choice ||
                a.uses ||
                a.produce ||
                a.decision ||
                a.goal ||
                a.until !== undefined ||
                excluded.length > 32 ||
                new Set(references).size !== references.length ||
                references.some((id) => {
                    const origin = byId.get(id);
                    return !origin || origin.repeat || origin.at >= a.at;
                }))
                throw Error('Invalid checkpoint ' + a.id);
        }
        if (a.policy) {
            const { target, gains, fears, trust, notice, influences } = a.policy;
            if (influences) {
                const fields = new Set(influences.map((f) => JSON.stringify([f.person, f.aspect, f.value])));
                if (!influences.length ||
                    influences.length > 16 ||
                    fields.size !== influences.length ||
                    influences.some((f) => !f.person.trim() ||
                        !f.aspect.trim() ||
                        !['string', 'boolean', 'number'].includes(typeof f.value) ||
                        (typeof f.value === 'number' && !Number.isFinite(f.value)) ||
                        !Number.isInteger(f.weight) ||
                        f.weight < 1 ||
                        f.weight > 100))
                    throw Error('Invalid influence ' + a.id);
            }
            if (!a.actor ||
                a.until === undefined ||
                a.reaction ||
                a.decision ||
                [...Object.values(gains), ...Object.values(fears)].some((n) => !Number.isSafeInteger(n) || n < 0) ||
                (target &&
                    (!Object.keys(target).length ||
                        a.sets ||
                        a.messages ||
                        a.after ||
                        a.choice ||
                        world.goals?.some((g) => g.id === a.id))) ||
                (trust && (!trust.person || !Number.isInteger(trust.min) || Math.abs(trust.min) > 100)) ||
                (notice && !byId.has(notice)))
                throw Error('Invalid policy ' + a.id);
            values(target);
            const c = a.policy.commitment;
            if (c) {
                if (!target ||
                    !c.thread.trim() ||
                    c.milestones.length > 12 ||
                    (c.withdrawVia !== undefined && !c.withdrawVia.trim()))
                    throw Error('Invalid commitment ' + a.id);
                for (const milestone of c.milestones) {
                    if (!Object.keys(milestone).length)
                        throw Error('Empty milestone ' + a.id);
                    values(milestone);
                }
            }
        }
        checkReaction(a, byId);
        if (a.reaction && !Object.hasOwn(world.domains, a.reaction.key))
            throw Error('Invalid reaction key ' + a.reaction.key);
        if (a.id.startsWith('@plan/') || a.id.startsWith('@start/'))
            throw Error('Reserved identity');
        if (!a.id ||
            tick(a.at) > tick(a.until ?? Number.MAX_SAFE_INTEGER) ||
            !Number.isSafeInteger(a.priority ?? 0))
            throw Error('Invalid option ' + a.id);
        if (a.expects && !a.actor)
            throw Error('Beliefs need an actor');
        values(a.expects);
        values(a.needs);
        for (const result of [a, a.onFailure]) {
            values(result?.sets);
            for (const m of result?.messages ?? []) {
                if (!m.to || !m.via)
                    throw Error('Invalid message');
                if (m.citation !== undefined &&
                    (!m.citation.trim() || m.citation !== m.citation.trim() || m.citation.length > 80))
                    throw Error('Invalid citation');
                if (m.memory) {
                    const { note, trust, attitude } = m.memory;
                    if (attitude &&
                        (!attitude.person.trim() ||
                            !Object.keys(attitude.aspects).length ||
                            Object.entries(attitude.aspects).some(([key, v]) => !key.trim() ||
                                !['boolean', 'string', 'number'].includes(typeof v) ||
                                (typeof v === 'number' && !Number.isFinite(v)))))
                        throw Error('Invalid attitude');
                    if (!note.trim() ||
                        (trust && (!trust.person.trim() || !Number.isInteger(trust.delta) || Math.abs(trust.delta) > 100)))
                        throw Error('Invalid memory');
                }
                tick(m.delay ?? 0);
                values(m.believes);
            }
        }
    }
    const visited = new Set();
    const path = [];
    function visit(id) {
        if (visited.has(id))
            return;
        const a = byId.get(id);
        if (!a)
            throw Error('Unknown prerequisite ' + id);
        if (path.includes(id))
            throw Error('Dependency cycle: ' + [...path.slice(path.indexOf(id)), id].join(' -> '));
        path.push(id);
        for (const parent of a.after ?? []) {
            if (byId.get(parent)?.repeat)
                throw Error('Prerequisite must name a single action');
            visit(parent);
        }
        path.pop();
        visited.add(id);
    }
    for (const a of world.actions)
        visit(a.id);
    return byId;
}
function compare(a, b) {
    return (Number(Boolean(a.actor)) - Number(Boolean(b.actor)) ||
        (b.priority ?? 0) - (a.priority ?? 0) ||
        (a.until ?? Infinity) - (b.until ?? Infinity) ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
function inspect(required, state, subjective = false) {
    const issues = [];
    const sources = new Set();
    for (const [key, expected] of Object.entries(required ?? {})) {
        const current = state.get(key);
        if (current)
            sources.add(current.source);
        if (current?.value !== expected) {
            issues.push({
                kind: subjective ? 'belief' : current ? 'mismatch' : 'unknown',
                key,
                expected,
                ...(current && { actual: current.value, source: current.source })
            });
        }
    }
    return { issues, sources: [...sources] };
}
function group(a) {
    return JSON.stringify([a.actor, a.choice]);
}
// Deliberation uses only delivered reports and already successful prerequisites.
// All objective checks below operate on a common pre-tick snapshot.
function resolve(world, run, at, previous, taken, reality, due, active, planning) {
    const waiting = [];
    const attempts = settle(run, at, active, reality);
    const actors = new Map(active.map((e) => [e.actor, e]));
    const occupied = new Map(active.flatMap((e) => e.occupation.resources.map((key) => [key, e])));
    const working = new Map();
    const reserved = new Map();
    const options = intents(world, run.events, at, planning);
    const acted = new Set();
    for (const a of due) {
        // A reply is never due if the offer was never delivered to the respondent.
        if (a.policy?.notice) {
            const predecessor = previous.get(a.policy.notice);
            if (predecessor?.status !== 'success' || !predecessor.messages.some((m) => m.to === a.actor))
                continue;
        }
        if (!a.policy || at > a.until) {
            options.push(a);
            continue;
        }
        if (a.choice && taken.has(group(a)))
            continue;
        const evaluation = assessReports(a, run.events, at, planning.inbox(a.actor, at));
        if (evaluation.state !== 'active') {
            waiting.push({ id: a.id, until: a.until, issues: [{ kind: 'belief', key: evaluation.state }] });
            continue;
        }
        options.push({
            ...a,
            priority: evaluation.score,
            decision: {
                rule: a.fragment?.title ?? a.id,
                steps: [],
                beliefs: '',
                assessment: evaluation.assessment,
                trust: evaluation.checks
            }
        });
    }
    for (const a of options.sort(compare)) {
        if (a.at > at || previous.has(a.id) || (a.choice && taken.has(group(a))))
            continue;
        const reasons = inspect(a.expects, a.actor && a.expects ? reportBeliefs(planning.inbox(a.actor, at)) : new Map(), true);
        const pending = (a.after ?? [])
            .filter((id) => previous.get(id)?.status !== 'success')
            .map((key) => ({ kind: 'prerequisite', key }));
        pending.push(...reasons.issues);
        if (a.response) {
            // The actor must have actually received this message before deciding.
            // Same-tick events are absent from previous, even with zero delivery delay.
            const { source, via, delivered, index } = a.response;
            const origin = previous.get(source);
            const matching = origin?.messages.filter((m, i) => (index === undefined || i === index) &&
                m.to === a.actor &&
                m.via === via &&
                origin.at + (m.delay ?? 0) === delivered);
            if (delivered > at || !matching?.length)
                pending.push({ kind: 'belief', key: '未收到引用的消息', source });
            else if (matching.length > 1)
                pending.push({ kind: 'belief', key: '多条消息匹配，请指定 index', source });
            else
                reasons.sources.push(source);
        }
        const expired = a.until !== undefined && at > a.until;
        const reaction = a.reaction && !expired && !pending.length
            ? react(a, run.events, planning.inbox(a.actor, at))
            : undefined;
        if (reaction?.issue)
            pending.push(reaction.issue);
        if (pending.length && !expired && !a.routine) {
            waiting.push({ id: a.id, issues: pending, ...(a.until !== undefined && { until: a.until }) });
            continue;
        }
        if (a.decision && a.actor && acted.has(a.actor))
            continue;
        const owner = a.actor && actors.get(a.actor);
        if (!expired && owner && owner.occupation.release !== a.id && !a.routine) {
            if (!a.id.startsWith('@plan/'))
                waiting.push({
                    id: a.id,
                    until: a.until,
                    issues: [{ kind: 'busy', key: a.actor, source: owner.id }]
                });
            continue;
        }
        const checked = inspect(a.needs, reality);
        if (a.routine) {
            checked.issues.push(...pending);
            if (owner)
                checked.issues.push({ kind: 'busy', key: a.actor, source: owner.id });
        }
        const blocked = interruption(a.interruptWhen, reality);
        checked.issues.push(...blocked.map((issue) => ({ ...issue, kind: 'mismatch' })));
        checked.sources.push(...blocked.map((issue) => issue.source));
        const { debit, credit } = charge(a, reality, world, checked.issues, checked.sources);
        if (!expired && !a.routine && checked.issues.some((i) => i.kind === 'unknown')) {
            waiting.push({ id: a.id, issues: checked.issues, ...(a.until !== undefined && { until: a.until }) });
            continue;
        }
        const issues = expired ? [...pending, { kind: 'deadline', key: a.id }] : checked.issues;
        if (!expired && !issues.length) {
            if (a.actor && (a.duration || a.hold) && working.has(a.actor))
                issues.push({ kind: 'busy', key: a.actor, source: working.get(a.actor) });
            for (const key of new Set([
                ...(a.uses ?? []),
                ...Object.keys(a.sets ?? {}),
                ...Object.keys(debit),
                ...Object.keys(credit)
            ])) {
                const holder = occupied.get(key);
                if (holder && holder.occupation.release !== a.id) {
                    issues.push({ kind: 'busy', key, source: holder.id });
                    continue;
                }
                const other = reserved.get(key);
                if (!other)
                    continue;
                if (!a.actor && Object.hasOwn(a.sets ?? {}, key))
                    throw Error('Conflicting facts ' + key + ': ' + other + ', ' + a.id);
                issues.push({ kind: 'busy', key, source: other });
            }
        }
        if (a.decision && a.actor)
            acted.add(a.actor);
        const status = expired ? 'expired' : issues.length ? 'failed' : 'success';
        if (status !== 'success' && a.decision?.pursuit)
            a.decision.pursuit.completed = false;
        const effect = expired ? undefined : issues.length ? a.onFailure : a;
        if (status === 'success' && a.actor)
            working.set(a.actor, a.duration ? '@start/' + a.id : a.id);
        for (const key of [
            ...Object.keys(effect?.sets ?? {}),
            ...(status === 'success' ? [...Object.keys(debit), ...Object.keys(credit)] : [])
        ]) {
            if (reserved.has(key) || (occupied.has(key) && occupied.get(key).occupation.release !== a.id))
                throw Error('Conflicting effects ' + key);
            reserved.set(key, status === 'success' && a.duration ? '@start/' + a.id : a.id);
        }
        if (status === 'success')
            for (const key of a.uses ?? [])
                reserved.set(key, a.duration ? '@start/' + a.id : a.id);
        if (!expired && a.choice)
            taken.add(group(a));
        const causes = expired ? [] : [...new Set([...(a.after ?? []), ...checked.sources])];
        const reports = expired ? pending.flatMap((i) => (i.source ? [i.source] : [])) : reasons.sources;
        if (status === 'success' && reaction)
            reports.push(...reaction.sources);
        if (a.decision?.assessment)
            reports.push(...a.decision.assessment.sources);
        if (a.decision?.previous)
            reports.push(a.decision.previous);
        if (a.decision?.activation && !reports.includes(a.decision.activation.source))
            reports.push(a.decision.activation.source);
        const outcome = structuredClone({
            id: a.id,
            at,
            status,
            ...(a.decision && { decision: a.decision }),
            ...(a.routine && { routine: a.routine }),
            ...(a.response && { response: a.response }),
            causes,
            informedBy: [...new Set([...reports, ...(a.decision?.trust ?? []).flatMap((t) => t.sources)])],
            issues,
            sets: effect?.sets ?? {},
            messages: status === 'success' && reaction ? reaction.messages : (effect?.messages ?? []),
            ...(a.actor && { actor: a.actor }),
            ...(a.goal && { goal: a.goal }),
            ...(a.choice && { choice: a.choice }),
            ...(status === 'success' && a.fragment && { fragment: a.fragment })
        });
        if (status === 'success' && a.produce) {
            outcome.produced = { ...a.produce };
            outcome.sets = { ...outcome.sets, ...credit };
            if (a.id.startsWith('@plan/'))
                outcome.messages.push({ to: a.actor, via: '入库', believes: credit });
        }
        const event = startWork(run, a, outcome, debit);
        attempts.push(event);
        if (event.occupation)
            actors.set(a.actor, event);
    }
    run.events.push(...attempts);
    const candidates = new Map([...due, ...options].map((a) => [a.id, a]));
    run.waiting = waiting.filter((w) => {
        const option = candidates.get(w.id);
        return !option.choice || !taken.has(group(option));
    });
    run.through = at;
    for (const event of attempts) {
        previous.set(event.id, event);
        for (const [key, value] of Object.entries(event.sets))
            reality.set(key, { key, value, source: event.id });
    }
}
/** Budget counts atomic decision rounds. Empty stretches cost no rounds. */
export function advance(world, horizon, options = {}) {
    const rounds = advanceRounds(world, horizon, options);
    let step = rounds.next();
    while (!step.done)
        step = rounds.next();
    return step.value;
}
/** Pause before each atomic round. The cursor is borrowed until the next call. */
export function* advanceRounds(world, horizon, options = {}) {
    const definitions = check(world);
    tick(horizon);
    let remaining = tick(options.budget ?? Number.MAX_SAFE_INTEGER);
    const input = JSON.stringify(world);
    const run = options.from
        ? structuredClone(options.from)
        : { world: world.world, branch: world.branch, input, through: -1, events: [], waiting: [], paused: false };
    if (run.input !== input || run.through > horizon)
        throw Error('Stale simulation cursor');
    // Rebuild once at a resume boundary, then update only touched facts and pending actions.
    const previous = new Map(run.events.map((e) => [e.id, e]));
    const taken = new Set(run.events.filter((e) => e.choice && e.status !== 'expired').map(group));
    const reality = run.through < 0 ? new Map() : snapshot(run);
    const scheduled = world.actions
        .filter((a) => !a.repeat && !a.policy?.target && !previous.has(a.id) && !previous.has('@start/' + a.id))
        .sort((a, b) => b.at - a.at);
    let due = [];
    // Avoid rescanning the entire history for reservations on every shift.
    let active = occupations(run.events, run.through + 1);
    const wake = new Set();
    const schedule = (n) => {
        if (n > run.through && n <= horizon)
            wake.add(n);
    };
    for (const a of [...world.actions, ...(world.goals ?? [])]) {
        schedule(a.at);
        if (a.until !== undefined)
            schedule(a.until + 1);
    }
    // Queue a single occurrence per definition. The cursor can reconstruct it
    // from story time, even when the horizon changes between calls.
    const cycles = new Map();
    function enqueue(template, after) {
        const { every, end } = template.repeat;
        const next = template.at + Math.max(0, Math.floor((after - template.at) / every) + 1) * every;
        if (next > horizon || next > (end ?? Infinity))
            return;
        if (!cycles.has(next))
            cycles.set(next, []);
        cycles.get(next).push(template);
        schedule(next);
    }
    for (const a of world.actions)
        if (a.repeat)
            enqueue(a, run.through);
    const planning = planningWindow(world);
    function effects(e) {
        planning.commit(e);
        schedule(e.at + 1);
        if (e.occupation)
            schedule(e.occupation.until);
        for (const [index, m] of e.messages.entries()) {
            const delivered = e.at + (m.delay ?? 0);
            schedule(delivered);
            planning.record(e, index, delivered);
        }
    }
    for (const e of run.events)
        effects(e);
    while (wake.size) {
        const next = Math.min(...wake);
        if (remaining-- === 0) {
            run.through = next - 1;
            run.paused = true;
            return run;
        }
        yield { next, run };
        wake.delete(next);
        const start = run.events.length;
        while (scheduled.length && scheduled.at(-1).at <= next) {
            const a = scheduled.pop();
            if (a.policy?.notice) {
                // Closed one-round branches cannot open later. Keep a possible
                // long-running predecessor until its completion is actually known.
                const id = a.policy.notice;
                const outcome = previous.get(id);
                const earlier = definitions.get(id);
                if (outcome
                    ? outcome.status !== 'success' || !outcome.messages.some((m) => m.to === a.actor)
                    : !earlier.duration && earlier.until !== undefined && earlier.until < next)
                    continue;
            }
            if (a.checkpoint) {
                // Evaluate exactly once on the pre-tick prefix, including after resume.
                const succeeded = (id) => previous.get(id)?.status === 'success';
                if (a.at !== next || !a.after.every(succeeded) || a.checkpoint.unless.some(succeeded))
                    continue;
            }
            due.push(a);
        }
        for (const template of cycles.get(next) ?? []) {
            due.push({ ...template, at: next, id: '@cycle/' + next + '/' + template.id, routine: template.id });
            enqueue(template, next);
        }
        cycles.delete(next);
        active = active.filter((e) => e.occupation.until >= next);
        resolve(world, run, next, previous, taken, reality, due, active, planning);
        const finished = new Set();
        for (let i = start; i < run.events.length; i++) {
            const e = run.events[i];
            if (e.occupation)
                active.push(e);
            if (e.issues.some((issue) => issue.kind === 'interrupted'))
                finished.add(e.id);
        }
        if (finished.size)
            active = active.filter((e) => !finished.has(e.occupation.release));
        due = due.filter((a) => !previous.has(a.id) && !previous.has('@start/' + a.id) && (!a.choice || !taken.has(group(a))));
        if (options.stopAtEvent && run.events.length > start) {
            run.paused = next < horizon;
            return run;
        }
        for (const e of run.events.slice(start))
            effects(e);
    }
    run.through = horizon;
    run.paused = false;
    return run;
}
