// Regression checks on an isolated in-memory library.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright-core'
import { serve } from '../dist/project/http.js'
import { harbor, edition } from '../dist/sample/harbor.js'
import { advance, readWork } from '../dist/engine/index.js'

const scenario = harbor(true)
const work = edition(scenario, true)
const log = advance(scenario, 8)
for (const cut of [2, 3, 4]) {
  const { disclosed, promises } = readWork(work, log, cut)
  console.log({ cut, disclosed, clue: promises[0].state })
}
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const server = serve(':memory:').listen(0, '127.0.0.1')
try {
  await once(server, 'listening')
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.goto('http://127.0.0.1:' + server.address().port)
  await click('新建世界')
  await page.getByLabel('世界名称').fill('潮汐来信')
  await page.getByLabel('起点').selectOption('harbor')
  await click('开始创作')
  await page.locator('article').first().waitFor()
  console.log('Chrome', browser.version())
  for (const [width, height] of [
    [1360, 900],
    [390, 844],
    [320, 640]
  ]) {
    await page.setViewportSize({ width, height })
    const metrics = await page.evaluate(() => {
      const prose = [...document.querySelectorAll('article .prose')]
      const top = prose[0].getBoundingClientRect().top + scrollY
      return {
        firstTextY: Math.round(top),
        completePassages: prose.filter((p) => p.getBoundingClientRect().bottom + scrollY <= innerHeight)
          .length,
        buttonsBeforeText: [...document.querySelectorAll('button')].filter(
          (b) => b.getClientRects().length && b.getBoundingClientRect().top + scrollY < top
        ).length,
        overflow: document.documentElement.scrollWidth - innerWidth
      }
    })
    console.log(width, height, metrics)
    assert.equal(metrics.overflow, 0)
    assert(metrics.firstTextY <= (width > 1000 ? 200 : 240))
  }
  await page.setViewportSize({ width: 1360, height: 900 })
  const draft = () =>
    page.evaluate(() => localStorage.getItem('world-draft-' + localStorage.getItem('last-world')))
  const initial = await draft()
  await click('试演')
  await page.getByLabel('试演条件').selectOption({ label: 'T3 落索封港 · 航道 封港 → 开放' })
  await page
    .locator('dialog')
    .getByText(/2 段失去依据/)
    .waitFor()
  await page.locator('dialog').getByText('待复核', { exact: true }).waitFor()
  await click('放弃试演')
  assert.equal(await draft(), initial)
  await click('世界')
  await click('按段序查看')
  await page.getByText('尚未入稿', { exact: true }).waitFor()
  await click('回到时间线')
  const inspect = () =>
    page.evaluate(() => ({
      time: document.querySelector('input[type=range]').value,
      search: document.querySelector('main input[placeholder]').value,
      viewer: document.querySelector('main select').selectedOptions[0].textContent,
      selected: document.querySelector('table button.active')?.textContent
    }))
  await page.getByLabel('世界时间').fill('6')
  await page.getByPlaceholder('搜索事件、人物或故事线').fill('寻父')
  await page.locator('table button', { hasText: '发现信封' }).click()
  const expected = await inspect()
  await click('转藏灯塔')
  assert.equal((await inspect()).selected, '转藏灯塔')
  await click('返回追溯起点')
  assert.deepEqual(await inspect(), expected)
  await click('查看原文')
  await click('世界')
  assert.deepEqual(await inspect(), expected)
  await page.locator('main select').first().selectOption('沈澄')
  await click('伏笔')
  await click('世界')
  assert.equal((await inspect()).viewer, '沈澄 所知')
  await click('写作')
  const paragraph = page.getByLabel('第 3 段正文')
  await paragraph.focus()
  await page.getByText('可回收', { exact: true }).waitFor()
  await click('人物所知')
  assert.doesNotMatch((await page.locator('.inspector p').allTextContents()).join(''), /转藏灯塔|陆七/)
  await click('作者幕后')
  await page.getByText('T5 · 转藏灯塔', { exact: true }).waitFor()
  await click('读到这里')
  await paragraph.focus()
  await paragraph.evaluate((t) => t.setSelectionRange(0, 4))
  await click('选句作证')
  await page.getByLabel('关联伏笔').selectOption('0')
  await click('应用到草稿')
  await click('世界')
  await click('伏笔')
  await click('复核')
  await click('应用到草稿')
  await click('写作')
  await page.getByText('证据 2 · 傍晚换油', { exact: true }).waitFor()
  await paragraph.press('Control+End')
  await paragraph.press('Enter')
  await page.keyboard.insertText('信纸的边缘泛着潮气。')
  await page.reload()
  const added = page.getByLabel('第 4 段正文')
  await added.waitFor()
  assert.equal(await added.inputValue(), '信纸的边缘泛着潮气。')
  await click('试演')
  await page.getByLabel('试演条件').selectOption({ label: 'T3 落索封港 · 航道 封港 → 开放' })
  await click('应用到本机草稿')
  await click('提交审核')
  await click('保存提案')
  await page.getByText(/2 段失去依据，/).waitFor()
  assert.equal(await page.getByRole('button', { name: '采纳此版本' }).count(), 0)
  await click('拒绝提案')
  const actions = Array.from({ length: 30 }, (_, i) => ({
    id: 'a' + i,
    at: i,
    after: i === 29 ? ['a0'] : [],
    fragment: { track: ['信使', '旅人', '侍卫'][i % 3], title: '驿站' + i, detail: '行程记录' }
  }))
  const passages = Array.from({ length: 300 }, (_, i) => ({
    id: 'p' + i,
    event: 'a' + Math.floor(i / 10),
    chapter: '第' + (Math.floor(i / 10) + 1) + '章',
    version: '1',
    reveals: [],
    text: '经过里程碑' + i + '。' + '目送马车驶进夜色。'.repeat(15)
  }))
  await page.getByText('项目', { exact: true }).click()
  const chooser = page.waitForEvent('filechooser')
  await click('导入 JSON')
  await (
    await chooser
  ).setFiles({
    name: 'long.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        world: '夜行',
        branch: '主线',
        domains: {},
        actions,
        passages,
        horizon: 29,
        goals: [],
        rules: [],
        promises: []
      })
    )
  })
  await page.getByLabel('第 300 段正文').waitFor()
  await page.getByText('查找', { exact: true }).click()
  await page.getByLabel('查找章节或原句').fill('里程碑297')
  await page.locator('.find button').click()
  const selection = () =>
    page.evaluate(() => {
      const t = document.activeElement
      return t.value?.slice(t.selectionStart, t.selectionEnd)
    })
  assert.equal(await selection(), '里程碑297')
  await page.reload()
  await page.getByLabel('第 298 段正文').waitFor()
  assert.equal(await selection(), '里程碑297')
  await click('世界')
  await click('更早')
  await click('更晚')
  await page.locator('table button', { hasText: '驿站29' }).click()
  await click('驿站0')
  assert.equal((await inspect()).selected, '驿站0')
  await click('返回追溯起点')
  assert.equal((await inspect()).selected, '驿站29')
  console.log('Graph, character, inline editing, preview and 30 chapter navigation passed')
} finally {
  await browser.close()
  server.close()
}
