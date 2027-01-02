import { defaults } from '../plugins/index.js';
import { checkStructure } from './script.js';
import { canAffiliate } from './dossier.js';
import { checkBindings } from './state.js';
import { checkClaimLinks } from './claims.js';
import { schema, compiledActions, assetId } from './model.js';
export * from './model.js';
import { advance, readWork } from '../engine/index.js';
export function scenario(project, registry = defaults) {
    const { world, branch, domains, actions, goals, rules, extensions = {} } = project;
    const extra = Object.keys(extensions)
        .sort()
        .flatMap((key) => {
        const pin = extensions[key], provider = registry.domains.find((d) => d.id === key)?.simulation;
        if (!provider || provider.version !== pin.version)
            throw Error('缺少推演插件或版本不符 ' + key + '@' + pin.version);
        const copy = structuredClone({
            world,
            branch,
            domains,
            actions,
            goals,
            rules,
            extensions,
            horizon: project.horizon,
            entities: project.entities,
            relations: project.relations
        });
        let compiled;
        try {
            compiled = provider.compile(copy.extensions[key].data, copy);
        }
        catch (cause) {
            if (!(cause instanceof TypeError))
                throw cause;
            throw Error('推演插件 ' +
                key +
                '@' +
                pin.version +
                ' 编译失败。请核对 SimulationInput，推演输入不含正文、剧本或作品。' +
                cause.message, { cause });
        }
        const additions = compiledActions.parse(compiled);
        for (const action of additions)
            if (!action.id.startsWith(key + ':'))
                throw Error('推演行动缺少插件前缀 ' + key);
        return additions;
    });
    if (actions.length + extra.length > 5000)
        throw Error('合计行动超过 5000');
    return { world, branch, domains, actions: [...actions, ...extra], goals, rules };
}
export function evaluate(input, registry = defaults) {
    const project = parseProject(input);
    return finishProject(project, advance(scenario(project, registry), project.horizon, { budget: 5000 }));
}
export function parseProject(input) {
    const project = schema.parse(input);
    const { promises } = project;
    const refs = [
        ...(project.beats ?? []).map((b) => 'beat:' + b.id),
        ...(project.claims ?? []).map((c) => 'claim:' + c.id),
        ...(project.works ?? []).map((w) => 'work:' + w.id),
        ...(project.relations ?? []).map((r) => 'relation:' + r.id),
        ...(project.entities ?? []).map((e) => e.kind + ':' + e.id),
        ...promises.map((q, i) => 'promise:' + (q.id ?? '@' + i)),
        ...project.assets.map((v, i) => 'asset:' + assetId(v, i))
    ];
    if (new Set(refs).size !== refs.length)
        throw Error('对象引用重复');
    const known = new Set(refs);
    checkBindings(project);
    checkStructure(project, known);
    const actions = new Map(project.actions.map((a) => [a.id, a]));
    for (const r of project.relations ?? []) {
        if (!known.has(r.from) || !known.has(r.to) || r.from === r.to)
            throw Error('关系两端须为不同的已有实体，使用 类型:ID · ' + r.id);
        if (r.membership && !canAffiliate(r))
            throw Error('隶属关系须从人物或下属势力指向所属势力 · ' + r.id);
        if (r.event && !actions.has(r.event))
            throw Error('关系依据事件不存在 · ' + r.event);
    }
    for (const a of actions.values()) {
        const origin = a.fragment?.origin;
        if (!origin)
            continue;
        const source = actions.get(origin);
        if (!source || source.at > a.at || source.id === a.id || source.fragment?.offstage)
            throw Error('所挂接的场景须为同刻或更早的主场景 · ' + origin);
    }
    return project;
}
export function finishProject(project, run) {
    const { world, branch, passages, promises } = project;
    if (run.paused)
        throw Error('推演超出 5000 轮，请缩短范围');
    const { events, through, waiting } = run;
    const review = readWork({ id: world, world, branch, passages, promises }, run);
    checkClaimLinks({ project, events, through });
    return { project, events, through, waiting, review };
}
