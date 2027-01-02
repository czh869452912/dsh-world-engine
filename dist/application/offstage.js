import { driveProgress, goalProgress } from '../engine/index.js';
import { eventEvidence } from '../project/evidence.js';
import { receiptUses } from '../project/receipts.js';
import { scenario } from '../project/schema.js';
import { stepSource, stepsOf } from '../project/history.js';
import { scriptIndex, unitSources } from '../project/script.js';
import { passageTimes } from '../project/chapters.js';
import { usageEvidence } from '../project/historyReview.js';
import { storyTracks } from '../project/threads.js';
import { recordedChoices, replyBasis, replyContext, replyProblems } from '../project/reply.js';
import { roleLimits } from '../project/roleLog.js';
import { messageReview } from './messageReview.js';
// A message sent now may be visible, but cannot trigger another decision in
// that same round. A delayed one can be used in the round in which it arrives.
export function arrivals(before, after) {
    const rows = [];
    for (const e of after.events) {
        if (e.at > after.through)
            continue;
        for (const [index, m] of e.messages.entries()) {
            const delivered = e.at + (m.delay ?? 0);
            const at = Math.max(e.at + 1, delivered);
            if (at <= before.through || delivered > after.through)
                continue;
            rows.push({ actor: m.to, source: e.id, via: m.via, index, delivered, at });
        }
    }
    return rows.sort((a, b) => a.at - b.at || a.delivered - b.delivered || compare(a.source, b.source) || a.index - b.index);
}
const compare = (a, b) => (a < b ? -1 : a === b ? 0 : 1);
export function foreground(v, tracks = storyTracks(v)) {
    const slots = new Map();
    const events = new Set();
    // Failed attempts can lose their successful-outcome fragment.
    const primary = new Set(v.project.actions.filter((a) => a.fragment?.track === '正文').map((a) => a.id));
    for (const e of v.events) {
        const main = tracks.beats.get(e.id)?.filter((b) => b.threads.includes('正文')) ?? [];
        if (!main.length && !tracks.prose.has(e.id) && e.fragment?.track !== '正文' && !primary.has(e.id))
            continue;
        events.add(e.id);
        const present = slots.get(e.at) ?? new Set();
        if (e.actor)
            present.add(e.actor);
        for (const b of main) {
            if (b.history?.kind !== 'scene')
                continue;
            if (b.sources.length === 1)
                for (const actor of b.history.present ?? [])
                    present.add(actor);
            for (const step of stepsOf(b)) {
                if (step.actor && stepSource(b, step) === 'event:' + e.id)
                    present.add(step.actor);
            }
        }
        slots.set(e.at, present);
    }
    return { events, slots };
}
// An author may know a visitor by name when the viewpoint still calls
// them "the woman with the suitcase". This is a local reading cue only:
// the viewpoint may already know the visitor from an earlier encounter.
function reviewNames(before, after, entries, deliveries) {
    const work = after.project.works?.find((w) => w.id === 'main');
    if (!work?.units.length)
        return;
    const since = new Map();
    // A recipient can walk onstage by their first chance to reply. Their mail
    // then no longer belongs in the offstage queue, but may still be private.
    for (const d of deliveries)
        since.set(d.actor, Math.min(d.delivered, since.get(d.actor) ?? Infinity));
    for (const e of entries) {
        if (e.kind !== 'action' || !e.actor || e.at === undefined)
            continue;
        since.set(e.actor, Math.min(e.at, since.get(e.actor) ?? Infinity));
    }
    if (!since.size)
        return;
    const old = new Map(before.project.passages.map((p) => [p.id, p.text]));
    const changedText = after.project.passages
        .filter((p) => old.get(p.id) !== p.text)
        .map((p) => p.text)
        .join('\n');
    if (!changedText)
        return;
    const people = after.project.entities?.filter((e) => e.kind === 'character' && since.has(e.id) && changedText.includes(e.name)) ?? [];
    if (!people.length)
        return;
    const index = scriptIndex(after);
    const times = passageTimes(after);
    // Keep the reader's encounter order separate for each viewpoint. Earlier
    // cameos can be in the accepted manuscript. A flash-forward cannot teach
    // the viewpoint a name retroactively.
    const sightings = new Map();
    const named = new Map();
    for (const unit of work.units) {
        if (!unit.pov || !unit.result?.pages || unit.result.draft)
            continue;
        // A caller may be named without ever entering the scene.
        const changed = unit.result.pages.flatMap((id, i) => {
            const at = times.get(id);
            const text = index.pages.get(id)?.text;
            if (at === undefined || !text || old.get(id) === text)
                return [];
            return [{ at, text, row: i + 1 }];
        });
        let source;
        try {
            source = unitSources(unit, index);
        }
        catch {
            // Stale or incompatible picks already have their own production issue.
            continue;
        }
        const used = usageEvidence(after.project, work, unit, index.pages).flatMap(({ active, link, reference }) => {
            const pick = source.facets[link.pick];
            if (!active || !reference || !pick)
                return [];
            const beat = index.beats.get(reference.beat);
            const step = stepsOf(beat).find((s) => s.id === reference.step);
            const seen = pick.facet.via === 'sight' && step?.kind === 'action' ? step.actor : undefined;
            return [{ row: link.row, at: pick.at, text: pick.facet.text, seen }];
        });
        for (const { id: actor, name } of people) {
            if (actor === unit.pov)
                continue;
            const key = JSON.stringify([unit.pov, actor]);
            const earlier = sightings.get(key);
            for (const u of used)
                if (u.seen === actor && !u.text.includes(name))
                    sightings.set(key, Math.min(u.at, sightings.get(key) ?? Infinity));
            const reports = source.reports.filter((r) => r.note?.includes(name) || r.detail?.includes(name));
            const mentions = used.filter((u) => u.text.includes(name));
            const known = named.get(key);
            for (const u of [...reports, ...mentions])
                named.set(key, Math.min(u.at, named.get(key) ?? Infinity));
            const first = changed.find((p) => p.at >= since.get(actor) && p.text.includes(name));
            if (!first || reports.length || (known !== undefined && known <= first.at))
                continue;
            // A reveal at the end of the scene cannot justify naming the visitor
            // on the first page. Only live citations up to this paragraph count.
            const cited = mentions.filter((u) => u.row <= first.row);
            if (cited.length &&
                (earlier === undefined || earlier > first.at || cited.some((u) => u.seen !== actor)))
                continue;
            entries.push({
                kind: 'name',
                state: 'review',
                actor,
                unit: unit.id,
                row: first.row,
                at: first.at,
                ...(cited.length && { reason: '先前的动作未点名，这次仅在动作的视觉片段中出现姓名。' })
            });
        }
    }
}
// Derived from a whole, immutable author candidate, never from a trimmed
// summary. Replaying, inspecting a prior step and changing line do not write.
export function offstageScan(before, after, registry, log) {
    const world = scenario(after.project, registry);
    const options = world.actions;
    const tracks = storyTracks(after);
    const main = foreground(after, tracks);
    const outcomes = new Map(after.events.map((e) => [e.id, e]));
    const answered = receiptUses(after.events, after.through, after.project);
    const evidence = eventEvidence(after);
    const entries = [];
    const drivers = new Set();
    const actors = new Set();
    const active = new Set();
    const offers = new Set();
    const rules = new Map();
    const byGoal = new Map();
    const impacts = new Map();
    const actions = new Set();
    const recorded = new Set();
    let acted = 0;
    let scheduled = 0;
    let pending = 0;
    let due = 0;
    const trigger = (thread) => {
        const resolved = tracks.resolve(thread);
        if (resolved)
            drivers.add(resolved);
    };
    for (const g of world.goals) {
        if (g.until <= before.through)
            continue;
        actors.add(g.actor);
        if (g.paused)
            continue;
        active.add(g.actor);
        trigger(g.motive?.thread);
    }
    for (const a of options) {
        if ((a.repeat?.end ?? a.until ?? (a.repeat ? Infinity : a.at)) <= before.through)
            continue;
        if (a.actor && a.policy) {
            actors.add(a.actor);
            if (a.policy.target || a.policy.commitment)
                active.add(a.actor);
        }
        if (a.policy?.commitment)
            trigger(a.policy.commitment.thread);
        if (a.repeat || a.at > before.through) {
            trigger(a.fragment?.track);
            for (const id of tracks.linked(a))
                drivers.add(id);
        }
    }
    for (const r of world.rules) {
        rules.set(r.actor, (rules.get(r.actor) ?? 0) + 1);
        if (r.offer)
            offers.add(r.actor);
        if (active.has(r.actor))
            trigger(r.fragment?.track);
    }
    for (const e of after.events) {
        if (e.at > after.through)
            continue;
        for (const thread of tracks.linked(e))
            recorded.add(thread);
        const prior = e.at <= before.through;
        if (e.goal && e.decision)
            byGoal.set(e.goal, e);
        if (!tracks.hidden(e) || main.events.has(e.id))
            continue;
        // Anonymous initial facts are not an offstage story line.
        if (!e.actor && !e.fragment && !e.routine && !tracks.beats.has(e.id))
            continue;
        const proof = evidence.get(e.id);
        const affected = proof?.uses.filter((u) => u.at > before.through && main.events.has(u.id)) ?? [];
        if (prior && !affected.length)
            continue;
        for (const u of affected)
            impacts.set(u.id, { event: u.id, at: u.at, status: u.status });
        if (!prior) {
            if (e.routine)
                scheduled++;
            if (e.decision)
                acted++;
            actions.add(e.id);
        }
        entries.push({
            kind: prior ? 'impact' : e.routine ? 'routine' : 'action',
            event: e.id,
            at: e.at,
            actor: e.actor,
            thread: tracks.linked(e)[0],
            state: e.status,
            changes: proof?.changes.length ?? 0,
            ...(affected.length && { usedBy: affected.slice(0, 5).map((u) => u.id) }),
            ...(affected.length > 5 && { moreUses: affected.length - 5 })
        });
        for (let i = 5; i < affected.length; i += 5) {
            entries.push({
                kind: 'impact',
                event: e.id,
                at: e.at,
                state: e.status,
                usedBy: affected.slice(i, i + 5).map((u) => u.id),
                ...(i + 5 < affected.length && { moreUses: affected.length - i - 5 })
            });
        }
    }
    const decisions = {
        asked: log?.rows.length ?? 0,
        selected: 0,
        waiting: 0,
        review: 0,
        unavailable: 0,
        conflict: 0,
        invalidated: 0,
        more: !!log?.more,
        ...(log?.limits?.length && { limits: log.limits.map((k) => roleLimits[k]) })
    };
    const invalid = new Set(log ? replyProblems(after).map((issue) => issue.goal) : []);
    const waiting = new Set();
    const mail = (r) => JSON.stringify([r.source, r.index]);
    for (const { basis, ...row } of log?.rows ?? []) {
        const context = replyContext(after, row, row.contextVersion ?? 1);
        const action = row.goal && byGoal.get(row.goal);
        const stale = !context ||
            replyBasis(context, recordedChoices(after.project, row, row.choices)) !== basis ||
            (row.state === 'selected' && (!action || invalid.has(row.goal)));
        const state = stale ? 'invalidated' : row.state;
        if (state === 'wait')
            waiting.add(mail(row));
        decisions[state === 'wait' ? 'waiting' : state]++;
        entries.push({ kind: 'choice', ...row, state, ...(action && { event: action.id }) });
    }
    const deliveries = arrivals(before, after);
    for (const d of deliveries) {
        if (main.slots.get(d.at)?.has(d.actor))
            continue;
        const response = answered(d);
        const origin = outcomes.get(d.source);
        const feedback = origin?.actor === d.actor && origin.decision && ['行动结果', '领用', '入库'].includes(d.via);
        const state = response
            ? response.state
            : d.at > after.through
                ? 'nextRound'
                : feedback
                    ? 'feedback'
                    : waiting.has(mail(d))
                        ? 'wait'
                        : 'open';
        if (d.at <= after.through)
            due++;
        if (state === 'open')
            pending++;
        entries.push({ kind: 'mail', ...d, state, event: response?.event.id, rules: rules.get(d.actor) ?? 0 });
    }
    for (const g of world.goals) {
        if (g.until <= before.through)
            continue;
        const action = byGoal.get(g.id);
        const result = g.at <= after.through ? goalProgress(world, after.events, g, after.through) : undefined;
        const goalState = result?.state ?? (g.paused ? 'paused' : 'scheduled');
        const missing = !rules.has(g.actor) && ['waiting', 'dormant', 'expired', 'scheduled'].includes(goalState);
        entries.push({
            kind: 'goal',
            actor: g.actor,
            goal: g.id,
            at: g.at,
            until: g.until,
            event: action?.id,
            state: missing ? 'missingRule' : goalState,
            goalState,
            ...(action && { lastAttempt: action.status }),
            rules: rules.get(g.actor) ?? 0,
            thread: g.motive?.thread,
            ...(goalState === 'expired' && { reason: '已到行动期限，核对结果与当时所知。' })
        });
    }
    for (const a of options) {
        if (!a.actor || !a.policy?.target || (a.until ?? a.at) <= before.through)
            continue;
        const action = byGoal.get(a.id);
        const goalState = a.at > after.through ? 'scheduled' : driveProgress(world, after.events, a, after.through).state;
        entries.push({
            kind: 'drive',
            actor: a.actor,
            at: a.at,
            until: a.until,
            goal: a.id,
            thread: a.policy.commitment?.thread,
            rules: rules.get(a.actor) ?? 0,
            event: action?.id,
            state: !rules.has(a.actor) && goalState === 'blocked' ? 'missingRule' : goalState,
            goalState,
            ...(action && { lastAttempt: action.status })
        });
    }
    reviewNames(before, after, entries, deliveries);
    if (after.through > before.through)
        for (const location of messageReview(before, after, tracks))
            entries.push({ kind: 'message', state: 'review', ...location });
    entries.sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
    for (const t of tracks.declarations) {
        const state = drivers.has(t.id) ? 'configured' : recorded.has(t.id) ? 'recorded' : 'outline';
        entries.push({ kind: 'thread', thread: t.id, state });
    }
    for (const e of after.project.entities ?? []) {
        if (e.kind !== 'character' || actors.has(e.id))
            continue;
        const motive = e.profile?.['动机'] ?? e.profile?.['目标'];
        if (!rules.has(e.id) && (!motive || motive === '待定'))
            continue;
        entries.push({
            kind: 'character',
            actor: e.id,
            rules: rules.get(e.id) ?? 0,
            state: offers.has(e.id) ? 'offer' : rules.has(e.id) ? 'missingGoal' : 'description'
        });
    }
    const counts = {
        from: before.through,
        to: after.through,
        deliveries: due,
        open: pending,
        actions: actions.size,
        autonomous: acted,
        routines: scheduled,
        affected: impacts.size,
        ...(log && { decisions }),
        unconfigured: entries.filter((r) => ['missingGoal', 'description', 'missingRule', 'outline'].includes(r.state)).length
    };
    return {
        counts,
        entries,
        impacts: [...impacts.values()].sort((a, b) => b.at - a.at || compare(a.event, b.event))
    };
}
export function offstageSummary(before, after, registry, draft, log, authorDetails = false) {
    if (before.through >= after.through)
        return;
    const { counts, entries, impacts } = offstageScan(before, after, registry, log);
    if (!entries.length && !log)
        return;
    const names = entries.filter((e) => e.kind === 'name');
    const copied = entries
        .filter((e) => e.kind === 'message')
        .map(({ beat, step, unit, row }) => ({ beat, step, unit, row }));
    const speech = copied.filter((e) => e.beat).at(-1);
    const page = copied.filter((e) => e.unit).at(-1);
    // Human-readable labels are confined to the task inspector. A role never
    // receives the list of other choices, and the author tool gets only counts.
    const details = authorDetails && {
        ...(copied.length && { messages: copied.slice(-3) }),
        names: names.slice(-3).map((e) => ({
            unit: e.unit,
            row: e.row,
            person: after.project.entities?.find((c) => c.kind === 'character' && c.id === e.actor)?.name
        })),
        choices: entries
            .filter((e) => e.kind === 'choice')
            .map((e) => {
            const rule = after.project.rules.find((r) => r.id === e.rule);
            return {
                at: e.at,
                person: after.project.entities?.find((c) => c.kind === 'character' && c.id === e.actor)?.name ?? e.actor,
                state: e.state,
                ...(e.state === 'selected' && {
                    label: rule?.offer?.label,
                    result: after.events.find((event) => event.id === e.event)?.status
                })
            };
        }),
        recent: impacts.slice(0, 3).map((e) => ({
            at: e.at,
            status: e.status,
            title: after.project.beats?.find((b) => b.threads.includes('正文') && b.sources.includes('event:' + e.event))
                ?.title ??
                after.project.actions.find((a) => a.id === e.event)?.fragment?.title ??
                '主戏行动'
        }))
    };
    return {
        ...counts,
        ...(copied.length && {
            messageReview: {
                count: copied.length,
                ...copied.at(-1),
                ...(speech && { readLine: { draft, script: true, beat: speech.beat, step: speech.step } }),
                ...(page && {
                    readManuscript: {
                        draft,
                        scene: { work: 'main', unit: page.unit },
                        manuscript: true,
                        ...(page.row > 1 && { offset: page.row - 1 })
                    }
                }),
                hint: '主戏出现了场外口信原话，未查到当时由此人发出或已送给此人。若需保密，分别用 world_read 读取所列参数。改对白用 beat.step 同改逐字片段，重选用 work.plan，再 work.write 核对 uses.pick 从 0 起、row 从 1 起。按 read 查全部 message。'
            }
        }),
        ...(names.length && {
            nameReview: {
                count: names.length,
                unit: names.at(-1).unit,
                row: names.at(-1).row,
                hint: '核对首次点名。写到该段时缺少姓名依据，或先前未点名、这次仅在所见动作中直接写出姓名。未认出可沿用代称。按 read 查 name。'
            }
        }),
        ...(details && { details }),
        ...(impacts.length && { main: impacts.slice(0, 3) }),
        ...(impacts.length > 3 && { moreMain: impacts.length - 3 }),
        read: { draft, offstage: true },
        ...(counts.decisions &&
            (counts.decisions.more ||
                counts.decisions.unavailable ||
                counts.decisions.review ||
                counts.decisions.invalidated ||
                counts.decisions.conflict) && {
            attention: '有待核对、过期或未派发的选择，按 read 查记录。勿把它们写成已发生的事。'
        }),
        next: impacts.length
            ? '主戏受场外行动影响。先核对 main 的实际成败与现场 outcome，再写人物能感知的后果。'
            : '按需查 read。动机、来信和选项不能证明已经行动。不要借对白把未证实的行动当成事实，保留作者要求的秘密。'
    };
}
export function offstagePage(scan, offset, limit, draft) {
    const page = [];
    let size = 0;
    for (const row of scan.entries.slice(offset, offset + limit)) {
        const bytes = JSON.stringify(row).length;
        if (size + bytes > 8000 && page.length)
            break;
        size += bytes;
        page.push(row);
    }
    const next = offset + page.length;
    return {
        ...scan.counts,
        total: scan.entries.length,
        rows: page,
        ...(next < scan.entries.length && { nextRead: { draft, offstage: true, limit, offset: next } }),
        guide: '按本稿与基线的推演区间核对。mail.at 是最早可行动时刻。open 仅表示未查到明确回应。outline 仅登记线，description 仅文字动机，missingGoal 缺触发目标，missingRule 缺可行规则。配置用 goal.put、rule.put、drive.put 或 routine.put。已发生的行动用 sources 引用，不重复创建。'
    };
}
