import { plan } from '../engine/index.js';
import { reactionReports } from '../engine/reactions.js';
import { agencyData } from '../plugins/agency.js';
import { socialReactions } from '../plugins/society.js';
const key = (source, index) => JSON.stringify([source, index]);
// Historical decisions include every trust gate explored by the search. Keep
// the log byte-for-byte intact, but do not treat the whole search as evidence.
// For a rejected route, replay only this actor's bounded plan at decision time
// with that gate removed. A genuinely lost alternative must make the new route.
export function decisionReads(events, project) {
    const goals = new Map(project?.goals?.map((g) => [g.id, g]));
    const rules = new Map(project?.rules?.map((r) => [r.id, r]));
    const actions = new Map(project?.actions?.map((a) => [a.id, a]));
    const starts = new Map(events.filter((e) => e.occupation).map((e) => [e.occupation.release, e]));
    const cache = new Map();
    const drives = new Map((project?.extensions?.agency ? agencyData(project).drives : []).map((d) => ['agency:' + d.id, d]));
    // The source alone cannot identify a field when the sender also supplied
    // a different report in another envelope or a later correction overtook it.
    const reactions = project?.extensions?.society ? socialReactions(project) : undefined;
    const fields = new Map();
    for (const e of events)
        for (const [index, m] of (e.messages ?? []).entries()) {
            for (const field of Object.keys(m.believes ?? {})) {
                const name = keyField(m.to, field);
                const list = fields.get(name) ?? [];
                list.push({ delivered: e.at + (m.delay ?? 0), sent: e.at, source: e.id, index, message: m });
                fields.set(name, list);
            }
        }
    function keyField(actor, field) {
        return JSON.stringify([actor, field]);
    }
    // Most lookups need only the last value. Reactions instead need the full
    // delivery order, including the original order within a single tick.
    for (const list of fields.values())
        list.reverse().sort((a, b) => b.delivered - a.delivered);
    function goalAt(e) {
        if (!e.goal)
            return;
        const drive = drives.get(e.goal);
        if (!drive)
            return goals.get(e.goal);
        const { actor, at, until, commitment } = drive;
        const stage = e.decision?.pursuit?.stage ?? 1;
        return { id: e.goal, actor, at, until, target: commitment?.milestones[stage - 1] ?? drive.target };
    }
    function relevant(e, check) {
        if (!check.rule || e.decision?.steps.includes(check.rule))
            return true;
        if (check.score >= check.min || !project || !e.goal)
            return false;
        const goal = goalAt(e);
        if (!goal || goal.actor !== e.actor)
            return false;
        if (!cache.has(check)) {
            const alternatives = project.rules.map((r) => (r.id === check.rule ? { ...r, trust: undefined } : r));
            const other = plan({ ...project, rules: alternatives }, events, goal, starts.get(e.id)?.at ?? e.at);
            cache.set(check, other.state === 'planned' && other.steps.includes(check.rule));
        }
        return cache.get(check);
    }
    return (e) => {
        const a = actions.get(e.id) ?? (e.occupation && actions.get(e.occupation.release));
        const rule = e.decision?.steps.length ? rules.get(e.decision.rule) : undefined;
        const goal = goalAt(e);
        const drive = e.goal ? drives.get(e.goal) : undefined;
        const trigger = goal?.trigger;
        const expects = a?.expects ?? rule?.needs ?? (e.decision?.milestone ? goal?.target : undefined);
        const at = starts.get(e.id)?.at ?? e.at;
        const available = (r) => r.delivered <= at && r.sent < at;
        const reaction = e.status === 'success' && e.actor ? reactions?.get(e.id) : undefined;
        const selected = reaction &&
            reactionReports(reaction, fields.get(keyField(e.actor, reaction.key))?.filter(available).reverse() ?? []);
        const trust = (source, person) => (reaction?.kind === 'forward' &&
            !!reaction.trust &&
            reaction.trust.person === person &&
            e.informedBy.includes(source)) ||
            !!e.decision?.trust?.some((t) => t.person === person && t.sources.includes(source) && relevant(e, t));
        const belief = (source, field, delivered, index) => {
            const matches = (r) => r?.source === source && r.delivered === delivered && (index === undefined || r.index === index);
            if (reaction)
                return reaction.key === field && (matches(selected?.prior) || matches(selected?.evidence));
            const activation = e.decision?.activation;
            if (activation?.source === source &&
                activation.delivered === delivered &&
                (index === undefined || activation.index === undefined || activation.index === index) &&
                Object.hasOwn(trigger?.believes ?? {}, field))
                return true;
            if (!e.actor)
                return false;
            const assessed = e.decision?.assessment?.sources.includes(source);
            const prerequisite = assessed &&
                drive &&
                ((!e.decision?.previous && Object.hasOwn(drive.when, field)) ||
                    drive.commitment?.milestones
                        .slice(0, (e.decision?.pursuit?.stage ?? 1) - 1)
                        .some((s) => Object.hasOwn(s, field)));
            if (!prerequisite && !(expects ? Object.hasOwn(expects, field) : !a && assessed))
                return false;
            return matches(fields.get(keyField(e.actor, field))?.find(available));
        };
        const attitude = (source, person, aspect, value) => !!e.decision?.assessment?.influences?.some((f) => f.source === source && f.person === person && f.aspect === aspect && f.value === value);
        return { at, action: a ?? rule, reaction, trigger, trust, belief, attitude };
    };
}
/** Author links distinguish a consulted trust threshold from a source that
 * influenced this action. Keep raw events intact for revision verification. */
export function authorSources(events, project) {
    let reads;
    let origins;
    return (e) => {
        const checks = e.decision?.trust;
        if (!checks?.some((t) => t.rule && !e.decision.steps.includes(t.rule)))
            return e.informedBy;
        reads ??= decisionReads(events, project);
        origins ??= new Map(events.map((event) => [event.id, event]));
        const use = reads(e);
        return e.informedBy.filter((source) => {
            if (!checks.some((c) => c.sources.includes(source)) ||
                e.response?.source === source ||
                e.decision?.activation?.source === source ||
                e.decision?.previous === source ||
                e.decision?.assessment?.sources.includes(source) ||
                checks.some((c) => use.trust(source, c.person)))
                return true;
            const origin = origins.get(source);
            return origin?.messages.some((m, i) => m.to === e.actor &&
                Object.keys(m.believes ?? {}).some((k) => use.belief(source, k, origin.at + (m.delay ?? 0), i)));
        });
    };
}
// Read-only event projection for editorial views that follow predecessor
// links. Never substitute it for the immutable history in a replay or proof.
export function authorEvent(events, project) {
    const sources = authorSources(events, project);
    return (e) => {
        const informedBy = sources(e);
        if (informedBy.length === e.informedBy.length)
            return e;
        return { ...e, informedBy, considered: e.informedBy.filter((s) => !informedBy.includes(s)) };
    };
}
// Exact replies and goal activations take precedence over an incidental use.
// A source can contain several envelopes for the same actor. Never mark all of
// them answered from one event-level reference.
export function receiptUses(events, through, project) {
    const result = new Map();
    const reads = decisionReads(events, project);
    const origins = new Map();
    for (const e of events) {
        if (e.at > through)
            continue;
        origins.set(e.id, e);
        if (!e.actor || e.status === 'expired')
            continue;
        const use = reads(e);
        for (const source of e.informedBy) {
            const origin = origins.get(source);
            if (!origin || origin.at >= use.at)
                continue;
            const response = e.response?.source === source ? e.response : undefined;
            const activation = e.decision?.activation?.source === source ? e.decision.activation : undefined;
            const direct = response ?? activation;
            const via = response?.via ?? use.trigger?.via;
            const matches = origin.messages.flatMap((m, index) => {
                const delivery = origin.at + (m.delay ?? 0);
                if (m.to !== e.actor || delivery > use.at)
                    return [];
                if (direct) {
                    if (direct.index !== undefined && direct.index !== index)
                        return [];
                    if (delivery !== direct.delivered || (via && m.via !== via))
                        return [];
                    if (activation &&
                        Object.entries(use.trigger?.believes ?? {}).some(([k, v]) => m.believes?.[k] !== v))
                        return [];
                }
                else if (project && (use.action || e.goal || use.reaction)) {
                    const known = Object.keys(m.believes ?? {}).some((k) => use.belief(source, k, delivery, index));
                    const trusted = use.trust(source, m.memory?.trust?.person);
                    const update = m.memory?.attitude;
                    const influenced = update &&
                        Object.entries(update.aspects).some(([k, v]) => use.attitude(source, update.person, k, v));
                    if (!known && !trusted && !influenced)
                        return [];
                }
                return [key(source, index)];
            });
            if (!matches.length || (matches.length !== 1 && (direct || !use.reaction)))
                continue;
            if (direct) {
                const id = matches[0];
                if (result.get(id)?.state !== 'answered')
                    result.set(id, { event: e, state: e.status === 'success' ? 'answered' : 'attempted' });
            }
            else if (e.status === 'success') {
                for (const id of matches)
                    if (!result.has(id))
                        result.set(id, { event: e, state: 'acted' });
            }
        }
    }
    return ({ source, index }) => result.get(key(source, index));
}
