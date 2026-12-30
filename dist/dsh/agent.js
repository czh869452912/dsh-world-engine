import { authorRows } from '../application/recovery.js';
import { authorContext } from '../services/context.js';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { candidate, editTask, review, submit, changesSince } from '../application/tasks.js';
import { query, readNodes } from '../knowledge/query.js';
import { removalPreview } from '../project/removal.js';
const output = {
    schema: { type: 'string' },
    render: (_, value) => [{ type: 'text', text: value }]
};
const str = { type: 'string' }, integer = { type: 'integer' };
const required = { ...str, required: true };
const list = { type: 'array', items: str };
const object = { type: 'object', additionalProperties: true };
const help = {
    workflow: 'world_edit 第一次提交 task、step=0、base、objective、checks、operations。修订传 task、上次返回的 step、base 和 operations。world_validate 查看证据。通过后 world_submit，再用 world_review 查询作者决定。',
    editExample: {
        task: '灯塔续写',
        step: 0,
        base: 1,
        objective: '前进到 T9 并续写',
        checks: [{ kind: 'passage', id: 'p9', contains: '灯塔' }],
        operations: [
            { op: 'advance', to: 9 },
            { op: 'passage.write', id: 'p9', chapter: '夜', text: '灯塔亮了。' }
        ]
    },
    semantics: '删除误建实体先 world_read({removal:"character:人物ID"})，用 {op:"remove",type:"entity",id:"character:人物ID"}。关系记录用 type:"relation" 和原始 ID。' +
        'put 按原始 id 整条替换。event.put 先读 action:id，事件结果是 event:id。字段中使用去除 type: 前缀的 id。查询草稿请给 world_query 和 world_read 同时传 task 与 step。',
    nodes: '可查询类型见 nodeTypes。用 type:id 引用。旧版 @序号仅在该版有效。',
    search: 'world_search(query,type,at,offset,limit)。按 nextOffset 续查，携带 base 防止版本漂移。world_read(refs,fields) 取详情。',
    query: 'world_query 的 filter 支持 type, state, from, to, direction(in/out/both), depth(1..6), edges, at, offset, limit, belief:{key,state(unknown/believed/mistaken/correct),value?}。',
    examples: [
        { from: 'character:沈澄', type: 'promise', depth: 3 },
        { from: 'event:match', direction: 'in', edges: ['cause', 'observation'], depth: 4 },
        { type: 'character', belief: { key: '航道', state: 'mistaken' }, at: 3 }
    ]
};
export function registerAgent(ctx, db, resolve) {
    function current(book, base) {
        const head = db.head(book);
        if (!head)
            throw Error('请先创建世界');
        if (base !== undefined && base !== head.base + 1)
            throw Error('正史已更新，请查询 world_status');
        return head;
    }
    ctx.tools.register(defineTool({
        name: 'world_help',
        description: '查看世界查询、编辑和任务工具的参数与示例。',
        parameters: {},
        output,
        async execute() {
            return JSON.stringify({ ...help, ...db.registry.describe() });
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_status',
        description: '获取最新书稿基线、焦点、待办和伏笔提醒。',
        parameters: {},
        output,
        async execute(_, exec) {
            const book = resolve(exec), h = current(book);
            return JSON.stringify({
                context: authorContext(db, h, exec.agent?.session.id),
                tasks: authorRows(db, book, exec.agent?.session.id ?? '', h.base + 1, db.tasks(book, undefined, exec.agent?.session.id)).map((t) => ({
                    ...t,
                    status: t.status === 'accepted'
                        ? 'accepted'
                        : t.base !== h.base + 1
                            ? 'stale'
                            : (t.status ?? (t.passed ? 'validated' : 'blocked'))
                })),
                world: h.project.world,
                branch: h.project.branch,
                base: h.base + 1,
                through: h.through,
                focus: db.focus(book, exec.agent?.session.id),
                waiting: h.waiting.slice(0, 5),
                promises: h.review.promises.filter((q) => q.overdue || q.state !== '已埋设').slice(0, 6),
                recent: h.events
                    .slice(-5)
                    .map((e) => ({ ref: 'event:' + e.id, at: e.at, title: e.fragment?.title }))
            });
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_search',
        description: '搜索名称、别名、正文、设定和事件。返回引用与摘要。',
        parameters: { query: str, type: str, at: integer, base: integer, offset: integer, limit: integer },
        output,
        async execute({ base, ...args }, exec) {
            const h = current(resolve(exec), base);
            return JSON.stringify({ base: h.base + 1, ...query(h, args, db.registry) });
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_read',
        description: '按 refs 批量读取 1 到 8 个对象及其引用。fields 选择 data 字段，长内容用 offset 分页。单传 removal:"character:人物ID" 等完整引用预览删除影响。',
        parameters: {
            base: integer,
            task: str,
            step: integer,
            refs: list,
            removal: str,
            fields: list,
            at: integer,
            offset: integer
        },
        output,
        async execute({ base, refs, removal, at, offset, fields, task, step }, exec) {
            const h = current(resolve(exec), base);
            const view = task ? candidate(db, h.book, task, step) : h;
            if (removal !== undefined) {
                if (refs || at !== undefined || fields)
                    throw Error('请单独查询删除影响');
                return JSON.stringify({
                    base: h.base + 1,
                    ...removalPreview(view.project, removal, db.registry, offset)
                });
            }
            if (!refs)
                throw Error('请指定 refs 或 removal');
            return JSON.stringify({
                base: h.base + 1,
                results: readNodes(view, refs, at, offset, fields, db.registry)
            });
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_query',
        description: '条件筛选、关系路径、来源与影响追踪。filter 可含 from/to 引用、edges、depth、direction、type、at、state、belief。详见 world_help。',
        parameters: { task: str, step: integer, base: integer, filter: { ...object, required: true } },
        output,
        async execute({ base, filter, task, step }, exec) {
            const h = current(resolve(exec), base);
            return JSON.stringify({
                base: h.base + 1,
                ...query(task ? candidate(db, h.book, task, step) : h, filter, db.registry)
            });
        }
    }));
    const step = { ...integer, required: true };
    const objects = { type: 'array', items: object };
    ctx.tools.register(defineTool({
        name: 'world_edit',
        description: '原子编辑独立任务草稿并试演，首步 step=0 必须提供 objective、checks。后续步骤只传新 operations。用 world_help 查看示例。',
        parameters: {
            task: required,
            base: step,
            step,
            objective: str,
            checks: objects,
            operations: { ...objects, required: true }
        },
        output,
        async execute(args, exec) {
            const book = resolve(exec), report = editTask(db, book, args, false, exec.agent?.session.id);
            if (exec.agent)
                db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, args.base);
            return JSON.stringify(report);
        }
    }));
    for (const name of ['world_review', 'world_validate']) {
        ctx.tools.register(defineTool({
            name,
            description: name === 'world_review'
                ? '恢复本书任务，按 task 查询审核决定、最终版本与下一步。'
                : '重放任务步骤并验收，返回实际结果、失败依据与下一步。',
            parameters: { task: required, step: integer },
            output,
            async execute({ task, step }, exec) {
                return JSON.stringify(review(db, resolve(exec), task, step, false, exec.agent?.session.id));
            }
        }));
    }
    ctx.tools.register(defineTool({
        name: 'world_submit',
        description: '提交通过验收的最新任务步骤，只有作者能采纳。',
        parameters: { task: required, step },
        output,
        async execute({ task, step }, exec) {
            const book = resolve(exec), r = submit(db, book, task, step, undefined, undefined, exec.agent?.session.id);
            if (exec.agent)
                db.record(book, exec.agent.session.id, exec.name, exec.callId, r.request ?? undefined, r.base);
            return JSON.stringify(r);
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_changes',
        description: '从 since 正史版本读取下一个采纳版本的变化。more 为真则用 to 继续，详情用 world_diff(request)。',
        parameters: { since: step },
        output,
        async execute({ since }, exec) {
            return JSON.stringify(changesSince(db, resolve(exec), since));
        }
    }));
}
