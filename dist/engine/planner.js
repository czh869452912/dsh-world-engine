import { assess, drives } from './agency.js';
import { received, reportBeliefs, trustHistory } from './history.js';
const matches = (facts, needs) => Object.entries(needs).every(([k, v]) => Object.hasOwn(facts, k) && facts[k] === v);
const signature = (state) => JSON.stringify(Object.entries(state).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
/** Bounded uniform-cost search over this actor's reports only. Replan after each action. */
export function plan(world, events, goal, at) {
    return search(world, events, goal, at, at);
}
// A review at T includes results committed at T. It can ask what the actor
// could do next, but it cannot read a delivery scheduled for T+1. Filtering
// message arrays would change the identity of an addressed receipt.
export function goalProgress(world, events, goal, through) {
    return search(world, events, goal, through + 1, through);
}
function search(world, events, goal, at, knownThrough, prefix) {
    const checks = new Map();
    let previousStage;
    let completed;
    let withdrawal;
    let activation;
    const result = (state, steps = []) => ({
        goal: goal.id,
        state,
        steps,
        ...(previousStage && { previous: previousStage }),
        ...(completed && { completed }),
        ...(checks.size && { trust: [...checks.values()] }),
        ...(withdrawal && { withdrawal }),
        ...(activation && { activation })
    });
    if (goal.motive) {
        const { id, stage } = goal.motive;
        const finish = (key) => events.find((e) => e.goal === key &&
            e.actor === goal.actor &&
            e.status === 'success' &&
            e.at < at &&
            e.decision?.milestone)?.id;
        if (stage > 1) {
            const prior = world.goals?.find((g) => g.motive?.id === id && g.motive.stage === stage - 1);
            previousStage = prior && finish(prior.id);
            if (!previousStage)
                return result(at > goal.until ? 'expired' : 'locked');
        }
        completed = finish(goal.id);
        if (completed)
            return result('satisfied');
    }
    if (goal.paused)
        return result('paused');
    if (at < goal.at)
        return result('waiting');
    // Never learn from a simultaneous action or a report arriving after the deadline.
    const cutoff = Math.min(knownThrough, goal.until);
    const reports = prefix?.reports ??
        received(events.filter((e) => e.at < at && e.at <= goal.until), goal.actor, cutoff);
    const trigger = goal.trigger;
    if (trigger) {
        const exact = trigger.exact;
        const addressed = exact && events.find((e) => e.id === exact.source)?.messages[exact.index];
        const receipt = reports.find(({ message, source, delivered }) => (!exact || (source === exact.source && delivered === exact.delivered && message === addressed)) &&
            message.via === trigger.via &&
            matches(message.believes ?? {}, trigger.believes ?? {}));
        if (!receipt)
            return result(at > goal.until ? 'expired' : 'dormant');
        activation = {
            source: receipt.source,
            delivered: receipt.delivered,
            ...(exact && { index: exact.index })
        };
    }
    const cancel = goal.withdraw;
    if (cancel) {
        const since = Math.max(goal.at, activation?.delivered ?? 0);
        const notice = reports.find(({ delivered, message }) => delivered >= since &&
            message.via === cancel.via &&
            matches(message.believes ?? {}, cancel.believes ?? {}));
        if (notice) {
            withdrawal = { source: notice.source, delivered: notice.delivered };
            return result('withdrawn');
        }
    }
    const memory = reportBeliefs(reports);
    const initial = Object.fromEntries([...memory].map(([k, v]) => [k, v.value]));
    if (!goal.motive && matches(initial, goal.target))
        return result('satisfied');
    if (at > goal.until)
        return result('expired');
    const opinions = trustHistory(reports);
    function allowed(gate, rule) {
        if (!gate)
            return true;
        const { score, sources } = opinions.get(gate.person) ?? { score: 0, sources: [] };
        checks.set(rule ?? '', { ...gate, score, sources, ...(rule && { rule }) });
        return score >= gate.min;
    }
    if (!allowed(goal.trust))
        return result('suspended');
    if (goal.motive && matches(initial, goal.target))
        return result('ready');
    const rules = (world.rules ?? [])
        .filter((r) => r.actor === goal.actor && (!trigger?.exact || trigger.exact.rule === r.id))
        .sort((a, b) => (a.id < b.id ? -1 : 1));
    const failed = new Set((prefix?.failures ?? events)
        .filter((e) => e.actor === goal.actor &&
        e.status === 'failed' &&
        e.at < at &&
        e.issues.some((issue) => issue.kind !== 'busy') &&
        e.decision?.beliefs === signature(initial))
        .map((e) => e.decision?.rule));
    const queue = [{ state: initial, elapsed: 0, cost: 0, steps: [] }];
    const seen = new Map();
    let count = 0;
    while (queue.length) {
        if (++count > 256)
            return result('limited');
        queue.sort((a, b) => a.cost - b.cost || a.steps.length - b.steps.length);
        const { state, elapsed, cost, steps } = queue.shift();
        if (matches(state, goal.target))
            return result('planned', steps);
        const key = signature(state);
        if ((seen.get(key) ?? Infinity) <= elapsed || at + elapsed > goal.until)
            continue;
        seen.set(key, elapsed);
        for (const r of rules) {
            if (!matches(state, r.needs) || (!steps.length && failed.has(r.id)))
                continue;
            if (r.interruptWhen && matches(state, r.interruptWhen))
                continue;
            if (!allowed(r.trust, r.id))
                continue;
            const finish = elapsed + (r.duration ?? 0);
            if (at + finish > goal.until)
                continue;
            const next = { ...state, ...r.sets };
            let enough = true;
            for (const [key, amount] of [...Object.entries(r.consume ?? {}), ...Object.entries(r.produce ?? {})]) {
                const stock = state[key];
                const balance = Number(stock) + (Object.hasOwn(r.produce ?? {}, key) ? amount : -amount);
                if (typeof stock !== 'number' || balance < 0 || !world.domains[key].includes(balance)) {
                    enough = false;
                    break;
                }
                next[key] = balance;
            }
            if (!enough)
                continue;
            queue.push({ state: next, elapsed: finish + 1, cost: cost + (r.cost ?? 1), steps: [...steps, r.id] });
            if (queue.length > 1024)
                return result('limited');
        }
    }
    return result('waiting');
}
export function driveProgress(world, events, action, at) {
    // Closing an active drive is a projection on its deadline. A later delivery
    // cannot complete an expired drive or undo a success seen before it closed.
    const cutoff = Math.min(at, action.until);
    const review = assess(action, events, cutoff);
    const score = at > cutoff && !['satisfied', 'withdrawn'].includes(review.state)
        ? { ...review, state: 'expired' }
        : review;
    const next = score.state === 'active'
        ? goalProgress(world, events, {
            id: action.id,
            actor: action.actor,
            at: action.at,
            until: action.until,
            target: score.pursuit?.target ?? action.policy.target
        }, at)
        : undefined;
    const state = next?.state === 'expired' ? 'expired' : next && next.state !== 'planned' ? 'blocked' : score.state;
    return { score, next, state };
}
// This index belongs to one advance cursor, never to a project, a library or
// a process. Rebuild from committed effects after resume. No future outcome,
// pending result or actor-private message is copied into the cursor.
export function planningWindow(world) {
    const boxes = new Map();
    const failures = new Map();
    const waiting = new Map();
    const earliest = new Map();
    const goals = (world.goals ?? []).filter((g) => !g.paused);
    const drives = world.actions.filter((a) => a.policy?.target);
    const actors = new Set(goals.map((g) => g.actor));
    for (const a of world.actions)
        if (a.actor && (a.expects || a.policy || a.reaction))
            actors.add(a.actor);
    // Insert after all reports delivered at the same time, preserving log and
    // envelope order for equal timestamps even when delivery delays differ.
    function upperBound(box, at) {
        if (!box.length || box[box.length - 1].delivered <= at)
            return box.length;
        let low = 0, high = box.length;
        while (low < high) {
            const mid = (low + high) >>> 1;
            if (box[mid].delivered <= at)
                low = mid + 1;
            else
                high = mid;
        }
        return low;
    }
    function inbox(actor, at) {
        const box = boxes.get(actor) ?? [];
        const stop = upperBound(box, at);
        return stop === box.length ? box : box.slice(0, stop);
    }
    for (const g of goals) {
        if (!g.trigger)
            continue;
        const channels = waiting.get(g.actor) ?? new Map();
        const list = channels.get(g.trigger.via) ?? [];
        list.push(g);
        channels.set(g.trigger.via, list);
        waiting.set(g.actor, channels);
    }
    return {
        drives,
        inbox,
        failures,
        commit(event) {
            if (event.status !== 'failed' || !event.actor || !actors.has(event.actor))
                return;
            const failed = failures.get(event.actor) ?? [];
            failed.push(event);
            failures.set(event.actor, failed);
        },
        record(event, index, delivered) {
            const m = event.messages[index];
            if (!actors.has(m.to))
                return;
            const box = boxes.get(m.to) ?? [];
            box.splice(upperBound(box, delivered), 0, { delivered, source: event.id, message: m });
            boxes.set(m.to, box);
            const candidates = waiting.get(m.to)?.get(m.via);
            if (!candidates)
                return;
            for (const g of candidates) {
                const eligible = Math.max(event.at + 1, delivered, g.at);
                if (eligible > g.until || eligible >= (earliest.get(g) ?? Infinity))
                    continue;
                const { exact, believes } = g.trigger;
                if (exact && (exact.source !== event.id || exact.index !== index || exact.delivered !== delivered))
                    continue;
                if (!matches(m.believes ?? {}, believes ?? {}))
                    continue;
                earliest.set(g, eligible);
            }
        },
        candidates(at) {
            // A hit only makes the goal eligible for the full planner. Withdrawal,
            // a later correction, distrust and deadlines are still checked there.
            return goals.filter((g) => g.at <= at && at <= g.until && (!g.trigger || (earliest.get(g) ?? Infinity) <= at));
        }
    };
}
export function intents(world, events, at, window) {
    const chosen = new Map();
    const dynamic = drives(window.drives, events, at, window.inbox);
    const goals = [...window.candidates(at), ...dynamic.goals].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.until - b.until || (a.id < b.id ? -1 : 1));
    for (const goal of goals) {
        const actor = goal.actor;
        if (chosen.has(actor))
            continue;
        const reports = window.inbox(actor, at);
        const proposal = search(world, events, goal, at, at, {
            reports,
            failures: window.failures.get(actor) ?? []
        });
        if (proposal.state === 'ready') {
            chosen.set(actor, {
                id: '@plan/' + JSON.stringify([at, actor, goal.id, null]),
                at,
                actor,
                goal: goal.id,
                priority: goal.priority,
                expects: goal.target,
                decision: {
                    milestone: true,
                    rule: '确认目标',
                    steps: [],
                    beliefs: signature(goal.target),
                    previous: proposal.previous,
                    trust: proposal.trust,
                    activation: proposal.activation
                },
                fragment: { track: goal.motive.thread, title: actor + '确认目标已达成', detail: goal.id }
            });
            continue;
        }
        if (proposal.state !== 'planned')
            continue;
        const motivation = dynamic.reasons.get(goal.id);
        const pursuit = motivation?.pursuit;
        const r = world.rules.find((rule) => rule.id === proposal.steps[0]);
        const state = Object.fromEntries([...reportBeliefs(reports)].map(([k, v]) => [k, v.value]));
        chosen.set(actor, {
            id: '@plan/' + JSON.stringify([at, actor, goal.id, r.id]),
            at,
            actor,
            goal: goal.id,
            priority: goal.priority,
            expects: r.needs,
            needs: r.needs,
            sets: r.sets,
            uses: r.uses,
            ...(r.duration && { duration: r.duration }),
            ...(r.consume && { consume: r.consume }),
            ...(r.produce && { produce: r.produce }),
            ...(r.interruptWhen && { interruptWhen: r.interruptWhen }),
            fragment: r.fragment ??
                (pursuit
                    ? { track: pursuit.thread, title: r.id, detail: goal.id }
                    : goal.motive
                        ? { track: goal.motive.thread, title: r.id, detail: goal.id }
                        : undefined),
            decision: {
                ...(pursuit && {
                    previous: pursuit.previous,
                    pursuit: {
                        thread: pursuit.thread,
                        stage: pursuit.stage,
                        total: pursuit.total,
                        completed: proposal.steps.length === 1,
                        ...(pursuit.expected && pursuit.expected !== r.id && { changedFrom: pursuit.expected })
                    }
                }),
                ...(goal.motive && proposal.steps.length === 1 && { milestone: true }),
                ...(proposal.previous && { previous: proposal.previous }),
                ...(motivation
                    ? { assessment: motivation.assessment, trust: [...motivation.checks, ...(proposal.trust ?? [])] }
                    : proposal.trust && { trust: proposal.trust }),
                ...(proposal.activation && { activation: proposal.activation }),
                rule: r.id,
                steps: proposal.steps,
                beliefs: signature(state)
            },
            onFailure: r.onFailure,
            messages: [
                { to: actor, via: '行动结果', believes: r.sets, ...(r.fragment ? { fragment: r.fragment } : {}) },
                ...(r.messages ?? [])
            ]
        });
    }
    return [...chosen.values()];
}
