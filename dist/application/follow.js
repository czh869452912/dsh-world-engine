import { digest } from '../project/digest.js';
import { sourceId } from '../project/evidence.js';
import { stepsOf, dialogueCoverage } from '../project/history.js';
import { currentBasis } from '../project/works.js';
import { defaultDirection } from '../project/workReferences.js';
import { scriptIndex } from '../project/script.js';
import { usageEvidence } from '../project/historyReview.js';
import { activeViews, pointOfView } from '../project/preferences.js';
import { sceneOrder } from '../project/sceneOrder.js';
// Use immutable work ids for storage. Selecting another primary changes
// reading defaults and dispatch priority without moving a single paragraph.
export function followTargets(settings) {
    return activeViews(settings).map((v) => ({
        work: v.work,
        ...pointOfView(v),
        ...(v.includeSide && { includeSide: true }),
        ...(v.isolated && { isolated: true }),
        ...(v.range && { since: v.since })
    }));
}
const dispatchView = '使用 world_edit({draft,writeView:true,changes:[]}) 调用独立视角子智能体。每次完成一场，沿用最新 draft。';
const matches = (u, t) => u.pov === t.pov && u.view === t.view;
function eligible(b, t) {
    if (!t.includeSide && !b.threads.includes('正文'))
        return false;
    return !t.pov || (b.history?.kind === 'scene' && !!b.history.present?.includes(t.pov));
}
function coverage(v, w, t, pages, priorMain) {
    const covered = new Set();
    const planned = new Map();
    for (const u of w?.units ?? []) {
        const selected = matches(u, t);
        if (selected)
            for (const p of u.picks ?? [])
                planned.set(p.beat, u);
        if (!selected && !priorMain?.has(u.id))
            continue;
        for (const link of usageEvidence(v.project, w, u, pages))
            if (link.active && link.reference)
                covered.add(link.reference.beat);
    }
    return { covered, planned };
}
function touchpoint(w, ranks, position, skip) {
    // A newly recovered scene goes just before the first later scene, even
    // when its chapter already contains dozens of accepted paragraphs.
    return w?.units.find((u) => u !== skip && u.beats.some((b) => (ranks.get(b) ?? -1) > position));
}
function materials(beat, target) {
    return stepsOf(beat).flatMap((step) => (step.facets ?? [])
        .filter((f) => target.pov ? f.viewer === target.pov : target.view === 'global' || f.scope === target.view)
        .map((f) => ({ beat: beat.id, step: step.id, facet: f.id })));
}
function selectedSteps(beat, picks) {
    const selected = new Set(picks.filter((p) => p.beat === beat.id).map((p) => JSON.stringify([p.step, p.facet])));
    return (step, facet) => selected.has(JSON.stringify([step, facet]));
}
// Author-side hints only. A paraphrase can be faithful and a date in
// someone else's speech can be private. Send locations, never the original
// lines, and do not grant a character any information through this check.
function missingTime(beat, picks) {
    const h = beat.history;
    if (h?.kind !== 'scene')
        return;
    const selected = selectedSteps(beat, picks);
    const steps = stepsOf(beat);
    const text = steps
        .flatMap((s) => s.facets?.filter((f) => selected(s.id, f.id)).map((f) => f.text) ?? [])
        .join('\n');
    const absent = (source) => {
        const cues = source?.match(/次日|翌日|隔日|当晚|昨夜|昨晚|今夜|明早|清晨|黎明|破晓|正午|午后|傍晚|黄昏|深夜|凌晨|第[一二三四五六七八九十百\d]{1,5}[天日夜]|[一二三四五六七八九十百两半\d]{1,5}(?:天|日|夜|年|个月|小时|分钟)[前后]/gu);
        return !!cues?.some((cue) => !text.includes(cue));
    };
    const context = [h.heading, h.start, h.end].some(absent);
    const missing = steps
        .filter((s) => absent(s.text))
        .slice(0, 6)
        .map((s) => s.id);
    if (context || missing.length)
        return { context, steps: missing };
}
// A literal exchange can be fully heard but still ambiguous to a writer
// who cannot see the cast. Only locate lines on the author side. Presence
// alone does not grant a speaker label, and deliberate ambiguity is valid.
function speechReview(beat, pov, picks) {
    if (!pov)
        return;
    const selected = selectedSteps(beat, picks);
    const lines = stepsOf(beat).flatMap((s) => {
        if (s.kind !== 'dialogue')
            return [];
        const heard = s.facets?.filter((f) => f.viewer === pov && f.via === 'hearing' && f.verbatim && selected(s.id, f.id));
        if (!heard?.length)
            return [];
        return [{ step: s.id, self: s.actor === pov, marked: heard.some((f) => f.spokenBy) }];
    });
    if (!lines.some((l) => l.self) || !lines.some((l) => !l.self))
        return;
    const missing = lines.filter((l) => !l.marked);
    if (missing.length)
        return { count: missing.length, steps: missing.slice(0, 6).map((l) => l.step) };
}
const speakerHint = 'speechReview 列出双方逐字问答中未标发话方的步骤。若取材不足以区分且允许写明，核对 beat.step 的听觉片段，补 spokenBy:pov（本人）或 other（别人），有意留白可略过。';
// Evenly sample a long scene, preserving the opening and closing. Keep at
// least one available reply, so sampling alone cannot trigger a false gate.
function selection(beat, target) {
    const picks = materials(beat, target);
    if (picks.length <= 64)
        return picks;
    const positions = Array.from({ length: 64 }, (_, i) => Math.round(((picks.length - 1) * i) / 63));
    if (target.pov) {
        const replies = new Set(stepsOf(beat)
            .filter((s) => s.actor !== target.pov && s.kind === 'dialogue')
            .map((s) => s.id));
        if (replies.size && !positions.some((i) => replies.has(picks[i].step))) {
            const reply = picks.findIndex((p) => replies.has(p.step));
            if (reply > 0) {
                const next = positions.findIndex((at) => at > reply);
                positions[Math.min(next, 62)] = reply;
            }
        }
    }
    // Keep existing plans stable when no writer cues are present. A hidden
    // perception never gets a vote in the sampling of a different viewpoint.
    const steps = new Map(stepsOf(beat).map((s) => [s.id, s]));
    const marked = picks.flatMap((p, i) => {
        const facet = steps.get(p.step).facets.find((f) => f.id === p.facet);
        return facet.pace || facet.transition ? [i] : [];
    });
    if (!marked.length)
        return positions.map((i) => picks[i]);
    const selected = new Set([0, picks.length - 1]);
    const reply = positions.find((i) => {
        const s = steps.get(picks[i].step);
        return target.pov && s.actor !== target.pov && s.kind === 'dialogue';
    });
    if (reply !== undefined)
        selected.add(reply);
    for (const i of marked) {
        if (selected.size === 64)
            break;
        selected.add(i);
    }
    const rest = picks.map((_, i) => i).filter((i) => !selected.has(i));
    const slots = 64 - selected.size;
    for (let i = 0; i < slots; i++)
        selected.add(rest[Math.floor(((i + 0.5) * rest.length) / slots)]);
    return [...selected].sort((a, b) => a - b).map((i) => picks[i]);
}
function nextPlan(s, target, work, before) {
    const { beat } = s;
    const picks = selection(beat, target);
    if (!picks.length)
        return;
    const taken = new Set(work?.units.map((u) => u.id));
    // The creation sequence is not the manuscript sequence. Previously
    // issued ids stay valid; new ids do not suggest a scene number.
    const key = 'adapt-' + digest([target.work, beat.id]).slice(0, 12);
    let unit = key;
    for (let n = 2; taken.has(unit); n++)
        unit = key + '-' + n;
    return {
        op: 'work.plan',
        ...(target.work !== 'main' && { work: target.work }),
        unit,
        beats: [beat.id],
        at: s.at,
        ...(before && { before: before.id }),
        ...(target.pov ? { pov: target.pov } : { view: target.view }),
        picks,
        ...defaultDirection
    };
}
// Scan across the accepted boundary only on actual progression or an
// explicit catch-up. Settings changes and unrelated edits never start work.
export function manuscriptFollow(before, after, settings, catchUp = false) {
    if (!settings?.follow)
        return;
    const prior = new Set(before.events.map((e) => e.id));
    const existing = new Set(before.project.beats?.filter((b) => b.history?.kind === 'scene' && !b.history.stage).map((b) => b.id));
    const at = new Map(after.events.map((e) => [e.id, e.at]));
    const all = sceneOrder((after.project.beats ?? []).filter((b) => b.history?.kind === 'scene' && !b.history.stage && b.sources.every((s) => at.has(sourceId(s)))), (s) => at.get(sourceId(s))).map(({ beat, at }, order) => ({
        beat,
        at,
        order,
        past: existing.has(beat.id) && beat.sources.every((s) => prior.has(sourceId(s)))
    }));
    if (!catchUp && !all.some((s) => !s.past && s.beat.sources.some((ref) => !prior.has(sourceId(ref)))))
        return;
    const ranks = new Map(all.map((s) => [s.beat.id, s.order]));
    const pages = new Map(after.project.passages.map((p) => [p.id, p]));
    const works = new Map(after.project.works?.map((w) => [w.id, w]));
    const priorMain = new Set(before.project.works
        ?.find((w) => w.id === 'main')
        ?.units.filter((u) => u.result)
        .map((u) => u.id));
    const queue = followTargets(settings).map((target) => {
        const work = works.get(target.work);
        const scenes = all.filter((s) => (target.since === undefined || s.at > target.since) && eligible(s.beat, target));
        const { covered, planned } = coverage(after, work, target, pages, target.work === 'main' ? priorMain : undefined);
        const missing = scenes.filter((s) => !covered.has(s.beat.id));
        const volume = {
            ...target,
            total: scenes.length,
            remaining: missing.length,
            backlog: missing.filter((s) => s.past).length
        };
        return { volume, work, target, planned, missing, scenes };
    });
    if (!queue.length)
        return;
    const volumes = queue.map((q) => q.volume);
    const index = volumes.some((v) => v.isolated) ? scriptIndex(after) : undefined;
    const repairs = queue
        .flatMap((q) => {
        const work = q.work;
        if (!q.target.isolated || !work || !index)
            return [];
        const approved = new Map(before.project.works?.find((w) => w.id === q.target.work)?.units.map((u) => [u.id, u]));
        const scenes = new Map(q.scenes.map((s) => [s.beat.id, s]));
        return work.units.flatMap((u) => {
            if (!u.result || u.result.draft || currentBasis(work, u, index))
                return [];
            const scene = scenes.get(u.beats[0]);
            const old = approved.get(u.id);
            return [{ q, u, scene, old }];
        });
    })
        .sort((a, b) => (a.scene?.order ?? Infinity) - (b.scene?.order ?? Infinity));
    const firstScene = queue
        .slice()
        .sort((a, b) => (a.missing[0]?.order ?? Infinity) - (b.missing[0]?.order ?? Infinity))[0];
    const current = firstScene.missing[0]?.beat;
    // Check all perspectives on the same scene before dispatching even the
    // primary. A later addition would change a sibling's source version.
    const pending = current
        ? queue.filter((q) => q.missing[0]?.beat === current && !q.planned.has(current.id))
        : [];
    const active = pending.find((q) => !materials(current, q.target).length) ?? firstScene;
    const { target, missing, planned, work } = active;
    const status = {
        ...target,
        total: volumes.reduce((n, v) => n + v.total, 0),
        remaining: volumes.reduce((n, v) => n + v.remaining, 0),
        backlog: volumes.reduce((n, v) => n + v.backlog, 0),
        volumes,
        ...(repairs.length && { reviews: repairs.length }),
        missing: missing.slice(0, 8).map((s) => s.beat.id)
    };
    if (!status.total && !repairs.length)
        return;
    // Preserve intentional existing cuts, but a newly filled hole must not
    // silently become a flashback at the end of the manuscript.
    for (const q of queue) {
        if (!q.work)
            continue;
        const priorIds = new Set(before.project.works
            ?.find((w) => w.id === q.work.id)
            ?.units.filter((u) => u.result)
            .map((u) => u.id));
        const filled = new Set(q.scenes.filter((s) => s.past).map((s) => s.beat.id));
        // A hole can be filled too late OR too early. Place a new scene before
        // the first later written scene, leaving any accepted non-linear cut alone.
        const written = q.work.units.filter((u) => u.result);
        const order = written.map((u) => Math.max(...u.beats.map((b) => ranks.get(b) ?? -1)));
        let latest = -1;
        for (const [i, u] of written.entries()) {
            const rank = Math.min(...u.beats.map((b) => ranks.get(b) ?? Infinity));
            if (!priorIds.has(u.id) &&
                u.beats.some((b) => filled.has(b)) &&
                (latest > rank || (i + 1 < written.length && order[i + 1] >= 0 && order[i + 1] < rank))) {
                const before = written.find((unit, j) => unit !== u && order[j] > rank);
                return {
                    ...status,
                    order: { op: 'work.order', work: q.work.id, unit: u.id, ...(before && { before: before.id }) },
                    next: '补写的旧场与剧本先后不符。按 order 调整新场位置，保留原文顺序。'
                };
            }
            latest = Math.max(latest, order[i]);
        }
    }
    // Finish other pending perspectives at this instant, then repair the
    // source before a later scene can use this draft as its previous prose.
    const repair = repairs[0];
    if (repair && (!missing.length || (repair.scene?.order ?? Infinity) < missing[0].order)) {
        const { q, u, scene, old } = repair;
        const t = q.target;
        const beat = u.beats[0];
        const label = (q.work?.title ?? t.work) + ' · ' + (scene?.beat.title ?? beat);
        const item = {
            ...t,
            unit: u.id,
            beat,
            volumes,
            total: status.total,
            remaining: status.remaining,
            backlog: status.backlog,
            reviews: repairs.length,
            missing: q.missing.slice(0, 8).map((s) => s.beat.id),
            ...(scene && { scene: { title: scene.beat.title ?? beat, at: scene.at } })
        };
        const halt = (reason) => ({
            ...item,
            blocked: reason,
            next: label + ' · ' + reason + '。停止自动写稿与送审，向作者报告，勿删场或重绑。'
        });
        if (old?.result)
            return halt('原稿已采纳，须由作者复核来源或单独修订');
        if (!scene || !matches(u, t) || u.beats.length !== 1 || u.reports?.length || u.tellingAt !== undefined)
            return halt('原编排超出本次独立跟随的视角、时间或场次范围');
        const plan = nextPlan(scene, t, q.work);
        if (!plan)
            return {
                ...item,
                next: label + ' · 原视角缺少可用取材。用 beat.step 核对原步骤并补足真实感知，无依据请用 hold 暂停。'
            };
        plan.unit = u.id;
        // Preserve selections explicitly pinned on a previously approved plan.
        if (old) {
            if (!old.picks?.length ||
                old.picks.some((p) => !materials(scene.beat, t).some((pick) => pick.step === p.step && pick.facet === p.facet && pick.beat === p.beat)))
                return halt('原编排选定的感知已不可用');
            plan.picks = old.picks;
        }
        const dialogue = t.pov && dialogueCoverage(scene.beat, t.pov, plan.picks);
        const speech = speechReview(scene.beat, t.pov, plan.picks);
        return {
            ...item,
            plan,
            repair: { work: t.work, unit: u.id, beat },
            ...(dialogue && { dialogueReview: [{ work: t.work, pov: t.pov, ...dialogue }] }),
            ...(speech && { speechReview: [{ work: t.work, ...speech }] }),
            next: label +
                ' · 已写，来源待复核。' +
                (speech ? speakerHint : '') +
                (dialogue && dialogue.needsReview ? '核对缺失的对方对白，确实听不见才给 unheard。' : '') +
                '用 world_edit({draft,writeView:true,changes:[]}) 核对原单元。材料或后果变化时由同一视角原位修订。'
        };
    }
    if (!missing.length)
        return status;
    const first = missing[0];
    const beat = first.beat.id;
    status.beat = beat;
    status.scene = { title: first.beat.title ?? beat, at: first.at };
    const check = pending.flatMap(({ target }) => {
        if (!target.pov)
            return [];
        const unmarked = stepsOf(first.beat).filter((s) => s.actor === target.pov && !s.facets?.some((f) => f.viewer === target.pov)).length;
        return unmarked ? [{ pov: target.pov, unmarked, available: materials(first.beat, target).length }] : [];
    });
    if (check.length)
        status.checkPerceptions = check;
    // A character's own lines are not the conversation. Inspect the actual
    // selection, including a pinned plan. Never infer hearing from presence.
    const cues = [];
    const exchanges = [];
    const reviews = queue.flatMap(({ target, planned, missing }) => {
        const { pov } = target;
        if (!pov || missing[0]?.beat !== first.beat)
            return [];
        const picks = planned.get(beat)?.picks ?? selection(first.beat, target);
        const times = missingTime(first.beat, picks);
        if (times)
            cues.push({ work: target.work, ...times });
        const speech = speechReview(first.beat, pov, picks);
        if (speech)
            exchanges.push({ work: target.work, ...speech });
        const result = dialogueCoverage(first.beat, pov, picks);
        return result ? [{ work: target.work, pov, ...result }] : [];
    });
    if (reviews.length)
        status.dialogueReview = reviews;
    if (cues.length)
        status.timeReview = cues;
    if (exchanges.length)
        status.speechReview = exchanges;
    const reminder = (check.length ? '先核对 checkPerceptions。本人仍有未标感知的动作或对白。' : '') +
        (exchanges.length ? speakerHint : '') +
        (cues.length
            ? 'timeReview 提示本卷取材中未见相同的时间词。核对 context 对应的场头和首尾、steps 指定的步骤，只补人物确知的转场依据，已换说法可略过。'
            : '') +
        (reviews.length
            ? '核对 dialogueReview。逐项检查对方的对白、引发回应的动作和转场时间地点。读完整现场，以 beat.step 给各卷补足有依据的感知，保留原步骤和已有片段。不要只标本人的步骤，也不能假设在场就听见。'
            : '') +
        (target.isolated &&
            (planned.get(beat)?.picks?.length || materials(first.beat, target).length) &&
            reviews.some((r) => r.work === target.work && r.needsReview)
            ? '本卷缺少全部对方对白，先补确能听见的内容。确实全程听不见才在 writeView 同级用 unheard 说明具体依据。'
            : '');
    const existingPlan = planned.get(beat);
    if (existingPlan) {
        // An accepted single-scene plan already has a pinned selection. Resume
        // that selection without re-planning, or importing any of its free text.
        if (target.isolated &&
            !existingPlan.result &&
            existingPlan.picks?.length &&
            existingPlan.beats.length === 1 &&
            existingPlan.beats[0] === beat &&
            existingPlan.picks.every((p) => p.beat === beat) &&
            !existingPlan.reports?.length &&
            existingPlan.tellingAt === undefined &&
            (existingPlan.at ?? first.at) === first.at) {
            return {
                ...status,
                unit: existingPlan.id,
                plan: {
                    op: 'work.plan',
                    work: target.work,
                    unit: existingPlan.id,
                    beats: [beat],
                    at: first.at,
                    picks: existingPlan.picks,
                    goal: '沿用本场已选取材',
                    stop: '本场最后一个可感知的变化'
                },
                next: reminder + '沿用原编排。' + dispatchView
            };
        }
        if (target.isolated)
            return {
                ...status,
                unit: existingPlan.id,
                blocked: '已有编排或原稿需作者核对',
                next: (work?.title ?? target.work) +
                    ' · ' +
                    beat +
                    ' 已有编排或原稿需作者核对。用 hold 暂停，勿替换原稿。'
            };
        const ref = JSON.stringify({ work: target.work, unit: existingPlan.id });
        return {
            ...status,
            unit: existingPlan.id,
            next: reminder +
                '用 world_read({draft,scene:' +
                ref +
                '}) 核对本卷材料。' +
                (existingPlan.result && !existingPlan.result.draft
                    ? '若原文已写到此场，用 work.write 在保留原引用的基础上补齐 uses，勿重写已有段落。'
                    : '用 work.write 为本卷写完整正文。') +
                '每场 uses 定位实际采用的片段，pick 从 0、row 从 1 计，quote 为该段原句。'
        };
    }
    const plan = nextPlan(first, target, work, touchpoint(work, ranks, first.order));
    if (!plan)
        return {
            ...status,
            next: reminder +
                '先用 world_read({script:true,beat,draft}) 读取缺少取材的现场，以 beat.step 保留步骤并补足 ' +
                (target.pov ? 'viewer 和实际感官 via' : 'scope:' + target.view) +
                ' 的独立 facets。不得扩大知情范围，不能代入未在场的人物。'
        };
    const title = settings.views?.find((v) => v.work === target.work)?.title;
    if (!work && (target.work !== 'main' || title)) {
        const name = after.project.entities?.find((e) => e.kind === 'character' && e.id === target.pov)?.name;
        status.profile = {
            op: 'work.profile',
            work: target.work,
            module: 'novel',
            title: title ?? (name ?? target.pov ?? '视角').slice(0, 190) + ' · 手稿'
        };
    }
    return {
        ...status,
        plan,
        next: reminder +
            (first.past ? '先补最早的缺场，保留已有手稿。' : '') +
            (target.isolated
                ? dispatchView
                : (status.profile ? '先按 profile 建立本卷。' : '') +
                    '按 plan 编排，可合并相邻场，合并时 at 取最后现场时刻。保留 before 的插入位置，沿用最新 draft。核对简报后 work.write 写完整正文和逐场 uses。')
    };
}
// Permit only new pages attached to an eligible historical unit. Existing
// pages must still compare byte-for-byte in the original relative order.
export function insertionPages(before, after, settings) {
    const allowed = new Set();
    if (!settings?.follow)
        return allowed;
    const main = followTargets(settings).find((t) => t.work === 'main');
    if (!main || main.since === before.through)
        return allowed;
    const old = new Map(before.project.beats?.map((b) => [b.id, b]));
    const times = new Map(before.events.map((e) => [e.id, e.at]));
    const original = new Set(before.project.works
        ?.find((w) => w.id === 'main')
        ?.units.filter((u) => u.result)
        .map((u) => u.id));
    for (const u of after.project.works?.find((w) => w.id === 'main')?.units ?? []) {
        if (!matches(u, main) || original.has(u.id) || !u.picks?.length)
            continue;
        if (!u.beats.every((id) => {
            const b = old.get(id);
            return (b &&
                b.history?.kind === 'scene' &&
                !b.history.stage &&
                eligible(b, main) &&
                u.picks.some((p) => p.beat === id) &&
                b.sources.every((s) => times.has(sourceId(s))) &&
                (main.since === undefined ||
                    Math.max(...b.sources.map((s) => times.get(sourceId(s)))) > main.since));
        }))
            continue;
        for (const id of u.result?.pages ?? [])
            allowed.add(id);
    }
    return allowed;
}
// A catch-up request grants adaptation, not another turn of world history.
// New perceptions may be attached to a recorded step; its original action
// and already authorized perceptions must stay intact.
export function checkCatchUp(before, after, settings, ops) {
    const targets = followTargets(settings);
    const shares = new Set(targets.map((t) => t.work));
    const old = new Map(before.project.beats?.map((b) => [b.id, b]));
    const current = new Map(after.project.beats?.map((b) => [b.id, b]));
    for (const op of ops) {
        if (op.op === 'beat.step') {
            const prior = old.get(String(op.id));
            const latest = current.get(String(op.id));
            const a = prior && stepsOf(prior).find((s) => s.id === op.step);
            const b = latest && stepsOf(latest).find((s) => s.id === op.step);
            if (!a ||
                !b ||
                op.before ||
                op.remove ||
                digest({ ...a, facets: undefined }) !== digest({ ...b, facets: undefined }) ||
                a.facets?.some((f) => !b.facets?.some((g) => digest(f) === digest(g))) ||
                b.facets?.some((f) => !a.facets?.some((g) => digest(f) === digest(g)) &&
                    !targets.some((t) => (t.pov ? f.viewer === t.pov : f.scope === t.view))))
                throw Error('补写只能给原步骤补充所选视角的新感知，须保留经过和已有片段。');
            continue;
        }
        if (!['work.plan', 'work.write', 'work.order', 'work.profile', 'work.bind'].includes(op.op) ||
            !shares.has(String(op.work ?? 'main')))
            throw Error('补写任务只能补齐所选手稿，不能推进时间、改写设定或其他作品。');
        if (op.op === 'work.profile' && before.project.works?.some((w) => w.id === (op.work ?? 'main')))
            throw Error('补写期间请保留原作品和文风。');
    }
    const times = new Map(before.events.map((e) => [e.id, e.at]));
    const pages = new Map(before.project.passages.map((page) => [page.id, page]));
    for (const w of after.project.works ?? []) {
        const target = targets.find((t) => t.work === w.id);
        if (!target)
            continue;
        const original = before.project.works?.find((work) => work.id === w.id);
        const units = new Map(original?.units.map((u) => [u.id, u]));
        const { covered } = coverage(before, original, target, pages, w.id === 'main' ? new Set(units.keys()) : undefined);
        for (const u of w.units) {
            const prior = units.get(u.id);
            if (prior?.result) {
                // A re-plan can move the effective time of unchanged prose.
                if (prior.at !== u.at ||
                    prior.tellingAt !== u.tellingAt ||
                    prior.pov !== u.pov ||
                    prior.view !== u.view ||
                    digest(prior.beats) !== digest(u.beats) ||
                    digest(prior.result.pages ?? []) !== digest(u.result?.pages ?? []))
                    throw Error('补写不能改变已有正文的时刻、视角或剧本归属。');
                continue;
            }
            if (prior && !u.result && prior.version === u.version)
                continue;
            if (!matches(u, target))
                throw Error('补写须沿用所选视角。');
            let sourceAt = -1;
            for (const id of u.beats) {
                const beat = old.get(id);
                if (!beat ||
                    beat.history?.kind !== 'scene' ||
                    beat.history.stage ||
                    !eligible(beat, target) ||
                    beat.sources.some((s) => !times.has(sourceId(s))))
                    throw Error('补写须选用本视角跟随范围内已发生的完整现场。');
                const at = Math.max(...beat.sources.map((s) => times.get(sourceId(s))));
                if (target.since !== undefined && at <= target.since)
                    throw Error('该现场早于本卷的跟随范围。');
                if (covered.has(id))
                    throw Error('本卷已经写过该场，请保留原稿，勿重复补写。');
                covered.add(id);
                sourceAt = Math.max(sourceAt, at);
            }
            if ((u.at ?? sourceAt) !== sourceAt || u.tellingAt !== undefined)
                throw Error('补写场次须沿用剧本现场时刻 T' + sourceAt + '，改用回忆或转述请另建普通稿。');
        }
    }
    if (after.through !== before.through || digest(after.events) !== digest(before.events))
        throw Error('补写不能改变世界时间和事件。');
}
export function protectVolumes(before, after) {
    const current = new Map(after.project.works?.map((w) => [w.id, w]));
    for (const w of before.project.works ?? []) {
        if (!w.prose || w.id === 'main')
            continue;
        const units = w.units.filter((u) => u.result?.blocks && !u.result.draft);
        if (!units.length)
            continue;
        const original = new Set(units.map((u) => u.id));
        const next = current.get(w.id)?.units.filter((u) => original.has(u.id));
        if (units.some((u, i) => {
            const n = next?.[i];
            return (!n ||
                n.id !== u.id ||
                n.pov !== u.pov ||
                n.view !== u.view ||
                n.result?.draft ||
                digest(n.result?.blocks ?? []) !== digest(u.result.blocks));
        }))
            throw Error('跟随时不能改动原手稿的正文、顺序或视角 · ' + w.title + '。改写请另建普通草稿。');
    }
}
