import { createHash } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import { z } from 'zod';
import { authorSettings } from './preferenceSchema.js';
import { id } from './model.js';
import { localUri, mediaLimit, mediaTypes } from './media.js';
import { matches } from './mediaBytes.js';
import { archiveLimit } from './archiveLimits.js';
import { ArchiveReader, ArchiveWriter } from './archiveBlocks.js';
const expandedLimit = 256 * 1024 * 1024;
const tooLarge = '工程包超过 128 MiB 或展开后超过 256 MiB，请保留原书库';
const invalid = '工程包不完整或已损坏，请从原世界重新导出';
const magic = Buffer.from('DSHWORLD/1\n');
const sharedMagic = Buffer.from('DSHWORLD/2\n');
const frameSize = magic.length + 32;
const checksum = (bytes) => createHash('sha256').update(bytes).digest();
const count = z.number().int().nonnegative().safe();
const hash = z.string().regex(/^[0-9a-f]{64}$/);
const time = z.string().regex(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
const origin = z
    .object({
    kind: z.enum(['fork', 'trial', 'meeting', 'parallel']),
    parents: z.array(id).min(1).max(2),
    draft: z.string().max(224).optional(),
    path: id.optional(),
    anchors: z.array(id).optional(),
    note: z.string().max(5000).optional(),
    transfer: z
        .object({
        actor: id,
        alias: id,
        recipient: id,
        memories: z.array(count),
        facts: z.array(z.object({ key: id, choice: z.enum(['local', 'incoming']) }).strict())
    })
        .strict()
        .optional(),
    event: id.optional()
})
    .strict();
const line = z
    .object({
    book: id,
    name: id,
    origin,
    settings: authorSettings.optional()
})
    .strict();
const header = z
    .object({
    records: count,
    exportedAt: z.string().datetime(),
    title: id,
    root: id,
    active: id,
    start: id.optional(),
    settings: authorSettings.optional(),
    branches: z.array(line)
})
    .strict();
const json = z.record(z.unknown());
const row = z.discriminatedUnion('type', [
    z
        .object({
        type: z.literal('entry'),
        book: id,
        request: id,
        base: count,
        created: time,
        label: id,
        status: z.enum(['accepted', 'rejected', 'pending']),
        project: json,
        replay: hash,
        note: z.string().optional()
    })
        .strict(),
    z
        .object({
        type: z.literal('step'),
        book: id,
        task: id,
        step: count.positive(),
        base: count,
        proposal: id.nullable(),
        own: z.boolean(),
        data: json
    })
        .strict(),
    z
        .object({
        type: z.literal('media'),
        hash,
        mime: id,
        data: z.string()
    })
        .strict(),
    z
        .object({
        type: z.literal('trace'),
        book: id,
        source: id,
        request: id.nullable(),
        base: count.nullable(),
        recorded: time
    })
        .strict(),
    z
        .object({
        type: z.literal('sample'),
        book: id,
        data: json
    })
        .strict(),
    z
        .object({
        type: z.literal('sketch'),
        book: id,
        task: id,
        source: id,
        plan: json,
        report: json.nullable()
    })
        .strict()
]);
// Check both sides of a transfer. Missing or corrupt local files must not
// produce a seemingly successful backup. External URIs are never opened.
export class ArchiveMedia {
    needed = new Map();
    present = new Map();
    reference(project) {
        for (const asset of project.assets ?? []) {
            const hash = localUri.exec(asset.uri)?.[1];
            if (!hash)
                continue;
            if (this.needed.has(hash) && this.needed.get(hash) !== asset.kind)
                throw Error('同一素材出现了冲突的类型');
            this.needed.set(hash, asset.kind);
        }
    }
    verify(hash, mime, bytes) {
        if (this.present.has(hash))
            throw Error('工程中有重复的素材文件');
        if (bytes.length > mediaLimit || !matches(bytes, mime) || checksum(bytes).toString('hex') !== hash)
            throw Error('工程中的素材格式或校验值不符');
        this.present.set(hash, mediaTypes[mime]);
    }
    check() {
        for (const [hash, kind] of this.needed)
            if (this.present.get(hash) !== kind)
                throw Error('工程中的本地素材缺失或类型不符');
    }
}
// DSHWORLD/1 or /2, a SHA-256 of the compressed bytes, then Brotli records.
// Small archives still use the original JSON Lines format.
// No file paths, executable code or SQL are interpreted by this codec.
export function packArchive(info, rows) {
    return prepareArchive(info, rows).pack();
}
// A restored subscription needs a baseline in its new local IDs. Compute
// the signature from the same validated records without compressing a copy.
export function prepareArchive(info, rows) {
    const blocks = [];
    const writer = new ArchiveWriter();
    let size = 0;
    let records = 0;
    for (const item of rows) {
        for (const bytes of writer.lines(item)) {
            size += bytes.length;
            if (size > expandedLimit)
                throw Error(tooLarge);
            blocks.push(bytes);
        }
        records++;
    }
    const meta = header.parse({ ...info, exportedAt: new Date().toISOString(), records });
    const first = Buffer.from(JSON.stringify(meta) + '\n');
    if (size + first.length > expandedLimit)
        throw Error(tooLarge);
    // The transfer timestamp alone must not produce another Git snapshot.
    const signature = createHash('sha256').update(JSON.stringify({ ...meta, exportedAt: undefined }) + '\n');
    for (const block of blocks)
        signature.update(block);
    blocks.unshift(first);
    return {
        signature: signature.digest('hex'),
        pack() {
            const bytes = brotliCompressSync(Buffer.concat(blocks), {
                params: { [constants.BROTLI_PARAM_QUALITY]: 4 }
            });
            if (bytes.length + frameSize > archiveLimit)
                throw Error(tooLarge);
            return Buffer.concat([writer.shared ? sharedMagic : magic, checksum(bytes), bytes]);
        }
    };
}
function unpack(file) {
    if (file.length > archiveLimit)
        throw Error(tooLarge);
    const shared = file.subarray(0, magic.length).equals(sharedMagic);
    if (!shared && !file.subarray(0, magic.length).equals(magic)) {
        if (file.subarray(0, 9).toString() === 'DSHWORLD/')
            throw Error('无法读取这个工程包版本，请核对世界引擎版本');
        throw Error('请选择从世界引擎导出的 .dshworld 工程包');
    }
    const bytes = file.subarray(frameSize);
    if (!checksum(bytes).equals(file.subarray(magic.length, frameSize)))
        throw Error(invalid);
    try {
        return { data: brotliDecompressSync(bytes, { maxOutputLength: expandedLimit }), shared };
    }
    catch (e) {
        throw Error(e.code === 'ERR_BUFFER_TOO_LARGE' ? tooLarge : invalid);
    }
}
// Walk one record at a time. Never keep a parsed copy of every draft step.
export function openArchive(file) {
    const { data, shared } = unpack(file);
    const decoder = new TextDecoder('utf-8', { fatal: true });
    function parse(bytes) {
        if (!bytes.length)
            throw Error(invalid);
        try {
            return JSON.parse(decoder.decode(bytes));
        }
        catch {
            throw Error(invalid);
        }
    }
    const first = data.indexOf(10);
    if (first < 1)
        throw Error(invalid);
    const parsed = header.safeParse(parse(data.subarray(0, first)));
    if (!parsed.success)
        throw Error('工程目录无效，请从原世界重新导出');
    const info = parsed.data;
    const books = new Set([info.root, ...info.branches.map((b) => b.book)]);
    if (books.size !== info.branches.length + 1 || !books.has(info.active))
        throw Error('工程的世界线目录不完整');
    if (data.at(-1) !== 10)
        throw Error(invalid);
    function* rows() {
        const reader = shared ? new ArchiveReader() : undefined;
        let pos = first + 1, total = 0;
        while (pos < data.length) {
            const next = data.indexOf(10, pos);
            const line = data.subarray(pos, next);
            pos = next + 1;
            const record = reader ? reader.record(line) : line;
            if (!record)
                continue;
            const result = row.safeParse(parse(record));
            if (!result.success)
                throw Error('工程中的第 ' + (total + 1) + ' 条记录格式无效');
            const item = result.data;
            if ('book' in item && !books.has(item.book))
                throw Error('记录指向了工程外的世界线');
            yield item;
            total++;
        }
        reader?.finish();
        if (info.records !== total)
            throw Error(invalid);
    }
    return { info, rows };
}
// Preview only the logical names and byte versions referenced by checks.
// A package cannot provide file locations or activate a source provider.
export function* archiveSources(item) {
    if (item.type !== 'entry' && item.type !== 'step')
        return;
    const project = item.type === 'entry' ? item.project : item.data.project;
    const gates = project && typeof project === 'object' && 'gates' in project ? project.gates : undefined;
    const checks = item.type === 'step' ? item.data.checks : undefined;
    function* refs(rows, gate) {
        if (!Array.isArray(rows))
            return;
        for (const row of rows) {
            const check = gate ? row?.check : row;
            if (check?.kind !== 'source.quotes')
                continue;
            const source = id.parse(check.source);
            const version = check.version;
            if (/[\\/:?]/.test(source) || typeof version !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(version))
                throw Error('工程中的原著标识或版本格式不符');
            yield { source, version };
        }
    }
    yield* refs(checks, false);
    yield* refs(gates, true);
}
export function inspectArchive(file) {
    const { info, rows } = openArchive(file);
    const { title, exportedAt, branches, active } = info;
    let accepted = 0, pending = 0, rejected = 0, steps = 0, tasks = 0, media = 0;
    let world = info.start, branch = '主线', revision = 0;
    let entities = 0, beats = 0, works = 0, passages = 0;
    const size = (v) => (Array.isArray(v) ? v.length : 0);
    const sources = new Map();
    for (const item of rows()) {
        for (const ref of archiveSources(item)) {
            if (sources.size > 64)
                break;
            sources.set(ref.source + '/' + ref.version, ref);
        }
        if (item.type === 'entry') {
            if (item.status === 'accepted') {
                accepted++;
                if (active === item.book) {
                    world = id.parse(item.project.world);
                    branch = id.parse(item.project.branch);
                    revision = item.base + 1;
                    entities = size(item.project.entities);
                    beats = size(item.project.beats);
                    works = size(item.project.works);
                    passages = size(item.project.passages);
                }
            }
            else if (item.status === 'pending')
                pending++;
            else
                rejected++;
        }
        if (item.type === 'step') {
            steps++;
            if (item.step === 1)
                tasks++;
        }
        if (item.type === 'media')
            media++;
    }
    if (!world || (!revision && active !== info.root))
        throw Error('工程包缺少当前世界线');
    return {
        title,
        exportedAt,
        world,
        branch,
        revision,
        entities,
        beats,
        works,
        passages,
        lines: 1 + branches.length,
        accepted,
        pending,
        rejected,
        tasks,
        steps,
        ...(sources.size && { sources: [...sources.values()].slice(0, 64), moreSources: sources.size > 64 }),
        media,
        settings: !!info.settings || branches.some((b) => !!b.settings)
    };
}
