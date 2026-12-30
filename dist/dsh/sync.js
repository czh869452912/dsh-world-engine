import { z } from 'zod';
import { id } from '../project/model.js';
import { oid } from '../project/gitRepository.js';
import { stageProject } from './projectFile.js';
const url = z.string().trim().min(1).max(2048);
const target = { book: id, request: z.string().min(1).max(220) };
export const syncAction = z
    .object({
    op: z.literal('sync'),
    sync: z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('recent') }).strict(),
        z.object({ kind: z.literal('subscribe'), url }).strict(),
        z.object({ kind: z.literal('status'), book: id }).strict(),
        z.object({ kind: z.literal('check'), book: id }).strict(),
        z.object({ kind: z.literal('disconnect'), book: id, tip: oid }).strict(),
        z.object({ kind: z.literal('publish'), ...target, url, tip: oid.optional() }).strict(),
        z.object({ kind: z.literal('subscribeBranch'), url }).strict(),
        z.object({ kind: z.literal('cancelBranch'), token: z.string().uuid() }).strict(),
        z.object({ kind: z.literal('branch'), ...target, url, push: z.boolean(), cursor: oid }).strict(),
        z.object({ kind: z.literal('disconnectBranch'), ...target }).strict()
    ])
})
    .strict();
// Web author only. Go uses its own per-page tickets, never this generic request.
export async function sync(db, session, a) {
    if (process.env.DSH_WORLD_VIEWER)
        throw Error('仅限本机作者');
    const subscriptions = db.subscriptions;
    switch (a.kind) {
        case 'recent':
            if (db.bound(session))
                throw Error('请在新会话订阅工程');
            return { recent: subscriptions.recent() };
        case 'status':
            return { link: subscriptions.status(session, a.book) };
        case 'check':
            return subscriptions.check(session, a.book);
        case 'disconnect':
            return subscriptions.disconnect(session, a.book, a.tip);
        case 'publish':
            return subscriptions.publish(session, a.book, a.request, a.url, a.tip);
        case 'subscribe': {
            const { file, link } = await subscriptions.download(session, a.url);
            return { ...stageProject(db, session, file, link), link };
        }
        case 'subscribeBranch':
            return db.versions.subscribe(session, a.url);
        case 'cancelBranch':
            db.versions.cancelPreview(session, a.token);
            return { cancelled: true };
        case 'branch':
            return db.versions.sync(session, a.book, a.request, a.url, a.push, a.cursor);
        case 'disconnectBranch':
            return db.versions.disconnect(session, a.book, a.request);
    }
}
