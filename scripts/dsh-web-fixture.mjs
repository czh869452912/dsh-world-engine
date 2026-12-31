// Disposable profile for official DSH Web tests. Run from the plugin root.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { bundle, cli, node, path } from './dsh.mjs'

export function webFixture(key = 'test-only') {
  const home = mkdtempSync(join(tmpdir(), 'world-dsh-'))
  const env = {
    ...process.env,
    PATH: path,
    DSH_HOME: home,
    DSH_WORLD_DB: join(home, 'fixture.db'),
    WORLD_FIXTURE_KEY: key
  }
  delete env.DSH_WORLD_VIEWER
  delete env.DSH_WORLD_GIT_HOME
  delete env.DSH_WORLD_SOURCES
  const plugin = (...args) =>
    execFileSync(node, [cli, 'plugin', '--profile', 'web', ...args], {
      env,
      stdio: 'pipe',
      windowsHide: true
    })

  let host,
    browser,
    installed = false
  async function start({
    link,
    endpoint,
    modelId = 'world-fixture',
    nativeProvider = false,
    cwd,
    receive,
    captureErrors = true
  }) {
    assert.ok(nativeProvider ? !endpoint : endpoint, 'Choose a native provider or a fixture endpoint')
    if (!nativeProvider) delete env.DEEPSEEK_API_KEY
    plugin('add', link || 'link:' + process.cwd())
    installed = true
    const provider = nativeProvider
      ? ''
      : `
- insert:
    - id: world-fixture-model
      name: '@deepseek-ai/dsh-llm-pi-ai/provider'
      config:
        provider: world-fixture
        displayName: World Fixture
        apiKeyEnv: WORLD_FIXTURE_KEY
        api: openai-completions
        baseURL: ${JSON.stringify(endpoint)}
        models:
          - id: ${JSON.stringify(modelId)}
            name: World Fixture
            contextWindow: 65536
`
    const workspace = cwd
      ? '- id: workspace-controller\n  config:\n    documentsDirectory: ' + JSON.stringify(home)
      : ''
    if (provider || workspace)
      writeFileSync(join(home, 'profiles/web/cordis.patch.yml'), provider + workspace)
    host = spawn(node, [cli, 'web', '--no-open', '--port', '0'], {
      cwd,
      env,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    })
    if (receive) {
      host.stdout.on('data', receive)
      host.stderr.on('data', receive)
    }
    const url = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('DSH startup timeout')), 90000)
      let output = ''
      const handle = (chunk) => {
        output = (output + String(chunk)).slice(-8192)
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+\/\?token=[^\s]+(?=\s)/)?.[0]
        if (url) {
          clearTimeout(timer)
          resolve(url)
        }
      }
      host.stdout.on('data', handle)
      host.stderr.on('data', handle)
      host.once('error', (error) => {
        clearTimeout(timer)
        reject(error)
      })
      host.once('exit', (code) => {
        clearTimeout(timer)
        reject(Error('DSH exited ' + code))
      })
    })
    browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
    const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1480, height: 900 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    if (captureErrors) {
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text().replace(/token=[^\s]+/g, 'token=…'))
      })
    }
    page.setDefaultTimeout(12000)
    const click = (t) => page.getByText(t, { exact: true }).first().click()
    const wait = (t) => page.getByText(t, { exact: true }).first().waitFor()
    await page.goto(url)
    await click('继续')
    await page
      .getByRole('button', { name: '关闭', exact: true })
      .first()
      .click({ timeout: 1500 })
      .catch(() => {})
    await click('标准模式')
    // DSH may replace the initial session while the preset menu is open.
    // Retry only a dismissed menu with the original preset still selected.
    const preset = page.getByText('世界创作', { exact: true }).first()
    try {
      await preset.click({ timeout: 4000 })
    } catch (error) {
      const standard = page.getByText('标准模式', { exact: true }).first()
      if (error.name !== 'TimeoutError' || (await preset.isVisible()) || !(await standard.isVisible()))
        throw error
      await standard.click()
      await preset.click()
    }
    await wait('选择世界')

    return { page, errors, click, wait }
  }
  async function close() {
    try {
      try {
        await browser?.close()
      } finally {
        if (host && host.exitCode === null && host.signalCode === null && host.pid) {
          const ended = once(host, 'exit')
          host.kill()
          await ended
        }
      }
    } finally {
      try {
        if (installed) plugin('remove', bundle)
      } finally {
        rmSync(home, { recursive: true, force: true, maxRetries: 4 })
      }
    }
  }
  return {
    home,
    env,
    start,
    close,
    get browser() {
      return browser
    }
  }
}

export function compactBundle({ thresholdRatio = 0.3, maxTokens = 2048 } = {}) {
  assert.ok(Number.isFinite(thresholdRatio) && thresholdRatio > 0 && thresholdRatio <= 1)
  assert.ok(Number.isSafeInteger(maxTokens) && maxTokens > 0)
  // The official compactor's threshold is lowered only in a disposable bundle.
  mkdirSync(resolve('.world'), { recursive: true })
  const dir = mkdtempSync(resolve('.world/host-analysis-'))
  for (const part of [
    'package.json',
    'README.md',
    'dist/client.js',
    'dist/atlas.html',
    'dist/engine',
    'dist/dsh',
    'dist/application',
    'dist/knowledge',
    'dist/plugins',
    'dist/project',
    'dist/sample',
    'dist/services',
    'dist/go-atlas',
    'dist/go-desk',
    'locale',
    'docs/overview/images/icon.png',
    'src/engine/media.ts'
  ])
    cpSync(resolve(part), join(dir, part), { recursive: true })
  const config = readFileSync('cordis.patch.yml', 'utf8')
  const marker = "name: '@deepseek-ai/dsh-compaction-basic'"
  assert.ok(config.includes(marker))
  writeFileSync(
    join(dir, 'cordis.patch.yml'),
    config.replace(
      marker,
      marker +
        `\n                config:\n                  thresholdRatio: ${thresholdRatio}\n                  headroomTokens: ${maxTokens}\n                  retainTokens: 320`
    )
  )
  return {
    link: 'link:' + dir,
    dispose: () => rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
  }
}

export function fixtureReply(res, call, content) {
  const delta = call
    ? {
        role: 'assistant',
        tool_calls: [
          {
            index: 0,
            id: 'call_' + crypto.randomUUID(),
            type: 'function',
            function: { name: call[0], arguments: JSON.stringify(call[1]) }
          }
        ]
      }
    : { role: 'assistant', content }
  const chunk = (delta, finish_reason = null) => ({
    id: 'test',
    object: 'chat.completion.chunk',
    created: 1,
    model: 'world-fixture',
    choices: [{ index: 0, delta, finish_reason }]
  })
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  for (const part of [chunk(delta), chunk({}, call ? 'tool_calls' : 'stop')])
    res.write('data: ' + JSON.stringify(part) + '\n\n')
  res.end('data: [DONE]\n\n')
}
