// These are entry points into the full contract, not a second input parser.
// Only omit optional fields. Keep the implicit open root used by defineTool.
const common = {
    world_read: {
        fields: 'line base draft revision refs include related fields actor at query script beat event scene passage selected limit offset resume tasks task check preflight consequences capabilities',
        description: '空参查版本、委托、草稿。压缩后 resume:true，多稿待作者选。照抄 nextRead。draft 加 preflight:true 复核，或 consequences:true 查后果，可按 refs、event、beat 筛选。' +
            'refs 1–8项，at 查当时状态和来源。实体加 include:["related","event"] 查关系与事件，"edit" 查可改字段。actor 查所知。script:true 剧本，threads:true 故事线，可合读首页。scene:{unit} 查取材。' +
            'capabilities:[] 列操作和检查，["entity.put"] 查参数示例。'
    },
    world_query: {
        fields: 'line base draft query type types refs include fields where state from to depth actor at start end sort order limit offset batch revision since',
        description: '按关键词、类型、时间、where 等值、字段、排序查资料。from/to 用类型:id，路径含历史。当前关系用 world_read 的 related。' +
            'include:["edit"] 查修改目标和字段。actor 限本人所知。batch 并排查 1–6 组。nextOffset 续查。更多筛选见 capabilities:["world_query"]。'
    },
    world_simulate: {
        fields: 'base draft until rewind assumptions paths shared related',
        description: '只读试演至绝对时刻 until，默认找下次变化。assumptions 传操作数组，空数组看时间线，勿用 advance。' +
            'rewind 回溯，paths 比较 2–4 组 {id,anchors,changes}，不混用 assumptions。锚点只验证。详见 capabilities:["world_simulate"]。'
    },
    world_edit: {
        fields: 'line base draft title objective key checkpoint milestones reached hold resume writeView checks changes',
        description: '原子保存。首稿可给 title、objective、checks，省略 draft。修订传最新 draft 和 changes。只记进度用 changes:[]。' +
            '新档 {op:"entity.put",kind:"character",name:"林岚"}，可补 profile（性别等）。静态纠错用 entity.patch 加 ref。domain.set 定义事实，state.bind 绑动态字段，变化只写事件 sets。一般关系 relation.put，明确隶属才用 membership:true。目录写 profile，通则写 lore。推测用 claim.put。' +
            '剧本用 beat.put 和 advance 两项。新场给 attempt 或 sources，可简写 steps。局部用 beat.patch 或 beat.step。按需编排和 work.write，独立卷按回执 writeView。仅应作者要求用 gate.put 留长期规则。' +
            '示例见 world_read({capabilities:["beat.put"]})，自动推进、分稿和迁移查 ["world_edit"]。'
    }
};
const concise = ({ description, properties, items, ...rest }) => ({
    ...rest,
    ...(properties && {
        properties: Object.fromEntries(Object.entries(properties).map(([key, v]) => [key, concise(v)]))
    }),
    ...(items && { items: concise(items) })
});
export class ToolGuide {
    entries = new Map();
    get(key) {
        return this.entries.get(key);
    }
    present(tool) {
        const { name, description, parameters } = tool;
        this.entries.set(name, { id: name, description, parameters });
        const summary = Object.hasOwn(common, name) ? common[name] : undefined;
        const schema = parameters;
        const visible = new Set([...(summary?.fields.split(' ') ?? []), ...(schema.required ?? [])]);
        const full = schema.properties;
        const properties = Object.fromEntries(Object.entries(full)
            .filter(([key]) => visible.has(key))
            .map(([key, value]) => [
            key,
            key === 'checkpoint'
                ? {
                    type: 'object',
                    additionalProperties: true,
                    description: '可选 stage、next、done[]、open[]、refs[]、reviewed:[{id,reason}]，仅作笔记。'
                }
                : concise(value)
        ]));
        return {
            ...tool,
            description: summary?.description ?? description,
            parameters: summary ? { ...parameters, properties, additionalProperties: true } : parameters,
            async execute(args, exec) {
                if (args && typeof args === 'object' && !Array.isArray(args)) {
                    const unknown = Object.keys(args).filter((key) => !Object.hasOwn(full, key));
                    if (unknown.length) {
                        const read = { capabilities: [name] };
                        const progress = name === 'world_edit' &&
                            unknown.some((key) => ['stage', 'next', 'done', 'open', 'reviewed'].includes(key))
                            ? '。进度字段放在 checkpoint 内，如 checkpoint:{stage:"复核",next:"核对伤势"}。只记进度用 changes:[]'
                            : '';
                        throw Error(name +
                            ' 未识别参数 ' +
                            unknown.slice(0, 4).join('、').slice(0, 160) +
                            progress +
                            '。完整参数见 world_read(' +
                            JSON.stringify(read) +
                            ')。\n' +
                            JSON.stringify({ code: 'unknown_parameter', read }));
                    }
                }
                // The original definition still validates every field, even when
                // only a receipt or an on-demand guide introduced it to the model.
                return tool.execute(args, exec);
            }
        };
    }
}
