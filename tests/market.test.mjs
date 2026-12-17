import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { marketInstallTarget, parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

const json = (file) => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'))

test('Discover lists the localized Web bundle and pins every installer to a release commit', () => {
  const pkg = json('package.json')
  const repo = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '')
  const raw = repo.replace('github.com', 'raw.githubusercontent.com') + '/main/'
  const index = parseMarketIndex(json('market/index.json'), raw + 'market/index.json')
  const [plugin] = index.plugins
  assert.equal(index.plugins.length, 1)
  assert.ok(plugin)
  assert.equal(plugin.icon, new URL(pkg.icon, raw).href)
  assert.equal(plugin.repository.url, repo)
  assert.ok(plugin.metadata.keywords.includes('dsh-plugin'))
  for (const language of ['en', 'zh']) {
    const { meta } = json('locale/' + language + '.json')
    assert.equal(plugin.title[language], meta.title)
    assert.equal(plugin.description[language], meta.description)
  }
  for (const item of plugin.versions) {
    assert.equal(item.source.type, 'git')
    assert.match(item.source.commit, /^[a-f0-9]{40}$/)
    assert.equal(marketInstallTarget(plugin.name, item).spec, pkg.repository.url + '#' + item.source.commit)
    if (item.version === pkg.version) {
      assert.equal(plugin.name, pkg.name)
      assert.equal(item.engines.dsh, pkg.engines.dsh)
    }
  }
})
