import { z } from 'zod';
import { id } from '../project/model.js';
import { draftSelection } from '../project/portableTask.js';
import { oid, branchName, branchRef, repositoryId } from '../project/gitRepository.js';
const target = { book: id, request: id };
const sha = z.string().regex(/^[a-f0-9]{64}$/);
const token = z.string().uuid().optional();
const selection = { repository: repositoryId, branch: branchRef, commit: oid, tip: oid.optional(), token };
const candidate = {
    ...target,
    branch: branchRef,
    commit: oid,
    choices: z.record(sha, z.enum(['local', 'incoming'])).optional()
};
export const versionAction = z
    .object({
    op: z.literal('versions'),
    version: z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('catalog') }).strict(),
        z
            .object({
            kind: z.literal('history'),
            repository: repositoryId,
            branch: branchRef,
            tip: oid,
            token,
            offset: z.number().int().nonnegative().optional()
        })
            .strict(),
        z.object({ kind: z.literal('inspect'), ...selection }).strict(),
        z.object({ kind: z.literal('status'), ...target }).strict(),
        z.object({ kind: z.literal('save'), ...target, message: id.optional() }).strict(),
        z
            .object({ kind: z.literal('fork'), ...target, name: branchName, draft: draftSelection.optional() })
            .strict(),
        z.object({ kind: z.literal('compare'), ...candidate }).strict(),
        z
            .object({
            kind: z.literal('conflict'),
            ...target,
            branch: branchRef,
            commit: oid,
            stamp: sha,
            key: sha,
            page: z.number().int().min(0).max(1000000)
        })
            .strict(),
        z.object({ kind: z.literal('propose'), ...candidate, proof: sha }).strict()
    ])
})
    .strict();
export const versionOpen = z
    .object({
    op: z.literal('versionOpen'),
    ...selection,
    localBranch: branchName.optional(),
    title: id.optional()
})
    .strict();
// Exposed solely on the local-author Web remote. A connected principal,
// character, model or viewpoint worker gets no Git/path control surface.
export function versions(db, session, a) {
    if (process.env.DSH_WORLD_VIEWER)
        throw Error('仅限本机作者');
    if (a.kind === 'catalog' || a.kind === 'inspect' || a.kind === 'history') {
        if (db.bound(session))
            throw Error('请在新会话中打开工作分支');
        if (a.kind === 'catalog')
            return { repositories: db.versions.catalog() };
        const key = a.token ? { session, token: a.token } : undefined;
        if (a.kind === 'history')
            return db.versions.history(a.repository, a.branch, a.tip, a.offset, key);
        return db.versions.inspect(a.repository, a.branch, a.commit, a.tip, key);
    }
    const api = db.versions;
    switch (a.kind) {
        case 'status':
            return api.status(session, a.book, a.request);
        case 'save':
            return api.save(session, a.book, a.request, a.message);
        case 'fork':
            return api.fork(session, a.book, a.request, a.name, a.draft);
        case 'conflict':
            return api.conflict(session, a.book, a);
        case 'compare':
            return api.preview(session, a.book, a);
        case 'propose':
            return api.propose(session, a.book, a);
    }
}
