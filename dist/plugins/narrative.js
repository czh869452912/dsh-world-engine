import { z } from 'zod';
import { schema, id } from '../project/model.js';
import { operation, condition } from '../services/registry.js';
import { continuationTitle, countChapters, countScenes, lastChapter, passageTimes } from '../project/chapters.js';
import { publishedPages } from '../project/publication.js';
import { put, byId, removeById } from './shared.js';
const fields = schema.shape;
const reference = z.object({ passage: id, quote: z.string().min(1), version: id.optional() }).strict();
const passageCheck = z
    .object({
    kind: z.literal('passage'),
    id: id.optional(),
    unit: id.optional(),
    work: z.literal('main').optional(),
    after: fields.horizon.optional(),
    contains: z.string().min(1).optional(),
    excludes: z.string().min(1).optional()
})
    .strict()
    .refine((c) => [c.id, c.unit, c.work].filter(Boolean).length === 1, '请选择段落 id、主手稿单元 unit 或 work:"main" 之一')
    .refine((c) => c.after === undefined || c.work === 'main', 'after 仅用于 work:"main"')
    .refine((c) => c.contains !== undefined || c.excludes !== undefined, '请给出 contains 或 excludes');
function checkPassage(view, { id, unit, work, after, contains, excludes }) {
    const p = view.project;
    // Resolve the current page references, including later appends and rewrites.
    // A missing unit must never make a negative condition vacuously true.
    const scope = work ? '主手稿读者版' : id ? '段落 ' + id : '主手稿单元 ' + unit;
    const missing = { ok: false, state: 'missing-target', reason: scope + ' 缺少正文，请先核对目标和交付内容' };
    let pages;
    if (work) {
        pages = publishedPages(p);
        if (after !== undefined) {
            const times = passageTimes(view);
            pages = pages.filter((page) => (times.get(page.id) ?? -1) > after);
        }
    }
    else {
        const ids = id
            ? [id]
            : p.works?.find((w) => w.id === 'main')?.units.find((u) => u.id === unit)?.result?.pages;
        if (!ids?.length)
            return missing;
        const targets = new Set(ids);
        pages = p.passages.filter((page) => targets.has(page.id));
        if (pages.length !== targets.size)
            return missing;
    }
    if (!pages.length || pages.some((page) => !page.text.trim()))
        return missing;
    const conflict = excludes &&
        pages.find((page) => page.text.includes(excludes) || (work && page.chapter?.includes(excludes)));
    if (conflict)
        return {
            ok: false,
            state: 'excluded-text',
            evidence: 'passage:' + conflict.id,
            reason: '段落 ' +
                conflict.id +
                (work && conflict.chapter?.includes(excludes) ? ' 的章名' : '') +
                ' 出现了要求排除的字句'
        };
    if (contains && !pages.some((page) => page.text.includes(contains)))
        return { ok: false, state: 'missing-text', reason: scope + ' 未找到要求保留的字句' };
    return { ok: true };
}
function resolveQuote(p, ref) {
    const page = p.passages.find((page) => page.id === ref.passage);
    if (!page || !ref.quote.trim() || !page.text.includes(ref.quote))
        throw Error('伏笔原句未匹配，请先写入段落并逐字引用 ' + ref.passage);
    if (ref.version !== undefined && page.version !== ref.version)
        throw Error('段落版本过期，请重新核对原句 ' + ref.passage);
    return { ...ref, version: page.version };
}
export const narrative = {
    id: 'narrative',
    nodes: ['promise', 'passage', 'chapter'],
    panels: [
        { id: 'manuscript', title: '手稿', order: 20 },
        { id: 'promises', title: '伏笔', order: 60 }
    ],
    context: ({ view }) => {
        const chapter = lastChapter(view.project.passages);
        const pacing = {
            priority: 91,
            text: '末章 ' +
                (chapter?.characters ?? 0) +
                ' 字。默认接写。要求分章时在各章首场指定不同的 chapter，按 writing.newChapters 核对。未指定篇幅时可参考每章 2500–4000 字。'
        };
        const next = view.review.promises
            .map((r, i) => ({ r, i, q: view.project.promises[i] }))
            .filter(({ r }) => r.state !== '已回收')
            .sort((a, b) => a.q.due - b.q.due)[0];
        if (!next)
            return chapter ? [pacing] : [];
        const { r, q, i } = next;
        return [
            pacing,
            {
                priority: 88,
                text: '伏笔 ' +
                    (q.id ?? '@' + i) +
                    ' · ' +
                    r.state +
                    '，第 ' +
                    q.due +
                    ' 段到期。回收可在正文后加 {op:"promise.payoff",id,quote}，逐字引用本次写入的原句。'
            },
            ...(view.review.promises.some((q) => q.overdue)
                ? [{ priority: 90, text: `逾期伏笔 ${view.review.promises.filter((q) => q.overdue).length}。` }]
                : [])
        ];
    },
    graph(view, at, { add, edge }) {
        const byEvent = new Map(view.events.map((e) => [e.id, e]));
        const p = view.project;
        for (const t of p.passages) {
            const e = byEvent.get(t.event);
            if (!e || e.at > at)
                continue;
            const ref = add('passage', t.id, t.chapter ?? t.id, t, t.text, e.at);
            edge('event:' + t.event, ref, 'scene');
            if (t.chapter)
                edge(add('chapter', t.chapter), ref, 'contains');
        }
        if (at === view.through) {
            p.promises.forEach((q, i) => {
                const state = view.review.promises[i]?.state;
                const ref = add('promise', q.id ?? '@' + i, q.question, q, '', undefined, state);
                for (const anchor of [q.seed, ...q.evidence, q.payoff])
                    if (anchor)
                        edge('passage:' + anchor.passage, ref, 'anchor');
            });
        }
    },
    removals: {
        promise: (p, id) => {
            // Freeze legacy @index references before shifting array positions.
            p.promises.forEach((q, i) => (q.id ??= '@' + i));
            removeById(p.promises, id);
        },
        passage: (p, id) => removeById(p.passages, id)
    },
    commands: {
        'chapter.append': operation(z
            .object({
            op: z.literal('chapter.append'),
            id: id.max(190),
            chapter: id.optional(),
            scene: id.optional(),
            at: fields.horizon,
            actor: fields.actions.element.shape.actor,
            track: id.optional(),
            detail: z.string().trim().min(1).max(800).optional(),
            relation: z.tuple([id, id, id]).optional(),
            messages: fields.actions.element.shape.messages,
            sets: fields.actions.element.shape.sets,
            paragraphs: z.array(z.string().trim().min(1)).min(1).max(500)
        })
            .strict(), 'chapter.append(id,at,paragraphs:string[],chapter?,scene?,actor?,track?,detail?,relation?,messages?,sets?) 追加一场正文。省略 chapter 接上末章，无正文从第一章开始。仅开新章才换 chapter，场景标题另填 scene。每场用新 id，段号 id-1、id-2 等，共用事件 scene-id。actor 用人物 ID，detail 写本场关键变化，relation 为 [人物ID,人物ID,关系]。messages 如 [{to,via,memory:{note}}]，sets 仅用已定义的事实值。保留此前正史，修改新段用 passage.write。', (p, op, version) => {
            const event = 'scene-' + op.id;
            const chapter = op.chapter ?? continuationTitle(p.passages);
            const used = new Set(p.passages.map((page) => page.id));
            if (p.actions.some((a) => a.id === event))
                throw Error('场景 ' + event + ' 已存在。续写请换场景 id，修订用 passage.write 指定段落 id');
            const pages = op.paragraphs.map((text, i) => {
                const id = op.id + '-' + (i + 1);
                if (used.has(id))
                    throw Error('段落 ' + id + ' 已存在，请为新场景换一个 id');
                return { id, chapter, version, text, event, reveals: [] };
            });
            p.horizon = Math.max(p.horizon, op.at);
            p.actions.push({
                id: event,
                at: op.at,
                actor: op.actor,
                messages: op.messages,
                sets: op.sets,
                fragment: {
                    title: op.scene ?? chapter,
                    track: op.track ?? '正文',
                    detail: op.detail ?? '创作场景',
                    relation: op.relation
                }
            });
            p.passages.push(...pages);
        }, { preserveHistory: true }),
        'promise.defer': operation(z.object({ op: z.literal('promise.defer'), id }).strict(), 'promise.defer(id) 撤销回收标记，保留铺垫、证据、回收窗口和正文。可按审核意见继续改写段落。', (p, op) => {
            const q = p.promises.find((q, i) => (q.id ?? '@' + i) === op.id);
            if (!q)
                throw Error('未知伏笔 ' + op.id);
            delete q.payoff;
        }),
        'promise.payoff': operation(z.object({ op: z.literal('promise.payoff'), id, ...reference.shape, passage: id.optional() }).strict(), 'promise.payoff(id,quote,passage?) 逐字绑定回收原句。省略 passage 时只匹配同批新写且唯一的段落。', (p, op, version) => {
            const q = p.promises.find((q, i) => (q.id ?? '@' + i) === op.id);
            if (!q)
                throw Error('未知伏笔 ' + op.id);
            let passage = op.passage;
            if (!passage) {
                const matches = p.passages.filter((t) => t.version === version && t.text.includes(op.quote));
                if (matches.length !== 1)
                    throw Error(matches.length
                        ? '回收原句匹配多段，请指定 passage'
                        : '未匹配本批写入的原句，请逐字引用或指定原段 passage');
                passage = matches[0].id;
            }
            q.payoff = resolveQuote(p, { passage, quote: op.quote, version: op.version });
            const pos = p.passages.findIndex((t) => t.id === passage);
            if (pos + 1 < q.earliest || p.passages.findIndex((t) => t.id === q.seed.passage) >= pos)
                throw Error('回收段必须在铺垫之后且达到最早段序 ' + q.earliest);
            for (const a of [q.seed, ...q.evidence]) {
                if (!a || p.passages.findIndex((t) => t.id === a.passage) > pos)
                    throw Error('回收前必须补齐证据');
                resolveQuote(p, a);
            }
        }),
        'promise.put': operation(z
            .object({
            op: z.literal('promise.put'),
            item: z
                .object({
                id,
                question: id,
                seed: reference,
                evidence: z.array(reference.nullable()),
                earliest: z.number().int().nonnegative(),
                due: z.number().int().nonnegative(),
                payoff: reference.optional()
            })
                .strict()
        })
            .strict(), 'promise.put(item:{id,question,seed:{passage,quote},evidence:[],earliest,due,payoff?})。earliest 和 due 是从 1 开始的段序。引用写入后的原句，证据可用 null 占位。', (p, op) => {
            const q = op.item;
            const item = fields.promises.element.parse({
                ...q,
                seed: resolveQuote(p, q.seed),
                evidence: q.evidence.map((e) => e && resolveQuote(p, e)),
                payoff: q.payoff && resolveQuote(p, q.payoff)
            });
            const i = p.promises.findIndex((old, i) => (old.id ?? '@' + i) === q.id);
            if (i < 0)
                p.promises.push(item);
            else
                p.promises[i] = item;
        }),
        'scene.describe': operation(z
            .object({ op: z.literal('scene.describe'), event: id, detail: z.string().trim().min(1).max(800) })
            .strict(), 'scene.describe(event,detail) 仅更新关联正文的场景摘要，保留行动时刻、消息、结果与引文。事件 ID 见 changes.scenes。', (p, op) => {
            const action = p.actions.find((a) => a.id === op.event);
            if (!action?.fragment || !p.passages.some((page) => page.event === op.event))
                throw Error('未找到关联正文的场景摘要 ' + op.event + '，请核对事件 ID');
            action.fragment.detail = op.detail;
        }),
        'passage.link': operation(z.object({ op: z.literal('passage.link'), ids: z.array(id).min(1).max(500), event: id }).strict(), 'passage.link(ids:[段落id],event) 将同一场景的段落绑定至成功事件，保留原文和引文版本。先用 event.put 定义场景，或复用已有行动。', (p, op) => {
            const pages = new Map(p.passages.map((page) => [page.id, page]));
            for (const id of op.ids) {
                const page = pages.get(id);
                if (!page)
                    throw Error('找不到要关联的段落 ' + id);
                page.event = op.event;
            }
        }),
        'passage.write': operation(z
            .object({
            op: z.literal('passage.write'),
            id,
            chapter: id,
            text: z.string().trim().min(1),
            event: id.optional(),
            reveals: z.array(id).optional()
        })
            .strict(), 'passage.write(id,chapter,text,event?,reveals?)', (p, op, version) => {
            const old = p.passages.find((v) => v.id === op.id);
            const event = op.event ?? old?.event ?? 'scene-' + op.id;
            if (!old && !op.event) {
                if (p.actions.some((a) => a.id === event))
                    throw Error('场景 ID 已存在，请明确指定 event');
                p.actions.push({
                    id: event,
                    at: p.horizon,
                    fragment: { title: op.chapter, track: '正文', detail: '创作场景' }
                });
            }
            put(p.passages, {
                id: op.id,
                version,
                text: op.text,
                chapter: op.chapter,
                event,
                ...(old?.event === event && old.outcome && { outcome: old.outcome }),
                reveals: op.reveals ?? old?.reveals ?? []
            }, byId);
        })
    },
    checks: {
        chapters: condition(z
            .object({
            kind: z.literal('chapters'),
            after: fields.horizon.optional(),
            count: z.number().int().min(1)
        })
            .strict(), 'chapters(count,after?) 主手稿读者版的确切章数。省略 after 验全书，给起稿时正史 horizon 则只数此后开篇的章。相邻同名段算一章，不计阶段稿。', (view, c) => {
            const actual = countChapters(view, c.after);
            const ok = actual === c.count;
            return {
                ok,
                actual,
                ...(!ok && {
                    reason: (c.after === undefined ? '主手稿共' : 'T' + c.after + ' 后新开') +
                        actual +
                        ' 章，要求 ' +
                        c.count +
                        ' 章。核对分章与成稿。相邻同名段会连读，阶段稿不计。' +
                        '只改整场章名可用 {op:"work.write",unit,chapter}，无需重写正文。'
                })
            };
        }),
        scenes: condition(z
            .object({
            kind: z.literal('scenes'),
            work: id.optional(),
            after: fields.horizon,
            count: z.number().int().min(1).max(8)
        })
            .strict(), 'scenes(after,count,work?) 约定最低场数时使用。after 填起稿时正史 horizon，按此后选定手稿的已写场次计数，含剧本中有依据的失败场次。多段仍算一场，不计无正文的场外行动。', (view, c) => {
            const actual = countScenes(view, c.after, c.work);
            return {
                ok: actual >= c.count,
                actual,
                ...(actual < c.count && {
                    reason: '还差 ' + (c.count - actual) + ' 场正文。用最新 draft 继续写作，无需中途送审。'
                })
            };
        }),
        promise: condition(z.object({ kind: z.literal('promise'), id, state: id }).strict(), 'promise(id,state) 状态为已埋设、待跟进、可回收、已回收或待复核。只要求尚未揭晓可用 open。', (view, c) => {
            const p = view.project;
            const index = p.promises.findIndex((q, i) => (q.id ?? '@' + i) === c.id);
            const actual = index >= 0 ? view.review.promises[index]?.state : undefined;
            const ok = c.state === 'open'
                ? actual === '已埋设' || actual === '待跟进' || actual === '可回收'
                : actual === c.state;
            return { ok, actual: actual ?? null };
        }),
        passage: condition(passageCheck, 'passage(id 或 unit 或 work:"main", contains?, excludes?, after?) 指定段落、主稿单元或主稿读者版。后者可加 after 只查此时刻之后的正文。contains 至少一段包含原文，excludes 各段均不含原文，读者版同时排除章名中的原词。逐段逐字匹配，目标缺失不通过。', checkPassage)
    }
};
