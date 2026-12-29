import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { Library } from '../dist/project/store.js'
import { DeskFeed } from '../dist/dsh/go/canvasDesk.js'
import { desk } from '../dist/dsh/go/desk.js'
import { pact } from '../dist/sample/pact.js'

// Use an isolated origin and Go's no-form, no-network sandbox. Only the three
// bundled resources and the injected canvas API are available to the page.
const origin = 'http://127.0.0.1:43713/'
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const db = new Library(':memory:')
try {
  db.createBound('author', pact('雾港同盟'))
  const book = db.bound('author')
  const p = db.head(book).project
  p.entities = [{ id: 'keeper', kind: 'character', name: '顾迟', summary: '守在渡口' }]
  p.passages[0].text = '<b>第一节</b>\n' + '潮水退去。'.repeat(340)
  p.passages[0].version = 'new'
  const { request } = db.propose(book, 1, '修改档案 · 顾迟', p)
  db.record(book, 'author', '面板送审', undefined, request)
  db.decide(request, true)
  const revised = db.head(book).project
  revised.entities[0].summary = '拿起旗子'
  const next = db.propose(book, 2, '修改档案 · 顾迟', revised)
  db.record(book, 'author', '面板送审', undefined, next.request)
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    locale: 'zh-CN',
    viewport: { width: 360, height: 720 }
  })
  page.setDefaultTimeout(4200)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const assets = new Map([
    ['index.html', 'text/html'],
    ['desk.css', 'text/css'],
    ['desk.js', 'application/javascript']
  ])
  await page.route('**/*', (route) => {
    const name = route.request().url().slice(origin.length)
    if (!route.request().url().startsWith(origin) || !assets.has(name)) {
      errors.push('unexpected resource: ' + name)
      return route.abort()
    }
    return route.fulfill({
      contentType: assets.get(name) + '; charset=utf-8',
      headers: {
        'content-security-policy':
          'sandbox allow-scripts; default-src ' +
          origin +
          "; connect-src 'none'; form-action 'none'; style-src " +
          origin +
          " 'unsafe-inline'"
      },
      body: readFileSync('dist/go-desk/' + name)
    })
  })
  let data, last
  const feed = new DeskFeed((frame) => {
    data = frame
  })
  feed.update(desk(db, 'author'))
  await page.exposeFunction('activateDesk', (id, payload) => {
    const prior = data
    last =
      id === 'explore' ? feed.explore(desk(db, 'author'), payload) : feed.handle(desk(db, 'author'), payload)
    return prior === data ? null : data
  })
  await page.addInitScript((initial) => {
    let init,
      patch,
      down = -Infinity
    document.addEventListener(
      'pointerdown',
      () => {
        down = performance.now()
      },
      true
    )
    window.dshCanvas = {
      onQuiet(fn) {
        fn({ hidden: false })
      },
      onInit(fn) {
        init = fn
      },
      onPatch(fn) {
        patch = fn
        window.nextDeskFrame = fn
      },
      ready() {
        init({ data: initial })
      },
      async invoke(id, payload) {
        if (!['activate', 'explore'].includes(id) || performance.now() - down > 1500)
          throw Error('gesture-required')
        const update = await window.activateDesk(id, payload)
        if (update) patch({ data: update })
      }
    }
  }, data)
  await page.goto(origin + 'index.html')
  const click = async (name) => {
    await page.getByRole('button', { name, exact: typeof name === 'string' }).tap()
    await page.waitForFunction(() => !document.querySelector('[aria-busy=true]'))
    assert.deepEqual(errors, [])
  }
  const fits = async () => {
    const issues = await page.evaluate(() => {
      const main = document.querySelector('main')
      const problems = []
      if (main.scrollWidth > main.clientWidth + 1 || document.body.scrollWidth > innerWidth + 1)
        problems.push('overflow')
      for (const el of document.querySelectorAll('button,summary')) {
        const r = el.getBoundingClientRect()
        if (!r.width) continue
        // The touch extension is two pixels wider than the visible key.
        if (r.x < -1 || r.right > innerWidth + 1 || r.height < 27 || el.scrollWidth > el.clientWidth + 2)
          problems.push(el.textContent)
      }
      return problems
    })
    assert.deepEqual(issues, [])
  }
  for (const [width, height] of [
    [320, 631],
    [360, 720],
    [411, 834],
    [740, 320],
    [768, 900]
  ]) {
    await page.setViewportSize({ width, height })
    await fits()
    const metrics = await page.evaluate(() => ({
      buttons: [...document.querySelectorAll('.bar button')].map((b) => b.offsetHeight),
      stations: [...document.querySelectorAll('.station')].map((b) => b.offsetHeight),
      overflow: document.querySelector('main').scrollHeight - document.querySelector('main').clientHeight
    }))
    assert.ok(metrics.buttons.length >= 10 && metrics.buttons.every((h) => h >= 28 && h <= 34))
    assert.equal(metrics.stations.length, 4)
    assert.ok(metrics.stations.every((h) => h <= 62))
    if (height >= 631) assert.ok(metrics.overflow < 2, JSON.stringify({ width, ...metrics }))
  }
  console.log('PASS compact toolbars and station layout on phones, landscape and tablet')
  await page.setViewportSize({ width: 320, height: 631 })
  await click('切换深色')
  assert.equal(await page.locator('html').getAttribute('data-mode'), 'night')
  await click('探索')
  await page.getByText('按名字、别名或类别搜索').tap()
  await page.getByRole('searchbox').fill('keeper')
  await page.setViewportSize({ width: 320, height: 308 })
  await page.waitForFunction(() => {
    const search = document.querySelector('.search').getBoundingClientRect()
    const port = document.getElementById('body').getBoundingClientRect()
    return search.top >= port.top && search.bottom <= port.bottom
  })
  await click('搜索档案')
  await page.setViewportSize({ width: 320, height: 631 })
  await click(/顾迟.*守在渡口/)
  await click('返回')
  await page.getByText('修改筛选条件').tap()
  assert.equal(await page.getByRole('searchbox').inputValue(), 'keeper')
  await click('清除筛选')
  await click('索引')
  await click('末页')
  await click('首页')
  assert.equal(await page.getByText(/1 – 8\s+共/).count(), 1)
  await page.getByRole('searchbox').fill('世界线')
  await click('查找功能')
  await click(/世界线与版本/)
  assert.equal(data.kind, 'lines')
  await click('返回')
  assert.equal(await page.getByRole('searchbox').inputValue(), '世界线')
  await fits()
  console.log('PASS sandboxed tap search, index, theme and back navigation')
  await click('手稿')
  await click('从头阅读')
  assert.match(await page.locator('.prose').innerText(), /^<b>第一节<\/b>/)
  assert.equal(await page.locator('.prose b').count(), 0)
  await click('创作台向下翻')
  assert.ok(await page.locator('#body').evaluate((main) => main.scrollTop > 0))
  await click('下一页')
  await click('下一节')
  await click('引用到对话')
  assert.match(last.insert, /world_read/)
  await page.getByText('修改、选段与伏笔').tap()
  await click('修改段落')
  assert.equal(last.kind, 'manuscript')
  await click(/^审阅\s*1$/)
  await fits()
  await click('采纳本稿')
  assert.equal(last.kind, 'confirm')
  assert.equal(db.currentRevision(book), 2)
  assert.equal(db.submissions(book, 'author').length, 1)
  await click('概览')
  await click(/关系图谱.*人物与势力/)
  assert.equal(data.map.layer, 'relations')
  const first = data.map.ticket
  await click('搜索图谱')
  await page.locator('#term').fill('顾迟')
  await click('查找')
  await page.waitForFunction(
    () => document.querySelector('#term').value === '顾迟' && document.querySelector('#searchbar').hidden
  )
  assert.notEqual(data.map.ticket, first)
  assert.equal(data.map.query, '顾迟')
  await click('返回创作台')
  assert.equal(data.kind, 'home')
  await fits()
  await page.evaluate(() => window.nextDeskFrame({ data: null }))
  assert.doesNotMatch(await page.locator('body').innerText(), /雾港同盟|顾迟/)
  assert.deepEqual(errors, [])
  console.log('PASS literal prose, paging, quote and native handoffs, clear on detach')
} finally {
  db.close()
  await browser.close()
}
