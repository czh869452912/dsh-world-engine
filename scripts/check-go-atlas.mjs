import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdtempSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { Library } from '../dist/project/store.js'
import { AtlasFeed } from '../dist/dsh/go/atlas.js'
import { desk } from '../dist/dsh/go/desk.js'
import { pact } from '../dist/sample/pact.js'

// The offline document gets the same init/patch model as DSH Go. Exercise
// navigation through the real host-side projector, without network or a model.
const out = process.env.WORLD_GO_CAPTURE || mkdtempSync(join(tmpdir(), 'world-go-atlas-'))
mkdirSync(out, { recursive: true })
const link = pathToFileURL(resolve('go-atlas/index.html')).href
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const db = new Library(':memory:')
try {
  db.createBound('author', pact('雾港同盟'))
  const page = await browser.newPage({
    viewport: { width: 390, height: 754 },
    hasTouch: true,
    locale: 'zh-CN'
  })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('request', (r) => {
    if (!r.url().startsWith('file:')) errors.push('network request unexpected')
  })
  let data, last
  const feed = new AtlasFeed((d) => (data = d))
  feed.update('author', db)
  await page.exposeFunction('mapTap', (payload) => {
    last = feed.handle(desk(db, 'author'), payload)
    return { data, update: !last?.kind }
  })
  await page.addInitScript((initial) => {
    let init, patch
    window.dshCanvas = {
      ready() {
        init({ data: initial })
      },
      onInit(f) {
        init = f
      },
      onPatch(f) {
        patch = f
      },
      onQuiet(f) {
        f({ hidden: false })
      },
      async invoke(action, value) {
        if (action !== 'explore') throw Error('unexpected map handler')
        const result = await window.mapTap(value)
        if (result.update) patch({ data: result.data })
      }
    }
  }, data)
  await page.goto(link)
  assert.equal(page.url(), link)
  assert.equal(await page.title(), '世界图谱')
  assert.match(await page.locator('main').innerText(), /雾港同盟/)
  assert.equal(
    await page.locator('vite-error-overlay,nextjs-portal,webpack-dev-server-client-overlay').count(),
    0
  )
  const shot = async (name) => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.screenshot({ path: join(out, name + '.png') })
  }
  const node = page.locator('#chart g[role="button"]').first()
  const checkInset = async () => {
    const box = await page.locator('#open').boundingBox()
    assert.ok(box && box.y + box.height + 20 <= page.viewportSize().height, 'keep gesture bar clear')
  }
  await node.waitFor()
  await page.locator('#source').selectOption('follow')
  await page.waitForFunction(() => document.getElementById('source').value === 'follow')
  assert.equal(data.source, 'follow')
  await page.locator('#source').selectOption('canon')
  assert.equal(data.source, 'canon')
  await shot('atlas-light')
  await node.tap()
  await page.locator('#detail').waitFor()
  assert.equal(await page.locator('#name').textContent(), data.nodes[0].name)
  await checkInset()
  await shot('atlas-detail')
  await page.locator('#focus').tap()
  await page.locator('#overview').waitFor()
  await page.locator('#open').tap()
  await page.waitForTimeout(160)
  assert.equal(last?.kind, 'atlas')
  assert.ok(last.ref)
  await page.locator('#close').tap()
  await page.getByText('事件', { exact: true }).first().tap()
  await page.waitForSelector('[data-layer="events"][aria-pressed=true]')
  await page.locator('#mode').tap()
  assert.equal(await page.locator('#mode').textContent(), '2D')
  const before = await node.getAttribute('transform')
  const box = await page.locator('#chart').boundingBox()
  await page.mouse.move(box.x + 90, box.y + 90)
  await page.mouse.down()
  await page.mouse.move(box.x + 173, box.y + 125, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(100)
  assert.notEqual(await node.getAttribute('transform'), before)
  await page.evaluate(() => (document.documentElement.dataset.dshTheme = 'dark'))
  await shot('atlas-dark')
  await page.locator('#earlier').tap()
  await page.waitForFunction(
    (t) => document.getElementById('now').textContent === 'T' + (t - 1),
    data.through
  )
  await page.locator('[data-layer="all"]').tap()
  await page.waitForSelector('[data-layer="all"][aria-pressed=true]')
  await page.locator('#next').tap()
  await page.waitForFunction(() => document.getElementById('range').textContent.includes('23–'))
  await page.locator('#searchToggle').tap()
  await page.locator('#term').fill('沈澄')
  await page.locator('#search').tap()
  await page.locator('#overview').waitFor()
  assert.equal(data.query, '沈澄')
  await page.setViewportSize({ width: 320, height: 550 })
  await shot('atlas-small')
  await node.tap()
  await page.locator('#detail').waitFor()
  await checkInset()
  await page.locator('#close').tap()
  await page.locator('#fit').tap()
  await page.locator('#mode').tap()
  await page.locator('[data-layer="events"]').tap()
  await page.waitForSelector('[data-layer="events"][aria-pressed=true]')
  await page.setViewportSize({ width: 1030, height: 760 })
  await node.click()
  await page.locator('#detail').waitFor()
  await shot('atlas-large')
  assert.deepEqual(errors, [])
  console.log('PASS offline atlas, node drill-down, layout, rotation, time, paging and search', out)
} finally {
  await browser.close()
  db.close()
}
