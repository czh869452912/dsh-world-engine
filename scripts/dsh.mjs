// Local development only. The plugin package never embeds a CLI or an agent runtime.
import { existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve, join, delimiter, dirname } from 'node:path'

export const cli = resolve(process.env.DSH_CLI || '.world/dsh-lab/node_modules/@deepseek-ai/dsh/lib/bin.js')
if (!existsSync(cli)) throw Error('请先运行 npm run setup:dsh，或用 DSH_CLI 指定官方 lib/bin.js')
const local = resolve('.world/node24/node_modules/node-win-x64/bin/node.exe')
export const node = process.platform === 'win32' && existsSync(local) ? local : process.execPath
export const path = dirname(node) + delimiter + process.env.PATH
const home = resolve('.world/dsh-home')
export const bundle = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).name
const env = {
  ...process.env,
  PATH: path,
  DSH_HOME: home,
  DSH_WORLD_DB: resolve(process.env.DSH_WORLD_DB || '.world/library.db')
}
function run(...args) {
  const child = spawnSync(node, [cli, ...args], { env, windowsHide: true, stdio: 'inherit' })
  if (child.error) throw child.error
  if (child.status !== 0) process.exit(child.status ?? 1)
}

export function launch(args) {
  const file = join(home, 'profiles/web/package.json')
  const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const source = 'link:' + process.cwd().replaceAll('\\', '/')
  // Only migrate this checkout's own development link, never an unrelated plugin with the old name.
  if (config.dependencies?.['dsh-world-engine'] === source) {
    run('plugin', '--profile', 'web', 'remove', 'dsh-world-engine')
  }
  if (config.dependencies?.[bundle] !== source || !config.dsh?.profile?.bundles?.includes(bundle)) {
    run('plugin', '--profile', 'web', 'add', source)
  }
  run('web', ...args)
}
