import { beliefs, received, trustHistory } from './history.js';
import { tick } from './model.js';
export function checkReaction(a, byId) {
    const r = a.reaction;
    if (!r)
        return;
    if (!a.actor || !r.key || !r.via || a.until === undefined || a.messages || a.sets || a.onFailure)
        throw Error('Invalid reaction ' + a.id);
    if (r.kind === 'forward') {
        tick(r.delay);
        if (!r.channel ||
            !r.to.length ||
            r.to.some((to) => !to || to === a.actor) ||
            new Set(r.to).size !== r.to.length ||
            (r.trust && (!r.trust.person || !Number.isInteger(r.trust.min) || Math.abs(r.trust.min) > 100)))
            throw Error('Invalid recipients or trust ' + a.id);
    }
    else {
        const ref = byId.get(r.source)?.reaction;
        if (ref?.kind !== 'forward' ||
            !ref.to.includes(a.actor) ||
            ref.key !== r.key ||
            r.via === ref.channel ||
            ![r.reward, r.penalty].every((n) => Number.isInteger(n) && n > 0 && n <= 100))
            throw Error('Invalid verification ' + a.id);
    }
}
// A reaction can read delivered reports only. No objective world snapshot enters this function.
export function react(a, events, at) {
    const r = a.reaction, actor = a.actor;
    const reports = received(events, actor, at);
    const wait = (key) => ({
        messages: [],
        sources: [],
        issue: { kind: 'belief', key }
    });
    const current = beliefs(events, actor, at).get(r.key);
    if (!current)
        return wait(r.key);
    const keyed = reports.filter((t) => Object.hasOwn(t.message.believes ?? {}, r.key));
    const evidence = keyed.find((t) => t.delivered === keyed.at(-1)?.delivered &&
        t.message.via === r.via &&
        t.message.believes[r.key] === current.value);
    if (!evidence)
        return wait(r.via);
    if (r.kind === 'forward') {
        const sources = [evidence.source];
        if (r.trust) {
            const trust = trustHistory(reports).get(r.trust.person);
            if ((trust?.score ?? 0) < r.trust.min)
                return wait('trust/' + r.trust.person);
            sources.push(...(trust?.sources ?? []));
        }
        return {
            sources,
            messages: r.to.map((to) => ({
                to,
                via: r.channel,
                delay: r.delay,
                believes: { [r.key]: current.value }
            }))
        };
    }
    const prior = reports.find((t) => t.source === r.source && Object.hasOwn(t.message.believes ?? {}, r.key));
    const person = events.find((e) => e.id === r.source)?.actor;
    if (!prior || !person || prior.delivered >= evidence.delivered)
        return wait(r.source);
    const agrees = prior.message.believes[r.key] === current.value;
    const memory = {
        note: r.key + (agrees ? '与先前传言吻合' : '与先前传言矛盾'),
        trust: { person, delta: agrees ? r.reward : -r.penalty }
    };
    return { sources: [r.source, evidence.source], messages: [{ to: actor, via: '核对消息', memory }] };
}
