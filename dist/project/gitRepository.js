import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
export const repositoryId = z.string().uuid();
export const oid = z.string().regex(/^[0-9a-f]{40}$/, 'Git 提交编号无效');
export const branchName = z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[\p{L}\p{N}_][\p{L}\p{N}_./-]*$/u, '分支名请使用字母、汉字、数字、横线、下划线或斜线')
    .refine((s) => !s.startsWith('origin/') &&
    !s.includes('..') &&
    s !== 'HEAD' &&
    s
        .split('/')
        .every((part) => !!part && !part.startsWith('.') && !part.endsWith('.') && !part.endsWith('.lock')), '分支名不合法或已保留');
export const branchRef = z
    .string()
    .refine((s) => branchName.safeParse(s.startsWith('origin/') ? s.slice(7) : s).success, '分支名无效');
const zero = '0'.repeat(40);
const maxBlob = 64 * 1024 * 1024;
const refName = (name) => 'refs/heads/' + branchName.parse(name);
const fileName = (name) => {
    if (!/^(world\.json|draft\.json|project-[01]\.dshworld|[0-9a-f]{64}\.media)$/.test(name))
        throw Error('版本文件名无效');
    return name;
};
export const safeEnv = () => {
    const env = {};
    for (const [k, v] of Object.entries(process.env))
        if (!/^GIT_/i.test(k))
            env[k] = v;
    return {
        ...env,
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_CONFIG_GLOBAL: process.platform === 'win32' ? 'NUL' : '/dev/null',
        GIT_TERMINAL_PROMPT: '0',
        GIT_NO_REPLACE_OBJECTS: '1',
        GIT_NO_LAZY_FETCH: '1',
        GIT_AUTHOR_NAME: 'World Engine',
        GIT_AUTHOR_EMAIL: 'author@world.invalid',
        GIT_COMMITTER_NAME: 'World Engine',
        GIT_COMMITTER_EMAIL: 'author@world.invalid'
    };
};
// Author-initiated, local Git plumbing only. No worktree, checkout, arbitrary
// arguments, URL, shell, refspec or path comes from the browser or an agent.
export class GitRepository {
    id;
    directory;
    constructor(root, id, create = false) {
        this.id = id;
        this.directory = join(resolve(root), repositoryId.parse(id) + '.git');
        if (create) {
            mkdirSync(resolve(root), { recursive: true });
            mkdirSync(this.directory);
            this.run(['init', '--bare', '--object-format=sha1', '--initial-branch=main', '.']);
        }
        if (!existsSync(this.directory) ||
            !lstatSync(this.directory).isDirectory() ||
            !existsSync(join(this.directory, 'HEAD')) ||
            this.text(['rev-parse', '--is-bare-repository']) !== 'true')
            throw Error('找不到本地世界版本库，请先恢复或克隆该版本库');
    }
    static list(root) {
        if (!existsSync(root))
            return [];
        return readdirSync(root, { withFileTypes: true })
            .flatMap((e) => {
            if (!e.isDirectory() || !e.name.endsWith('.git'))
                return [];
            const id = e.name.slice(0, -4);
            return repositoryId.safeParse(id).success ? [id] : [];
        })
            .sort();
    }
    run(args, input, limit = 1048576, allowMissing = false) {
        const p = spawnSync('git', [
            '-c',
            'core.hooksPath=/dev/null',
            '-c',
            'protocol.allow=never',
            '-c',
            'commit.gpgSign=false',
            '-c',
            'gc.auto=0',
            '--no-pager',
            ...args
        ], {
            cwd: this.directory,
            env: safeEnv(),
            input,
            windowsHide: true,
            timeout: 15000,
            maxBuffer: limit
        });
        if (p.error)
            throw Error('Git 操作不可用或超过限制，请核对 Git 安装与版本库大小');
        if (p.status !== 0 && !(allowMissing && p.status === 1))
            throw Error('Git ' + args[0] + ' 失败，请核对本地版本库与分支状态');
        return p;
    }
    text(args, input) {
        return this.run(args, input).stdout.toString('utf8').trim();
    }
    branches() {
        const lines = this.text([
            'for-each-ref',
            '--format=%(refname) %(objectname) %(objecttype) %(symref)',
            'refs/heads/',
            'refs/remotes/origin/'
        ]);
        return lines.split('\n').flatMap((line) => {
            const [ref, commit, type, symbolic] = line.trim().split(' ');
            if (symbolic)
                return [];
            const remote = ref.startsWith('refs/remotes/origin/');
            const short = ref.slice(remote ? 'refs/remotes/origin/'.length : 'refs/heads/'.length);
            if (type !== 'commit' || !branchName.safeParse(short).success || !oid.safeParse(commit).success)
                return [];
            return [{ name: (remote ? 'origin/' : '') + short, commit }];
        });
    }
    tip(name) {
        branchRef.parse(name);
        return this.branches().find((b) => b.name === name)?.commit;
    }
    history(commit, offset = 0) {
        if (!Number.isSafeInteger(offset) || offset < 0)
            throw Error('版本分页无效');
        const output = this.run([
            'log',
            '-z',
            '--first-parent',
            '--no-color',
            '--no-decorate',
            '--no-show-signature',
            '--format=%H%x00%ct%x00%s',
            '--skip=' + offset,
            '--max-count=21',
            oid.parse(commit),
            '--'
        ])
            .stdout.toString('utf8')
            .split('\0');
        const rows = [];
        for (let i = 0; i + 2 < output.length; i += 3) {
            const seconds = Number(output[i + 1]);
            rows.push({
                commit: oid.parse(output[i]),
                time: Number.isSafeInteger(seconds) ? seconds : undefined,
                message: output[i + 2].slice(0, 200)
            });
        }
        return { rows: rows.slice(0, 20), nextOffset: rows.length > 20 ? offset + 20 : null };
    }
    common(a, b) {
        const bases = this.text(['merge-base', '--all', oid.parse(a), oid.parse(b)]).split(/\s+/);
        if (bases.length !== 1 || !oid.safeParse(bases[0]).success)
            throw Error('缺少唯一共同祖先，请先核对工程来源');
        return bases[0];
    }
    ancestor(a, b) {
        return (this.run(['merge-base', '--is-ancestor', oid.parse(a), oid.parse(b)], undefined, 1024, true).status ===
            0);
    }
    blob(commit, name, limit = maxBlob) {
        return this.run(['cat-file', 'blob', oid.parse(commit) + ':' + fileName(name)], undefined, limit).stdout;
    }
    commit(files, parents, message) {
        const entries = [...files].map(([name, bytes]) => {
            if (bytes.length > maxBlob)
                throw Error('单个世界快照超过 64 MiB');
            const hash = oid.parse(this.text(['hash-object', '-w', '--stdin'], bytes));
            return '100644 blob ' + hash + '\t' + fileName(name) + '\n';
        });
        const tree = oid.parse(this.text(['mktree'], entries.join('')));
        const links = [...new Set(parents)].flatMap((p) => ['-p', oid.parse(p)]);
        return oid.parse(this.text(['commit-tree', tree, ...links, '-F', '-'], message + '\n'));
    }
    // The source is an engine-owned preview repository, never a user path.
    // Create the local ref and attach its tracking ref as a single transaction.
    installBranch(preview, source, tip, local, commit) {
        const ref = 'refs/remotes/origin/' + branchName.parse(source);
        const commands = ['create ' + refName(local) + ' ' + oid.parse(commit)];
        if (preview === this) {
            if (local !== source)
                commands.push('delete ' + ref + ' ' + oid.parse(tip));
        }
        else {
            if (this.tip(local))
                throw Error('本地工作分支已存在，请另取分支名');
            this.run([
                '-c',
                'protocol.file.allow=always',
                'fetch',
                '--no-tags',
                '--no-write-fetch-head',
                '--no-recurse-submodules',
                '--',
                pathToFileURL(preview.directory).href,
                oid.parse(tip)
            ]);
            if (local === source) {
                const prior = this.tip('origin/' + source);
                if (prior && !this.ancestor(prior, tip))
                    throw Error('已有跟踪版本更新或远端历史已改写，请重新获取');
                commands.push('update ' + ref + ' ' + tip + ' ' + (prior ?? zero));
            }
        }
        this.run(['update-ref', '--no-deref', '--stdin'], commands.join('\n') + '\n');
    }
    track(branch, next, expected) {
        const ref = 'refs/remotes/origin/' + branchName.parse(branch);
        this.run(['update-ref', '--no-deref', ref, oid.parse(next), expected ? oid.parse(expected) : zero]);
    }
    update(branch, next, expected) {
        const args = [
            'update-ref',
            '--no-deref',
            refName(branch),
            oid.parse(next),
            expected === undefined ? zero : oid.parse(expected)
        ];
        try {
            this.run(args);
        }
        catch {
            if (this.tip(branch) !== next)
                throw Error('分支已有新提交或被锁定，请刷新并比较后再保存');
        }
    }
}
