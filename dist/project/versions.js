import { randomUUID } from 'node:crypto';
import { branchLink, BranchPreviews, installBranch, syncBranch } from './branchSync.js';
import { destination } from './gitTransport.js';
import { dirname, resolve } from 'node:path';
import { GitRepository, branchName, branchRef, oid } from './gitRepository.js';
import { readSnapshot, snapshotFiles } from './gitSnapshot.js';
import { captureTask } from './portableTask.js';
import { restoreWorkingDraft } from '../application/tasks.js';
import { reviewMerge } from './versionReview.js';
import { digest } from './digest.js';
import { gateVersion } from './gates.js';
import { id } from './model.js';
import { replayDigest } from './archiveExport.js';
// A book is one working copy of exactly one story line. Git branches are
// editorial copies. They never create narrative forks or copy session grants.
export class WorldVersions {
    db;
    sql;
    tx;
    root;
    previews = new BranchPreviews();
    constructor(db, sql, file, tx, root) {
        this.db = db;
        this.sql = sql;
        this.tx = tx;
        const location = root ?? process.env.DSH_WORLD_GIT_HOME;
        this.root = location
            ? resolve(location)
            : file === ':memory:'
                ? undefined
                : resolve(dirname(file), 'world-git');
        sql.exec('CREATE TABLE IF NOT EXISTS world_git_remotes(repository TEXT NOT NULL,branch TEXT NOT NULL,url TEXT NOT NULL,PRIMARY KEY(repository,branch))');
        sql.exec('CREATE TABLE IF NOT EXISTS world_git_links(book TEXT PRIMARY KEY,repository TEXT NOT NULL,branch TEXT NOT NULL,cursor TEXT,saved TEXT);' +
            'CREATE TABLE IF NOT EXISTS world_git_writes(book TEXT PRIMARY KEY,request TEXT NOT NULL,expected TEXT,commitId TEXT NOT NULL);' +
            'CREATE TABLE IF NOT EXISTS world_git_reviews(request TEXT PRIMARY KEY,book TEXT NOT NULL,repository TEXT NOT NULL,branch TEXT NOT NULL,cursor TEXT NOT NULL,target TEXT NOT NULL,source TEXT NOT NULL,incoming TEXT NOT NULL,ancestor TEXT NOT NULL,candidate TEXT NOT NULL,checker TEXT NOT NULL,baseRequest TEXT NOT NULL);');
    }
    location() {
        if (!this.root)
            throw Error('内存书库未指定 Git 存储目录');
        return this.root;
    }
    head(session, book, request) {
        const head = this.db.head(book);
        if (!head || head.request !== request || this.db.bound(session) !== book)
            throw Error('书库版本或会话已更新，请刷新后再操作');
        return head;
    }
    link(book) {
        return this.sql
            .prepare('SELECT repository,branch,cursor,saved FROM world_git_links WHERE book=?')
            .get(book);
    }
    pending(book) {
        return this.sql
            .prepare('SELECT request,expected,commitId FROM world_git_writes WHERE book=?')
            .get(book);
    }
    hasPendingSave(book) {
        return !!this.pending(book);
    }
    finishApproved(book, request) {
        if (this.pending(book)?.request !== request)
            return;
        try {
            this.finish(book);
        }
        catch {
            // The SQLite decision has committed. Leave the journal intact and
            // surface it on the next workspace load, never send a false rejection.
        }
    }
    ready(book) {
        const link = this.link(book);
        if (!link?.cursor || this.pending(book))
            throw Error('请先保存当前正式版本或完成上次中断的 Git 保存');
        return { ...link, cursor: link.cursor };
    }
    bind(book, repo, branch, cursor, saved) {
        this.sql
            .prepare('INSERT INTO world_git_links(book,repository,branch,cursor,saved) VALUES(?,?,?,?,?)')
            .run(book, repo.id, branch, cursor ?? null, saved ?? null);
    }
    addMedia(book, source, view) {
        const insert = this.sql.prepare('INSERT OR IGNORE INTO world_media(root,hash,mime,content) VALUES(?,?,?,?)');
        const needed = new Set(view.project.assets.map((a) => a.uri));
        for (const [hash, file] of source.media)
            if (needed.has('world-media:' + hash))
                insert.run(this.db.family(book), hash, file.mime, file.data);
    }
    catalog() {
        if (!this.root)
            return [];
        return GitRepository.list(this.root).map((repository) => {
            try {
                const repo = new GitRepository(this.location(), repository);
                const branches = repo.branches();
                const first = branches.find((b) => b.name === 'main') ?? branches[0];
                const title = first ? readSnapshot(this.db, repo, first.commit, false).view.project.world : undefined;
                return { repository, title, branches };
            }
            catch {
                return { repository, branches: [], unavailable: true };
            }
        });
    }
    remote(repository, branch) {
        return this.sql
            .prepare('SELECT url FROM world_git_remotes WHERE repository=? AND branch=?')
            .get(repository, branch)?.url;
    }
    remember(repository, branch, url) {
        this.sql.prepare('INSERT OR IGNORE INTO world_git_remotes VALUES(?,?,?)').run(repository, branch, url);
        if (this.remote(repository, branch) !== url)
            throw Error('工作分支关联已变化，请刷新核对');
    }
    async subscribe(session, input, active) {
        const validate = () => {
            active?.();
            if (this.db.bound(session))
                throw Error('请在新会话订阅分支');
        };
        validate();
        return this.previews.receive(this.db, this.location(), session, input, validate);
    }
    cancelPreview(session, token) {
        this.previews.cancel(session, token);
    }
    close() {
        this.previews.close();
    }
    disconnect(session, book, request) {
        this.head(session, book, request);
        const { repository, branch } = this.ready(book);
        this.sql.prepare('DELETE FROM world_git_remotes WHERE repository=? AND branch=?').run(repository, branch);
        return { disconnected: true };
    }
    async sync(session, book, request, input, push, cursor, active) {
        const link = this.ready(book);
        const repo = new GitRepository(this.location(), link.repository);
        const { url } = destination(input);
        const known = this.remote(repo.id, link.branch);
        if (known && known !== url)
            throw Error('本机已关联另一仓库，请先断开');
        const validate = () => {
            active?.();
            this.head(session, book, request);
            if (this.remote(repo.id, link.branch) !== known)
                throw Error('分支关联已变化，请刷新');
            if (this.ready(book).cursor !== cursor || repo.tip(link.branch) !== cursor)
                throw Error('本地分支已变化，请刷新后比较');
            if (push && this.ready(book).saved !== request)
                throw Error('请先保存本机正式版');
        };
        validate();
        const result = await syncBranch(this.db, repo, url, link.branch, validate, push ? cursor : undefined, !!known);
        if (!known)
            this.remember(repo.id, link.branch, url);
        return result;
    }
    status(session, book, request) {
        const head = this.head(session, book, request);
        const link = this.link(book);
        if (!link)
            return { linked: false, request, revision: head.base + 1 };
        const repo = new GitRepository(this.location(), link.repository);
        const branches = repo.branches();
        const tip = branches.find((b) => b.name === link.branch)?.commit;
        const pending = this.pending(book);
        const remote = this.remote(repo.id, link.branch);
        return {
            remote,
            subscription: remote && branches.some((b) => b.name === 'origin/' + link.branch)
                ? branchLink(remote, repo.id, link.branch)
                : undefined,
            linked: true,
            request,
            revision: head.base + 1,
            ...link,
            directory: repo.directory,
            branches,
            drafts: this.db
                .sessionTasks(book, session)
                .filter((d) => d.base === head.base + 1 && (!d.proposal || d.status === 'rejected'))
                .map(({ task, step, objective }) => ({ task, step, objective })),
            tip,
            advanced: tip !== link.cursor,
            dirty: request !== link.saved,
            unfinished: pending?.commitId
        };
    }
    history(repository, branch, tip, offset = 0, preview) {
        const { repo } = this.selected(repository, branch, tip, tip, preview);
        return repo.history(tip, offset);
    }
    selected(repository, branch, tip, commit, preview) {
        const receipt = preview && this.previews.get(preview, repository, branch, tip);
        const repo = receipt?.repo ?? new GitRepository(this.location(), repository);
        if (repo.tip(branch) !== oid.parse(tip))
            throw Error('所选分支已变化，请重新载入');
        if (tip !== commit && !repo.ancestor(oid.parse(commit), tip))
            throw Error('版本不属于所选分支');
        return { repo, receipt };
    }
    inspect(repository, branch, commit, tip = commit, preview) {
        const { repo } = this.selected(repository, branch, tip, commit, preview);
        const { view, draft } = readSnapshot(this.db, repo, commit);
        const p = view.project;
        return {
            repository,
            branch,
            commit,
            title: p.world,
            gates: p.gates?.map((g) => g.title),
            draft: draft?.objective,
            storyline: p.branch,
            through: view.through,
            events: view.events.length,
            passages: p.passages.length,
            entities: p.entities?.length ?? 0,
            claims: p.claims?.length ?? 0,
            assets: p.assets.length
        };
    }
    open(session, repository, branch, commit, title, tip = commit, localBranch, token = this.previews.current(session, repository, branch, tip)?.token ?? null) {
        const key = token ? { session, token } : undefined;
        const { repo, receipt } = this.selected(repository, branch, tip, commit, key);
        const local = localBranch === undefined ? undefined : branchName.parse(localBranch);
        if (!local && (branch.startsWith('origin/') || tip !== commit))
            throw Error('请为远端版本或历史版本指定新的本地分支');
        if (local && repo.tip(local))
            throw Error('本地工作分支已存在，请另取分支名');
        if (this.db.bound(session))
            throw Error('请在未绑定世界的新会话中打开分支');
        const source = readSnapshot(this.db, repo, commit);
        const opened = this.tx(() => {
            if (this.db.bound(session) || repo.tip(branch) !== tip)
                throw Error('会话或分支已变化，请重新载入');
            const name = this.db.availableTitle(id.parse(title ?? source.view.project.world));
            this.db.createBound(session, source.view.project);
            const book = this.db.bound(session);
            const head = this.db.head(book);
            if (replayDigest(head) !== replayDigest(source.view))
                throw Error('分支重放结果不一致');
            this.addMedia(book, source, head);
            if (source.draft) {
                this.addMedia(book, source, { ...source.view, project: source.draft.project });
                restoreWorkingDraft(this.db, book, session, { ...source.draft, session });
            }
            this.sql.prepare('INSERT INTO world_titles(root,title) VALUES(?,?)').run(book, name);
            if (local && receipt) {
                // Never attach to a copy whose local ref has gone missing. An address
                // without a working copy may be left over from an older preview.
                const bound = this.sql.prepare('SELECT 1 FROM world_git_links WHERE repository=? AND branch=?');
                if (bound.get(repo.id, local))
                    throw Error('本地工作分支已存在，请另取分支名');
                this.sql.prepare('DELETE FROM world_git_remotes WHERE repository=? AND branch=?').run(repo.id, local);
                if (local === receipt.branch)
                    this.remember(repo.id, local, receipt.url);
            }
            this.bind(book, repo, local ?? branch, commit, head.request);
            this.db.record(book, session, '打开工作分支', undefined, head.request, 0);
            if (local && receipt)
                installBranch(this.location(), receipt, local, commit);
            else if (local)
                repo.update(local, commit);
            return book;
        });
        if (receipt)
            this.cancelPreview(session, receipt.token);
        return opened;
    }
    fork(session, book, request, name, selection) {
        const head = this.head(session, book, request);
        const link = this.ready(book);
        const branch = branchName.parse(name);
        const repo = new GitRepository(this.location(), link.repository);
        if (repo.tip(branch))
            throw Error('工作分支已存在');
        const task = selection && captureTask(this.db, book, session, head, selection);
        const commit = !task && link.saved === request && !readSnapshot(this.db, repo, link.cursor, false).draft
            ? link.cursor
            : repo.commit(snapshotFiles(this.db, book, repo, head, task), [link.cursor], '建立工作分支 ' + branch);
        this.head(session, book, request);
        if (selection && digest(captureTask(this.db, book, session, head, selection)) !== digest(task))
            throw Error('草稿已更新，请重新选择要携带的版本');
        repo.update(branch, commit);
        return { branch, commit };
    }
    enqueue(book, request, expected, commit) {
        this.sql
            .prepare('INSERT INTO world_git_writes(book,request,expected,commitId) VALUES(?,?,?,?)')
            .run(book, request, expected, commit);
    }
    // An immutable commit and the SQLite journal precede the ref movement.
    // A retry after a crash on either side of update-ref is idempotent.
    finish(book) {
        const write = this.pending(book);
        if (!write)
            return;
        const link = this.link(book);
        const repo = new GitRepository(this.location(), link.repository);
        const tip = repo.tip(link.branch);
        if ((tip ?? null) === write.expected && tip !== write.commitId)
            repo.update(link.branch, write.commitId, tip);
        else if (tip !== write.commitId && (!tip || !repo.ancestor(write.commitId, tip))) {
            // A concurrent checkout advanced after approval. Preserve our accepted
            // snapshot without force-pushing either writer. Reconcile the live tip
            // with this cursor via an ordinary three-way review.
            repo.update('recovery/' + write.commitId, write.commitId);
        }
        this.tx(() => {
            if (this.pending(book)?.commitId !== write.commitId)
                return;
            this.sql
                .prepare('UPDATE world_git_links SET cursor=?,saved=? WHERE book=?')
                .run(write.commitId, write.request, book);
            this.sql.prepare('DELETE FROM world_git_writes WHERE book=?').run(book);
        });
    }
    save(session, book, request, message) {
        const head = this.head(session, book, request);
        this.finish(book);
        const link = this.link(book);
        if (link?.saved === request)
            return this.status(session, book, request);
        const repository = link?.repository ?? randomUUID();
        const title = id.parse(message ?? '保存已采纳版本 ' + (head.base + 1));
        // Validate portability before initializing a directory in the catalogue.
        const files = snapshotFiles(this.db, book, { id: repository }, head);
        const repo = new GitRepository(this.location(), repository, !link);
        const branch = link?.branch ?? 'main';
        if ((repo.tip(branch) ?? null) !== (link?.cursor ?? null))
            throw Error('工作分支已有新提交，请先比较本分支或另存为新分支');
        const next = repo.commit(files, link?.cursor ? [link.cursor] : [], title);
        this.tx(() => {
            this.head(session, book, request);
            if (this.pending(book) || digest(this.link(book) ?? null) !== digest(link ?? null))
                throw Error('保存状态已变化，请刷新');
            if (!link)
                this.bind(book, repo, branch);
            this.enqueue(book, request, link?.cursor ?? null, next);
        });
        this.finish(book);
        return this.status(session, book, request);
    }
    compare(session, book, args) {
        const head = this.head(session, book, args.request);
        const link = this.ready(book);
        const repo = new GitRepository(this.location(), link.repository);
        const refs = repo.branches();
        const tip = (name) => refs.find((b) => b.name === name)?.commit;
        const target = tip(link.branch);
        const incoming = oid.parse(args.commit);
        const source = branchRef.parse(args.branch);
        if (!target || tip(source) !== incoming)
            throw Error('分支已变化，请刷新后再比较');
        if (target !== link.cursor && target !== incoming)
            throw Error('目标分支已推进，请先与 ' + link.branch + ' 的新提交比较');
        if (target === link.cursor && repo.ancestor(incoming, link.cursor))
            throw Error('所选分支已合入当前版本');
        const ancestor = repo.common(link.cursor, incoming);
        const base = readSnapshot(this.db, repo, ancestor, false);
        const snapshot = readSnapshot(this.db, repo, incoming);
        if (snapshot.draft)
            throw Error('来源包含尚未采纳的工作稿，请先在新会话打开该分支，修订、采纳后保存正式版本');
        if (link.saved !== head.request)
            snapshotFiles(this.db, book, repo, head);
        const result = reviewMerge(this.db, base.view, head, snapshot.view, args.choices, args.read);
        const identity = {
            book,
            repository: link.repository,
            branch: link.branch,
            cursor: link.cursor,
            target,
            source,
            incoming,
            ancestor,
            baseRequest: args.request,
            checker: gateVersion
        };
        const stamp = digest(identity);
        const proof = digest([stamp, result.candidate?.project ?? null, args.choices ?? {}]);
        return {
            head,
            repo,
            identity,
            snapshot,
            view: result.candidate,
            report: {
                ...identity,
                stamp,
                proof,
                ...result.summary,
                canPropose: !!result.candidate && !!('checks' in result.summary && result.summary.checks?.ok)
            }
        };
    }
    preview(session, book, args) {
        return this.compare(session, book, args).report;
    }
    conflict(session, book, args) {
        const { report } = this.compare(session, book, { ...args, read: { key: args.key, page: args.page } });
        if (report.stamp !== args.stamp || !report.detail)
            throw Error('冲突或版本已变化，请重新比较。');
        return report.detail;
    }
    propose(session, book, args) {
        const { report, head, repo, identity, snapshot, view } = this.compare(session, book, args);
        if (!report.canPropose || !view)
            throw Error('仍有合并冲突或检查未通过，请先修订');
        if (report.proof !== args.proof)
            throw Error('候选版本已变化，请重新比较');
        return this.tx(() => {
            this.head(session, book, args.request);
            const l = this.ready(book);
            if (l.repository !== identity.repository || l.branch !== identity.branch || l.cursor !== identity.cursor)
                throw Error('目标工作副本已更新');
            this.validateRefs(repo, identity);
            // Saving the local edition can move the Git cursor without changing the
            // accepted SQLite request or the merged text. Reuse only a review that
            // would pass the same checks in approve() and is visible in this session.
            const existing = this.sql
                .prepare(`SELECT r.request FROM world_git_reviews r
           JOIN entries e USING(request) JOIN world_trace t USING(request)
           WHERE r.book=:book AND r.baseRequest=:baseRequest AND r.repository=:repository
             AND r.branch=:branch AND r.cursor=:cursor AND r.target=:target
             AND r.source=:source AND r.incoming=:incoming AND r.ancestor=:ancestor
             AND r.checker=:checker AND r.candidate=:candidate AND e.status='pending'
             AND t.book=r.book AND t.session=:session AND t.source='工作分支送审'`)
                .get({ ...identity, candidate: digest(view.project), session });
            if (existing)
                return { request: String(existing.request) };
            const entry = this.db.propose(book, head.base + 1, '合并工作分支 ' + identity.source, view.project, undefined, { requireScene: false });
            this.addMedia(book, snapshot, view);
            this.sql
                .prepare('INSERT INTO world_git_reviews(request,book,repository,branch,cursor,target,source,incoming,ancestor,candidate,checker,baseRequest) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
                .run(entry.request, book, l.repository, l.branch, l.cursor, identity.target, identity.source, identity.incoming, identity.ancestor, digest(entry.project), gateVersion, head.request);
            this.db.record(book, session, '工作分支送审', undefined, entry.request, entry.base);
            return { request: entry.request };
        });
    }
    validateRefs(repo, r) {
        const refs = repo.branches();
        if (!refs.some((b) => b.name === r.branch && b.commit === r.target) ||
            !refs.some((b) => b.name === r.source && b.commit === r.incoming))
            throw Error('来源或目标分支已更新，请退回旧提案并重新比较');
    }
    review(request) {
        return this.sql.prepare('SELECT * FROM world_git_reviews WHERE request=?').get(request);
    }
    // Called only by Library.decide inside the same write transaction. A normal
    // tool proposal has no Git binding, so no Git executable or network is needed.
    approve(row, prior, view) {
        const review = this.review(row.request);
        if (!review)
            return;
        const link = this.ready(row.book);
        if (!prior ||
            prior.request !== review.baseRequest ||
            review.book !== row.book ||
            link.branch !== review.branch ||
            link.repository !== review.repository ||
            link.cursor !== review.cursor ||
            review.checker !== gateVersion ||
            digest(view.project) !== review.candidate)
            throw Error('工作分支审查依据已变化，请重新比较');
        const repo = new GitRepository(this.location(), link.repository);
        this.validateRefs(repo, review);
        const remote = readSnapshot(this.db, repo, review.incoming);
        const files = snapshotFiles(this.db, row.book, repo, view);
        // A concurrent writer can advance the same branch before this device
        // saves. Retain the approved local edition even if every conflict resolves
        // to the incoming side. This parent never contains pending task data.
        const local = link.saved === prior.request
            ? link.cursor
            : repo.commit(snapshotFiles(this.db, row.book, repo, prior), [link.cursor], '合并前的本地正式版 ' + (prior.base + 1));
        const fastForward = digest(remote.view.project) === review.candidate && repo.ancestor(local, review.incoming);
        const parents = [local, review.incoming];
        const next = fastForward ? review.incoming : repo.commit(files, parents, '合并 ' + review.source);
        this.validateRefs(repo, review);
        this.enqueue(row.book, row.request, review.target, next);
    }
}
