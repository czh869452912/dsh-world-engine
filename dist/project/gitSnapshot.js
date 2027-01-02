import { z } from 'zod';
import { ArchiveMedia } from './archive.js';
import { replayDigest } from './archiveExport.js';
import { digest } from './digest.js';
import { gateVersion, requireProjectChecks } from './gates.js';
import { decodeTask } from './portableTask.js';
import { localUri, mediaLimit } from './media.js';
import { evaluate } from './schema.js';
import { repositoryId } from './gitRepository.js';
const sha = z.string().regex(/^[a-f0-9]{64}$/);
const manifest = z
    .object({
    format: z.literal('world-git/1'),
    repository: repositoryId,
    checker: z.literal(gateVersion),
    digest: sha,
    replay: sha,
    project: z.unknown(),
    draft: sha.optional(),
    media: z.array(z.object({ hash: sha, mime: z.string().max(96) }).strict()).max(256)
})
    .strict();
const limit = 128 * 1024 * 1024;
function referenced(p) {
    const hashes = new Set();
    const local = (s) => /^(?:[A-Za-z]:|[/\\]|file:|~[/\\]|\.\.[/\\])/i.test(s.trim());
    for (const item of p.assets) {
        const hash = localUri.exec(item.uri)?.[1];
        if (hash)
            hashes.add(hash);
        else {
            const uri = item.uri.trim();
            if (local(uri) || /^(?:data|world-media):/i.test(uri) || /[?#]/.test(uri) || /:\/\/[^/]*@/.test(uri))
                throw Error('素材含本机路径、内嵌数据或临时链接，请先改用工程素材或可移植的引用 · ' + item.name);
        }
    }
    for (const claim of p.claims ?? [])
        for (const e of [...(claim.supports ?? []), ...(claim.counters ?? [])])
            if ('source' in e && (local(e.source) || /:\/\/[^/]*@|[?]/.test(e.source)))
                throw Error('原著出处请使用作品名或相对标识 · ' + claim.id);
    if (hashes.size > 256)
        throw Error('单次快照最多 256 份本地素材');
    return hashes;
}
export function snapshotFiles(db, book, repo, view, draft) {
    requireProjectChecks(view, db.registry);
    const files = new Map();
    const verify = new ArchiveMedia();
    const media = [];
    verify.reference(view.project);
    const wanted = referenced(view.project);
    if (draft) {
        verify.reference(draft.data.project);
        for (const hash of referenced(draft.data.project))
            wanted.add(hash);
        files.set('draft.json', Buffer.from(JSON.stringify(draft, null, 2) + '\n'));
    }
    let bytes = 0;
    for (const hash of [...wanted].sort()) {
        const row = db.media(book, hash);
        if (!row)
            throw Error('工程中缺失素材 ' + hash);
        const data = Buffer.from(row.content);
        verify.verify(hash, row.mime, data);
        bytes += data.length;
        if (bytes > limit)
            throw Error('此版本的本地素材合计超过 128 MiB');
        media.push({ hash, mime: row.mime });
        files.set(hash + '.media', data);
    }
    verify.check();
    const data = manifest.parse({
        format: 'world-git/1',
        repository: repo.id,
        checker: gateVersion,
        digest: digest(view.project),
        replay: replayDigest(view),
        project: view.project,
        draft: draft && digest(draft),
        media
    });
    files.set('world.json', Buffer.from(JSON.stringify(data, null, 2) + '\n'));
    return files;
}
export function readSnapshot(db, repo, commit, loadMedia = true) {
    const parsed = manifest.safeParse(JSON.parse(repo.blob(commit, 'world.json').toString('utf8')));
    if (!parsed.success || parsed.data.repository !== repo.id)
        throw Error('不是本工程的受支持版本，无法合并');
    const data = parsed.data;
    const view = evaluate(data.project, db.registry);
    if (digest(view.project) !== data.digest || replayDigest(view) !== data.replay)
        throw Error('版本内容或重放结果与清单不符，无法打开');
    const wanted = referenced(view.project);
    let draft;
    if (data.draft) {
        const packet = JSON.parse(repo.blob(commit, 'draft.json').toString('utf8'));
        if (digest(packet) !== data.draft)
            throw Error('工作稿与清单不一致');
        draft = decodeTask(db, view.project, packet);
        for (const hash of referenced(draft.project))
            wanted.add(hash);
    }
    const media = new Map();
    if (loadMedia) {
        const verify = new ArchiveMedia();
        verify.reference(view.project);
        if (draft)
            verify.reference(draft.project);
        let bytes = 0;
        for (const { hash, mime } of data.media) {
            if (!wanted.has(hash))
                throw Error('版本包含未引用的素材');
            const buffer = repo.blob(commit, hash + '.media', mediaLimit);
            bytes += buffer.length;
            if (bytes > limit)
                throw Error('此版本的本地素材合计超过 128 MiB');
            verify.verify(hash, mime, buffer);
            media.set(hash, { mime, data: buffer });
        }
        verify.check();
    }
    return { view, media, draft };
}
