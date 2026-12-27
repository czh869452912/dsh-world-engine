import { beliefs, received, trustHistory } from './history.js';
export function assess(action, events, at) {
    const { target, notice, gains, fears, veto, trust } = action.policy;
    const actor = action.actor;
    const reports = received(events, actor, at);
    const known = beliefs(events, actor, at);
    const sources = new Set();
    const checks = [];
    const sum = (weights) => Object.values(weights).reduce((a, b) => a + b, 0);
    const score = (action.priority ?? 0) + sum(gains) - sum(fears);
    // Only an actual attempt starts a commitment. Rebuild it from the log on every replay.
    const commitment = action.policy.commitment;
    const prior = commitment
        ? events.filter((e) => e.at <= at && e.actor === actor && e.goal === action.id && e.decision?.pursuit)
        : [];
    const last = prior.at(-1);
    const progress = last?.decision?.pursuit;
    let stage = progress?.stage ?? 1;
    if (progress?.completed && last?.status === 'success')
        stage++;
    const milestones = commitment?.milestones ?? [];
    const holds = (facts) => Object.entries(facts).every(([k, v]) => known.get(k)?.value === v);
    while (stage <= milestones.length && holds(milestones[stage - 1])) {
        for (const key of Object.keys(milestones[stage - 1]))
            sources.add(known.get(key).source);
        stage++;
    }
    const withdrawal = commitment?.withdrawVia &&
        reports.find((r) => r.delivered >= action.at && r.delivered <= action.until && r.message.via === commitment.withdrawVia);
    function result(state) {
        return {
            state,
            score,
            checks,
            ...(commitment && {
                pursuit: {
                    thread: commitment.thread,
                    stage: Math.min(stage, milestones.length + 1),
                    total: milestones.length + 1,
                    target: milestones[stage - 1] ?? target,
                    previous: last?.id,
                    expected: progress?.stage === stage
                        ? last?.status === 'success'
                            ? last.decision?.steps[1]
                            : last?.decision?.rule
                        : undefined
                }
            }),
            assessment: { gains, fears, score, sources: [...sources] }
        };
    }
    if (at < action.at)
        return result('early');
    if (stage > milestones.length + 1)
        return result('satisfied');
    if (withdrawal) {
        sources.add(withdrawal.source);
        return result('withdrawn');
    }
    if (at > action.until)
        return result('expired');
    if (veto)
        return result('veto');
    if (notice) {
        if (!reports.some((r) => r.source === notice))
            return result('unreceived');
        sources.add(notice);
    }
    if (!last)
        for (const [key, value] of Object.entries(action.expects ?? {})) {
            const info = known.get(key);
            if (!info || info.value !== value)
                return result('unaware');
            sources.add(info.source);
        }
    if (target && holds(target))
        return result('satisfied');
    if (trust) {
        const evidence = trustHistory(reports).get(trust.person) ?? { score: 0, sources: [] };
        checks.push({ ...trust, ...evidence });
        if (evidence.score < trust.min)
            return result('distrust');
    }
    return result(score > 0 ? 'active' : 'averse');
}
export function drives(world, events, at) {
    const goals = [];
    const reasons = new Map();
    for (const a of world.actions) {
        if (!a.policy?.target || a.at > at || a.until < at)
            continue;
        const result = assess(a, events, at);
        if (result.state !== 'active')
            continue;
        goals.push({
            id: a.id,
            actor: a.actor,
            at: a.at,
            until: a.until,
            priority: result.score,
            target: result.pursuit?.target ?? a.policy.target
        });
        reasons.set(a.id, result);
    }
    return { goals, reasons };
}
