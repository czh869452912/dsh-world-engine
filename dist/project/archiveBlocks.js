import { createHash } from 'node:crypto';
import { z } from 'zod';
import { maxBlock, minBlock, snapshotChunks } from './draftStorage.js';
// DSHWORLD/2 adds two line prefixes to the existing JSON stream. '+' stores
// raw bytes from JSON.stringify (no literal LF). '=' carries a record digest
// and indices into earlier literal blocks, never another index list. Rebuild
// before decoding UTF-8, as a boundary can fall inside a multibyte character.
const literal = Buffer.from('+');
const lf = Buffer.from('\n');
const threshold = 32 * 1024 * 1024;
const rowLimit = 64 * 1024 * 1024;
const dictionaryLimit = 65536;
const logicalLimit = 4 * 1024 ** 3;
const invalid = '工程包中的共享数据块无效或已损坏';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const parts = z
    .object({
    hash: z.string().regex(/^[0-9a-f]{64}$/),
    parts: z
        .array(z
        .number()
        .int()
        .min(0)
        .max(dictionaryLimit - 1))
        .min(1)
        .max(Math.ceil(rowLimit / minBlock))
})
    .strict();
function account(previous, add) {
    if (previous + add > logicalLimit)
        throw Error('工程还原的历史内容超过 4 GiB，请保留原书库');
    return previous + add;
}
export class ArchiveWriter {
    ids = new Map();
    size = 0;
    get shared() {
        return this.ids.size > 0;
    }
    *lines(item) {
        const bytes = Buffer.from(JSON.stringify(item));
        this.size = account(this.size, bytes.length);
        const type = item?.type;
        if (this.size < threshold ||
            bytes.length < 16384 ||
            bytes.length > rowLimit ||
            (type !== 'step' && type !== 'entry')) {
            yield Buffer.concat([bytes, lf]);
            return;
        }
        const indices = [];
        for (const chunk of snapshotChunks(bytes)) {
            const key = hash(chunk);
            let index = this.ids.get(key);
            if (index === undefined) {
                index = this.ids.size;
                if (index >= dictionaryLimit)
                    throw Error('工程包中的共享数据块过多，请保留原书库');
                this.ids.set(key, index);
                yield Buffer.concat([literal, chunk, lf]);
            }
            indices.push(index);
        }
        yield Buffer.from('=' + JSON.stringify({ hash: hash(bytes), parts: indices }) + '\n');
    }
}
export class ArchiveReader {
    chunks = [];
    used = 0;
    size = 0;
    record(line) {
        if (line[0] === 43) {
            if (line.length < 2 || line.length > maxBlock + 1 || this.chunks.length >= dictionaryLimit)
                throw Error(invalid);
            this.chunks.push(line.subarray(1));
            return;
        }
        if (line[0] !== 61) {
            this.finish();
            this.size = account(this.size, line.length);
            return line;
        }
        if (line.length > 128 * 1024)
            throw Error(invalid);
        let input;
        try {
            input = parts.parse(JSON.parse(line.subarray(1).toString('utf8')));
        }
        catch {
            throw Error(invalid);
        }
        let length = 0;
        const data = input.parts.map((index, i) => {
            const chunk = this.chunks[index];
            if (!chunk || index > this.used || (i + 1 < input.parts.length && chunk.length < minBlock))
                throw Error(invalid);
            if (index === this.used)
                this.used++;
            length += chunk.length;
            if (length > rowLimit)
                throw Error(invalid);
            return chunk;
        });
        this.finish();
        this.size = account(this.size, length);
        const result = Buffer.concat(data, length);
        if (hash(result) !== input.hash)
            throw Error(invalid);
        return result;
    }
    finish() {
        if (this.used !== this.chunks.length)
            throw Error(invalid);
    }
}
