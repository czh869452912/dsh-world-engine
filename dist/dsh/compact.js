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
import { contextContacts, readRelated } from '../knowledge/related.js';
import { beliefs, forecast, mind, observe } from '../engine/index.js';
import { profileGuide } from '../project/dossier.js';
import { continuationTitle } from '../project/chapters.js';
import { newStory } from './binding.js';
import { blank, evaluate, scenario } from '../project/schema.js';
import { compare } from '../project/changes.js';
import { threadPage } from '../project/threads.js';
import { readScene } from './scene.js';
import { removalPreview, removalsPreview } from '../project/removal.js';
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
function receipt(r, phase = 'read', auto = false) {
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
                    : '本步校验已通过。未完成就用最新 draft 继续，目标已达再用 world_submit({draft})，无需 pause。'),
            pending: '已送审，等作者决定。正史未变。' +
                (scheduled || '草稿世界时刻 T' + clock.to + '。') +
                '请区分推演结果和未来安排。',
            rejected: '按 feedback 用 world_edit({draft,changes}) 修订同一草稿。',
            blocked: '按 validation 用 world_edit({draft,changes}) 修订同一草稿。',
            stale: '正史已更新。用 world_read({since:base}) 核对后另建草稿。'
        }[r.status] ?? legacyNext);
    // Setting edits need no list of possible offstage events. After successful
    // submission keep the counts, scene evidence and progress projection, but
    // avoid echoing the prose and thread lists. world_read({draft}) stays full.
    if (phase !== 'read' && clock.to === clock.from && !r.evolution?.events.length && !r.evolution?.check)
        delete rest.evolution;
    const sent = phase === 'submit' && r.status === 'pending' && !latestStep;
    const scenes = r.writing?.scenes;
    const pace = auto &&
        phase === 'edit' &&
        scenes &&
        scenes < 3 &&
        r.status === 'validated' &&
        !r.validation.results.some((v) => v.check.kind === 'scenes')
        ? '本稿已写 ' + scenes + ' 场。若作者未限定场数且情节尚未收束，可沿用最新 draft 继续到约 3 场。'
        : '';
    return JSON.stringify({
        ...rest,
        ...(sent && rest.writing && { writing: { ...rest.writing, ending: undefined } }),
        ...(sent && rest.evolution && { evolution: { ...rest.evolution, candidates: undefined } }),
        draft: encode(task, step),
        step,
        ...(latestStep && { latestDraft: encode(task, latestStep) }),
        next: pace +
            (r.evolution?.check && r.status === 'validated' && !latestStep
                ? '尚未送审。检查 evolution.candidates 和场外人物。若有进展，用 world_edit({draft,changes:[{op:"thread.step",id,thread,origin,actor,title,detail}]})，origin 用本场 scene-场景ID，同刻推进，勿提前写入正文。若作者限定只写主线或没有合理变化，用 world_submit({draft,pause:"暂缓理由"})。'
                : clock.earlyQuotes?.length && r.status === 'validated'
                    ? '有段落早于人物收到的消息却出现其中的原句，见 changes.earlyQuotes。核对段落时刻，用 passage.link 将段落关联到正确时刻的事件。若有意倒叙可保留。'
                    : clock.scenes?.some((s) => s.check) && r.status === 'validated' && !latestStep
                        ? '正文有改动，changes.scenes 中 check 是摘要未变的首个改写段号。如情节变化，请用 scene.describe 同步场景摘要。' +
                            next
                        : next)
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
        description: '按需读取世界和草稿。' +
            '写场景或改设定可一次传 related:["character:lin","location:港"] 查这些对象当前生效的关系和相邻档案。查背包用 related:["character:lin"],kind:"object",direction:"out",labels:["携带","装备","持有"]，可选 fields:["用途","使用限制"]。加 followKinds:["lore","location"] 可从命中的全部物品再查一层规则和地点，hop 2 保留原方向。仅作者可见。加 mentions:true 单查待核实提及，或传 unlinked:true 盘点无正式关系的档案。可加 draft、at、base、query、limit(1–40)、offset。按 nextOffset 翻页。' +
            '空参一次读当前章节末段、已确认事实 facts、人物已知 people、在途消息 scheduled、近期伏笔与草稿。omitted 表示省略，按需查证。传 threads:true 分页读作者暗线和场外记录，可加 draft、query、offset，按 nextOffset 翻页。传 lines:true 查看同源世界线和各版 request。传 request,at,cut（已读段数）,mode（reader、author 或 character，后者必带 actor）回看；加 query 筛选。单传 query 或 draft 加 query 时按作者视角搜索。传 request 和 compareTo 比较两个版本。可单选 selected 选段或星图对象（单独传 true）、passage 指定段、actor 仅人物所知（可加 draft 和 at 核对草稿或旧时刻）、refs 对象、draft 稿件摘要和审核决定（加 passage 读草稿原段）、since 版本变化、capabilities 领域名数组（空数组列出领域，active 表示当前作品正在使用，可按名称读取其他领域）。删误建实体前传 removal:"character:人物ID" 或 removals:[完整引用]（至多40份）核对影响和来源，可带 draft 和 offset。',
        parameters: {
            removal: str,
            removals: strings,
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
            related: strings,
            followKinds: strings,
            unlinked: { type: 'boolean' },
            mentions: { type: 'boolean' },
            kind: str,
            direction: str,
            labels: strings,
            limit: num,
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
            if (['related', 'unlinked', 'mentions', 'kind', 'labels', 'direction', 'limit', 'followKinds'].some((k) => Object.hasOwn(args, k))) {
                if (fresh)
                    throw Error('请先选择或建立世界。');
                if (Object.keys(args).some((k) => ![
                    'related',
                    'followKinds',
                    'unlinked',
                    'mentions',
                    'kind',
                    'direction',
                    'labels',
                    'query',
                    'fields',
                    'limit',
                    'offset',
                    'base',
                    'draft',
                    'at'
                ].includes(k)))
                    throw Error('关联摘要仅供作者查看，请勿混用人物视角、回看、选段或其他读取参数。');
                const s = source(resolve(exec), draft, base);
                if (!db.registry.forView(s.view, at).some((d) => d.id === 'characters'))
                    throw Error('尚未启用档案与关系领域。');
                const { base: _base, draft: _draft, ...options } = args;
                return JSON.stringify(readRelated(s.view, options, { base: s.base, draft }));
            }
            if (args.removal !== undefined || args.removals !== undefined) {
                if (fresh)
                    throw Error('请先选择或建立世界。');
                const mode = args.removal !== undefined ? 'removal' : 'removals';
                if (Object.keys(args).some((k) => ![mode, 'draft', 'base', 'offset'].includes(k)))
                    throw Error('删除影响仅供作者查看，只可搭配 draft、base、offset。');
                const s = source(resolve(exec), draft, base);
                return JSON.stringify({
                    base: s.base,
                    ...(args.removals !== undefined
                        ? { draft, ...removalsPreview(s.view.project, args.removals, db.registry, offset) }
                        : removalPreview(s.view.project, args.removal, db.registry, offset))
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
                const scene = s.view.events.find((e) => e.id === page.event && e.status === 'success');
                return JSON.stringify({
                    base: s.base,
                    draft,
                    passage: page,
                    horizon: scene?.at,
                    ...(scene?.actor && contextContacts(db.registry, s.view, ['character:' + scene.actor], scene.at)),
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
                    ...(!fields &&
                        !offset &&
                        contextContacts(db.registry, s.view, results.filter((r) => !r.missing).map((r) => r.ref), at)),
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
        description: '按名称、正文、节点类型或关系路径查询。路径包括旧记录，当前关系、持有物、地点用 world_read({related:[ref]})。from/to 用 type:id，depth 1..6，draft 可查询草稿。每页 limit 为 1–20，超出上限按 20 条返回，下一页传 offset=nextOffset。返回引用、摘要和路径。type=signal 可找场外线索，state=open 尚无回应，按需读 refs。',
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
            return search(resolve(exec), draft, base, args.limit !== undefined && args.limit > 20 ? { ...args, limit: 20 } : args);
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_simulate',
        description: '可传 related:[完整引用] 一次查看试演截至 until 时的关系与相关档案，可同 world_read 加 kind、labels、direction、fields、followKinds、query、limit、offset。只作为假设，不与 paths 混用。' +
            '只读试演。until 为绝对时刻，默认只找下一次变化。传 assumptions:[] 一次看截至 until 的时间线，不要在试演中用 advance。传 assumptions 操作数组可试演自由行动 event.put（含主观 expects、客观 needs）等假设，与原方案对照。支持草稿。signals 是本次变化涉及的收信人、消息依据和最近行动。多世界线传 paths:[{id,anchors:[锚点ID],changes:[操作]}] 及 shared:[共同锚点ID]。2 至 4 条路径从同一版本独立试演，变化须在分岔后。锚点只验证，不生成行动。blockers 标出受阻的行动与依据。expects 取决于行动时已送达的消息，needs 取决于客观状态。',
        parameters: {
            base: num,
            draft: str,
            until: { ...num, required: true },
            assumptions: objects,
            related: strings,
            followKinds: strings,
            direction: str,
            labels: strings,
            limit: num,
            query: str,
            kind: str,
            fields: strings,
            offset: num,
            paths: objects,
            shared: strings
        },
        output,
        async execute({ base, draft, until, assumptions, paths, shared, related, ...options }, exec) {
            const book = resolve(exec), s = source(book, draft, base), v = s.view;
            z.number().int().min(v.through).max(1000000).parse(until);
            if (!related && Object.keys(options).length)
                throw Error('请用 related 指定试演后要核对的对象。');
            if (related && !db.registry.forView(v).some((d) => d.id === 'characters'))
                throw Error('尚未启用档案与关系领域。');
            if (paths !== undefined) {
                if (related)
                    throw Error('paths 与 related 请分开试演');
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
            if (!assumptions && !related) {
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
            const ops = z
                .array(db.registry.parser('op'))
                .max(50)
                .parse(assumptions ?? []);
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
                ...(related && {
                    projection: {
                        ...readRelated(alternate, { related, ...options }, { base: s.base, draft }),
                        hypothetical: true
                    }
                }),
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
        description: '保存草稿并校验。首次省略 draft，多世界线带当前 line 和 base。修订只传最新 draft 与非空 changes。每项都要 op。' +
            profileGuide +
            '已有档案局部修改 {op:"entity.patch",ref:"character:lin",profile:{身份:"船长"}}，不套 item。' +
            '六类档案间的明确关系用 {op:"relation.put",item:{id:"r1",from:"character:lin",to:"faction:社",label:"社长",membership:true}}。仅隶属势力时标 membership，可多重归属。变化用新 id 加 event。' +
            '多条同类联系可用 {op:"relation.batch",id:"pack",from:"character:lin",to:["object:a","object:b"],label:"携带"}，最多 40 项。批量改写加 replaces 原名称，解除用原 label 加 ended:true，均需新批次 id 和成功 event。可执行条件另用事实、needs、sets。' +
            '续写例 changes:[{op:"chapter.append",id:"c2",scene:"重逢",at:9,actor:"lin",detail:"本场变化",paragraphs:["首段","次段"]}]。省略 chapter 接续末章，另起新章才填。可连写多场，各用新 id，at 从正史之后递增。段号 c2-1、c2-2。' +
            '同刻暗线放在该场之后 {op:"thread.step",id:"s1",thread:"线索ID",origin:"scene-c2",actor:"乙",title:"转移",detail:"场外进展"}。补叙过去请另建稿并核对 historyChange。' +
            '改原段用 {op:"passage.write",id,text}，情节有变用 {op:"scene.describe",event:"scene-c2",detail:"新摘要"}。event.put 仅安排事件，实际推进到 T3 需 {op:"advance",to:3}，以 changes.to 为准。' +
            'checks 仅首步可选，普通续写无需场数验收。删除前用 world_read({removal:ref}) 或 world_read({removals:[ref]}) 核对引用，移除误录用 {op:"remove",type:"entity",id:"character:lin"} 或 type:"relation" 加记录 ID。其他操作见 world_read({capabilities:[]})。',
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
                const operations = changes.map((change, index) => {
                    if (!change.op || (change.op === 'entity.patch' && 'item' in change)) {
                        const path = 'changes[' + index + '] ' + (!change.op ? '缺少 op。' : 'entity.patch 不接收 item。');
                        const item = change.item;
                        if (item && typeof item === 'object' && 'from' in item && 'to' in item)
                            throw Error(path + '记录关系用 {op:"relation.put",item:{id,from,to,label}}。');
                        throw Error(path +
                            '新建用 {op:"entity.put",item:{kind,id,name,profile}}，局部修改用 {op:"entity.patch",ref:"character:lin",profile:{身份:"船长"}}。');
                    }
                    return change.op === 'passage.write'
                        ? {
                            id: randomUUID(),
                            chapter: project.passages.find((p) => p.id === change.id)?.chapter ??
                                continuationTitle(project.passages),
                            ...change
                        }
                        : change;
                });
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
                                        : operations.every((op) => [
                                            'entity.put',
                                            'entity.patch',
                                            'relation.put',
                                            'relation.batch',
                                            'faction.put'
                                        ].includes(String(op.op)))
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
                return receipt(report, 'edit', sessions && db.writingMode(exec.agent?.session.id) === 'auto');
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
            pause: { ...str, description: '仅当回执 evolution.check 为真且决定暂缓场外进展时，简述理由。' }
        },
        output,
        async execute({ draft, pause }, exec) {
            const book = resolve(exec), { task, step } = decode(draft);
            const report = review(db, book, task, step);
            if (report.status === 'validated' && report.evolution?.check && !pause?.trim())
                return receipt(report);
            const r = submit(db, book, task, step, report.evolution?.check ? pause?.trim().slice(0, 500) : undefined);
            if (exec.agent)
                db.record(book, exec.agent.session.id, exec.name, exec.callId, r.request ?? undefined, r.base);
            return receipt(r, 'submit');
        }
    }));
}
