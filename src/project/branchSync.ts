import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { GitRepository, branchName, repositoryId } from './gitRepository.js'
import { readSnapshot } from './gitSnapshot.js'
import { destination, withTransport } from './gitTransport.js'
import type { Library } from './store.js'

export function branchLink(url: string, repository: string, branch: string) {
  return url + '#' + repository + '/' + encodeURIComponent(branch)
}

export function parseBranchLink(input: string) {
  const [address, fragment, extra] = input.trim().split('#')
  const index = fragment?.indexOf('/')
  if (!fragment || index < 1 || extra !== undefined) throw Error('请粘贴「版本与分支」生成的工作分支订阅链接')
  const repository = repositoryId.parse(fragment.slice(0, index))
  const branch = branchName.parse(decodeURIComponent(fragment.slice(index + 1)))
  return { url: destination(address).url, repository, branch }
}

// A failed initial subscription must not pollute the local Git catalog.
export async function receiveBranch(db: Library, root: string, input: string, validate: () => void) {
  const { url, repository, branch } = parseBranchLink(input)
  const path = join(root, repository + '.git')
  mkdirSync(root, { recursive: true })
  const tmp = existsSync(path) ? undefined : mkdtempSync(join(root, '.receive-'))
  try {
    const repo = new GitRepository(tmp ?? root, repository, !!tmp)
    const result = await syncBranch(db, repo, url, branch, validate)
    if (tmp) renameSync(repo.directory, path)
    return result
  } finally {
    if (tmp) rmSync(tmp, { recursive: true, force: true, maxRetries: 3 })
  }
}

export function syncBranch(
  db: Library,
  repo: GitRepository,
  url: string,
  branch: string,
  validate: () => void,
  push?: string,
  linked = true
) {
  if (branch === 'dsh-world') throw Error('dsh-world 是完整工程专用分支，请另建工作分支')
  const source = 'origin/' + branch
  const tracked = repo.tip(source)
  return withTransport(
    url,
    async (git) => {
      const remote = await git.tip(branch)
      if (!remote && (!push || linked)) throw Error('远端分支不存在或已移除，请核对订阅链接')
      if (remote && remote !== tracked) {
        await git.fetch(remote)
        readSnapshot(db, repo, remote)
        if (linked && tracked && !repo.ancestor(tracked, remote))
          throw Error('远端历史已改写，已保留本机跟踪版本')
        const local = repo.tip(branch)
        if (local) repo.common(local, remote)
      }
      validate()
      let tip = remote
      if (push && remote !== push && (!remote || repo.ancestor(remote, push))) {
        await git.push(branch, push, remote)
        tip = push
      }
      if (!tip) throw Error('远端分支不可用')
      if (tracked !== tip) repo.track(branch, tip, tracked)
      const current = repo.tip(branch)
      const integrated = current && repo.ancestor(tip, current)
      return {
        branch: source,
        commit: tip,
        link: branchLink(url, repo.id, branch),
        pushed: tip === push,
        integrated
      }
    },
    repo
  )
}
