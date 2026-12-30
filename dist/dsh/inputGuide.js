import { z } from 'zod';
import { titleAliases } from './displayTitles.js';
// Keep the runnable example in the opt-in capability response. It demonstrates
// several actions and turns of speech attached to one resolved event.
export const historyExample = {
    setup: '新场示例中 beat 与 advance 是 changes 的两个并列操作，check 是首次调用顶层 checks 数组的一项。不要把 advance、check 写进 beat，也不要拆开 beat 的字段。先登记 character:lan、character:zhou、location:gate。同一时空内连续的动作与回应写在 steps。切到别处或跳时再分场，同幕沿用 act。场外线用已登记 thread 的 ID，交汇时只写一次。无对白填 silent:true。门铃响用 sound，来人推门用 action，问候原话用 dialogue，门外雾气用 environment。',
    beat: {
        op: 'beat.put',
        id: 'window',
        title: '关窗之前',
        threads: ['正文'],
        place: 'location:gate',
        cast: [
            { ref: 'character:lan', role: '取件人' },
            { ref: 'character:zhou', role: '值守人' }
        ],
        intent: '藏好原信',
        choice: '周叔趁林岚低头时合上抽屉',
        stakes: '声响引起注意',
        attempt: { id: 'close', actor: 'zhou', at: 8 },
        history: {
            format: 1,
            kind: 'scene',
            act: 'letter',
            order: 2,
            heading: '内景 · 渡口寄存处取件窗 · 夜',
            present: ['lan', 'zhou'],
            start: '磨砂玻璃隔开两人。柜台下抽屉半开，信角露在外面。',
            silent: false,
            steps: [
                { id: 'slip', kind: 'action', actor: 'lan', text: '林岚低头，把取件条推过窗缝。' },
                {
                    id: 'ask',
                    kind: 'dialogue',
                    actor: 'lan',
                    text: '末班船的信到了吗？',
                    links: [{ ref: 'character:zhou', role: '问话对象' }]
                },
                {
                    id: 'drawer',
                    kind: 'action',
                    actor: 'zhou',
                    text: '周叔用膝盖顶回抽屉。木头磕响。',
                    facets: [
                        { id: 'knock', viewer: 'lan', via: 'hearing', text: '窗里咚的一声。' },
                        { id: 'knee', scope: 'narrator', text: '周叔用膝盖合上抽屉。' }
                    ]
                },
                { id: 'wait', kind: 'action', actor: 'lan', text: '林岚按住取件条的一角，抬头望向玻璃。' },
                { id: 'answer', kind: 'dialogue', actor: 'zhou', text: '明早再来。' }
            ],
            end: '抽屉关紧，原信留在柜内。两人各捏着取件条的一端。'
        }
    },
    advance: { op: 'advance', to: 8 },
    check: { kind: 'history.delivery', beats: ['window'] },
    adaptation: {
        op: 'work.plan',
        unit: 'hear',
        beats: ['window'],
        pov: 'lan',
        at: 8,
        picks: [{ beat: 'window', step: 'drawer', facet: 'knock' }],
        goal: '写意外听见的响声',
        stop: '声响落下'
    },
    manuscript: {
        op: 'work.write',
        unit: 'hear',
        paragraphs: ['窗里咚的一声。'],
        uses: [{ pick: 0, row: 1, quote: '咚的一声' }]
    }
};
const shortScene = {
    required: ['op', 'intent', 'choice', 'stakes', 'steps'],
    guide: '仅新场。给 title 或 id，完整现场另给 start 和 end。id、heading 默认取 title，act 默认取 id，threads 默认正文。可给 present、order。步骤用 action、say、sound、environment，编号从 s0 起。人物可在本批先登记。新行动用 at 和 actor，或给 attempt（默认 id 为 e- 加场次 ID），已有事件只给 sources。推进另加 {op:"advance",to:2}。修订用 beat.patch 或 beat.step。',
    example: {
        op: 'beat.put',
        title: '雨夜来信',
        at: 2,
        actor: '林岚',
        intent: '确认来信人',
        choice: '林岚当面拆信',
        stakes: '可能暴露落款',
        start: '信封还封着。',
        steps: [
            { actor: '林岚', action: '林岚拆开信封。' },
            { actor: '周远', say: '你不该打开它。' }
        ],
        end: '封口破了，信纸尚未展开。'
    }
};
const examples = {
    'entity.put': { op: 'entity.put', kind: 'character', name: '林岚' },
    'entity.patch': { op: 'entity.patch', ref: 'character:林岚', profile: { 身份: '领航员' } },
    'entity.merge': { op: 'entity.merge', from: 'character:lan', into: 'character:林岚' },
    'relation.put': { op: 'relation.put', from: 'character:林岚', to: 'faction:船会', label: '合作' },
    'relation.patch': { op: 'relation.patch', id: 'r1', changes: { label: '委托' } },
    'relation.batch': {
        op: 'relation.batch',
        id: 'r',
        from: 'faction:船会',
        to: ['character:林岚', 'character:周叔'],
        label: '聘请'
    },
    remove: { op: 'remove', type: 'entity', id: 'character:lan' },
    'claim.put': { op: 'claim.put', id: 'heard', text: '林岚听见钟声', status: 'reported' },
    'gate.put': {
        op: 'gate.put',
        id: 'bell',
        title: '保留记录',
        check: { kind: 'coverage', refs: ['claim:heard'] }
    },
    'domain.set': { op: 'domain.set', key: '灯亮', values: [true, false] },
    'event.put': { op: 'event.put', id: 'ring', at: 2 },
    'event.patch': { op: 'event.patch', event: 'ring', at: 3 },
    'history.shift': { op: 'history.shift', events: ['ring'], by: 1 },
    advance: { op: 'advance', to: 4 },
    'message.add': {
        op: 'message.add',
        event: 'ring',
        message: { to: '林岚', via: '听见', believes: { 钟响: true } }
    },
    'message.remove': { op: 'message.remove', event: 'ring', index: 0, to: '林岚', via: '听见' },
    'goal.put': { op: 'goal.put', id: 'light', actor: '林岚', at: 1, until: 5, target: { 灯亮: true } },
    'rule.put': { op: 'rule.put', id: '灯', actor: '林岚', needs: { 灯亮: false }, sets: { 灯亮: true } },
    'routine.put': { op: 'routine.put', id: 'bell', at: 1, every: 3 },
    'profile.put': { op: 'profile.put', id: '林岚', values: { 安全: 90 }, fears: {}, limits: [] },
    'drive.put': {
        op: 'drive.put',
        id: '巡查',
        actor: '林岚',
        at: 1,
        until: 5,
        when: { 夜间: true },
        target: { 灯亮: true },
        benefits: ['安全'],
        risks: []
    },
    'anchor.put': {
        op: 'anchor.put',
        id: 'a',
        title: '钟已响',
        condition: { kind: 'event', event: 'ring', before: 3 }
    },
    'asset.put': {
        op: 'asset.put',
        mediaId: 'map',
        name: '港口',
        kind: 'image',
        target: '地图',
        uri: '港口.png',
        credit: '作者'
    },
    'asset.unlink': { op: 'asset.unlink', id: 'map@1', ref: 'location:港口' },
    'stock.put': { op: 'stock.put', id: '船', owner: '林岚' },
    'deal.put': {
        op: 'deal.put',
        id: '交换',
        from: { actor: '林岚', give: '船' },
        to: { actor: '周叔', give: '图' },
        at: 1,
        until: 8,
        delay: 1,
        minimum: 0
    },
    'position.put': { op: 'position.put', actor: '林岚', location: '港口' },
    'journey.put': {
        op: 'journey.put',
        id: '去灯塔',
        actor: '林岚',
        from: '港口',
        to: '灯塔',
        depart: 1,
        duration: 2
    },
    'promise.put': {
        op: 'promise.put',
        id: 'p',
        question: '谁敲的钟',
        seed: { passage: 'p1', quote: '听见钟声' },
        evidence: [],
        earliest: 2,
        due: 9
    },
    'promise.payoff': { op: 'promise.payoff', id: 'p', quote: '是周叔敲的钟' },
    'promise.defer': { op: 'promise.defer', id: 'p' },
    'scene.describe': { op: 'scene.describe', event: 'ring', detail: '港口传来钟声' },
    'passage.link': { op: 'passage.link', ids: ['p1'], event: 'ring' },
    'passage.write': { op: 'passage.write', id: 'p1', chapter: '第一章', text: '林岚听见钟声。' },
    'faction.put': {
        op: 'faction.put',
        id: '船会',
        purpose: '护航',
        members: [{ actor: '林岚', role: '水手' }]
    },
    'member.remove': { op: 'member.remove', faction: '船会', actor: '林岚' },
    'dispatch.put': {
        op: 'dispatch.put',
        id: '潮讯',
        faction: '船会',
        actor: '周叔',
        role: '水手',
        via: '观察',
        key: '潮位',
        channel: '哨声',
        delay: 1,
        at: 1,
        until: 8
    },
    'verify.put': {
        op: 'verify.put',
        id: '核实',
        actor: '林岚',
        report: '潮讯',
        via: '实测',
        reward: 5,
        penalty: 10,
        at: 2,
        until: 9
    },
    'thread.attach': { op: 'thread.attach', event: 'ring', origin: 'close' },
    'thread.detach': { op: 'thread.detach', event: 'ring', origin: 'close' },
    'claim.patch': { op: 'claim.patch', id: 'heard', changes: { status: 'hypothesis' } },
    'beat.put': historyExample.beat,
    'beat.patch': { op: 'beat.patch', id: 'window', version: '先读取节点版本', changes: { title: '窗后' } },
    'beat.step': {
        op: 'beat.step',
        id: 'window',
        version: '先读取节点版本',
        step: 'drawer',
        changes: { text: '周叔用膝盖抵住抽屉。木头磕响。' }
    },
    'work.plan': { op: 'work.plan', unit: 'hear', beats: ['window'], pov: 'lan', picks: ['knock'] },
    'work.write': { op: 'work.write', unit: 'hear', paragraphs: ['窗里咚的一声。'], uses: ['咚的一声'] },
    'work.bind': { op: 'work.bind', unit: 'hear', event: historyExample.beat.attempt.id },
    'work.remove': { op: 'work.remove', unit: 'hear', mode: 'unbind' },
    'work.order': { op: 'work.order', work: 'main', unit: 'hear', before: 'leave' },
    'work.profile': { op: 'work.profile', work: 'ink', module: 'comic', title: '取信' },
    'script.defer': { op: 'script.defer', event: 'old', status: 'uncertain', reason: '原件缺失' }
};
const hasExample = (op) => Object.hasOwn(examples, op);
// Only an explicit operation lookup pays for these details. Conditional fields
// (e.g. replace vs remove) are still described by the registered command help.
// Help is generated from registered schemas, including optional plugins. An
// example shows shape, never an assertion about the author's actual story.
function inputGuide(domain, requested, resources) {
    const file = resources?.find((v) => typeof v.version === 'string' && typeof v.source === 'string');
    const all = requested.includes(domain.id);
    const checks = {
        drive: { kind: 'drive', id: '巡查', state: 'satisfied' },
        absent: { kind: 'absent', ref: 'character:lan' },
        undisclosed: { kind: 'undisclosed', actor: '林岚', key: '暗号', through: 2 },
        deal: { kind: 'deal', id: '交换', state: 'allied' },
        arrived: { kind: 'arrived', id: '去灯塔' },
        scenes: { kind: 'scenes', after: 0, count: 3 },
        promise: { kind: 'promise', id: 'p', state: 'open' },
        passage: { kind: 'passage', unit: 'hear', contains: '咚的一声' },
        attitude: { kind: 'attitude', actor: '林岚', person: '周叔', aspect: '态度', equals: '信任' },
        routine: { kind: 'routine', id: 'bell', state: 'completed' },
        'history.delivery': historyExample.check,
        'work.delivery': { kind: 'work.delivery', work: 'main', units: ['hear'] },
        'thread.change': { kind: 'thread.change', thread: '信', after: 0 },
        occupied: { kind: 'occupied', actor: '林岚', at: 2, busy: true },
        fact: { kind: 'fact', key: '灯亮', equals: true, at: 2 },
        event: { kind: 'event', id: 'ring' },
        delivered: { kind: 'delivered', report: '潮讯', actor: '林岚' },
        trust: { kind: 'trust', actor: '林岚', person: '周叔', min: 1 },
        milestone: { kind: 'milestone', id: '巡查', stage: 1 },
        coverage: { kind: 'coverage', refs: ['claim:heard'] },
        'claim.evidence': { kind: 'claim.evidence', ids: ['heard'], require: 'quote' },
        ...(file && {
            'source.quotes': { kind: 'source.quotes', source: file.source, version: file.version, ids: ['heard'] }
        }),
        'history.assert': {
            kind: 'history.assert',
            expected: { id: 'ring', title: '钟已响', condition: { kind: 'event', event: 'ring', before: 3 } }
        }
    };
    const detailed = all && (domain.id === 'sources' || domain.id === 'evidence');
    const inputs = Object.entries(domain.commands ?? {})
        .filter(([op]) => detailed || requested.includes(op))
        .map(([op, c]) => operationInput(op, c.schema));
    const checkInputs = Object.entries(domain.checks ?? {})
        .filter(([kind]) => detailed || requested.includes(kind))
        .map(([kind, c]) => ({ kind, ...fields(shape(c.schema)) }));
    const checkExamples = checkInputs.flatMap(({ kind }) => (Object.hasOwn(checks, kind) ? [checks[kind]] : []));
    return {
        ...(inputs.length && { inputs }),
        ...(inputs.some((row) => row.acceptsItem) && {
            recordGuide: 'acceptsItem 表示说明中 item 内的字段可直接与 op 并列，见 example。两种形式任选其一。'
        }),
        ...(checkInputs.length && { checkInputs }),
        ...(checkExamples.length && { checkExamples }),
        ...(domain.id === 'sources' && {
            citationGuide: file
                ? '按实际陈述 ID 替换 heard。supports 或 counters 给 source、version、实际行号 locator 和原文 quote。同一任务的 source.quotes 已为该陈述和来源锁定唯一版本时可省引文内的 version。'
                : '没有可核对的登记文件。由作者检查 DSH_WORLD_SOURCES，未就绪前不要声称已逐字核对。'
        })
    };
}
function shape(schema) {
    while (schema instanceof z.ZodEffects)
        schema = schema.innerType();
    if (schema instanceof z.ZodObject)
        return schema.shape;
}
// Only unambiguous {op,item:{...}} records have an equivalent flat spelling.
export function itemFields(schema) {
    const record = shape(schema);
    if (!record?.op || !record.item || Object.keys(record).length !== 2)
        return;
    const item = shape(record.item);
    if (item && !('op' in item || 'item' in item))
        return item;
}
function fields(record, generated = []) {
    if (!record)
        return {};
    const required = [], optional = [];
    for (const [key, field] of Object.entries(record))
        (generated.includes(key) || field.isOptional() ? optional : required).push(key);
    return { required, optional };
}
function operationInput(op, schema) {
    const item = itemFields(schema);
    const record = item ? { op: z.literal(op), ...item } : shape(schema);
    const generated = op === 'entity.put' || op === 'relation.put' ? ['id'] : op === 'passage.write' ? ['chapter'] : [];
    return {
        op,
        ...fields(record, generated),
        aliases: titleAliases(op),
        ...(item && { acceptsItem: true }),
        ...(op === 'beat.put' && { short: shortScene }),
        ...(hasExample(op) && { example: examples[op] })
    };
}
export function capabilityDetails(registry, capabilities, scriptGuide, visibleCommand) {
    const domains = registry.domains;
    const scriptEnabled = domains.some((d) => d.id === 'script');
    const ids = new Set(capabilities.map((key) => {
        if (key === 'remove' && domains.some((d) => d.removals))
            return key;
        const domain = domains.find((d) => d.id === key) ??
            domains.find((d) => Object.hasOwn(d.commands ?? {}, key) || Object.hasOwn(d.checks ?? {}, key));
        if (!domain)
            throw Error('未知领域或操作 ' + key + '。可用领域为 ' + domains.map((d) => d.id).join('、'));
        return !visibleCommand(key) ? 'script' : domain.id;
    }));
    return [...ids].map((id) => {
        if (id === 'remove') {
            const command = registry.command(id);
            const input = operationInput(id, command.schema);
            if (input.example && !command.schema.safeParse(input.example).success)
                delete input.example;
            return { id, operations: [command.help], inputs: [input] };
        }
        const d = domains.find((d) => d.id === id);
        const all = capabilities.includes(id);
        const resources = d.resources?.();
        const wanted = (op) => all ||
            capabilities.includes(op) ||
            (id === 'script' && op === 'beat.put' && capabilities.some((key) => !visibleCommand(key)));
        const overview = all || wanted('history.delivery') || capabilities.some((key) => !visibleCommand(key));
        return {
            id,
            nodes: d.nodes,
            resources,
            ...inputGuide(d, capabilities, resources),
            ...(id === 'evidence' &&
                (wanted('claim.put') || wanted('claim.patch')) &&
                domains.some((domain) => domain.checks?.['source.quotes']) && {
                citationGuide: '仅当任务的 source.quotes 给当前陈述和来源锁定唯一版本时，支持和反证可简写 {source,locator,quote}。'
            }),
            operations: Object.entries(d.commands ?? {})
                .filter(([op]) => visibleCommand(op) && wanted(op))
                .map(([op, c]) => (op === 'passage.write' && scriptEnabled ? c.help + ' 仅改已有段。' : c.help)),
            ...(id === 'script' && {
                ...(overview && { workflow: scriptGuide, historyExample }),
                modules: wanted('work.profile') || wanted('work.write')
                    ? registry.currentWorkModules.map(({ id, version, help, prose }) => ({
                        id,
                        version,
                        help,
                        prose
                    }))
                    : undefined,
                read: overview
                    ? 'script:true 按 beat 精读，step 查使用位置，event 读原文，coverage 查 missing、unbound、summaries 或 deferred。可用 offset 续读、draft 读最新稿。scene:{work,unit} 预览简报，独立写稿需作者授权。scene:{work} 加 request、mode、cut、at 按读者或人物回看，main 数段落，其他作品数场次，忽略阶段稿。'
                    : 'world_read({script:true,beat,draft}) 查版本和步骤。scene:{work,unit} 预览简报。完整示例见 capabilities:["script"]。'
            }),
            checks: Object.entries(d.checks ?? {})
                .filter(([key]) => wanted(key))
                .map(([, c]) => c.help),
            ...(all && { remove: Object.keys(d.removals ?? {}) }),
            ...(all &&
                d.removals && {
                removeExample: {
                    op: 'remove',
                    type: Object.keys(d.removals)[0],
                    id: id === 'characters' ? 'character:人物ID' : id === 'assets' ? 'mediaId@1' : '原始ID'
                }
            }),
            ...(id === 'simulation' && all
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
    });
}
