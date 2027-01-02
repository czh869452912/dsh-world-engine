import { occupations, plan } from '../engine/index.js';
import { digest } from '../project/digest.js';
import { replyLimit } from '../project/model.js';
import { replyBasis, replyContext, replyGoal, replyMenu, replyProblems } from '../project/reply.js';
import { draftRoleLimit } from '../project/roleLog.js';
import { scenario } from '../project/schema.js';
import { arrivals, foreground } from './offstage.js';
import { applyBatch } from './operations.js';
// No prose, state changes or identifiers supplied by the model pass this boundary.
export function selection(value, count) {
    if (!value ||
        typeof value !== 'object' ||
        Array.isArray(value) ||
        !Object.hasOwn(value, 'choice') ||
        Object.keys(value).length !== 1)
        return;
    const { choice } = value;
    if (typeof choice === 'number' && Number.isInteger(choice) && choice >= -1 && choice <= count)
        return choice;
}
function nextQuestion(head, previous, v, registry, log) {
    // An offer must already have been accepted by the author on this line.
    const accepted = new Map(head.project.rules.filter((r) => r.offer).map((r) => [r.id, digest(r)]));
    const rules = v.project.rules.filter((r) => r.offer && accepted.get(r.id) === digest(r));
    if (!rules.length)
        return;
    const main = foreground(v);
    const world = scenario(v.project, registry);
    // Reserve an expressly authored answer even if it is scheduled beyond this
    // step. Never consult later outcomes to infer what was already answered.
    const reservations = world.actions.filter((a) => a.response);
    const origins = new Map(v.events.map((e) => [e.id, e]));
    const people = new Map(head.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name]));
    for (const d of arrivals(previous, v)) {
        const { actor, at, via } = d;
        if (at > v.through || d.source.length > 1200 || main.slots.get(at)?.has(actor))
            continue;
        if (log.rows.some((r) => r.actor === actor && r.at === at))
            continue;
        const offered = rules.filter((r) => r.actor === actor && r.offer.via === via);
        if (!offered.length)
            continue;
        // Give scheduled and rule-driven work precedence, including deliberate pauses.
        if (v.events.some((e) => e.at === at && e.actor === actor && e.status !== 'expired') ||
            occupations(v.events, at).some((e) => e.actor === actor) ||
            reservations.some(({ actor: who, response: r, until }) => {
                if (who !== actor ||
                    r?.source !== d.source ||
                    r.via !== via ||
                    r.delivered !== d.delivered ||
                    (until !== undefined && until < at))
                    return false;
                if (r.index !== undefined)
                    return r.index === d.index;
                const origin = origins.get(d.source);
                return (origin.messages.filter((m) => m.to === actor && m.via === via && origin.at + (m.delay ?? 0) === d.delivered).length === 1);
            }) ||
            world.goals.some((g) => g.actor === actor && g.at <= at && at <= g.until) ||
            world.actions.some((a) => {
                if (a.actor !== actor || a.at > at || at > (a.until ?? a.at))
                    return false;
                if (!a.policy?.notice)
                    return true;
                const e = origins.get(a.policy.notice);
                return (!!e &&
                    e.at < at &&
                    e.status === 'success' &&
                    e.messages.some((m) => m.to === actor && e.at + (m.delay ?? 0) <= at));
            }))
            continue;
        const full = replyContext(v, d);
        if (!full || full.name !== people.get(actor))
            continue;
        if (offered.length > 6) {
            limited(log, 'menu');
            continue;
        }
        // Filter only on the recipient's own reports. Actual hidden conditions
        // may still make the selected attempt fail in the engine.
        const candidates = offered.filter((r) => {
            const item = replyGoal(d, r, full);
            if (world.goals.some((g) => g.id === item.id))
                return false;
            const p = plan(world, v.events, item, at);
            return p.state === 'planned' && p.steps.length === 1 && p.steps[0] === r.id;
        });
        if (!candidates.length)
            continue;
        const menu = replyMenu(candidates);
        // Always bind the proof to the actual projection that fit, including the
        // original compact projection on long letters or unusually large menus.
        for (const version of [2, 1]) {
            const context = version === 2 ? full : replyContext(v, d, version);
            if (!context)
                continue;
            const input = JSON.stringify({ ...context, menu });
            if (input.length > 4800)
                continue;
            return {
                d: { ...d, choices: candidates.map((r) => r.id), ...(version === 2 && { contextVersion: version }) },
                basis: replyBasis(context, candidates),
                choices: candidates.map((r) => replyGoal(d, r, context, version, candidates)),
                question: { at, input, count: menu.length }
            };
        }
        limited(log, 'input');
    }
}
function limited(log, reason) {
    log.more = true;
    if (!log.limits?.includes(reason))
        log.limits = [...(log.limits ?? []), reason];
}
// Work on ephemeral candidates. Re-scan after each choice: it can remove a
// later invitation or cause a new one before the original stopping point.
export async function roleChoices(head, previous, initial, registry, slots, prior, choose) {
    const log = { ...prior, rows: [...(prior?.rows ?? [])], more: !!prior?.more };
    const operations = [];
    const available = replyLimit - initial.project.goals.filter((g) => g.trigger?.exact).length;
    const budget = Math.min(2, draftRoleLimit - log.rows.length, slots);
    let view = initial;
    for (let i = 0;; i++) {
        const next = nextQuestion(head, previous, view, registry, log);
        if (!next)
            break;
        if (i >= budget || operations.length >= available) {
            limited(log, operations.length >= available
                ? 'receipts'
                : log.rows.length >= draftRoleLimit
                    ? 'draft'
                    : i >= slots
                        ? 'operations'
                        : 'step');
            break;
        }
        const { question, choices, d, basis } = next;
        const selected = selection(await choose(question), choices.length);
        if (selected === undefined || selected <= 0) {
            log.rows.push({
                ...d,
                basis,
                state: selected === 0 ? 'wait' : selected === -1 ? 'review' : 'unavailable'
            });
            continue;
        }
        const item = choices[selected - 1];
        const op = { op: 'goal.put', item };
        try {
            const trial = applyBatch(view.project, [op], 'reply', registry);
            if (!replyProblems(trial).length) {
                operations.push(op);
                view = trial;
                log.rows.push({ ...d, basis, state: 'selected', rule: item.trigger.exact.rule, goal: item.id });
                continue;
            }
        }
        catch {
            // A conflict is visible to the author. Never forward an exception or
            // a raw subagent response into the manuscript or the parent prompt.
        }
        log.rows.push({ ...d, basis, state: 'conflict' });
    }
    return { operations, log, view };
}
