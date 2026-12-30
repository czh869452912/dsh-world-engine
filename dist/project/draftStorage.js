import { createHash } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
// Immutable draft rows are still independently addressable. Share repeated
// chunks within one book, without replaying edits or following a delta chain.
// Keep SQL-searchable fields in the row, and export ordinary project JSON.
export const maxBlock = 32768;
export const minBlock = 6144;
const tag = '$worldDraft';
const hashOf = (data) => createHash('sha256').update(data).digest('hex');
export function* snapshotChunks(bytes) {
    let cursor = 0;
    while (cursor < bytes.length) {
        const bound = Math.min(cursor + maxBlock, bytes.length);
        // Prefer an object boundary so edits to a variable-length header do not
        // shift every subsequent block. Joining buffers also preserves UTF-8 when
        // a large individual paragraph spans a fallback boundary.
        const end = bytes.subarray(cursor, bound).indexOf('},{', minBlock);
        const stop = end < 0 ? bound : cursor + end + 2;
        yield bytes.subarray(cursor, stop);
        cursor = stop;
    }
}
export function storeDraft(db, book, data) {
    const bytes = Buffer.from(JSON.stringify(data.project));
    if (bytes.length < 16384)
        return JSON.stringify(data);
    const has = db.prepare('SELECT 1 FROM draft_chunks WHERE book=? AND hash=?');
    const save = db.prepare('INSERT INTO draft_chunks(book,hash,content) VALUES(?,?,?)');
    const blocks = [];
    for (const chunk of snapshotChunks(bytes)) {
        const hash = hashOf(chunk);
        if (!has.get(book, hash))
            save.run(book, hash, deflateRawSync(chunk, { level: 3 }));
        blocks.push(hash);
    }
    return JSON.stringify({
        ...data,
        project: { horizon: data.project.horizon, [tag]: 1, blocks, size: bytes.length }
    });
}
// A reader belongs to one SQLite snapshot. During an export most adjacent
// steps share almost every chunk. Cache verified bytes for that read only.
export function snapshotReader(db, cache = false) {
    const fetch = db.prepare('SELECT content FROM draft_chunks WHERE book=? AND hash=?');
    const verified = new Map();
    let owner;
    return (book, payload) => {
        const data = JSON.parse(payload);
        if (data.project?.[tag] !== 1)
            return data;
        if (book !== owner) {
            owner = book;
            verified.clear();
        }
        const { blocks, size } = data.project;
        const chunks = blocks.map((hash) => {
            const existing = verified.get(hash);
            if (existing)
                return existing;
            const row = fetch.get(book, hash);
            if (!row)
                throw Error('草稿缺失数据块 ' + hash);
            const chunk = inflateRawSync(row.content, { maxOutputLength: maxBlock });
            if (hashOf(chunk) !== hash)
                throw Error('草稿数据块校验失败 ' + hash);
            if (cache) {
                // At most 1024 blocks, each no larger than 32 KiB.
                if (verified.size >= 1024)
                    verified.delete(verified.keys().next().value);
                verified.set(hash, chunk);
            }
            return chunk;
        });
        const bytes = Buffer.concat(chunks);
        if (bytes.length !== size)
            throw Error('草稿数据长度不符');
        data.project = JSON.parse(bytes.toString('utf8'));
        return data;
    };
}
export function expandDraft(db, book, payload) {
    if (!payload.includes('"$worldDraft":1'))
        return payload;
    return JSON.stringify(snapshotReader(db)(book, payload));
}
