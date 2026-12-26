import { defineTool } from '@deepseek-ai/dsh-tools';
import { id } from '../project/model.js';
import { digest } from '../project/digest.js';
import { previewWriting, writingScope, writingSource } from '../application/authorization.js';
import { editTask } from '../application/tasks.js';
const binding = writingSource.extend({ session: id });
const output = {
    schema: { type: 'string' },
    render: (_, value) => [{ type: 'text', text: value }]
};
const unavailable = () => Error('写稿材料不可用，请作者核对绑定、版本与本场编排。');
/** Trusted fixed-book configuration for a clean, separate DSH context.
 * The host must not install author tools or pass earlier author messages to it. */
export function registerWriter(ctx, db, book, config) {
    const pin = binding.parse(config);
    const task = pin.draft?.task ?? 'writer-' + digest([book, pin]);
    function source(session) {
        if (session !== pin.session || db.bound(pin.session))
            throw unavailable();
        if (!db.approvedBrief(writingScope(book, pin)))
            throw unavailable();
        const { allowed, base, brief } = previewWriting(db, book, pin);
        if (!allowed)
            throw unavailable();
        return { base, brief };
    }
    ctx.tools.register(defineTool({
        name: 'world_read',
        description: '仅获取本场允许使用的材料、文风和输出格式。',
        parameters: {},
        output,
        async execute(args, exec) {
            if (Object.keys(args).length)
                throw unavailable();
            try {
                return JSON.stringify(source(exec.agent?.session.id).brief);
            }
            catch {
                throw unavailable();
            }
        }
    }));
    ctx.tools.register(defineTool({
        name: 'world_edit',
        description: '只保存本场作品草稿。小说给 paragraphs 段落数组，其他作品按简报给 output。可用 quotes 建议引文，index 对应 scene.perceptions 中的 index，按它取 visible[index]，prompts 仅为作者提示。row 从 1 数，quote 为成稿原句。逐字对白须完整。建议须作者确认。',
        parameters: {
            paragraphs: { type: 'array', items: { type: 'string' } },
            output: { type: 'json' },
            quotes: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        index: { type: 'integer' },
                        row: { type: 'integer' },
                        quote: { type: 'string' }
                    },
                    additionalProperties: false
                }
            }
        },
        output,
        async execute(args, exec) {
            if (Object.keys(args).some((k) => !['paragraphs', 'output', 'quotes'].includes(k)))
                throw unavailable();
            try {
                const { base } = source(exec.agent?.session.id);
                editTask(db, book, {
                    base,
                    task,
                    step: pin.draft?.step ?? 0,
                    ...(!pin.draft && { objective: '作品草稿' }),
                    operations: [
                        {
                            op: 'work.write',
                            unit: pin.unit,
                            work: pin.work,
                            paragraphs: args.paragraphs,
                            output: args.output
                        }
                    ]
                }, true, undefined, args.quotes === undefined ? undefined : { work: pin.work, unit: pin.unit, quotes: args.quotes });
                return JSON.stringify({ saved: true });
            }
            catch {
                throw Error('未保存。请核对本场格式或请作者重新确认任务。');
            }
        }
    }));
}
