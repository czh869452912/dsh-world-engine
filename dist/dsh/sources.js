import { readFileSync, statSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { z } from 'zod';
import { digest } from '../project/digest.js';
import { manifestId, manifestIssueLimit } from '../project/manifest.js';
import { id } from '../project/model.js';
import { lineRange, quoteIndex } from '../services/quoteIndex.js';
import { condition } from '../services/registry.js';
const edition = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const path = z.string().refine((s) => isAbsolute(s) && !s.includes('\0'));
const binding = z.object({ current: path, history: z.record(edition, path) }).strict();
// Opt-in host adapter. Only a local operator can bind a logical source to a
// file. Never resolve a citation, tool argument or Git field as a pathname.
function bindings(raw) {
    const entries = new Map();
    try {
        const value = JSON.parse(raw);
        if (!value || Array.isArray(value) || typeof value !== 'object')
            throw Error();
        for (const [key, file] of Object.entries(value)) {
            const name = id.parse(key);
            if (entries.has(name) || /[\\/:?]/.test(name))
                throw Error();
            entries.set(name, binding.parse(typeof file === 'string' ? { current: file, history: {} } : file));
        }
        if (!entries.size || entries.size > 16)
            throw Error();
        return entries;
    }
    catch {
        throw Error('DSH_WORLD_SOURCES 需要 1–16 个原著标识，值为本机绝对路径或 {current,history} 版本映射');
    }
}
function load(file) {
    const stat = statSync(file);
    if (!stat.isFile() || stat.size > 32 * 1024 * 1024)
        throw Error('unavailable');
    return quoteIndex(readFileSync(file));
}
const target = z.union([
    id,
    z.object({ id, supportIn: id.refine((s) => !!lineRange(s), '支持引文范围请用 L2 或 L2-L5') }).strict()
]);
const check = z
    .object({
    kind: z.literal('source.quotes'),
    source: id,
    version: edition,
    ids: z
        .array(target)
        .min(1)
        .max(5000)
        .refine((ids) => new Set(ids.map(manifestId)).size === ids.length, '陈述清单重复')
})
    .strict();
const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
// Resolve only the redundant edition in an explicitly named citation. A task's
// pinned checks are immutable. Neither current file contents nor another
// claim, task or project-wide rule can choose the version for this shorthand.
export function pinCitations(changes, checks = [], scope = 'changes') {
    if (!changes.some((c) => c.op === 'claim.put' || c.op === 'claim.patch'))
        return changes;
    let pins;
    function editionFor(source, id) {
        if (!pins) {
            pins = new Map();
            for (const rule of checks) {
                if (rule.kind !== 'source.quotes')
                    continue;
                const parsed = check.safeParse(rule);
                if (!parsed.success)
                    continue; // malformed conditions still fail normal validation
                const { source, version, ids } = parsed.data;
                for (const entry of ids) {
                    const key = JSON.stringify([source, manifestId(entry)]);
                    const prior = pins.get(key);
                    pins.set(key, prior === undefined || prior === version ? version : null);
                }
            }
        }
        return pins.get(JSON.stringify([source.trim(), id.trim()]));
    }
    return changes.map((change, index) => {
        if (change.op !== 'claim.put' && change.op !== 'claim.patch')
            return change;
        const key = change.op === 'claim.patch' ? 'changes' : 'item' in change ? 'item' : undefined;
        const item = key ? change[key] : change;
        if (!record(item))
            return change;
        const id = change.op === 'claim.patch' ? change.id : item.id;
        if (typeof id !== 'string')
            return change;
        const updated = { ...item };
        for (const field of ['supports', 'counters']) {
            const links = item[field];
            if (!Array.isArray(links))
                continue;
            updated[field] = links.map((link, i) => {
                if (!record(link) ||
                    'version' in link ||
                    typeof link.source !== 'string' ||
                    typeof link.locator !== 'string' ||
                    typeof link.quote !== 'string')
                    return link;
                const version = editionFor(link.source, id);
                if (version)
                    return { ...link, version };
                const path = [scope, index, ...(key ? [key] : []), field, i, 'version'].join('.');
                throw Error(path +
                    ' 当前任务未给这条陈述和来源锁定唯一版本，请显式填写 version。\n' +
                    JSON.stringify({
                        code: 'invalid_input',
                        path,
                        saved: false,
                        retry: 'after-correction',
                        read: { capabilities: [change.op] }
                    }));
            });
        }
        return key ? { ...change, [key]: updated } : updated;
    });
}
export function sourceDomain(raw) {
    const files = bindings(raw);
    // A directory may recheck many distinct drafts against the very same bytes.
    // Keep only a small working set for this synchronous read. Never reuse a
    // verdict, a prior request's index, or metadata in place of file contents.
    const indexes = new WeakMap();
    function reviewIndex(file, registry) {
        const scope = registry?.resourceScope;
        if (scope?.purpose !== 'review')
            return load(file);
        let cache = indexes.get(scope);
        if (!cache)
            indexes.set(scope, (cache = new Map()));
        const known = cache.get(file);
        if (known === null)
            throw Error('unavailable');
        if (known)
            return known;
        if (cache.size >= 4)
            cache.delete(cache.keys().next().value);
        try {
            const index = load(file);
            cache.set(file, index);
            return index;
        }
        catch (error) {
            cache.set(file, null);
            throw error;
        }
    }
    return {
        id: 'sources',
        // The ordinary UI subscription checks metadata only. Hashes used for
        // approval still come from the exact bytes read by the verifier.
        resourceRevision: () => digest(Array.from(files, ([source, { current: file }]) => {
            try {
                const stat = statSync(file, { bigint: true });
                return [source, String(stat.ino), String(stat.size), String(stat.ctimeNs), String(stat.mtimeNs)];
            }
            catch {
                return [source, 'unavailable'];
            }
        })),
        // No local filesystem path is returned to the author or agent.
        resources: () => Array.from(files, ([source, { current: file }]) => {
            try {
                const { version, lines } = load(file);
                return { source, version, lines };
            }
            catch {
                return { source, state: 'unavailable' };
            }
        }),
        checks: {
            'source.quotes': condition(check, 'source.quotes(source,version,ids) 每个 ID 至少一项该来源的支持或反证，逐项核对版本、行号和引文。可混用 "编号" 和 {id:"编号",supportIn:"L2-L5"}，后者还须有一处支持引文的行号完全落在该范围内。resources 仅列作者登记版本。', (view, c, registry) => {
                const resource = files.get(c.source);
                // History is for restoring a private archive only. A pending decision
                // always rechecks the live edition, even if its old bytes are retained.
                const restoring = registry?.resourceScope?.purpose === 'restore';
                const file = (restoring ? resource?.history[c.version] : undefined) ?? resource?.current;
                const hint = restoring ? ' · ' + c.source + ' · ' + c.version + '，请登记该版原著' : '';
                const unavailable = {
                    ok: false,
                    state: 'unverified',
                    reason: '原著未登记、不可读或超出限制，请作者核对本机来源配置' + hint
                };
                if (!file)
                    return unavailable;
                let index;
                try {
                    index = reviewIndex(file, registry);
                }
                catch {
                    return unavailable;
                }
                if (index.version !== c.version)
                    return {
                        ok: false,
                        state: 'version-mismatch',
                        reason: '原著文件版本已改变，请核对本机原文和任务要求' + hint
                    };
                const claims = new Map(view.project.claims?.map((row) => [row.id, row]));
                const limit = manifestIssueLimit(c.ids.length);
                const issues = [];
                const extra = [];
                let verified = 0;
                let missing = 0;
                function report(issue) {
                    missing++;
                    // Reserve one slot for each affected claim before showing
                    // further bad quotations from any single claim.
                    const list = issues.at(-1)?.id === issue.id ? extra : issues;
                    if (list.length < limit)
                        list.push(issue);
                }
                for (const entry of c.ids) {
                    const id = manifestId(entry);
                    const supportIn = typeof entry === 'string' ? undefined : entry.supportIn;
                    const range = supportIn ? lineRange(supportIn) : undefined;
                    const claim = claims.get(id);
                    let found = false;
                    let located = false;
                    for (const field of ['supports', 'counters'])
                        for (const [i, item] of (claim?.[field] ?? []).entries()) {
                            if (!('source' in item) || item.source !== c.source)
                                continue;
                            found = true;
                            // Require containment of the whole locator. An overly broad
                            // locator could place the quoted words outside the requested span.
                            if (range && field === 'supports' && !located) {
                                const span = lineRange(item.locator);
                                located = !!span && span.from >= range.from && span.to <= range.to;
                            }
                            const state = index.check(item);
                            if (state === 'verified')
                                verified++;
                            else
                                report({ id, field, index: i, state });
                        }
                    if (range && range.to > index.lines)
                        report({ id, state: 'invalid-support-range', supportIn });
                    else if (!found)
                        report({
                            id,
                            state: claim ? 'missing-citation' : 'missing-claim',
                            ...(supportIn && { supportIn })
                        });
                    else if (range && !located)
                        report({ id, state: 'missing-support-in-range', supportIn });
                }
                const first = issues[0];
                return {
                    ok: !missing,
                    verified,
                    missing,
                    issues: issues.concat(extra.slice(0, limit - issues.length)),
                    ...(missing && {
                        reason: ['原著引文缺失或不符', first.id, first.state, first.supportIn]
                            .filter(Boolean)
                            .join(' · ')
                    })
                };
            })
        }
    };
}
export function authorDomains(domains, viewer) {
    const raw = process.env.DSH_WORLD_SOURCES;
    return raw && !viewer && !process.env.DSH_WORLD_VIEWER && process.env.DSH_WORLD_FILES !== '0'
        ? [...domains, sourceDomain(raw)]
        : domains;
}
