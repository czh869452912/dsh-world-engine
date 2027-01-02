import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { GitRepository, branchName, oid, safeEnv } from './gitRepository.js';
const execute = promisify(execFile);
const options = { windowsHide: true, timeout: 120000, maxBuffer: 1024 * 1024 };
const invalid = '请输入私有 Git 仓库的 HTTPS 地址，不含账号、密码、令牌、参数或片段。';
// A browser may select a named host-managed mirror, never a filesystem path.
// Keep the original address out of diagnostics, including URL parser errors.
export function destination(input) {
    const url = input.trim();
    const alias = /^dsh:\/\/([A-Za-z0-9_-]{1,64})$/.exec(url);
    if (alias) {
        try {
            const mounts = JSON.parse(process.env.DSH_WORLD_GIT_REMOTES ?? '{}');
            const file = Object.hasOwn(mounts, alias[1]) && mounts[alias[1]];
            if (typeof file === 'string' && isAbsolute(file))
                return { url, remote: pathToFileURL(file).href, protocol: 'file' };
        }
        catch {
            /* Never return configuration contents. */
        }
        throw Error('请在宿主的 DSH_WORLD_GIT_REMOTES 中配置这个私有仓库别名。');
    }
    if (!/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?\/[\p{L}\p{N}_.~/-]+$/u.test(url) ||
        url.split('/').some((p) => p === '.' || p === '..') ||
        !URL.canParse(url))
        throw Error(invalid);
    const parsed = new URL(url);
    if (!parsed.hostname || parsed.pathname === '/')
        throw Error(invalid);
    const address = url.replace(/\/+$/, '');
    return { url: address, remote: address, protocol: 'https' };
}
// Do not enable global URL rewrites, shell helpers, hooks or arbitrary Git
// protocols. Reuse standard installed credential stores without prompting.
async function credentialOptions(cwd) {
    try {
        const env = { ...safeEnv() };
        delete env.GIT_CONFIG_GLOBAL;
        delete env.GIT_CONFIG_NOSYSTEM;
        const { stdout } = await execute('git', ['config', '--get-all', 'credential.helper'], {
            ...options,
            cwd,
            env
        });
        return stdout
            .trim()
            .split(/\r?\n/)
            .filter((h) => /^(manager|manager-core|osxkeychain|wincred|libsecret|cache|store)$/.test(h))
            .flatMap((h) => ['-c', 'credential.helper=' + h]);
    }
    catch {
        return [];
    }
}
// Transport runs in an ephemeral, clean bare repository. When transferring a
// working branch only the object directory is shared with the local repo.
export async function withTransport(input, run, local) {
    const target = destination(input);
    const root = mkdtempSync(join(tmpdir(), 'dsh-sync-'));
    try {
        const repo = new GitRepository(root, randomUUID(), true);
        const auth = target.protocol === 'https' ? await credentialOptions(repo.directory) : [];
        return await run(new GitTransport(repo, target, auth, local));
    }
    finally {
        rmSync(root, { recursive: true, force: true, maxRetries: 3 });
    }
}
class GitTransport {
    repo;
    target;
    auth;
    local;
    constructor(repo, target, auth, local) {
        this.repo = repo;
        this.target = target;
        this.auth = auth;
        this.local = local;
    }
    async git(args) {
        const protocol = this.target.protocol;
        try {
            const { stdout } = await execute('git', [
                '-c',
                'core.hooksPath=/dev/null',
                '-c',
                'protocol.allow=never',
                '-c',
                'protocol.' + protocol + '.allow=always',
                '-c',
                'http.followRedirects=false',
                '-c',
                'fetch.fsckObjects=true',
                '-c',
                'gc.auto=0',
                '-c',
                'credential.interactive=false',
                ...this.auth,
                ...args
            ], {
                ...options,
                cwd: this.repo.directory,
                env: {
                    ...safeEnv(),
                    GIT_ALLOW_PROTOCOL: protocol,
                    GCM_INTERACTIVE: 'never',
                    ...(this.local && { GIT_OBJECT_DIRECTORY: join(this.local.directory, 'objects') })
                }
            });
            return stdout.trim();
        }
        catch {
            throw Error(args[0] === 'push'
                ? '推送未确认。请先检查远端更新、写权限和仓库大小限制，再重试。'
                : '读取私有 Git 仓库失败，请检查链接、网络和宿主 Git 登录状态。');
        }
    }
    async tip(branch) {
        const ref = 'refs/heads/' + branchName.parse(branch);
        const line = await this.git(['ls-remote', '--refs', '--', this.target.remote, ref]);
        if (!line)
            return undefined;
        const [sha, name] = line.split('\t');
        if (name !== ref || !oid.safeParse(sha).success)
            throw Error('远端分支格式不受支持');
        return sha;
    }
    async fetch(commit) {
        await this.git([
            'fetch',
            '--no-tags',
            '--no-recurse-submodules',
            '--no-write-fetch-head',
            ...(!this.local ? ['--depth=1'] : []),
            '--',
            this.target.remote,
            oid.parse(commit)
        ]);
    }
    async push(branch, commit, parent) {
        const ref = 'refs/heads/' + branchName.parse(branch);
        // A lease also rejects a racing delete or rewind. Only descendants may be sent.
        if (parent && !(this.local ?? this.repo).ancestor(parent, commit))
            throw Error('请先获取并合并远端更新');
        await this.git([
            'push',
            '--no-follow-tags',
            '--recurse-submodules=no',
            '--force-with-lease=' + ref + ':' + (parent ? oid.parse(parent) : ''),
            '--',
            this.target.remote,
            oid.parse(commit) + ':' + ref
        ]);
    }
}
