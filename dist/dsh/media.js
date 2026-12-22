import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { id, assetId } from '../project/model.js';
import { mediaTypes, mediaLimit, localUri, assetTarget } from '../project/media.js';
import { entityRef } from '../project/removal.js';
export const importMedia = z.object({
    op: z.literal('importMedia'),
    book: id,
    source: id,
    ref: z.string().max(210).regex(entityRef),
    name: id,
    credit: id,
    target: id,
    mediaId: id.optional(),
    mime: z.string().max(48),
    data: z
        .string()
        .min(4)
        .max(Math.ceil(mediaLimit / 3) * 4)
});
export const previewMedia = z.object({
    op: z.literal('previewMedia'),
    book: id,
    request: id,
    asset: z.string().max(224)
});
// Accept a small, explicit set of native media containers. Never read a path
// or dereference a manuscript URI. The browser only gets a typed local Blob.
function matches(data, mime) {
    const sig = (s, at = 0) => data.subarray(at, at + s.length).toString('latin1') === s;
    const contains = (s) => data.includes(Buffer.from(s, 'latin1'));
    switch (mime) {
        case 'image/jpeg':
            return sig('\xff\xd8\xff') && contains('\xff\xda') && contains('\xff\xd9');
        case 'image/png':
            return sig('\x89PNG\r\n\x1a\n') && sig('IHDR', 12) && contains('IDAT') && contains('IEND');
        case 'image/webp':
            return sig('RIFF') && sig('WEBP', 8) && sig('VP8', 12) && data.length > 20;
        case 'audio/mpeg':
            return data.length > 32 && (sig('ID3') || (data[0] === 255 && (data[1] & 0xe0) === 0xe0));
        case 'audio/wav':
            return sig('RIFF') && sig('WAVE', 8) && contains('fmt ') && contains('data') && data.length > 44;
        case 'audio/ogg':
            return (sig('OggS') && data.length > 27 && (contains('OpusHead') || contains('vorbis') || contains('fLaC')));
        case 'video/mp4':
            return sig('ftyp', 4) && contains('moov') && contains('mdat') && contains('vide');
        case 'video/webm':
            return (sig('\x1a\x45\xdf\xa3') &&
                data.subarray(0, 256).includes('webm') &&
                contains('\x18\x53\x80\x67') &&
                contains('\x1f\x43\xb6\x75') &&
                contains('V_'));
        default:
            return false;
    }
}
export function proposeMedia(db, session, a) {
    const head = db.head(a.book);
    if (!head || head.request !== a.source)
        throw Error('请回到最新正史再添加素材');
    const entity = head.project.entities?.find((e) => e.kind + ':' + e.id === a.ref);
    if (!entity)
        throw Error('请先创建并采纳该档案');
    const mime = a.mime;
    const data = Buffer.from(a.data, 'base64');
    if (data.length > mediaLimit || data.toString('base64') !== a.data || !matches(data, mime))
        throw Error('素材格式不符或超过 8 MiB，请核对文件');
    const kind = mediaTypes[mime];
    const hash = createHash('sha256').update(data).digest('hex');
    const mediaId = a.mediaId ?? randomUUID();
    const versions = head.project.assets.filter((v) => v.mediaId === mediaId);
    if (a.mediaId && !versions.some((v) => v.kind === kind && v.links?.some((l) => assetTarget(l) === a.ref)))
        throw Error('只能为同一档案中的同类素材追加版本');
    const revision = versions.reduce((n, v) => Math.max(n, v.revision ?? 1), 0) + 1;
    head.project.assets.push({
        mediaId,
        revision,
        kind,
        name: a.name,
        credit: a.credit,
        target: a.target,
        links: [{ kind: entity.kind, id: entity.id }],
        uri: 'world-media:' + hash
    });
    return db.proposeMedia(session, head, { hash, data, mime }, ('素材 · ' + entity.name + ' / ' + a.name).slice(0, 200));
}
export function readMedia(db, a) {
    const item = db.read(a.request);
    if (item.book !== a.book)
        throw Error('素材版本不属于当前书稿');
    const asset = item.project.assets.find((v, i) => assetId(v, i) === a.asset);
    const hash = asset && localUri.exec(asset.uri)?.[1];
    if (!hash)
        throw Error('外部素材仅登记引用');
    const row = db.media(a.book, hash);
    if (!row || mediaTypes[row.mime] !== asset.kind)
        throw Error('当前作品没有此本地素材');
    return { mime: row.mime, data: Buffer.from(row.content).toString('base64') };
}
