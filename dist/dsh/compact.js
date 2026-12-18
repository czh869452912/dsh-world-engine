import { authorBrief, deliverySummary } from '../application/brief.js';
import { blockers } from '../application/blockers.js';
import { streamSketch } from '../application/live.js';
import { scopedRead } from '../knowledge/scope.js';
import { contrast } from '../application/lineage.js';
import { explorePaths } from '../application/worldlines.js';
import { assessAnchors } from '../project/anchors.js';
import { highlights } from '../plugins/responses.js';
import { randomUUID } from 'node:crypto';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { z } from 'zod';
import { applyBatch } from '../application/operations.js';
import { candidate, review, editTask, submit, changesSince } from '../application/tasks.js';
import { query, readNodes } from '../knowledge/query.js';
import { beliefs, forecast, mind, observe } from '../engine/index.js';
import { profileGuide } from '../project/dossier.js';
import { newStory } from './binding.js';
import { blank, evaluate, scenario } from '../project/schema.js';
import { compare } from '../project/changes.js';
import { threadPage } from '../project/threads.js';
import { readScene } from './scene.js';
import { removalPreview } from '../project/removal.js';
const str = { type: 'string' }, num = { type: 'integer' };
const strings = { type: 'array', items: str };
const objects = { type: 'array', items: { type: 'object', additionalProperties: true } };
const output = {
    schema: { type: 'string' },
    render: (_, value) => [{ type: 'text', text: value }]
};
const encode = (task, step) => task + '@' + step;
function decode(draft) {
    const i = draft.lastIndexOf('@'), step = Number(draft.slice(i + 1));
    if (i <= 0 || !Number.isSafeInteger(step) || step < 1)
        throw Error('草稿引用无效。首次写稿省略 draft，修订照抄上次返回的 draft（包含 @步骤号）。');
    return { task: draft.slice(0, i), step };
}
// Give the model a corrected field path and a compact domain example instead
// of sending the complete Zod error list back through the conversation.
function editError(error, draft) {
    let reason = error instanceof Error ? error.message : String(error);
    if (error instanceof z.ZodError) {
        reason =
            error.issues
                .slice(0, 4)
                .map((issue) => {
                const path = issue.path.map((p, i) => (i === 0 && p === 'operations' ? 'changes' : p)).join('.');
                return path + ' ' + issue.message;
            })
                .join(' / ') + '。操作格式见 world_read({capabilities:[]}) 及对应领域。';
    }
    const hints = [];
    if (/\.profile\b|档案字段|Unrecognized key.*(性别|年龄|身份|profile|gender|sex)/i.test(reason))
        hints.push('名称用 name，性别、身份等放入 profile。新建要写齐基础字段，未知填“待定”。局部改动用 entity.patch。字段表见 world_read({capabilities:["characters"]})。');
    if (/Unknown op (?:entity|relation)\.(?:delete|remove)|Unknown op delete|\.type Invalid enum value/.test(reason))
        hints.push('删除误建实体用 {op:"remove",type:"entity",id:"character:人物ID"}，只删误录关系用 {op:"remove",type:"relation",id:"记录ID"}。');
    if (reason.includes('interruptWhen') || reason.startsWith('Interruption requires'))
        hints.push('interruptWhen 需搭配同级 duration 正整数，如 duration:2,interruptWhen:{灯亮:true}。条件值必须在 domain.set 定义。');
    if (/interruptWhen|Interruption requires|item\.kind|Unrecognized key.*note/.test(reason))
        hints.push('描述性规矩请改用 {op:"entity.put",item:{kind:"lore",id:"禁忌",name:"禁忌",profile:{范围:"港内",内容:"禁止鸣笛"}}}。');
    if (reason.includes('.values'))
        hints.push('属性范围示例 {op:"domain.set",key:"灯亮",values:[true,false]}，文字设定可改用 lore。');
    if (reason.includes('.needs') || reason.includes('.response'))
        hints.push('needs 用属性对象。仅基于已收到消息行动时才传 response，否则省略。');
    if (reason.includes('.through'))
        hints.push('through 是截至的世界时刻，不能晚于本稿。');
    if (reason.startsWith('Invalid value for ')) {
        reason +=
            '。sets、needs 和 believes 需使用已定义的值。请用 world_query({type:"domain"}) 核对，新增可用 domain.set(key,values)。';
    }
    return Error((draft ? '修订未完成，请用原 draft 核对状态。' : '新稿未完成。请核对输入后重试，新建时省略 draft。') +
        reason.slice(0, 620) +
        hints.join(''));
}
function receipt(r) {
    const { task, step, next: legacyNext, latestStep, ...rest } = r;
    const clock = r.changes;
    const scheduled = clock.totalPlanned &&
        '本稿只推演到 T' +
            clock.to +
            '。另有 ' +
            clock.totalPlanned +
            ' 项未来安排，最晚 T' +
            clock.lastPlanned +
            '，尚未发生。';
    const coverage = r.evolution?.remaining && r.evolution.advanced && clock.to > clock.from
        ? '本轮已推进 ' +
            r.evolution.progressed +
            '/' +
            r.evolution.threads +
            ' 条登记暗线。核对 evolution.candidates 的动机、知情范围和未来安排，有合理进展再补 thread.step，无需凑齐。'
        : '';
    const next = latestStep
        ? '该步骤已有修订，用 world_read 读取 latestDraft。'
        : ({
            validated: coverage +
                (scheduled
                    ? scheduled +
                        '若本章应包含这些行动，先 world_edit({draft,changes:[{op:"advance",to:' +
                        clock.lastPlanned +
                        '}]}) 推演到作者要求的时刻，确认后再送审。仅预排未来行动可直接送审。'
                    : '校验已通过。若作者要求写作并送审，可直接用 world_submit({draft})，无需重复保存。'),
            pending: '已送审，等作者决定。正史未变。' +
                (scheduled || '草稿世界时刻 T' + clock.to + '。') +
                '请区分推演结果和未来安排。',
            rejected: '按 feedback 用 world_edit({draft,changes}) 修订同一草稿。',
            blocked: '按 validation 用 world_edit({draft,changes}) 修订同一草稿。',
            stale: '正史已更新。用 world_read({since:base}) 核对后另建草稿。'
        }[r.status] ?? legacyNext);
    return JSON.stringify({
        ...rest,
        draft: encode(task, step),
        step,
        ...(latestStep && { latestDraft: encode(task, latestStep) }),
        next: r.evolution?.check && r.status === 'validated' && !latestStep
            ? '尚未送审。检查 evolution.candidates 和场外人物。若有进展，用 world_edit({draft,changes:[{op:"thread.step",id,thread,origin,actor,title,detail}]})，origin 用本章 scene-章节ID，同刻推进，勿提前写入正文。若作者限定只写主线或没有合理变化，用 world_submit({draft,pause:"暂缓理由"})。'
            : clock.earlyQuotes?.length && r.status === 'validated'
                ? '有段落早于人物收到的消息却出现其中的原句，见 changes.earlyQuotes。核对段落时刻，用 passage.link 将段落关联到正确时刻的事件。若有意倒叙可保留。'
                : clock.scenes?.some((s) => s.check) && r.status === 'validated' && !latestStep
                    ? '正文有改动，changes.scenes 中 check 是摘要未变的首个改写段号。如情节变化，请用 scene.describe 同步场景摘要。' +
                        next
                    : next
    });
}
export function registerCompact(ctx, db, resolve, sessions = false) {
    const unbound = (session) => (sessions && session && !db.bound(session) ? session : undefined);
    const leads = (events, at, since = -1) => {
        if (!db.registry.domains.some((d) => d.id === 'responses'))
            return {};
        const signals = highlights(events, at, since);
        return signals.length ? { signals } : {};
    };
    const current = (book, base) => {
        const h = db.workingHead(book);
        if (!h)
            throw Error('尚未绑定正史');
        if (base !== undefined && h.base + 1 !== base)
            throw Error('正史已更新，请重新读取');
        return h;
    };
    function source(book, draft, base) {
        const h = current(book, base);
        if (!draft)
            return { view: h, base: h.base + 1 };
        const { task, step } = decode(draft);
        const row = db.task(book, task, step);
        if (!row || row.base !== h.base + 1)
            throw Error('本线没有这份可修订的草稿，请用 world_read() 查看 drafts。新建草稿时省略 draft。');
        return { view: candidate(db, book, task, step), base: row.base };
    }
    function search(book, draft, base, args) {
        const s = source(book, draft, base);
        const { types, ...result } = query(s.view, args, db.registry, true);
        return JSON.stringify({
            base: s.base,
            ...result,
            ...(!result.results.length && {
                types,
                hint: '本次未匹配，types 是此时有记录的节点类型。可放宽筛选或仅用关键词查询。'
            })
        });
    }
    ctx.tools.register(defineTool({
        name: 'world_read',
        description: '删误建实体前传 removal:"character:人物ID" 等完整 ref 查看影响、引用来源和操作，可带 draft 和 offset。' +
            '空参一次读当前章节末段、已确认事实 facts、人物已知 people、在途消息 scheduled、近期伏笔与草稿。omitted 表示省略，按需查证。传 threads:true 分页读作者暗线和场外记录，可加 draft、query、offset，按 nextOffset 翻页。传 lines:true 查看同源世界线和各版 request。传 request,at,cut（已读段数）,mode（reader、author 或 character，后者必带 actor）回看；加 query 筛选。单传 query 或 draft 加 query 时按作者视角搜索。传 request 和 compareTo 比较两个版本。可单选 selected 选段或星图对象（单独传 true）、passage 指定段、actor 仅人物所知（可加 draft 和 at 核对草稿或旧时刻）、refs 对象、draft 稿件摘要和审核决定（加 passage 读草稿原段）、since 版本变化、capabilities 领域名数组（空数组列出领域，active 表示当前作品正在使用，可按名称读取其他领域）。',
        parameters: {
            removal: str,
            lines: { type: 'boolean' },
            threads: { type: 'boolean' },
            request: str,
            compareTo: str,
            mode: str,
            cut: num,
            query: str,
            actor: str,
            passage: str,
            selected: { type: 'boolean' },
            base: num,
            refs: strings,
            fields: strings,
            offset: num,
            at: num,
            draft: str,
            since: num,
            capabilities: strings
        },
        output,
        async execute(args, exec) {
            const { actor, passage, selected, base, refs, fields, offset, at, draft, since, capabilities } = args;
            const fresh = unbound(exec.agent?.session.id);
            if (args.removal !== undefined) {
                if (Object.keys(args).some((k) => !['removal', 'draft', 'base', 'offset'].includes(k)))
                    throw Error('删除影响仅供作者查看，只可搭配 draft、base、offset。');
                const s = source(resolve(exec), draft, base);
                return JSON.stringify({
                    base: s.base,
                    ...removalPreview(s.view.project, args.removal, db.registry, offset)
                });
            }
            if (args.threads) {
                if (fresh)
                    throw Error('请先选择或建立世界。');
                if (Object.keys(args).some((k) => !['threads', 'draft', 'base', 'offset', 'query'].includes(k)))
                    throw Error('暗线进度只供作者查看，不能与其他视角或回看参数混用。');
                const s = source(resolve(exec), draft, base);
                if (base !== undefined && base !== s.base)
                    throw Error('正史已更新，请重新读取');
                return JSON.stringify({ base: s.base, ...threadPage(s.view, offset, args.query) });
            }
            if (fresh && !capabilities) {
                if (draft || selected || args.request || args.compareTo || passage || refs)
                    throw Error('此会话没有对应资料。' + newStory);
                return JSON.stringify({ base: 0, horizon: 0, passages: [], events: [], drafts: [], next: newStory });
            }
            if (args.query !== undefined &&
                Object.keys(args).every((k) => ['query', 'draft', 'base', 'offset'].includes(k)))
                return search(resolve(exec), draft, base, { query: args.query, offset });
            if (args.lines ||
                args.request !== undefined ||
                args.compareTo !== undefined ||
                args.mode !== undefined ||
                args.cut !== undefined ||
                args.query !== undefined) {
                const book = resolve(exec);
                if (args.lines && Object.keys(args).length === 1)
                    return JSON.stringify({ line: book, lines: db.lines(book) });
                if (args.request && args.compareTo && Object.keys(args).length === 2)
                    return JSON.stringify(contrast(db, book, args.request, args.compareTo));
                if (!args.request || !args.mode || args.cut === undefined || at === undefined)
                    throw Error('回看需同时传 request、at、cut、mode。人物视角用 mode:"character" 并传 actor。作者搜索可单传 query，查草稿加 draft。');
                return JSON.stringify(scopedRead(db, book, args));
            }
            if (selected &&
                (refs ||
                    since !== undefined ||
                    capabilities ||
                    fields ||
                    offset !== undefined ||
                    draft !== undefined ||
                    at !== undefined))
                throw Error('请单独读取工作台选择');
            if (actor !== undefined) {
                if (refs || since !== undefined || capabilities || fields || offset !== undefined)
                    throw Error('人物视角仅支持场景和段落');
                if (draft !== undefined || at !== undefined) {
                    if (passage !== undefined || selected)
                        throw Error('请单独选择时刻或段落');
                    const s = source(resolve(exec), draft, base);
                    if (base !== undefined && base !== s.base)
                        throw Error('正史已更新，请重新读取');
                    const log = { ...s.view, world: s.view.project.world, branch: s.view.project.branch };
                    const horizon = at ?? s.view.through;
                    return JSON.stringify({
                        base: s.base,
                        horizon,
                        mind: mind(log, actor, horizon),
                        observations: observe(log, actor, horizon)
                    });
                }
            }
            if (passage !== undefined && draft !== undefined) {
                if (refs ||
                    fields ||
                    offset !== undefined ||
                    at !== undefined ||
                    capabilities ||
                    since !== undefined)
                    throw Error('请仅传 draft 和 passage 读取草稿原段');
                const s = source(resolve(exec), draft, base);
                const page = s.view.project.passages.find((p) => p.id === passage);
                if (!page)
                    throw Error('草稿里找不到该段，用 world_read({draft}) 核对 changes.passages 中的段落 id');
                return JSON.stringify({
                    base: s.base,
                    draft,
                    passage: page,
                    horizon: s.view.events.find((e) => e.id === page.event && e.status === 'success')?.at,
                    stale: s.view.review.stale.includes(passage)
                });
            }
            if (capabilities) {
                z.array(z.string()).max(12).parse(capabilities);
                const domains = db.registry.domains;
                if (!capabilities.length) {
                    const view = fresh
                        ? evaluate(blank('新故事'), db.registry)
                        : source(resolve(exec), draft, base).view;
                    const active = new Set(db.registry.forView(view));
                    return JSON.stringify(domains
                        .filter((d) => d.nodes || d.commands || d.checks || d.removals)
                        .map((d) => ({
                        id: d.id,
                        active: active.has(d),
                        commands: Object.keys(d.commands ?? {}),
                        ...(d.removals && { remove: Object.keys(d.removals) }),
                        ...(active.has(d) && { nodes: d.nodes, checks: Object.keys(d.checks ?? {}) })
                    }))
                        .sort((a, b) => Number(b.active) - Number(a.active)));
                }
                return JSON.stringify(capabilities.map((id) => {
                    const d = domains.find((d) => d.id === id);
                    if (!d)
                        throw Error('未知领域 ' + id + '。可用领域为 ' + domains.map((d) => d.id).join('、'));
                    return {
                        id,
                        nodes: d.nodes,
                        operations: Object.values(d.commands ?? {}).map((c) => c.help),
                        checks: Object.values(d.checks ?? {}).map((c) => c.help),
                        remove: Object.keys(d.removals ?? {}),
                        ...(d.removals && {
                            removeExample: {
                                op: 'remove',
                                type: Object.keys(d.removals)[0],
                                id: id === 'characters' ? 'character:人物ID' : id === 'assets' ? 'mediaId@1' : '原始ID'
                            }
                        }),
                        ...(id === 'simulation'
                            ? {
                                example: {
                                    op: 'event.put',
                                    item: {
                                        id: 'choice1',
                                        actor: '沈澄',
                                        at: 9,
                                        expects: { 潮位: '涨' },
                                        needs: { 潮位: '涨' },
                                        fragment: { track: '渡口', title: '改走北岸', detail: '趁潮水上涨绕行。' }
                                    }
                                }
                            }
                            : {})
                    };
                }));
            }
            const book = resolve(exec);
            if (refs) {
                const s = source(book, draft, base);
                const results = readNodes(s.view, refs, at, offset, fields, db.registry);
                return JSON.stringify({
                    base: s.base,
                    results,
                    ...(results.some((r) => r.missing) && {
                        hint: '引用格式为 类型:id。可用 world_query 传 query 搜索名称，复制返回的 ref。'
                    })
                });
            }
            if (draft) {
                const d = decode(draft);
                return receipt(review(db, book, d.task, d.step));
            }
            if (since !== undefined)
                return JSON.stringify(changesSince(db, book, since));
            if (at !== undefined || fields || offset !== undefined)
                throw Error('对象字段、时刻和分页需要 refs');
            if (actor !== undefined || selected || passage !== undefined)
                return readScene(db, book, exec.agent?.session.id, { actor, passage, selected, base });
            return authorBrief(db, current(book, base));
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_query',
        description: '按名称、正文、节点类型或关系路径查询。from/to 用 type:id，depth 1..6，draft 可查询草稿。返回引用、摘要和路径。type=signal 可找场外线索，state=open 尚无回应，按需读 refs。',
        parameters: {
            query: str,
            type: str,
            from: str,
            to: str,
            depth: num,
            direction: str,
            state: str,
            edges: strings,
            belief: { type: 'object', additionalProperties: true },
            at: num,
            limit: num,
            offset: num,
            base: num,
            draft: str
        },
        output,
        async execute({ base, draft, ...args }, exec) {
            if (!draft && unbound(exec.agent?.session.id))
                return JSON.stringify({ results: [], hint: newStory });
            return search(resolve(exec), draft, base, args);
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_simulate',
        description: '只读试演。until 为绝对时刻，默认只找下一次变化。传 assumptions:[] 一次看截至 until 的时间线，不要在试演中用 advance。传 assumptions 操作数组可试演自由行动 event.put（含主观 expects、客观 needs）等假设，与原方案对照。支持草稿。signals 是本次变化涉及的收信人、消息依据和最近行动。多世界线传 paths:[{id,anchors:[锚点ID],changes:[操作]}] 及 shared:[共同锚点ID]。2 至 4 条路径从同一版本独立试演，变化须在分岔后。锚点只验证，不生成行动。blockers 标出受阻的行动与依据。expects 取决于行动时已送达的消息，needs 取决于客观状态。',
        parameters: {
            base: num,
            draft: str,
            until: { ...num, required: true },
            assumptions: objects,
            paths: objects,
            shared: strings
        },
        output,
        async execute({ base, draft, until, assumptions, paths, shared }, exec) {
            const book = resolve(exec), s = source(book, draft, base), v = s.view;
            z.number().int().min(v.through).max(1000000).parse(until);
            if (paths !== undefined) {
                if (assumptions !== undefined)
                    throw Error('paths 与 assumptions 请分开试演');
                const request = current(book, s.base).request;
                const session = exec.agent?.session.id;
                const sketch = session && draft?.endsWith('@1') ? db.sketch(session, book, request, decode(draft).task) : null;
                if (sketch && until !== sketch.plan.until)
                    throw Error('草图要求推演至 T' + sketch.plan.until);
                const goals = sketch
                    ? Array.from(new Set([
                        ...sketch.plan.anchors,
                        ...z
                            .array(z.string())
                            .max(16)
                            .parse(shared ?? [])
                    ]))
                    : shared;
                if (sketch && session)
                    return streamSketch(db, { session, book, source: request, task: sketch.task, base: s.base, signal: exec.signal }, v, until, paths, goals);
                const report = explorePaths(v, db.registry, until, paths, goals);
                const json = JSON.stringify({ base: s.base, draft, source: request, book, ...report });
                return json;
            }
            if (shared !== undefined)
                throw Error('shared 需要 paths');
            if (!assumptions) {
                const result = forecast(scenario(v.project, db.registry), v.through, until);
                const events = [...v.events, ...result.events];
                const arrivals = result.deliveries.slice(0, 8).map(({ source, to, at, via }) => {
                    const values = beliefs(events, to, at);
                    const origin = events.find((e) => e.id === source);
                    const keys = origin?.messages
                        .filter((m) => m.to === to && m.via === via && origin.at + (m.delay ?? 0) === at)
                        .flatMap((m) => Object.keys(m.believes ?? {})) ?? [];
                    return {
                        actor: to,
                        at,
                        beliefs: Object.fromEntries(keys.slice(0, 8).map((k) => [k, values.get(k)?.value ?? null]))
                    };
                });
                return JSON.stringify({
                    base: s.base,
                    ...result,
                    ...(result.at !== null && leads(events, result.at, v.through)),
                    ...(arrivals.length && {
                        arrivals,
                        guidance: '以上信念已在该时刻行动前生效，null 表示无确定认知。expects 是可选的行动门槛，非人物说出口的话。人物可以知情但嘴硬或掩饰，写入 fragment 和正文即可。要表达后续改观可新建事件传递消息。无需改写过去。可直接用 world_edit 合并推进、回应和正文，拿到 draft 后核对。'
                    })
                });
            }
            const ops = z.array(db.registry.parser('op')).max(50).parse(assumptions);
            if (ops.some((o) => o.op === 'advance'))
                throw Error('请用 until 设置试演范围');
            const test = (list) => applyBatch({ ...v.project, horizon: until }, list, 'simulation', db.registry);
            const original = test([]), alternate = ops.length ? test(ops) : original, diff = ops.length
                ? compare(original, alternate)
                : { events: [], trust: [], waiting: [], stale: alternate.review.stale };
            const future = alternate.events.filter((e) => e.at > v.through);
            return JSON.stringify({
                base: s.base,
                until,
                timeline: future.slice(0, 20).map((e) => ({
                    id: e.id,
                    at: e.at,
                    actor: e.actor,
                    status: e.status,
                    title: e.fragment?.title,
                    detail: e.fragment?.detail.slice(0, 160),
                    ...(e.issues.length && { issues: e.issues.slice(0, 4) }),
                    changes: e.sets
                })),
                remainingEvents: Math.max(0, future.length - 20),
                ...deliverySummary(alternate.events, v.through, until),
                ...leads(alternate.events, until),
                ...(!ops.length && {
                    guidance: '按当前设定试演，尚未写入。若续写到该时刻，用 chapter.append 可自动保留上述场外进展，无需重复创建这些事件。新行动才用 event.put。'
                }),
                ...(alternate.project.storyAnchors?.length && { anchors: assessAnchors(alternate) }),
                changed: diff.events.length,
                events: diff.events.slice(0, 16),
                trust: diff.trust.slice(0, 12),
                waiting: diff.waiting.slice(0, 12),
                blockers: blockers(alternate, ops),
                attempts: ops
                    .filter((o) => o.op === 'event.put')
                    .map((o) => {
                    const id = o.item.id;
                    const e = alternate.events.find((e) => e.id === id);
                    return {
                        id,
                        status: e?.status ?? 'unresolved',
                        issues: e?.issues ?? alternate.waiting.find((w) => w.id === id)?.issues,
                        causes: e?.causes,
                        informedBy: e?.informedBy
                    };
                }),
                stale: diff.stale
            });
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_edit',
        description: '误建实体先用 world_query 核对 ref，同名勿猜。world_read({removal:ref}) 查引用，changes 用 {op:"remove",type:"entity",id:"character:人物ID"}，同删直接关系。勿改名作废。只删误录关系用 {op:"remove",type:"relation",id:"记录ID"}，场景简写关系用 {op:"event.patch",event:"事件ID",relation:null}。' +
            '保存草稿并自动校验。人物、势力间已明确的关系要同时用 {op:"relation.put",item:{id:"r1",from:"character:甲",to:"faction:社",label:"社长"}}，变化用新 id 加 event。续写并行暗线用 {op:"thread.step",id:"s1",thread:"线索ID",origin:"scene-c2",actor:"乙",title:"转移",detail:"场外进展"}，放在 chapter.append 后，默认与 origin 同刻，可指定 at。要补叙已过去的暗线，另建不含 chapter.append 的草稿，挂到原场景并核对 historyChange，无需推进时间。' +
            profileGuide +
            '已有档案请用 {op:"entity.patch",ref:"character:lin",profile:{身份:"船长"}} 局部修改。rule.put 仅供人物行动规划。首次写稿省略 draft，服务自动分配。多世界线新草稿须带 world_read() 返回的当前 line 和 base。续写例 changes:[{op:"chapter.append",id:"c2",chapter:"第二章",at:9,actor:"行动者ID",detail:"本章关键变化",paragraphs:["首段","次段"]}]。at 取正史之后，自动推进并保留过去，段号 c2-1、c2-2，默认同一时刻。跨时刻时用 {op:"passage.link",ids:["c2-2"],event:"对应事件ID"} 逐场关联，先用 event.put 安排或复用已有事件。可加 track、relation:[人物ID,人物ID,关系]、messages:[{to,via,memory:{note}}]。回收可再加 {op:"promise.payoff",id,quote} 逐字引用新段。暂缓回收用 {op:"promise.defer",id}。单段用 {op:"passage.write",id,chapter,text}，改写用原 id。若情节变化，用 {op:"scene.describe",event:"scene-c2",detail:"新的场景摘要"} 更新 changes.scenes 中关联的事件。checks 可选，仅首步可传，如 [{kind:"passage",id:"c2-1",contains:"首段"}]。修订只传 draft 和非空 changes。人物回应可用 event.put，item 含 id、actor、at、response:{...signal.basis,reason:行动理由}、expects 和 fragment:{title,track,detail}。event.put 只安排事件。若要求推进至 T3，在 changes 最后加 {op:"advance",to:3}，以回执 changes.to 为准。其他操作见 world_read capabilities。',
        parameters: {
            base: num,
            line: str,
            draft: { ...str, description: '仅修订时原样传回上次返回的 draft。新建请省略。' },
            ...(sessions && {
                title: {
                    ...str,
                    description: '仅在未绑定的会话首创故事时传书名或暂名。设定可停在 T0，第一章从 T1 开始。'
                }
            }),
            objective: str,
            checks: objects,
            changes: { ...objects, required: true }
        },
        output,
        async execute({ title, line, base, draft, objective, checks, changes }, exec) {
            const save = (book) => {
                const head = current(book, base);
                if ((line !== undefined && line !== book) ||
                    (!draft && db.hasBranches(book) && (!line || base === undefined)))
                    throw Error('请用 world_read 重新读取当前世界线并带上 line 和 base');
                if (draft && checks !== undefined)
                    throw Error('草稿的验收条件不可更换。修订请仅传 draft 和 changes，省略 objective 和 checks。核对进度可用 world_read({draft})。');
                const { task, step } = draft ? decode(draft) : { task: randomUUID(), step: 0 };
                const project = draft ? source(book, draft, base).view.project : head.project;
                const operations = changes.map((change) => change.op === 'passage.write'
                    ? {
                        id: randomUUID(),
                        chapter: project.passages.find((p) => p.id === change.id)?.chapter ??
                            project.passages.at(-1)?.chapter ??
                            '第一章',
                        ...change
                    }
                    : change);
                const writes = operations.flatMap((op) => op.op === 'passage.write'
                    ? [op.id]
                    : op.op === 'chapter.append' && Array.isArray(op.paragraphs)
                        ? op.paragraphs.map((_, i) => op.id + '-' + (i + 1))
                        : []);
                const criteria = checks?.map((check, index) => {
                    if (typeof check.kind !== 'string')
                        throw Error('checks[' +
                            index +
                            '] 需要 kind。正文示例 {"kind":"passage","contains":"铁索"}，其他条件见 world_read({capabilities:[]})');
                    if (check.kind !== 'passage' || check.id !== undefined)
                        return check;
                    if (writes.length !== 1)
                        throw Error('checks[' + index + '] 请用 id 指定段落，如 chapter.append 的 c2-1 或 passage.write.id');
                    return { ...check, id: writes[0] };
                });
                let report;
                try {
                    report = editTask(db, book, {
                        base: head.base + 1,
                        task,
                        step,
                        objective: objective ??
                            (draft
                                ? undefined
                                : operations.some((o) => [
                                    'remove',
                                    'message.remove',
                                    'member.remove',
                                    'asset.unlink',
                                    'thread.detach'
                                ].includes(String(o.op)))
                                    ? '移除与修订'
                                    : operations.some((o) => o.op === 'thread.step') && !writes.length
                                        ? '暗线推进'
                                        : operations.every((op) => ['entity.put', 'entity.patch', 'relation.put', 'faction.put'].includes(String(op.op)))
                                            ? '世界设定'
                                            : '创作草稿'),
                        checks: criteria,
                        operations
                    }, true, exec.agent?.session.id);
                }
                catch (error) {
                    throw editError(error, draft);
                }
                if (exec.agent)
                    db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, report.base);
                return receipt(report);
            };
            const session = unbound(exec.agent?.session.id);
            if (session && !draft && line === undefined && (base === undefined || base === 0))
                return db.startDraft(session, title ?? '未命名故事', save);
            const book = resolve(exec);
            if (title !== undefined && title.trim() !== current(book).project.world)
                throw Error('本会话已绑定作品。另写新故事请开启新会话，继续当前作品请省略 title。');
            return save(book);
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_submit',
        description: '把指定版本的草稿送给作者审阅。pending 等待作者决定，正史尚未改变。',
        parameters: {
            draft: { ...str, required: true },
            pause: { ...str, description: '本轮有故事线但只推进正文时，简述场外暂缓的理由。' }
        },
        output,
        async execute({ draft, pause }, exec) {
            const book = resolve(exec), { task, step } = decode(draft);
            const report = review(db, book, task, step);
            if (report.status === 'validated' && report.evolution?.check && !pause?.trim())
                return receipt(report);
            const r = submit(db, book, task, step, pause?.trim().slice(0, 500));
            if (exec.agent)
                db.record(book, exec.agent.session.id, exec.name, exec.callId, r.request ?? undefined, r.base);
            return receipt(r);
        }
    }));
}
