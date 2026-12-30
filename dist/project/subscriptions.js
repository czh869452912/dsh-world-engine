import { archiveLimit } from './archiveLimits.js';
import { destination, withTransport } from './gitTransport.js';
const branch = 'dsh-world';
const chunk = archiveLimit / 2;
const first = 'project-0.dshworld';
const second = 'project-1.dshworld';
const stale = '远端工程已变化，未推送。请在新会话中订阅最新副本，保留本机改动。';
// Archive subscriptions follow the whole family. They do not share Git refs,
// working-copy IDs or any of the branch review/approval state.
export class Subscriptions {
    db;
    sql;
    constructor(db, sql) {
        this.db = db;
        this.sql = sql;
        sql.exec('CREATE TABLE IF NOT EXISTS world_subscriptions(root TEXT PRIMARY KEY,url TEXT NOT NULL,tip TEXT NOT NULL,signature TEXT)');
    }
    recent() {
        return this.sql
            .prepare('SELECT url FROM world_subscriptions GROUP BY url ORDER BY MAX(rowid) DESC LIMIT 12')
            .all()
            .map((row) => String(row.url));
    }
    status(session, book) {
        if (this.db.bound(session) !== book)
            throw Error('请切回原世界后同步');
        return this.sql
            .prepare('SELECT url,tip FROM world_subscriptions WHERE root=?')
            .get(this.db.family(book));
    }
    remember(book, link, signature) {
        this.sql
            .prepare('INSERT INTO world_subscriptions(root,url,tip,signature) VALUES(?,?,?,?)')
            .run(this.db.family(book), link.url, link.tip, signature);
    }
    disconnect(session, book, tip) {
        this.status(session, book);
        const result = this.sql
            .prepare('DELETE FROM world_subscriptions WHERE root=? AND tip=?')
            .run(this.db.family(book), tip);
        if (!result.changes)
            throw Error('订阅已变化，请重新打开');
        return { disconnected: true };
    }
    async download(session, input) {
        if (this.db.bound(session))
            throw Error('请在新会话订阅工程');
        const { url } = destination(input);
        return withTransport(url, async (git) => {
            const tip = await git.tip(branch);
            if (!tip)
                throw Error('此仓库没有完整工程，请先在原设备推送工程。');
            await git.fetch(tip);
            const bytes = git.repo.blob(tip, first);
            const file = bytes.length === chunk ? Buffer.concat([bytes, git.repo.blob(tip, second)]) : bytes;
            return { file, link: { url, tip } };
        });
    }
    async check(session, book) {
        const link = this.status(session, book);
        if (!link)
            throw Error('请先推送或订阅工程');
        const tip = await withTransport(link.url, (git) => git.tip(branch));
        if (!tip)
            throw Error('未找到远端工程，请核对仓库及分支。');
        return { tip, changed: tip !== link.tip };
    }
    async publish(session, book, request, input, expected, active) {
        const { url } = destination(input);
        const validate = () => {
            active?.();
            const prior = this.status(session, book);
            if (prior?.tip !== expected || (prior && prior.url !== url))
                throw Error('本机订阅已变化，请重新打开同步面板');
        };
        validate();
        return withTransport(url, async (git) => {
            const remote = await git.tip(branch);
            if (remote !== expected)
                throw Error(stale);
            validate();
            const { signature, pack } = this.db.prepareProject(session, book, request);
            if (remote) {
                const last = this.sql
                    .prepare('SELECT signature FROM world_subscriptions WHERE root=? AND tip=?')
                    .get(this.db.family(book), remote);
                if (last?.signature === signature)
                    return { url, tip: remote, unchanged: true };
            }
            const file = pack();
            if (remote) {
                await git.fetch(remote);
                validate();
                if (this.db.workingHead(book)?.request !== request)
                    throw Error('本机版本已更新，请重新推送');
            }
            const files = new Map([[first, file.subarray(0, chunk)]]);
            if (file.length >= chunk)
                files.set(second, file.subarray(chunk));
            const tip = git.repo.commit(files, remote ? [remote] : [], '保存完整世界工程');
            await git.push(branch, tip, remote);
            // Never reconnect a subscription removed during the network request.
            const result = expected
                ? this.sql
                    .prepare('UPDATE world_subscriptions SET tip=?,signature=? WHERE root=? AND url=? AND tip=?')
                    .run(tip, signature, this.db.family(book), url, expected)
                : this.sql
                    .prepare('INSERT OR IGNORE INTO world_subscriptions(root,url,tip,signature) VALUES(?,?,?,?)')
                    .run(this.db.family(book), url, tip, signature);
            if (!result.changes)
                throw Error('已推送，本机订阅已变化。请重新打开并检查远端。');
            return { url, tip };
        });
    }
}
