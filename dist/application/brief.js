import { authorRows } from './recovery.js';
import { scriptEnding } from './continuity.js';
import { manuscriptFollow } from './follow.js';
import { pointOfView, activeViews } from '../project/preferences.js';
import { workReview } from '../project/workReview.js';
import { scriptIndex, scriptTimeline } from '../project/script.js';
import { coverageCounts } from '../project/coverage.js';
import { publicationCounts } from '../project/publication.js';
import { storyText } from '../project/history.js';
import { tail as paragraphTail } from '../project/excerpts.js';
import { relationPreviews } from '../knowledge/related.js';
import { lastChapter } from '../project/chapters.js';
import { storyTracks, threads } from '../project/threads.js';
import { stateReader } from '../project/state.js';
import { bookFields, kinds, unknownField, templates } from '../project/dossier.js';
import { assessAnchors } from '../project/anchors.js';
import { highlights } from '../plugins/responses.js';
import { beliefs, reportBeliefs } from '../engine/index.js';
// Author tool only. This never feeds the system prompt, a selected passage,
// a character projection, or the public reader timeline.
export const briefLimit = 12288;
const length = (value) => JSON.stringify(value).length;
const clip = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '') + '…';
// Replay deliveries from both old and new events, including a silent tick.
// Report the recipient's belief after arbitration at that tick.
export function deliverySummary(events, from, until) {
    const due = events
        .flatMap((e) => e.messages.flatMap((m) => {
        const at = e.at + (m.delay ?? 0);
        return at > from && at <= until ? [{ at, source: e.id, m }] : [];
    }))
        .sort((a, b) => a.at - b.at);
    if (!due.length)
        return {};
    const arrivals = due.slice(0, 8).map(({ at, source, m }) => {
        const keys = Object.keys(m.believes ?? {});
        const known = keys.length ? beliefs(events, m.to, at) : undefined;
        const note = m.memory?.note ?? m.fragment?.detail;
        return {
            at,
            source,
            actor: m.to,
            via: m.via,
            ...(note && { note: clip(note, 120) }),
            ...(keys.length && {
                beliefs: Object.fromEntries(keys.slice(0, 8).map((k) => [k, known?.get(k)?.value ?? null]))
            })
        };
    });
    return { arrivals, remainingArrivals: due.length - arrivals.length };
}
function recent(view) {
    const facts = new Map();
    const recipients = new Map();
    const scheduled = [];
    for (const e of view.events) {
        for (const [key, value] of Object.entries(e.sets)) {
            facts.delete(key);
            facts.set(key, { key, value, source: e.id });
        }
        for (const message of e.messages) {
            const delivered = e.at + (message.delay ?? 0);
            if (delivered > view.through) {
                scheduled.push({ to: message.to, via: message.via, delivered, source: e.id });
                continue;
            }
            const list = recipients.get(message.to) ?? [];
            list.push({ delivered, source: e.id, message });
            recipients.set(message.to, list);
        }
    }
    const people = [...recipients]
        .map(([actor, list]) => {
        list.sort((a, b) => a.delivered - b.delivered);
        const last = list[list.length - 1];
        return { actor, last, list };
    })
        .sort((a, b) => b.last.delivered - a.last.delivered);
    return {
        facts: [...facts.values()].reverse(),
        scheduled: scheduled.sort((a, b) => a.delivered - b.delivered),
        people: people.slice(0, 5).map(({ actor, last, list }) => {
            const current = reportBeliefs(list);
            const values = [...current.values()].sort((a, b) => Number(b.source === last.source) - Number(a.source === last.source));
            const note = last.message.memory?.note ?? last.message.fragment?.detail;
            return {
                actor,
                received: last.delivered,
                via: last.message.via,
                source: last.source,
                ...(note && { note: clip(note, 100) }),
                ...(values.length && { beliefs: values.slice(0, 4) }),
                ...(values.length > 4 && { more: values.length - 4 })
            };
        }),
        peopleCount: people.length
    };
}
function chapterTail(view) {
    const pages = view.project.passages.slice(-4).reverse();
    return pages.map((p) => {
        const suffix = paragraphTail(p.text, 1400);
        return {
            id: p.id,
            chapter: p.chapter,
            version: p.version,
            event: p.event,
            text: suffix,
            ...(suffix !== p.text && { excerpt: 'tail' }),
            reveals: p.reveals.slice(0, 6),
            ...(p.reveals.length > 6 && { moreReveals: p.reveals.length - 6 })
        };
    });
}
function eventRow(e) {
    return {
        id: e.id,
        at: e.at,
        actor: e.actor,
        status: e.status,
        track: e.fragment?.track,
        summary: e.fragment?.title,
        detail: e.fragment?.detail && clip(e.fragment.detail, 120),
        relation: e.fragment?.relation,
        changes: e.sets
    };
}
function promises(view) {
    const { project: p, review } = view;
    const pages = new Map(p.passages.map((page) => [page.id, page]));
    const stale = new Set(view.review.stale);
    return review.promises
        .map((r, i) => {
        const q = p.promises[i];
        const page = pages.get(q.seed.passage);
        const verified = page && !stale.has(page.id) && q.seed.version === page.version && page.text.includes(q.seed.quote);
        return {
            id: q.id ?? '@' + i,
            title: r.title,
            state: r.state,
            earliest: q.earliest,
            due: q.due,
            overdue: r.overdue,
            ...(r.state !== '已回收' &&
                verified && {
                seed: {
                    passage: q.seed.passage,
                    quote: q.seed.quote.slice(0, 120).replace(/[\uD800-\uDBFF]$/, ''),
                    truncated: q.seed.quote.length > 120
                }
            }),
            ...(q.evidence.some((x) => !x) && { missing: q.evidence.filter((x) => !x).length }),
            anchors: r.anchors.slice(0, 4)
        };
    })
        .sort((a, b) => Number(a.state === '已回收') - Number(b.state === '已回收') || a.due - b.due);
}
function priorityThreads(v) {
    const tracks = storyTracks(v);
    const focus = new Set(v.project.storyAnchors?.filter((a) => a.strength === 'locked').flatMap((a) => a.tracks ?? []));
    const due = new Map();
    const actors = new Map();
    const latest = new Map();
    for (const g of v.project.goals)
        if (g.motive && !g.paused && g.until >= v.through) {
            const t = tracks.resolve(g.motive.thread);
            if (t && g.until < (due.get(t) ?? Infinity)) {
                due.set(t, g.until);
                actors.set(t, g.actor);
            }
        }
    for (const e of v.events)
        for (const id of tracks.linked(e)) {
            const b = tracks.beats.get(e.id)?.find((b) => b.threads.includes(id));
            latest.set(id, b ? 'beat:' + b.id : 'event:' + e.id);
            if (e.actor && !due.has(id))
                actors.set(id, e.actor);
        }
    return threads(v, tracks)
        .map((row) => {
        const deadline = due.get(row.id);
        const why = focus.has(row.id)
            ? '锁定锚点关联'
            : deadline !== undefined && deadline <= v.through + 2
                ? '目标到期 T' + deadline
                : row.next !== undefined && row.next <= v.through + 2
                    ? '已安排 T' + row.next
                    : row.signal?.at === v.through
                        ? '本刻收到消息'
                        : row.change?.at === v.through
                            ? '本刻有变化'
                            : undefined;
        return { ...row, why, actor: actors.get(row.id), ref: latest.get(row.id) };
    })
        .sort((a, b) => Number(!!b.why) - Number(!!a.why));
}
export function authorBrief(db, head, session, context) {
    const { book, project: p, through } = head;
    const base = head.base + 1;
    const coverage = coverageCounts(head);
    const settings = db.authorSettings(session, book);
    const primary = settings.primary ?? 'main';
    const primaryWork = p.works?.find((w) => w.id === primary);
    const isolated = activeViews(settings).some((v) => v.work === primary && v.isolated);
    const active = new Set(db.registry.forView(head).map((d) => d.id));
    const focus = new Set(db.origin(book)?.anchors ?? []);
    const omitted = {};
    const result = {
        world: p.world,
        branch: p.branch,
        line: book,
        base,
        ...(session && { mandate: db.access.terms(book, session) }),
        horizon: through,
        ...publicationCounts(p.passages.length, p.works),
        ...(db.registry.domains.some((d) => d.id === 'script') && {
            script: {
                count: p.beats?.length ?? 0,
                unboundScenes: coverage.unbound,
                coverage,
                ...(settings.complete && { requireCompleteScene: true }),
                ...(settings.offstage && { offstageChoices: '本会话已允许新稿在故事或自动推进中按已采纳的 rule.offer 委派回应。' }),
                ...(settings.follow && {
                    manuscriptFollow: pointOfView(settings),
                    missingScenes: manuscriptFollow(head, head, settings, true)?.remaining ?? 0,
                    volumes: activeViews(settings).length,
                    primary: settings.primary,
                    ...(activeViews(settings).some((v) => v.isolated) && { isolated: true })
                }),
                next: '用 world_read({script:true}) 查剧本。新场用 beat.put 的 history.kind=scene 连写动作、原话和回应。' +
                    (settings.follow
                        ? '已开启手稿自动跟随。补足各视角感知并按 validation.follow 续写。只补缺场时 world_edit({catchUp:true,changes:[]})。'
                        : '仅按作者要求用 work.plan、work.write 演绎作品。') +
                    '仅最新回执为 validated 且有 preflight 时复核，blocked 时先修正最外层 next 所指问题。'
            }
        }),
        currentChapter: primary === 'main' ? lastChapter(p.passages) : undefined,
        ...(primary !== 'main' && {
            primaryManuscript: {
                work: primary,
                title: primaryWork?.title,
                lastUnit: primaryWork?.units
                    .slice()
                    .reverse()
                    .find((u) => !!u.result && !u.result.draft)?.id,
                next: '此稿按作品场次存储，续写给对应 work，不指定 chapter。'
            }
        }),
        passages: [],
        promises: [],
        events: [],
        drafts: [],
        omitted
    };
    // Reserve space for the omission counters and punctuation. Keep whole
    // references and values; a shortened ID is not a usable citation.
    let available = briefLimit - length(result) - 600;
    function add(name, rows, limit, budget, reverse = false, total = rows.length) {
        const keep = [];
        budget = Math.min(available, budget);
        for (const row of rows) {
            if (keep.length >= limit || budget <= 0)
                break;
            const size = length(row) + 1;
            if (size > budget)
                continue;
            keep.push(row);
            budget -= size;
            available -= size;
        }
        if (keep.length)
            result[name] = reverse ? keep.reverse() : keep;
        if (total > keep.length)
            omitted[name] = total - keep.length;
    }
    // Keep actionable work ahead of the wider author context.
    // Retain the most recent historical draft as a handle for follow-up questions.
    const history = session
        ? authorRows(db, book, session, base, db.tasks(book, undefined, session, context), context)
        : db.tasks(book);
    const tasks = history
        .filter((t) => t.base === base && t.status !== 'accepted')
        .sort((a, b) => Number(!!b.selected) - Number(!!a.selected));
    if (session && tasks.length) {
        const live = db.liveDraft(book, session, base, 'session', context);
        if (live && live.status !== 'accepted')
            result.nextRead = { resume: true };
    }
    const previous = history.find((t) => t.status === 'accepted' || t.base !== base);
    if (previous)
        tasks.push(previous);
    const upcoming = recent(head);
    const anchors = assessAnchors(head)
        .filter((r) => r.strength !== 'exploratory' || focus.has(r.id))
        .sort((a, b) => Number(focus.has(b.id)) - Number(focus.has(a.id)) ||
        Number(b.blocked) - Number(a.blocked) ||
        a.end - b.end);
    add('drafts', tasks.map((t) => ({
        draft: t.task + '@' + t.step,
        ...(t.readOnly && { access: 'read-only', next: '请作者在创作任务中复制为本会话稿件' }),
        ...(t.paused && { paused: true }),
        ...(t.selected && { selected: true }),
        assessment: t.assessment,
        objective: t.objective,
        base: t.base,
        status: t.status === 'accepted'
            ? 'accepted'
            : t.base !== base
                ? 'stale'
                : (t.status ?? (t.passed ? 'validated' : 'blocked')),
        ...(t.status === 'rejected' &&
            t.proposal && { feedback: clip(db.feedback(String(t.proposal)) ?? '', 160) })
    })), 5, 1200);
    add('anchors', anchors, 6, 1450);
    if (active.has('storylines') && p.entities?.some((e) => e.kind === 'thread'))
        add('threads', priorityThreads(head), 6, 1600);
    if (active.has('script')) {
        const index = scriptIndex(head);
        const timeline = scriptTimeline(index);
        const ending = scriptEnding(index, timeline);
        if (ending && length(ending) <= Math.min(available, 1800)) {
            result.scriptEnding = ending;
            available -= length(ending) + 20;
        }
        const recent = timeline
            .filter((r) => r.at <= through)
            .slice(-6)
            .reverse();
        const future = timeline.find((r) => r.at > through);
        if (future)
            recent.splice(1, 0, future);
        add('works', (p.works ?? []).map((w) => {
            const { delivery: r, review } = workReview(w, index.pageVersions);
            const changed = review.filter((u) => u.changed);
            return {
                id: w.id,
                title: w.title,
                module: w.module,
                guide: w.style && clip(w.style.guide, 120),
                total: r.total,
                written: r.written,
                ready: r.ready,
                ...(changed.length && { changedPages: { units: changed.length, next: changed[0].unit } }),
                next: r.remaining[0]?.id
            };
        }), 4, 820);
        add('beats', recent.map(({ beat: b, at }) => ({
            id: b.id,
            at,
            state: index.inspect(b).state,
            threads: b.threads,
            title: b.title,
            ...((b.story || b.history) && { story: clip(storyText(b), 120) }),
            choice: clip(b.choice, 90),
            stakes: clip(b.stakes, 80)
        })), 3, 760, false, p.beats?.length);
    }
    if (focus.size)
        add('lineAnchors', anchors.filter((a) => focus.has(a.id)).map((a) => a.id), 16, 500);
    if (primary === 'main' && !isolated)
        add('passages', chapterTail(head), 4, 3400, true, p.passages.length);
    if (primary !== 'main' && primaryWork && !isolated)
        add('primaryTail', primaryWork.units
            .slice(-4)
            .reverse()
            .flatMap((u) => u.result?.blocks?.length && !u.result.draft
            ? [
                {
                    work: primary,
                    unit: u.id,
                    text: paragraphTail(u.result.blocks.at(-1).text, 1000)
                }
            ]
            : []), 4, 2600);
    add('promises', promises(head), 6, 1550);
    if (active.has('responses'))
        add('signals', highlights(head.events, through, -1, p), 3, 950);
    add('facts', upcoming.facts, 12, 1250);
    add('people', upcoming.people, 5, 1450, false, upcoming.peopleCount);
    add('scheduled', upcoming.scheduled, 4, 600);
    if (active.has('characters')) {
        const mentioned = new Set(head.events
            .slice(-16)
            .flatMap((e) => [
            e.actor,
            ...(e.fragment?.relation?.slice(0, 2) ?? []),
            ...e.messages.map((m) => m.to)
        ]));
        const tail = p.passages
            .slice(-4)
            .map((t) => t.text.slice(-1400))
            .join('\n');
        const entries = (p.entities ?? [])
            .map(stateReader(head))
            .map((e) => ({
            rank: (e.kind === 'character' && mentioned.has(e.id) ? 2 : 0) + (tail.includes(e.name) ? 1 : 0),
            id: e.id,
            kind: e.kind,
            name: e.name,
            profile: Object.fromEntries([...new Set([...templates[e.kind].core, ...(e.state?.slice(0, 4).map((s) => s.field) ?? [])])].map((key) => [key, clip(String(e.profile?.[key] ?? unknownField), 44)])),
            summary: e.summary ? clip(e.summary, 100) : undefined
        }))
            .sort((a, b) => b.rank - a.rank);
        add('entities', entries.map(({ rank, ...e }) => e), 6, 900);
        const goals = p.goals.filter((g) => g.at <= through && g.until >= through && !g.paused);
        add('goals', goals.map((g) => ({ id: g.id, actor: g.actor, until: g.until, target: g.target })), 5, 700);
        const nearby = entries
            .filter((e) => e.rank)
            .slice(0, 6)
            .map((e) => e.kind + ':' + e.id);
        if (!nearby.length) {
            // During setup there may be no prose or scene actors yet.
            const relations = p.relations ?? [];
            for (let i = relations.length - 1; i >= 0 && nearby.length < 6; i--) {
                const r = relations[i];
                if (r.event || r.ended)
                    continue;
                for (const ref of [r.from, r.to])
                    if (!nearby.includes(ref) && nearby.length < 6)
                        nearby.push(ref);
            }
        }
        add('connections', relationPreviews(head, nearby), 4, 1050);
        add('profileFields', kinds.flatMap((kind) => {
            const fields = bookFields(kind, p.entities).slice(0, 6);
            return fields.length ? [{ kind, fields: Object.fromEntries(fields.map((f) => [f.key, f.type])) }] : [];
        }), kinds.length, 620);
    }
    const recentEvents = [];
    for (let i = head.events.length - 1; i >= 0 && recentEvents.length < 32; i--) {
        const e = head.events[i];
        if (e.fragment?.track === '正文' &&
            e.fragment.detail === '创作场景' &&
            !e.actor &&
            !e.fragment.relation &&
            !e.messages.length &&
            !Object.keys(e.sets).length)
            continue;
        recentEvents.push(e);
    }
    add('events', recentEvents.map(eventRow), 10, 2100, true, head.events.length);
    if (Object.keys(omitted).length)
        result.more =
            '省略数量见 omitted。按 passage 读原段，按 actor 查人物，按 refs 读对象或用 world_query 搜索。' +
                (omitted.threads ? '用 world_read({threads:true}) 分页检查故事线。' : '');
    else
        delete result.omitted;
    return JSON.stringify(result);
}
