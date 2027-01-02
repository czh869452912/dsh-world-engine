import { registerViewpoint } from './viewpoint.js';
import { registerOffstage } from './offstage.js';
import { readScene } from './scene.js';
import { sessionContext } from './authoring.js';
import { registerCompact } from './compact.js';
import { authorDomains } from './sources.js';
import { registerWriter } from './writer.js';
import { authorContext } from '../services/context.js';
import { registerAgent } from './agent.js';
import { WorldRemote } from './remote.js';
import { installGo } from './go/index.js';
import { binding, database } from './binding.js';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { preview } from '../sample/harbor.js';
import { compare } from '../project/changes.js';
import { mountWorld, selectDomains } from '../services/world.js';
import { evaluate, scenario } from '../project/schema.js';
import { forecast, observe } from '../engine/index.js';
export const name = '@czh869452912/dsh-world-engine';
export const inject = ['tools', 'systemPrompt'];
export async function apply(ctx, config = {}) {
    if (config.offstageRole) {
        ctx.inject(['worldProject'], (ctx) => registerOffstage(ctx, ctx.worldProject.db));
        return;
    }
    if (config.viewpoint) {
        ctx.inject(['worldProject'], (ctx) => registerViewpoint(ctx, ctx.worldProject.db));
        return;
    }
    if (config.writer !== undefined) {
        if (!config.writer ||
            !config.book ||
            !config.database ||
            config.host ||
            config.sessions ||
            config.viewer ||
            process.env.DSH_WORLD_VIEWER ||
            config.legacyTools)
            throw Error('独立写稿需要专用会话、固定书库与作品绑定，不能混用作者或人物配置');
        await mountWorld(ctx, config.database, selectDomains(config.disabledDomains));
        ctx.inject(['worldProject'], (ctx) => registerWriter(ctx, ctx.worldProject.db, config.book, config.writer));
        return;
    }
    if (config.host) {
        await mountWorld(ctx, config.database ?? database(), authorDomains(selectDomains(config.disabledDomains), config.viewer));
        await ctx.plugin(WorldRemote);
        if (!config.viewer && !process.env.DSH_WORLD_VIEWER)
            installGo(ctx);
        return;
    }
    const file = config.database ?? (config.sessions ? database() : process.env.DSH_WORLD_DB);
    const fixed = config.book ?? process.env.DSH_WORLD_BOOK;
    const viewer = config.viewer ?? process.env.DSH_WORLD_VIEWER;
    if (file && (fixed || config.sessions)) {
        if (!config.sessions)
            await mountWorld(ctx, file, authorDomains(selectDomains(config.disabledDomains), viewer));
        ctx.inject(['worldProject'], (ctx) => {
            const db = ctx.worldProject.db;
            const resolve = (exec) => config.sessions ? binding(db, exec.agent?.session.id) : fixed;
            if (config.sessions && !viewer)
                ctx.effect(() => ctx.systemPrompt.context({
                    name: 'world-engine-binding',
                    order: 40,
                    required: true,
                    interpolate: false,
                    text: ({ session }) => {
                        if (!session)
                            return '';
                        if (!config.legacyTools)
                            return sessionContext(db, session.id);
                        const book = db.bound(session.id);
                        const head = book ? db.workingHead(book) : null;
                        if (!book || !head)
                            return '请通过「选择世界」创建或选择作品。';
                        return authorContext(db, head, session.id).text;
                    }
                }), 'world author context');
            if (!viewer && !config.legacyTools) {
                registerCompact(ctx, db, resolve, config.sessions);
                return;
            }
            const output = {
                schema: { type: 'string' },
                render: (_, value) => [{ type: 'text', text: value }]
            };
            ctx.tools.register(defineTool({
                name: 'world_context',
                description: '读取当前绑定世界的最新已采纳版本。只有作者配置可获取完整工程。',
                parameters: {},
                output,
                async execute(_, exec) {
                    const book = resolve(exec);
                    const current = db.head(book);
                    if (!current)
                        return '尚未创建正史，请在工作台新建并采纳。';
                    if (viewer)
                        return JSON.stringify(observe({ ...current, world: current.project.world, branch: current.project.branch }, viewer));
                    return JSON.stringify({
                        base: current.base + 1,
                        project: current.project,
                        review: current.review
                    });
                }
            }));
            if (!viewer) {
                registerAgent(ctx, db, resolve);
                ctx.tools.register(defineTool({
                    name: 'world_scene',
                    description: '作者写作上下文。作者要求使用工作台选段时传 selected=true，不要附加其他参数。可指定已采纳的 passage 和 base，截取到该段和对应故事时刻。带 actor 时只返回该人物已收到的观察、记忆、信念和信任。',
                    parameters: {
                        selected: { type: 'boolean' },
                        passage: { type: 'string' },
                        base: { type: 'integer' },
                        actor: { type: 'string' }
                    },
                    output,
                    async execute({ passage, base, actor, selected }, exec) {
                        const book = resolve(exec);
                        return readScene(db, book, config.sessions ? exec.agent?.session.id : undefined, {
                            passage,
                            base,
                            actor,
                            selected
                        });
                    }
                }));
                ctx.tools.register(defineTool({
                    name: 'world_next',
                    description: '作者只读试演。若主角不额外干预，查询当前正史到 until（绝对时刻）间最早的行动、消息送达或目标到期。没有变化时 at 为 null。返回的 advance 可供续写送审使用。',
                    parameters: {
                        base: { type: 'integer', required: true },
                        until: { type: 'integer', required: true }
                    },
                    output,
                    async execute({ base, until }, exec) {
                        const book = resolve(exec);
                        const head = db.head(book);
                        if (!head || head.base + 1 !== base)
                            throw Error('请先查询最新正史');
                        if (until > 1000000)
                            throw Error('超过世界时间上限');
                        const next = forecast(scenario(head.project, db.registry), head.through, until);
                        if (config.sessions)
                            db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, base);
                        return JSON.stringify({ base, ...next });
                    }
                }));
                ctx.tools.register(defineTool({
                    name: 'world_draft',
                    description: '按 world_scene 的 base 追加或改写一段正文，passage 为已有段落 ID，省略则追加。event 可关联已有事件。advance 为推进的时刻数。只生成待审版本。',
                    parameters: {
                        request: { type: 'string', required: true },
                        base: { type: 'integer', required: true },
                        chapter: { type: 'string', required: true },
                        text: { type: 'string', required: true },
                        passage: { type: 'string' },
                        event: { type: 'string' },
                        advance: { type: 'integer' }
                    },
                    output,
                    async execute({ request, base, chapter, text, passage, event, advance = 0 }, exec) {
                        const book = resolve(exec);
                        const head = db.head(book);
                        if (!head || head.base + 1 !== base || advance < 0 || !text.trim())
                            throw Error('请检查基线版本、正文和推进范围');
                        const project = head.project;
                        const old = project.passages.find((p) => p.id === passage);
                        if (passage && !old)
                            throw Error('原段落不存在');
                        project.horizon += advance;
                        const scene = event || old?.event || 'scene-' + request;
                        if (!event && !old)
                            project.actions.push({
                                id: scene,
                                at: project.horizon,
                                fragment: { title: chapter, track: '正文', detail: '创作场景' }
                            });
                        const next = {
                            id: old?.id ?? 'passage-' + request,
                            version: 'v' + (base + 1) + '-' + request,
                            text,
                            chapter,
                            event: scene,
                            reveals: old?.reveals ?? []
                        };
                        if (old)
                            Object.assign(old, next);
                        else
                            project.passages.push(next);
                        const saved = db.propose(book, base, chapter, project, book + '/' + request, {
                            requireScene: false
                        });
                        if (config.sessions)
                            db.record(book, exec.agent.session.id, exec.name, exec.callId, saved.request, base);
                        return JSON.stringify({ request: saved.request, status: saved.status, review: saved.review });
                    }
                }));
                ctx.tools.register(defineTool({
                    name: 'world_diff',
                    description: '用送审回执的完整 request 对照提案原始基线，查询正文、暗线、受阻行动与伏笔。只读。',
                    parameters: { request: { type: 'string', required: true } },
                    output,
                    async execute({ request }, exec) {
                        const book = resolve(exec);
                        const item = db.read(request);
                        if (item.book !== book || !item.base)
                            throw Error('找不到本书提案');
                        return JSON.stringify({
                            base: item.base,
                            status: item.status,
                            ...compare(db.baseline(item), item)
                        });
                    }
                }));
                ctx.tools.register(defineTool({
                    name: 'world_preview',
                    description: '将 world_context 的 project 作为 JSON 修改后传入，试演结果，不落盘。',
                    parameters: { project: { type: 'string', required: true } },
                    output,
                    async execute({ project }, exec) {
                        const book = resolve(exec);
                        const { events, waiting, review } = evaluate(JSON.parse(project), db.registry);
                        if (config.sessions)
                            db.record(book, exec.agent.session.id, exec.name, exec.callId);
                        return JSON.stringify({ events, waiting, review });
                    }
                }));
                ctx.tools.register(defineTool({
                    name: 'world_propose',
                    description: '提交完整工程 JSON，改写正文时更新 passage.version。只产生待审提案，用户在工作台采纳。request 为重试复用的唯一请求号。',
                    parameters: {
                        project: { type: 'string', required: true },
                        base: { type: 'integer', required: true },
                        request: { type: 'string', required: true },
                        label: { type: 'string', required: true }
                    },
                    output,
                    async execute({ base, label, request, project }, exec) {
                        const book = resolve(exec);
                        const saved = db.propose(book, base, label, JSON.parse(project), book + '/' + request);
                        if (config.sessions)
                            db.record(book, exec.agent.session.id, exec.name, exec.callId, saved.request, base);
                        return JSON.stringify({ status: saved.status, request: saved.request, review: saved.review });
                    }
                }));
            }
        });
        return;
    }
    ctx.tools.register(defineTool({
        name: 'world_harbor_preview',
        description: '只读推演示例《潮汐来信》。返回截至第 1 至 4 天沈澄已知的事件和伏笔，不操作真实书稿。',
        parameters: {
            day: { type: 'integer', required: true, enum: [1, 2, 3, 4], description: '第几天，1 至 4 的整数' },
            closed: { type: 'boolean', required: true, description: '第二天是否封港' }
        },
        output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: value }] },
        async execute({ day, closed }) {
            return JSON.stringify(preview(day, closed, false));
        }
    }));
}
