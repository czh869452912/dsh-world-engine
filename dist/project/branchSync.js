import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { GitRepository, branchName, repositoryId } from './gitRepository.js';
import { readSnapshot } from './gitSnapshot.js';
import { destination, withTransport } from './gitTransport.js';
export function branchLink(url, repository, branch) {
    return url + '#' + repository + '/' + encodeURIComponent(branch);
}
export function parseBranchLink(input) {
    const [address, fragment, extra] = input.trim().split('#');
    const index = fragment?.indexOf('/');
    if (!fragment || index < 1 || extra !== undefined)
        throw Error('请粘贴「版本与分支」生成的工作分支订阅链接');
    const repository = repositoryId.parse(fragment.slice(0, index));
    const branch = branchName.parse(decodeURIComponent(fragment.slice(index + 1)));
    return { url: destination(address).url, repository, branch };
}
const previewLifetime = 10 * 60 * 1000;
// A preview may contain an unpublished draft and its entire history. Keep it
// out of the catalogue, including the objects and refs of an existing repo.
export class BranchPreviews {
    receipts = new Map();
    loading = 0;
    closed = false;
    async receive(db, root, session, input, validate) {
        const { url, repository, branch } = parseBranchLink(input);
        if (this.closed || this.receipts.size + this.loading >= 8)
            throw Error('正在处理其他分支，请关闭未完成的预览或稍后重试');
        mkdirSync(root, { recursive: true });
        const tmp = mkdtempSync(join(root, '.receive-'));
        const discard = () => {
            try {
                rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
            }
            catch {
                // Cleanup may race an OS file lock. Never turn a committed open into
                // an apparent failure or throw from the expiry timer.
                process.emitWarning('分支预览清理失败，请在关闭书库后检查 Git 存储目录下的 .receive- 临时目录');
            }
        };
        this.loading++;
        try {
            const repo = new GitRepository(tmp, repository, true);
            const result = await syncBranch(db, repo, url, branch, validate);
            validate();
            if (this.closed)
                throw Error('书库已关闭');
            const token = randomUUID();
            this.receipts.get(session)?.discard();
            const timer = setTimeout(() => this.cancel(session, token), previewLifetime);
            timer.unref();
            this.receipts.set(session, {
                repo,
                token,
                url,
                branch,
                commit: result.commit,
                expires: Date.now() + previewLifetime,
                discard: () => {
                    clearTimeout(timer);
                    discard();
                }
            });
            return { repository, token, ...result };
        }
        catch (error) {
            discard();
            throw error;
        }
        finally {
            this.loading--;
        }
    }
    current(session, repository, branch, tip) {
        const receipt = this.receipts.get(session);
        if (receipt && receipt.expires <= Date.now()) {
            this.cancel(session, receipt.token);
            return;
        }
        if (receipt?.repo.id === repository && 'origin/' + receipt.branch === branch && receipt.commit === tip)
            return receipt;
    }
    get(key, repository, branch, tip) {
        const receipt = this.current(key.session, repository, branch, tip);
        if (!receipt || receipt.token !== key.token)
            throw Error('分支预览已过期或会话不符，请重新获取订阅分支');
        return receipt;
    }
    cancel(session, token) {
        const receipt = this.receipts.get(session);
        if (receipt?.token !== token)
            return;
        this.receipts.delete(session);
        receipt.discard();
    }
    close() {
        this.closed = true;
        for (const receipt of this.receipts.values())
            receipt.discard();
        this.receipts.clear();
    }
}
// Called only after the selected snapshot has passed the working-copy checks.
// A first subscription can publish the staged bare repository with one rename.
export function installBranch(root, receipt, local, commit) {
    const { repo, branch, commit: tip } = receipt;
    const path = join(root, repo.id + '.git');
    const dest = existsSync(path) ? new GitRepository(root, repo.id) : repo;
    dest.installBranch(repo, branch, tip, local, commit);
    if (dest === repo)
        renameSync(repo.directory, path);
}
export function syncBranch(db, repo, url, branch, validate, push, linked = true) {
    if (branch === 'dsh-world')
        throw Error('dsh-world 是完整工程专用分支，请另建工作分支');
    const source = 'origin/' + branch;
    const tracked = repo.tip(source);
    return withTransport(url, async (git) => {
        const remote = await git.tip(branch);
        if (!remote && (!push || linked))
            throw Error('远端分支不存在或已移除，请核对订阅链接');
        if (remote && remote !== tracked) {
            await git.fetch(remote);
            readSnapshot(db, repo, remote);
            if (linked && tracked && !repo.ancestor(tracked, remote))
                throw Error('远端历史已改写，已保留本机跟踪版本');
            const local = repo.tip(branch);
            if (local)
                repo.common(local, remote);
        }
        validate();
        let tip = remote;
        if (push && remote !== push && (!remote || repo.ancestor(remote, push))) {
            await git.push(branch, push, remote);
            tip = push;
        }
        if (!tip)
            throw Error('远端分支不可用');
        if (tracked !== tip)
            repo.track(branch, tip, tracked);
        const current = repo.tip(branch);
        const integrated = current && repo.ancestor(tip, current);
        return {
            branch: source,
            commit: tip,
            link: branchLink(url, repo.id, branch),
            pushed: tip === push,
            integrated
        };
    }, repo);
}
