import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { id } from '../project/model.js';
import { editTask } from './tasks.js';
export const sketchInput = z
    .object({
    source: id,
    intent: z.string().trim().max(1000),
    nodes: z
        .array(z
        .object({
        key: z.string().uuid(),
        title: id,
        at: z.number().int().min(1).max(999999),
        actor: id.optional(),
        strength: z.enum(['guided', 'preferred', 'exploratory', 'locked']),
        parent: z.string().uuid().optional(),
        after: id.optional()
    })
        .strict())
        .min(1)
        .max(16)
})
    .strict();
export function createSketch(db, session, book, input) {
    const plan = sketchInput.parse(input), head = db.head(book);
    if (!head || head.request !== plan.source)
        throw Error('请从当前正史最新版规划');
    const nodes = new Map(plan.nodes.map((n) => [n.key, n]));
    if (nodes.size !== plan.nodes.length)
        throw Error('规划节点重复');
    const task = randomUUID();
    const event = (key) => 'beat-' + key;
    const anchors = plan.nodes.map((n) => {
        if (n.at <= head.through)
            throw Error('规划时刻必须晚于当前版本');
        if (n.parent && n.after)
            throw Error('一个锚点只能接入一条前置线');
        const parent = n.parent && nodes.get(n.parent);
        if (n.parent && (!parent || parent.at >= n.at))
            throw Error('连线必须从较早的锚点出发');
        if (n.after && !head.events.some((e) => e.id === n.after && e.status === 'success'))
            throw Error('前置事件未成功或不存在');
        const target = event(n.key), key = 'goal-' + n.key;
        if (head.project.storyAnchors?.some((a) => a.id === key) ||
            head.project.actions.some((a) => a.id === target) ||
            head.events.some((e) => e.id === target))
            throw Error('节点已存在，请重新添加');
        return {
            id: key,
            title: n.title,
            strength: n.strength,
            origin: 'author',
            after: parent ? event(parent.key) : n.after,
            condition: { kind: 'event', from: n.at, before: n.at + 1, event: target, actor: n.actor }
        };
    });
    const base = head.base + 1, until = Math.max(...plan.nodes.map((n) => n.at));
    const draft = task + '@1';
    // The author can see scheduled deliveries from committed events. Do not
    // forecast a path here or put author evidence in character projections.
    const actors = new Set(plan.nodes.map((n) => n.actor).filter(Boolean));
    const deliveries = head.events
        .flatMap((e) => e.messages.flatMap((m, index) => {
        const delivered = e.at + (m.delay ?? 0);
        if (delivered <= head.through || delivered > until || (actors.size && !actors.has(m.to)))
            return [];
        return [{ actor: m.to, source: e.id, via: m.via, delivered, index, believes: m.believes }];
    }))
        .sort((a, b) => a.delivered - b.delivered);
    const prompt = [
        '请推演世界线草图。只试演，不改稿、不送审。先 world_read() 核对 line 和 base，不匹配请停止。',
        JSON.stringify({
            line: book,
            base,
            draft,
            until,
            intent: plan.intent,
            scheduled: deliveries.slice(0, 8),
            omitted: Math.max(0, deliveries.length - 8),
            goals: anchors.map((a) => ({
                title: a.title,
                id: a.condition.event,
                at: a.condition.from,
                actor: a.condition.actor,
                after: a.after,
                strength: a.strength
            }))
        }),
        '请调用 world_simulate，原样传上面的 draft、base、until，提供 2 到 4 条不同的 paths，每条含 id 和 changes。草稿已包含锚点，自动核对全部目标。',
        'scheduled 是正史已发出的消息，人物在 delivered 时刻行动前已收到。expects 是行动时必须相信的键值，只有剧情确需时才填，不能用旧认知替代。人物可以知道一件事却对外否认。response 可选，引用消息时用 {source,via,delivered,index,reason}。',
        '用 event.put 的 item.id 和 at 对应目标，指定人物时保持 actor 一致，前置事件写入 item.after 数组。用 fragment 的 title、track、detail 写清情节。可自由设计过渡和代价，无法成立时保留缺口。根据实际结果说明差异和未满足条件。',
        '若返回 repair，请查各路径 blockers，优先解决共同前置，保留有效路径，沿用 draft、base、until 重传完整 paths。最多修订两轮，不重复相同方案。保留有意安排的失败，不改写既有事实。'
    ].join('\n');
    db.saveSketch(session, book, plan.source, task, JSON.stringify({ ...plan, prompt, until, anchors: anchors.map((a) => a.id) }), () => {
        editTask(db, book, {
            task,
            step: 0,
            base,
            objective: ('世界线推演 · ' + plan.nodes[0].title).slice(0, 200),
            operations: anchors.map((item) => ({ op: 'anchor.put', item }))
        }, true);
    });
    return db.sketch(session, book, plan.source, task);
}
