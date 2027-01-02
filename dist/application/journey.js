import { z } from 'zod';
import { digest } from '../project/digest.js';
import { sourceId } from '../project/evidence.js';
import { historyGaps, stepsOf, stepSource } from '../project/history.js';
import { id } from '../project/model.js';
import { sceneOrder } from '../project/sceneOrder.js';
import { scriptIndex } from '../project/script.js';
import { placeholder } from '../project/delivery.js';
const reason = z
    .string()
    .trim()
    .min(4)
    .max(360)
    .refine((s) => !placeholder(s), '请写实际变化或原因');
const reached = z
    .object({
    index: z.number().int().positive(),
    beat: id,
    step: id,
    change: reason,
    parallel: id.optional(),
    wait: reason.optional()
})
    .strict()
    .refine((r) => !!r.parallel !== !!r.wait, '有场外行动给 parallel 的现场 ID，否则说明 wait 的具体依据');
export const journeyFields = {
    milestones: z
        .array(id)
        .min(1)
        .max(64)
        .refine((items) => new Set(items).size === items.length && items.every((s) => !placeholder(s)), '请按先后列出不同的目标，省略占位项')
        .optional(),
    reached: z.array(reached).min(1).max(64).optional(),
    hold: reason.optional()
};
// A route belongs to one draft. Re-derive evidence from the resolved script
// on every read. Changing a source or an action opens that point and its
// dependents again. Adding POV facets alone cannot erase a real action.
function timeline(before, after) {
    const known = new Set(before.events.map((e) => e.id));
    const at = new Map(after.events.map((e) => [e.id, e.at]));
    const rows = sceneOrder((after.project.beats ?? []).filter((b) => b.history?.kind === 'scene' &&
        !b.history.stage &&
        b.sources.every((s) => at.has(sourceId(s))) &&
        b.sources.some((s) => !known.has(sourceId(s)))), (s) => at.get(sourceId(s)));
    const index = scriptIndex(after);
    const positions = new Map(rows.map(({ beat, at }, order) => [beat.id, { beat, at, order }]));
    const position = (r) => {
        const item = positions.get(r.beat);
        if (!item || historyGaps(item.beat, index).length)
            throw Error('请用本稿已经发生的完整目标现场证明进度');
        const { beat, order } = item;
        const steps = stepsOf(beat);
        const offset = steps.findIndex((s) => s.id === r.step);
        const step = steps[offset];
        const ref = step && stepSource(beat, step);
        if (!step || !ref || known.has(sourceId(ref)) || !['action', 'dialogue'].includes(step.kind))
            throw Error('请用本次实际发生的动作或对白 step 标记人物的选择或改变');
        const event = index.events.get(sourceId(ref));
        let side;
        if (r.parallel) {
            if (r.parallel === r.beat)
                throw Error('不能用目标现场自身充当并行行动');
            const other = positions.get(r.parallel);
            if (!other ||
                other.at > event.at ||
                other.beat.threads.includes('正文') ||
                historyGaps(other.beat, index).length ||
                !stepsOf(other.beat).some((s) => s.actor))
                throw Error('parallel 需指向截至该步本轮确有行动的独立场外现场。未到时机请用 wait 说明');
            side = [other.beat.id, other.beat.sources, other.at, stepsOf(other.beat).map(({ facets, ...s }) => s)];
        }
        const { facets, ...action } = step;
        return { order, offset, at: event.at, basis: digest([beat.id, action, event, side]) };
    };
    return {
        position,
        scenes: rows.filter((row) => row.beat.threads.includes('正文')).length,
        sideScenes: rows.filter((row) => !row.beat.threads.includes('正文')).length
    };
}
function verified(before, after, journey, add = []) {
    const { position, scenes, sideScenes } = timeline(before, after);
    const evidence = [];
    let prior;
    let reopened = false;
    function append(r, saved) {
        if (r.index !== evidence.length + 1 || r.index > journey.milestones.length)
            throw Error('请按 milestones 顺序核对当前目标 index=' + (evidence.length + 1));
        const row = position(r);
        if (saved && row.basis !== saved)
            throw Error('现场已经修订，需重新核对该目标及后续进度');
        if (prior &&
            (row.at < prior.at ||
                row.order < prior.order ||
                (row.order === prior.order && row.offset <= prior.offset)))
            throw Error('请用按剧情先后排列的不同动作或对白作为推进依据');
        if (r.parallel && evidence.some((e) => e.parallel === r.parallel))
            throw Error('该场外行动已记录，请核对后续变化或说明暂缓原因');
        evidence.push({ ...r, basis: row.basis });
        prior = row;
    }
    for (const r of journey.evidence) {
        try {
            append(r, r.basis);
        }
        catch {
            reopened = true;
            break;
        }
    }
    for (const r of add)
        append(r);
    return { evidence, scenes, sideScenes, reopened };
}
export function updateJourney(before, after, old, auto, edit) {
    const { milestones, reached, hold } = edit;
    if (old?.milestones.length && milestones && JSON.stringify(old.milestones) !== JSON.stringify(milestones))
        throw Error('本稿推进目标已保存，继续时省略 milestones。更换终点请保留此稿并另起任务');
    const planned = old?.milestones.length ? old.milestones : (milestones ?? []);
    if (!planned.length && reached)
        throw Error('先用 milestones 列出本轮希望达成的变化');
    if (!old && !planned.length) {
        if (!auto) {
            if (hold)
                throw Error('hold 仅用于暂停自动推进');
            return;
        }
        const past = new Set(before.events.map((e) => e.id));
        const added = new Set(after.events.filter((e) => !past.has(e.id)).map((e) => e.id));
        const approved = new Set(before.project.beats?.map((b) => b.id));
        const scene = after.project.beats?.some((b) => (b.history?.kind === 'scene' &&
            !b.history.stage &&
            !approved.has(b.id) &&
            b.sources.some((s) => !past.has(sourceId(s)))) ||
            b.sources.some((s) => added.has(sourceId(s))));
        if (!scene && !hold)
            return;
    }
    const current = { milestones: planned, evidence: old?.evidence ?? [], hold };
    if (reached)
        current.evidence = verified(before, after, current, reached).evidence;
    return current;
}
export function journeyProgress(before, after, journey) {
    if (!journey)
        return;
    const { milestones, hold } = journey;
    const { evidence, scenes, sideScenes, reopened } = verified(before, after, journey);
    const done = evidence.length;
    const current = milestones[done];
    const complete = !!milestones.length && !current && !hold;
    const next = hold
        ? '已暂停，等待作者决定。沿用本稿继续编辑即可恢复。'
        : !milestones.length
            ? '沿用最新 draft，world_edit({draft,milestones:["要发生的改变", "最终停笔处"],changes:[]})。完整拆出作者的方向，目标与场数无关。'
            : current
                ? '先把当前变化的诱因、尝试、阻力和后果写透，可跨多场。先看 offstage 的实际影响，按需核对 parallelCandidates。已有行动用 sources 补现场。实际达成才用 world_edit({draft,reached:[{index:' +
                    (done + 1) +
                    ',beat,step,change,parallel 或 wait}],changes:[]})。'
                : '所有目标已落到现场，请核对原指令、手稿和送审前复核。';
    return {
        done,
        total: milestones.length,
        complete,
        scenes,
        sideScenes,
        hold,
        reopened,
        current,
        destination: milestones.at(-1),
        upcoming: milestones.slice(done + 1, done + 4),
        last: evidence.at(-1)?.change,
        next,
        records: milestones.map((goal, i) => {
            const point = evidence[i];
            if (!point)
                return { goal };
            const { basis, ...proof } = point;
            return { goal, ...proof };
        })
    };
}
// Human-readable evidence belongs only to the expanded author review.
// Parent model receipts retain stable IDs and the compact route summary.
export function journeyLabels(v, route, done) {
    const beats = new Map(v.project.beats?.map((b) => [b.id, b]));
    const events = new Map(v.events.map((e) => [e.id, e.at]));
    const names = new Map(v.project.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e.name]));
    const caption = (id) => {
        const b = beats.get(id);
        return b?.title ?? (b?.history?.kind === 'scene' ? b.history.heading : undefined) ?? id;
    };
    return route.evidence.slice(0, done).map((r) => {
        const b = beats.get(r.beat);
        const step = stepsOf(b).find((s) => s.id === r.step);
        return {
            at: events.get(sourceId(stepSource(b, step))),
            scene: caption(r.beat),
            actor: step.actor && names.get(step.actor),
            action: step.text,
            parallel: r.parallel && caption(r.parallel)
        };
    });
}
