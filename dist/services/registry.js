import { z } from 'zod';
export function operation(schema, help, apply, options = {}) {
    return {
        schema,
        help,
        preserveHistory: !!options.preserveHistory,
        run: (p, input, version, context) => apply(p, schema.parse(input), version, context)
    };
}
export function condition(schema, help, test) {
    return {
        schema,
        help,
        run: (v, input, registry) => test(v, schema.parse(input), registry)
    };
}
const panelRows = z.array(z.object({
    title: z.string(),
    detail: z.string(),
    ref: z.string().optional(),
    event: z.string().optional()
}));
export class Registry {
    // Scope only synchronous, trusted operations. No project data or tool
    // arguments can choose how a provider resolves a historical resource.
    resourcesInUse;
    get resourceScope() {
        return this.resourcesInUse;
    }
    withResources(purpose, work) {
        const prior = this.resourcesInUse;
        this.resourcesInUse = { purpose };
        try {
            return work();
        }
        finally {
            this.resourcesInUse = prior;
        }
    }
    revision = 0;
    get generation() {
        return this.revision;
    }
    entries = new Map();
    constructor(domains = []) {
        for (const d of domains)
            this.register(d);
    }
    get domains() {
        return [...this.entries.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    }
    forView(view, at = view.through) {
        return this.domains.filter((d) => !d.appliesTo || d.appliesTo(view, at));
    }
    register(domain) {
        if (!/^[a-z][a-z0-9.-]*$/.test(domain.id) || this.entries.has(domain.id))
            throw Error('Invalid or duplicate plugin ' + domain.id);
        if (domain.commands && Object.hasOwn(domain.commands, 'remove'))
            throw Error('Reserved command remove');
        const modules = new Set(this.workModules.map((m) => m.id));
        const versions = new Set();
        for (const m of domain.workModules ?? []) {
            const key = m.id + '@' + m.version;
            if (!/^[a-z][a-z0-9.-]*$/.test(m.id) || !m.version.trim() || modules.has(m.id) || versions.has(key))
                throw Error('Invalid or duplicate work module ' + m.id);
            // One domain owns an ID. Its first adapter creates new works, other
            // versions only read and edit works already pinned to their version.
            versions.add(key);
        }
        for (const kind of ['commands', 'checks', 'removals'])
            for (const key of Object.keys(domain[kind] ?? {})) {
                if (this.find(kind, key))
                    throw Error('Duplicate ' + kind + ' ' + key);
            }
        const ids = new Set(this.domains.flatMap((d) => d.panels?.map((p) => p.id) ?? []));
        for (const panel of domain.panels ?? []) {
            if (ids.has(panel.id))
                throw Error('Duplicate panel ' + panel.id);
            ids.add(panel.id);
        }
        this.entries.set(domain.id, domain);
        this.revision++;
        return () => {
            if (this.entries.get(domain.id) === domain) {
                this.entries.delete(domain.id);
                this.revision++;
            }
        };
    }
    get workModules() {
        return this.domains.flatMap((d) => d.workModules ?? []);
    }
    get currentWorkModules() {
        return this.workModules.filter((m) => this.workModule(m.id) === m);
    }
    workModule(id, version) {
        const module = this.workModules.find((m) => m.id === id && (version === undefined || m.version === version));
        if (!module)
            throw Error('缺少作品模块或版本不符 ' + id + (version ? '@' + version : '') + '。已保存作品仍可阅读。');
        return module;
    }
    find(kind, key) {
        for (const d of this.entries.values()) {
            const table = d[kind];
            if (table && Object.hasOwn(table, key))
                return table[key];
        }
    }
    lookup(key) {
        if (key !== 'remove')
            return this.find('commands', key);
        const types = this.domains.flatMap((d) => Object.keys(d.removals ?? {})).sort();
        if (!types.length)
            return;
        return operation(z
            .object({
            op: z.literal('remove'),
            type: z.enum(types),
            id: z.string().trim().min(1).max(224)
        })
            .strict()
            .refine((o) => o.id.length <= (o.type === 'asset' ? 224 : o.type === 'entity' ? 210 : 200), '删除对象 ID 过长'), 'remove(type,id) 支持 ' +
            types.join('、') +
            (types.includes('entity')
                ? '。entity 用完整引用 character:人物ID 等，同删直接关系。relation 用记录 ID。'
                : '') +
            (types.includes('asset') ? '素材用 mediaId@版本。' : ''), (p, c) => {
            const remove = this.find('removals', c.type);
            if (!remove)
                throw Error('Unknown removal ' + c.type);
            remove(p, c.id);
        });
    }
    command(key) {
        const item = this.lookup(key);
        if (!item)
            throw Error('Unknown operation ' + key);
        return item;
    }
    check(key) {
        const item = this.find('checks', key);
        if (!item)
            throw Error('Unknown check ' + key);
        return { ...item, run: (view, input) => item.run(view, input, this) };
    }
    parser(type) {
        return z
            .object({ [type]: z.string() })
            .passthrough()
            .transform((v, ctx) => {
            const key = v[type];
            const item = type === 'op' ? this.lookup(key) : this.find('checks', key);
            if (!item) {
                ctx.addIssue({ code: 'custom', message: 'Unknown ' + type + ' ' + key });
                return z.NEVER;
            }
            const result = item.schema.safeParse(v);
            if (!result.success) {
                for (const issue of result.error.issues)
                    ctx.addIssue(issue);
                return z.NEVER;
            }
            return result.data;
        });
    }
    panels(view, context) {
        return this.forView(view)
            .flatMap((d) => (d.panels ?? []).map(({ rows, ...meta }) => {
            const panel = { placement: 'catalog', ...meta, source: d.id };
            try {
                return { ...panel, rows: rows ? panelRows.parse(rows(view, context)) : undefined };
            }
            catch {
                return { ...panel, rows: [{ title: '面板数据加载失败', detail: '请检查插件 ' + d.id }] };
            }
        }))
            .sort((a, b) => a.order - b.order);
    }
    describe() {
        return {
            nodeTypes: [...new Set(this.domains.flatMap((d) => d.nodes ?? []))].sort(),
            plugins: this.domains.map((d) => d.id),
            operations: [
                ...this.domains.flatMap((d) => Object.values(d.commands ?? {}).map((v) => v.help)),
                ...(this.domains.some((d) => d.removals) ? [this.command('remove').help] : [])
            ],
            checks: this.domains.flatMap((d) => Object.values(d.checks ?? {}).map((v) => v.help))
        };
    }
}
