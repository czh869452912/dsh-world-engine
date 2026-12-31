import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1360, height: 920 } })
page.setDefaultTimeout(5000)
const errors = []
const requests = []
page.on('console', (message) => {
  if (['error', 'warning'].includes(message.type())) errors.push(message.text())
})
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (r) => {
  if (!r.url().startsWith('file:')) requests.push(r.url().split(':')[0])
})
const byId = (id) => page.locator('#' + id)
const radio = (n) => page.locator('.marks label').nth(n)
const shot = async (name) => {
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  if (process.env.WORLD_QA_DIR)
    await page.screenshot({ path: join(process.env.WORLD_QA_DIR, 'reader-' + name + '.png'), fullPage: true })
}
async function save(button) {
  const download = page.waitForEvent('download')
  await byId(button).click()
  return JSON.parse(await readFile(await (await download).path(), 'utf8'))
}
const upload = (content) =>
  byId('file').setInputFiles({
    name: 'book.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(content))
  })
try {
  const url = new URL('../docs/progress/storytelling-reader.html', import.meta.url).href
  await page.goto(url)
  assert.equal(page.url(), url)
  assert.equal(await page.title(), '渡口 · 匿名试读')
  const book = await save('example')
  assert.equal(book.cases.length, 6)
  assert.equal(await page.locator('.page').count(), 2)
  assert.equal(await byId('reveal').isVisible(), false)
  assert.equal(await page.locator('vite-error-overlay, nextjs-portal').count(), 0)
  await shot('wide')
  const line = page.locator('.paragraph').first()
  await line.click()
  assert.equal(await line.getAttribute('aria-pressed'), 'true')
  await byId('note').fill('记住这里的语气')
  const left = page.getByRole('group', { name: '甲稿', exact: true })
  const right = page.getByRole('group', { name: '乙稿', exact: true })
  await page.locator('#ratings summary').click()
  await left.getByLabel('口吻').selectOption('自然')
  await left.getByLabel('实际改稿').fill('0')
  await right.getByLabel('接续').selectOption('有断点')
  await right.getByLabel('信息披露').selectOption('难判断')
  await right.getByLabel('实际改稿').fill('-1')
  await radio(0).click()
  await byId('next').click()
  assert.equal(await byId('title').innerText(), book.cases[0].title)
  await right.getByLabel('实际改稿').fill('15')
  await shot('review')
  await byId('next').click()
  assert.equal(await left.getByLabel('口吻').inputValue(), '')
  await byId('previous').click()
  assert.equal(await left.getByLabel('口吻').inputValue(), '自然')
  assert.equal(await right.getByLabel('实际改稿').inputValue(), '15')
  assert.equal(await byId('note').inputValue(), '记住这里的语气')
  assert.equal(await line.getAttribute('aria-pressed'), 'true')
  await upload({ cases: [] })
  await byId('error').waitFor()
  assert.equal(await byId('note').inputValue(), '记住这里的语气')
  await page.setViewportSize({ width: 375, height: 820 })
  const actual = []
  for (let i = 0; i < book.cases.length; i++) {
    const c = book.cases[i]
    const visible = await page.locator('body').innerText()
    for (const version of c.versions) assert.equal(visible.includes(version.label), false)
    const first = await line.innerText()
    const index = c.versions.findIndex((v) => v.text[0] === first)
    assert.notEqual(index, -1)
    actual.push(c.versions[index].label)
    if (i === 1) await shot('narrow')
    await radio(i % 4).click()
    if (i < book.cases.length - 1) await byId('next').click()
  }
  await byId('reveal').click()
  assert.match(await byId('list').innerText(), /改稿 0 秒/)
  const result = await save('export')
  assert.ok(result.sample)
  assert.deepEqual(
    result.responses.map((r) => r.versions[0]),
    actual
  )
  assert.deepEqual(result.responses[0].markedParagraphs, [[1], []])
  assert.deepEqual(result.responses[0].ratings, [
    { voice: '自然', flow: null, disclosure: null, editSeconds: 0 },
    { voice: null, flow: '有断点', disclosure: '难判断', editSeconds: 15 }
  ])
  assert.ok(result.responses[1].ratings.every((r) => Object.values(r).every((x) => x === null)))
  assert.equal(result.responses[0].note, '记住这里的语气')
  assert.equal(result.responses[2].preferred, null)
  assert.equal(JSON.stringify(result).includes(book.cases[0].versions[0].text[0]), false)
  const custom = { id: 'new', cases: [structuredClone(book.cases[0])] }
  custom.cases[0].title = '外部试读稿'
  custom.cases[0].versions[0].text = ['<img src="invalid" onerror="alert(1)">']
  page.once('dialog', (d) => d.accept())
  await upload(custom)
  await page.getByText('外部试读稿', { exact: true }).waitFor()
  assert.equal(await page.locator('img').count(), 0)
  assert.match(await byId('pair').innerText(), /<img src=/)
  assert.equal(await byId('note').inputValue(), '')
  await radio(3).click()
  await byId('reveal').click()
  const imported = await save('export')
  assert.equal(imported.sample, false)
  assert.equal(imported.responses.length, 1)
  assert.equal(imported.responses[0].preference, '都不想读')
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  console.log(
    'Reader passed: six hidden pairs, narrow layout, notes, import, reveal and text-free score export'
  )
} finally {
  await browser.close()
}
