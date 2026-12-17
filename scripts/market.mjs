import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { marketInstallTarget, parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const tag = pkg.name + '@' + pkg.version
const commit = git('rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}')
const atTag = (path) => JSON.parse(git('show', commit + ':' + path))
const bundle = atTag('package.json')
if (bundle.name !== pkg.name || bundle.version !== pkg.version || !bundle.dsh?.bundle?.patch) {
  throw Error('Expected a DSH bundle at ' + tag)
}
for (const path of [bundle.main, bundle.exports['./client'], bundle.icon, bundle.dsh.bundle.patch])
  git('cat-file', '-e', commit + ':' + path.replace(/^\.\//, ''))

const url = bundle.repository.url.replace(/^git\+/, '').replace(/\.git$/, '')
const file = 'market/index.json'
const indexUrl = url.replace('github.com', 'raw.githubusercontent.com') + '/main/' + file
const existing = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).plugins : []
const previous = existing.find((plugin) => plugin.name === bundle.name)?.versions ?? []
const released = previous.find((v) => v.version === bundle.version)
if (released && released.source.commit !== commit) throw Error('Already released ' + tag)
const meta = (field) => ({
  en: atTag('locale/en.json').meta[field],
  zh: atTag('locale/zh.json').meta[field]
})
const index = {
  format: 1,
  title: { en: 'DSH World Engine', zh: '世界引擎 · DSH World Engine' },
  plugins: [
    {
      name: bundle.name,
      title: meta('title'),
      description: meta('description'),
      icon: '../' + bundle.icon.replace(/^\.\//, ''),
      author: bundle.author,
      homepage: bundle.homepage,
      repository: { url },
      metadata: { keywords: bundle.keywords },
      versions: [
        {
          version: bundle.version,
          publishTimestamp: Number(git('show', '-s', '--format=%ct', commit)),
          source: { type: 'git', url, commit },
          engines: bundle.engines
        },
        ...previous.filter((v) => v.version !== bundle.version)
      ]
    }
  ]
}
const [plugin] = parseMarketIndex(index, indexUrl).plugins
const version = plugin.versions.find((v) => v.version === bundle.version)
mkdirSync('market', { recursive: true })
writeFileSync(file, JSON.stringify(index, null, 2) + '\n')
console.log(indexUrl)
console.log(marketInstallTarget(plugin.name, version).spec)
