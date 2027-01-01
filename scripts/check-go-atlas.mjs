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
import { blank } from '../dist/project/schema.js'

function harbour() {
  const p = blank('八港互市')
  const groups = ['渡船会', '观潮局', '雾港商行', '信鸽社', '引航处', '青礁学堂', '银湾码头', '灯塔守望队']
  const people = [
    '沈澄',
    '罗岚',
    '顾迟',
    '许川',
    '时宁',
    '小满',
    '温羽',
    '周星',
    '林岚',
    '江南',
    '林远',
    '叶舟',
    '容禾',
    '苏沐'
  ]
  p.entities = [
    ...groups.map((name, i) => ({ id: 'g' + i, name, kind: 'faction' })),
    ...people.map((name, i) => ({ id: 'p' + i, name, kind: 'character' }))
  ]
  p.relations = people.map((_, i) => ({
    id: 'job' + i,
    from: 'character:p' + i,
    to: 'faction:g' + (i % 8),
    label: '轮值',
    membership: true
  }))
  p.relations.push(
    { id: 'also', from: 'character:p0', to: 'faction:g1', label: '领航', membership: true },
    { id: 'trade', from: 'character:p1', to: 'faction:g0', label: '供应' },
    { id: 'check', from: 'character:p1', to: 'character:p0', label: '接应' }
  )
  return p
}

// The offline document gets the same init/patch model as DSH Go. Exercise
// navigation through the real host-side projector, without network or a model.
const out = process.env.WORLD_GO_CAPTURE || mkdtempSync(join(tmpdir(), 'world-go-atlas-'))
mkdirSync(out, { recursive: true })
const link = pathToFileURL(resolve('dist/go-atlas/index.html')).href
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const db = new Library(':memory:')
try {
  db.createBound('author', pact('雾港同盟'))
  const book = db.bound('author')
  const p = db.head(book).project
  p.entities = [
    { id: '沈澄', name: '沈澄', kind: 'character', summary: '本夜当值的渡船会代表。' },
    { id: 'keeper', name: '顾迟', kind: 'character' }
  ]
  p.relations = [{ id: 's', from: 'character:keeper', to: 'character:沈澄', label: '接应' }]
  p.passages[0].text += '雾越来越浓。'
  p.passages[0].version = 'new'
  const { request } = db.propose(book, 1, '补充守夜人', p)
  db.record(book, 'author', '面板送审', undefined, request)
  const page = await browser.newPage({
    viewport: { width: 390, height: 754 },
    screen: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (Linux; Android 15; wv) AppleWebKit/537.36 Mobile Safari/537.36',
    hasTouch: true,
    locale: 'zh-CN'
  })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
  page.on('request', (r) => {
    if (!r.url().startsWith('file:')) errors.push('network request unexpected')
  })
  let data, last
  const feed = new AtlasFeed((d) => (data = d))
  let session = 'author'
  feed.update(session, db)
  await page.exposeFunction('mapTap', (payload) => {
    last = feed.handle(desk(db, session), payload)
    return { data, update: !last?.kind && payload.op !== 'pause' }
  })
  await page.addInitScript((initial) => {
    let init, patch
    let down = -Infinity
    document.addEventListener('pointerdown', () => (down = performance.now()), true)
    window.dshCanvas = {
      ready() {
        init({ data: initial })
      },
      onInit(f) {
        init = f
      },
      onPatch(f) {
        patch = f
        window.fixturePatch = f
      },
      onQuiet(f) {
        f({ hidden: false })
      },
      async invoke(action, value) {
        if (performance.now() - down > 1500) throw Error('gesture-required')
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
  const node = page.locator('#chart g[data-node]').first()
  const checkInset = async () => {
    const box = await page.locator('#open').boundingBox()
    assert.ok(box && box.y + box.height + 20 <= page.viewportSize().height, 'keep gesture bar clear')
  }
  const selectSource = async (source) => {
    const labels = { follow: '跟随创作', canon: '正史', pending: '最新待审稿' }
    await page.locator('#source').tap()
    if (source === 'follow') await page.waitForTimeout(1650)
    await page.locator('#choices').getByRole('button', { name: labels[source], exact: true }).tap()
    await page.waitForFunction((value) => document.getElementById('source').value === value, source)
  }
  await node.waitFor()
  await selectSource('follow')
  assert.equal(data.source, 'follow')
  await selectSource('canon')
  assert.equal(data.source, 'canon')
  await shot('atlas-light')
  // A vertical gesture may grow the native WebView under the DSH Go bar.
  const size = await page.context().newCDPSession(page)
  const resizeHost = (height) =>
    size.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height,
      deviceScaleFactor: 1,
      mobile: false,
      screenWidth: 390,
      screenHeight: 844
    })
  await resizeHost(834)
  await page.waitForFunction(() => document.querySelector('main').getBoundingClientRect().top === 80)
  assert.equal((await page.locator('main').boundingBox()).height, 754)
  await resizeHost(520)
  await page.waitForFunction(() => document.querySelector('main').getBoundingClientRect().height === 520)
  await resizeHost(754)
  await page.waitForFunction(() => document.querySelector('main').getBoundingClientRect().height === 754)
  await size.detach()
  await page.setViewportSize({ width: 390, height: 754 })
  const bar = page.locator('#time')
  await bar.press('ArrowLeft')
  await page.locator('#latest[data-staged]').waitFor()
  assert.equal(data.at, 5)
  await page.locator('#latest').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T4')
  assert.equal(data.at, 4)
  await page.locator('#latest').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T5')
  const screenHeight = async () => (await page.locator('#chart').boundingBox()).height
  const compactHeight = await screenHeight()
  await page.locator('#expand').tap()
  await shot('atlas-enlarged')
  assert.ok((await screenHeight()) > compactHeight + 90)
  assert.equal(await page.locator('#clock').isVisible(), false)
  await page.locator('#reset').tap()
  await page.locator('#expand').tap()
  assert.equal(await screenHeight(), compactHeight)
  const cdp = await page.context().newCDPSession(page)
  const pinch = (type, span) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: span
        ? [
            { id: 1, x: 190 - span, y: 371 },
            { id: 2, x: 190 + span, y: 371 }
          ]
        : []
    })
  await pinch('touchStart', 42)
  for (const span of [47, 54, 63, 74]) await pinch('touchMove', span)
  await pinch('touchEnd')
  await page.waitForFunction(() => document.getElementById('fit').textContent.endsWith('%'))
  assert.equal(await page.locator('#detail').isVisible(), false)
  await page.locator('#fit').tap()
  await cdp.detach()
  const style = () => page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--flare').trim())
  assert.equal(await style(), '#fb5814')
  await page.locator('#theme').tap()
  assert.equal(await style(), '#51e4d4')
  await shot('atlas-night')
  await page.locator('#theme').tap()
  await page.locator('#earlier').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T4')
  await page.locator('#more').tap()
  await page.getByRole('button', { name: /^固定对照/ }).tap()
  await page.waitForSelector('#review:not([hidden])')
  await page.locator('#latest').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T5')
  assert.match(await page.locator('#against').textContent(), /固定 主线 v1 T4 · 2 项/)
  await shot('atlas-pinned')
  await page.locator('#compare').tap()
  await page.waitForTimeout(100)
  assert.equal(last?.pin?.at, 4)
  await page.locator('#more').tap()
  await page.getByRole('button', { name: /^取消固定对照/ }).tap()
  await page.waitForSelector('#review[hidden]', { state: 'attached' })
  await page.locator('#play').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T0')
  // The Go gesture expires while frames continue on the read subscription.
  for (let i = 0; i < 2; i++) {
    const next = data.nextAt
    await page.waitForTimeout(920)
    feed.update(session, db)
    await page.evaluate((data) => window.fixturePatch({ data }), data)
    assert.equal(await page.locator('#now').textContent(), 'T' + next)
    assert.equal(await page.locator('#play').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#error').isVisible(), false)
  }
  await page.locator('#play').tap()
  assert.equal(await page.locator('#play').getAttribute('aria-pressed'), 'false')
  await page.locator('#latest').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T5')
  await page.locator('[data-layer="groups"]').tap()
  await page.waitForSelector('#chart [data-box="faction"]')
  assert.equal(await page.locator('#chart [data-area="member"]').count(), 2)
  await shot('atlas-factions')
  await page.locator('#display').selectOption('types')
  await page.waitForSelector('#chart [data-box="character"]')
  await shot('atlas-types')
  await page.locator('#display').selectOption('overview')
  await page.locator('#directory .dwNetBranch').first().waitFor()
  assert.equal(await page.locator('#directory .dwNetBranch').count(), 2)
  assert.equal(await page.locator('#directory .dwBranchLabel[data-member=true]').count(), 2)
  await shot('atlas-overview')
  await page.locator('#scope').selectOption('character')
  await page.locator('.dwBranchTop button').filter({ hasText: '沈澄' }).tap()
  await page.locator('#detail').waitFor()
  assert.match(await page.locator('#name').textContent(), /沈澄/)
  await page.locator('#close').tap()
  await page.locator('#display').selectOption('matrix')
  const grid = page.getByRole('table', { name: '人物与势力交叉表' })
  await grid.waitFor()
  assert.equal(await grid.locator('td:empty').count(), 2)
  assert.equal(await grid.locator('td button[data-member=true]').count(), 2)
  assert.equal(await page.locator('#chart').isVisible(), false)
  await shot('atlas-matrix')
  await grid.locator('td button').first().tap()
  await page.locator('#detail').waitFor()
  await shot('atlas-matrix-picked')
  await page.locator('#open').tap()
  await page.waitForTimeout(80)
  assert.equal(last?.kind, 'connections')
  assert.match(last.pair, /faction:/)
  await page.locator('#close').tap()
  await page.locator('#labels').tap()
  assert.equal(await grid.locator('td button span').first().isVisible(), false)
  await page.setViewportSize({ width: 320, height: 550 })
  await shot('atlas-matrix-small')
  await page.setViewportSize({ width: 390, height: 754 })
  await page.locator('#more').tap()
  await page.getByRole('button', { name: '势力交叉表', exact: true }).tap()
  await page.waitForTimeout(100)
  assert.equal(last?.kind, 'connections')
  assert.equal(last.mode, 'matrix')
  await page.locator('[data-layer="relations"]').tap()
  await page.waitForSelector('[data-layer="relations"][aria-pressed=true]')
  await selectSource('pending')
  await page.locator('#review').waitFor()
  assert.match(await page.locator('#against').textContent(), /v1 · 2 项/)
  // The reviewer text updates immediately. The SVG is redrawn on the next frame.
  await page.locator('#chart .amended').first().waitFor({ state: 'attached' })
  assert.equal(await page.locator('#chart .amended').count(), 1)
  await shot('atlas-review')
  await page.locator('#earlier').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T4')
  await page.locator('#later').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T5')
  await shot('atlas-replay-end')
  assert.equal(await page.locator('#chart .edgeLabel').count(), 4)
  await page
    .locator('#chart [data-wire]')
    .filter({ hasText: /^接应$/ })
    .tap()
  await page.locator('#detail').waitFor()
  await shot('atlas-wire')
  await page.locator('#open').tap()
  await page.waitForTimeout(120)
  assert.equal(last?.kind, 'connections')
  assert.equal(last.origin.source.request, request)
  assert.ok(last.pair.includes('keeper'))
  await page.locator('#close').tap()
  await page.locator('#changes').tap()
  await page.waitForSelector('#changes[aria-pressed=true]')
  assert.equal(data.nodes.length, 2)
  await page.getByRole('button', { name: '顾迟，人物，新增' }).tap()
  await page.locator('#detail').waitFor()
  assert.match(await page.locator('#type').textContent(), /新增/)
  await checkInset()
  await shot('atlas-changes')
  await page.locator('#compare').tap()
  await page.waitForTimeout(150)
  assert.equal(last.kind, 'connections')
  assert.equal(last.origin.source.request, request)
  await page.locator('[data-layer="events"]').tap()
  await page.waitForSelector('[data-layer="events"][aria-pressed=true]')
  await page.locator('#changes').tap()
  await page.waitForSelector('#changes[aria-pressed=true]')
  assert.deepEqual(
    data.nodes.map((n) => n.mark),
    ['正文']
  )
  await page.locator('#compare').tap()
  await page.waitForTimeout(150)
  assert.equal(last.kind, 'movement')
  await selectSource('canon')
  await page.waitForSelector('#review[hidden]', { state: 'attached' })
  await page.waitForSelector('[data-layer="relations"][aria-pressed=true]')
  const beforeTap = last
  await node.tap()
  await page.locator('#detail').waitFor()
  await node.dispatchEvent('click', { detail: 0 })
  await page.waitForTimeout(60)
  assert.equal(last, beforeTap, 'an accessibility click after the same tap must not open a second sheet')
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
  const hub = page.locator('#chart [data-part="hub"]')
  await hub.waitFor()
  assert.match(await hub.textContent(), /沈澄放下救生筏/)
  await shot('atlas-local')
  await page.locator('#chart [data-part="satellite"]').filter({ hasText: '消息来源' }).tap()
  await page.waitForFunction(() =>
    document.querySelector('[data-part=hub]')?.textContent.includes('滩头升起求救旗')
  )
  await shot('atlas-cause')
  await page.locator('#earlier').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T4')
  assert.match(await hub.textContent(), /滩头升起求救旗/)
  await page.locator('#latest').tap()
  await page.waitForFunction(() => document.getElementById('now').textContent === 'T5')
  assert.match(await hub.textContent(), /滩头升起求救旗/)
  await page.locator('[aria-label="下个事件"]').tap()
  await page.waitForFunction(() =>
    document.querySelector('[data-part=hub]')?.textContent.includes('沈澄放下救生筏')
  )
  assert.match(await hub.textContent(), /沈澄放下救生筏/)
  await page.locator('#display').selectOption('graph')
  await page.waitForSelector('#stage[data-view=graph]')
  await shot('atlas-event-map')
  const names = await page.locator('#chart .nodeLabel').allTextContents()
  for (const item of ['海图', '快艇', '灯油']) assert.ok(names.includes('持有·' + item))
  await page.locator('#display').selectOption('dial')
  await hub.waitFor()
  await page.locator('#mode').tap()
  assert.equal(await page.locator('#mode').textContent(), '2D')
  await shot('atlas-orbit')
  assert.ok(
    await page.locator('#stars').evaluate(
      (el) =>
        el.width > 0 &&
        el
          .getContext('2d')
          .getImageData(0, 0, el.width, el.height)
          .data.some((v) => v > 0)
    )
  )
  await page.locator('#theme').tap()
  await shot('atlas-orbit-night')
  const initialBearing = await page.locator('#bearing').textContent()
  await page.getByRole('button', { name: '降低星图仰角' }).tap()
  await page.waitForFunction(
    (initial) => document.getElementById('bearing').textContent !== initial,
    initialBearing
  )
  await page.getByRole('button', { name: '抬高星图仰角' }).tap()
  await page.waitForFunction(
    (initial) => document.getElementById('bearing').textContent === initial,
    initialBearing
  )
  assert.match(
    await page
      .locator('#chart .skyLabel')
      .allTextContents()
      .then((rows) => rows.join(' ')),
    /沈澄放下救生筏/
  )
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
  await page.getByRole('button', { name: '全景目录' }).tap()
  await page.locator('#choices button').filter({ hasText: '第1页' }).tap()
  await page.waitForFunction(() => document.getElementById('range').textContent.includes('1–22'))
  assert.equal(data.offset, 0)
  await page.locator('#searchToggle').tap()
  await page.locator('#term').fill('沈澄')
  // The software keyboard can submit without a new native touch.
  await page.waitForTimeout(1600)
  await page.locator('#term').press('Enter')
  await page.getByText('请点「查找」查看结果').waitFor()
  assert.equal(await page.locator('#term').inputValue(), '沈澄')
  assert.equal(data.query, '')
  await page.locator('#search').tap()
  await page.locator('#overview').waitFor()
  assert.equal(data.query, '沈澄')
  await page.setViewportSize({ width: 320, height: 550 })
  await shot('atlas-small')
  await page.locator('#expand').tap()
  await shot('atlas-small-enlarged')
  await page.locator('#expand').tap()
  await node.tap()
  await page.locator('#detail').waitFor()
  await checkInset()
  await page.locator('#close').tap()
  await page.locator('#fit').tap()
  await page.locator('#mode').tap()
  await shot('atlas-search')
  const first = await node.boundingBox()
  const viewport = await page.locator('#chart').boundingBox()
  assert.ok(first.y >= viewport.y && first.y + first.height <= viewport.y + viewport.height)
  await node.tap()
  await page.locator('#detail').waitFor()
  await checkInset()
  await page.locator('#close').tap()
  await page.locator('#fit').tap()
  await shot('atlas-fit')
  const diagram = await page.locator('#chart > g').boundingBox()
  assert.ok(diagram.width <= viewport.width + 1 && diagram.height <= viewport.height + 1)
  await page.locator('[data-layer="events"]').tap()
  await page.waitForSelector('[data-layer="events"][aria-pressed=true]')
  await page.setViewportSize({ width: 780, height: 360 })
  await shot('atlas-landscape')
  await page.locator('#expand').tap()
  await shot('atlas-landscape-immersive')
  await hub.tap()
  await page.locator('#detail').waitFor()
  await shot('atlas-landscape-focus')
  await checkInset()
  await page.locator('#close').tap()
  await page.locator('#expand').tap()
  await page.setViewportSize({ width: 1030, height: 760 })
  await node.click()
  await page.locator('#detail').waitFor()
  await shot('atlas-large')
  await page.locator('#close').tap()
  const base = db.head(book)
  const [direct] = db.publishLines('author', book, [
    { name: '直说', origin: { kind: 'fork', parents: [base.request] }, project: base.project }
  ])
  const parents = [base.request, db.head(direct).request]
  const future = (id) => ({
    ...base.project,
    horizon: 6,
    actions: [...base.project.actions, { id, at: 6, fragment: {
      title: id === 'visit' ? '跨线来访' : '收到一封信',
      detail: '码头上，灯亮了。',
      track: '港口'
    } }]
  })
  db.publishLines('author', book, [
    {
      name: '试探之后',
      origin: { kind: 'parallel', parents: parents.slice(0, 1), event: 'note' },
      project: future('note')
    },
    {
      name: '直说之后',
      origin: { kind: 'parallel', parents: parents.slice(1), event: 'note' },
      project: future('note')
    },
    { name: '两封情书', origin: { kind: 'meeting', parents, event: 'visit' }, project: future('visit') }
  ])
  await page.locator('[data-layer="lines"]').tap()
  await page.waitForSelector('#stage[data-view=lines]')
  assert.equal(await page.locator('#clock').isVisible(), false)
  const ruler = page.locator('#ruler')
  await ruler.waitFor()
  assert.ok((await ruler.locator('.dwMoment').count()) >= 4)
  assert.match(await ruler.innerText(), /▣/)
  await shot('atlas-ruler')
  assert.equal(await page.locator('#chart [data-joint]').count(), 1)
  const meeting = page.locator('#chart .dwPoint').filter({ hasText: '两封情书' })
  await meeting.tap()
  await page.locator('#detail').waitFor()
  await page.waitForFunction(
    () =>
      document.getElementById('ruler').getAttribute('aria-label')?.includes('两封情书') &&
      document.querySelector('#ruler .dwMoment') &&
      document.querySelector('#chart [data-rail]')
  )
  assert.equal(await page.locator('#contacts button').count(), 2)
  assert.equal(await page.locator('#chart [data-rail]').count(), 3)
  await shot('atlas-lines-night')
  await page.setViewportSize({ width: 390, height: 754 })
  await page.locator('#theme').tap()
  await shot('atlas-lines')
  await checkInset()
  assert.equal(
    await page.locator('#chart').evaluate((el) => {
      const box = el.getBoundingClientRect()
      return Array.from(el.querySelectorAll('.dwPoint text')).every((text) => {
        const r = text.getBoundingClientRect()
        return r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom
      })
    }),
    true,
    'all five worldline names and editions fit beside the opened inspector'
  )
  await page.setViewportSize({ width: 320, height: 550 })
  await page.locator('#fit').tap()
  const fitWidth = async () => page.locator('#chart > g').evaluate((el) => el.getCTM().a)
  await shot('atlas-lines-small')
  const beforeClose = await fitWidth()
  await page.locator('#close').tap()
  await meeting.tap()
  await page.locator('#detail').waitFor()
  await shot('atlas-lines-reopened')
  assert.equal(await fitWidth(), beforeClose)
  await page.locator('#locate').tap()
  await shot('atlas-lines-located')
  assert.equal(await fitWidth(), 1)
  assert.ok(
    await meeting.evaluate((el) => {
      const box = el.closest('svg').getBoundingClientRect()
      const card = el.querySelector('text').getBoundingClientRect()
      return (
        card.left >= box.left && card.right <= box.right && card.top >= box.top && card.bottom <= box.bottom
      )
    })
  )
  await page.locator('#fit').tap()
  await page.setViewportSize({ width: 390, height: 754 })
  await page.locator('#contacts button').filter({ hasText: '直说' }).tap()
  await page.waitForFunction(() => document.getElementById('name').textContent.startsWith('直说 v'))
  await page.waitForFunction(
    () =>
      document.getElementById('ruler').getAttribute('aria-label')?.includes('直说 v') &&
      document.querySelector('#ruler .dwMoment')
  )
  await page.locator('#open').tap()
  assert.equal(last.kind, 'version')
  assert.equal(last.source, parents[1])
  await page.locator('#focus').tap()
  await page.waitForSelector('[data-layer=relations][aria-pressed=true]')
  assert.equal(await page.locator('#version').textContent(), '直说 · v1 · 只读')
  await page.locator('[data-layer="lines"]').tap()
  await ruler.waitFor()
  await ruler.locator('.dwMoment').filter({ hasText: 'T4' }).tap()
  await page.waitForSelector('[data-layer=relations][aria-pressed=true]')
  assert.equal(data.at, 4)
  assert.equal(data.pinned, true)
  assert.equal(data.branch, '直说')
  assert.ok(await ruler.isHidden())
  await page.locator('[data-layer="lines"]').tap()
  await page.getByRole('button', { name: '剧情谱系' }).tap()
  const stops = page.locator('#choices')
  assert.match(await stops.innerText(), /分歧/)
  assert.match(await stops.innerText(), /交汇/)
  await shot('atlas-line-turns')
  await stops.locator('button').filter({ hasText: '两封情书' }).first().tap()
  await page.waitForSelector('[data-layer=events][aria-pressed=true]')
  assert.equal(data.branch, '两封情书')
  assert.equal(data.readOnly, true)
  assert.equal(db.bound('author'), book)
  db.createBound('harbour', harbour())
  session = 'harbour'
  feed.update(session, db)
  await page.evaluate((data) => window.fixturePatch({ data }), data)
  await page.waitForSelector('#stage[data-view="factions"]')
  await shot('atlas-dense')
  const stepDown = page.getByRole('button', { name: '图谱向下翻' })
  assert.ok(await page.getByRole('button', { name: '图谱向上翻' }).isDisabled())
  await stepDown.tap()
  await page.waitForFunction(() => document.querySelector('#pan button:last-child').disabled)
  await shot('atlas-dense-lower')
  await page.getByRole('button', { name: '图谱向上翻' }).tap()
  await page.waitForFunction(() => document.querySelector('#pan button:first-child').disabled)
  assert.equal(await page.locator('#clock').isVisible(), false)
  const top = await page.locator('#chart').boundingBox()
  assert.ok((await page.locator('#chart [data-box=faction]').first().boundingBox()).y >= top.y)
  await page.locator('#fit').tap()
  await shot('atlas-dense-all')
  await page.locator('#display').selectOption('matrix')
  await grid.waitFor()
  await page.locator('#labels').tap()
  assert.equal(await grid.locator('tbody tr').count(), 14)
  assert.equal(await grid.locator('td button[data-member=true]').count(), 15)
  assert.equal(await grid.locator('td button[data-member=false]').count(), 1)
  await shot('atlas-harbour')
  const sticky = async () =>
    page.locator('#directory').evaluate((port) => {
      const header = port.querySelector('thead th').getBoundingClientRect()
      return [header.x, header.y]
    })
  const pos = await sticky()
  await page.getByRole('button', { name: '表格向下翻' }).tap()
  assert.ok(await page.locator('#directory').evaluate((port) => port.scrollTop > 0))
  assert.deepEqual(await sticky(), pos)
  await page.getByRole('button', { name: '表格向上翻' }).tap()
  const shifted = await page.locator('#directory').evaluate((port) => {
    port.scrollBy(150, 120)
    return [port.scrollLeft, port.scrollTop]
  })
  assert.ok(shifted.every((n) => n > 0))
  assert.deepEqual(await sticky(), pos)
  await shot('atlas-harbour-scroll')
  await page.locator('#scope').selectOption('shared')
  assert.equal(await grid.locator('tbody tr').count(), 2)
  await page.locator('#scope').selectOption('multiple')
  assert.equal(await grid.locator('tbody tr').count(), 1)
  assert.match(await grid.locator('tbody').innerText(), /沈澄/)
  await page.locator('#display').selectOption('overview')
  await page.locator('#scope').selectOption('shared')
  await shot('atlas-shared')
  await page.locator('#scope').selectOption('multiple')
  assert.equal(await page.locator('.dwNetBranch').count(), 1)
  assert.equal(await page.locator('.dwBranchLabel').count(), 2)
  const subset = async (id, name) => {
    await page.locator('#more').tap()
    await page.getByRole('button', { name: /^筛选关系/ }).tap()
    const label = {
      people: '人物间',
      'kind:contact': '人物与势力往来',
      'kind:location': '地点联系',
      'kind:member': '明确隶属'
    }[id]
    if (id === 'people') {
      await shot('atlas-filter')
      await page.getByRole('button', { name: '菜单向下翻' }).tap()
      assert.ok(await page.locator('#menu').evaluate((port) => port.scrollTop > 0))
      await page.getByRole('button', { name: '菜单向上翻' }).tap()
      await page.waitForTimeout(1600)
    }
    await page.locator('#choices').getByRole('button', { name: label, exact: true }).tap()
    await page.waitForFunction((name) => document.getElementById('range').textContent.includes(name), name)
  }
  await subset('people', '人物间')
  assert.deepEqual(data.nodes.map((n) => n.name).sort(), ['罗岚', '沈澄'].sort())
  await shot('atlas-pair')
  await subset('kind:contact', '人物与势力')
  assert.equal(data.edges.length, 1)
  assert.equal(data.edges[0].label, '供应')
  await subset('kind:location', '地点联系')
  assert.equal(data.nodes.length, 0)
  assert.ok(await page.locator('#more').isEnabled())
  await subset('kind:member', '明确隶属')
  assert.equal(data.edges.length, 15)
  await page.locator('#overview').tap()
  await page.locator('#overview').waitFor({ state: 'hidden' })
  assert.equal(data.subset, undefined)
  assert.equal(data.edges.length, 17)
  assert.deepEqual(errors, [])
  console.log(
    'PASS offline atlas, node drill-down, layout, rotation, time, paging, search, worldlines and faction matrices',
    out
  )
} finally {
  await browser.close()
  db.close()
}
