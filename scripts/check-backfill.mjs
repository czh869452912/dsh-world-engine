import assert from 'node:assert/strict'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'
import {
  sceneAt,
  cast,
  checks,
  advanceTo,
  adapt,
  backfillAt,
  backfillText,
  backfillPrompt
} from './fixture-progression.mjs'

// One chapter. Creation ids run backwards after the insertion, each
// first paragraph is uncited, and paragraph 31 is the original opening.
export function seedBackfill(file) {
  const db = new Library(file)
  try {
    const ops = [1, 2, 3, 4, 5, 6].map((n) => {
      const scene = sceneAt(n)
      scene.attempt.at = backfillAt(n)
      return scene
    })
    ops.push(advanceTo(backfillAt(6)))
    for (const n of [4, 5, 6]) {
      const [plan, prose] = adapt(n)
      const unit = 'scene-' + (n - 3)
      ops.push(
        { ...plan, unit, at: backfillAt(n) },
        { ...prose, unit, ...backfillText(n, prose.paragraphs[0]) }
      )
    }
    const view = applyBatch({ ...blank('寄存处的旧稿'), entities: cast }, ops, 'existing')
    db.createBound('seed', view.project)
  } finally {
    db.close()
  }
}

export async function checkBackfill(page, file) {
  const db = new Library(file)
  const { book } = db.list()[0]
  const prev = db.head(book)
  const side = page.locator('.dwTerminal[data-surface=sidebar]').last()
  const button = (name, root = side) => root.getByRole('button', { name, exact: true })
  const shot = async (root, name) => {
    if (process.env.WORLD_QA_DIR)
      await root.screenshot({
        path: join(process.env.WORLD_QA_DIR, 'backfill-' + name + '.png'),
        animations: 'disabled'
      })
    assert.ok(await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), name)
  }
  try {
    await side.getByText('寄存处的旧稿', { exact: true }).click()
    await side.locator('.dwLineLink').waitFor()
    await page.getByText('请选择模型', { exact: true }).first().click()
    await page.getByText('World Fixture', { exact: true }).last().click()
    await button('创作', side.locator('.dwNavigation')).click()
    await button('手稿').click()
    const select = side.getByLabel('选择段落')
    const scene = side.getByLabel('跳到手稿场次')
    const text = side.getByLabel('正史原文')
    await select.selectOption('0')
    assert.equal(await text.inputValue(), prev.project.passages[0].text)
    await side.getByLabel('更多选项').click()
    await button('创作设置').click()
    const settings = side.getByRole('dialog', { name: '创作设置' })
    await button('添加视角', settings).click()
    assert.equal(await settings.getByLabel('视角人物').inputValue(), 'lan')
    await settings.getByRole('switch', { name: '独立视角子智能体' }).click()
    await settings.getByText('待补 3 场', { exact: true }).waitFor()
    await button('保存并引用补写', settings).click()
    const input = page.locator('[data-composer-input]:visible').first()
    await input.getByRole('button', { name: '移除引用' }).waitFor()
    await input.press('End')
    await input.pressSequentially(backfillPrompt)
    await input.press('Enter')
    await page.getByText('开篇已补齐。', { exact: true }).first().waitFor({ timeout: 45000 })
    assert.equal(checks.local, 3)
    assert.deepEqual(checks.errors, [])
    assert.deepEqual(db.head(book).project, prev.project)
    const card = page.locator('.dwSubmission').last()
    const summary = card.getByLabel('补写位置')
    await summary.waitFor()
    assert.match(await summary.innerText(), /原有 49 段原文及顺序保留/)
    assert.match(await summary.innerText(), /原第 1 段现为第 31 段 · T21 提出改期/)
    assert.deepEqual(await card.locator('.dwMoments b').allInnerTexts(), ['T3', 'T9', 'T15'])
    const inspect = card.locator('.dwDeltaInspect')
    assert.match(await inspect.innerText(), /新增正文 7 段 · 事件未变/)
    await button('下一处变化', card).click()
    assert.match(await inspect.innerText(), /本场正文第 8–22 段/)
    assert.match(await inspect.innerText(), /新增正文 15 段 · 事件未变/)
    await shot(summary, 'proposal')
    await shot(inspect, 'moment')
    await button('阅读本次新增 · 30 段', card).click()
    assert.equal(await card.locator('.dwExcerpt .dwSceneMark').count(), 3)
    await button('采纳本稿', card).click()
    await card.getByText('已采纳 · v2', { exact: true }).waitFor()
    const head = db.head(book)
    assert.equal(head.project.passages.length, 79)
    assert.deepEqual(head.project.passages.slice(30), prev.project.passages)
    assert.deepEqual(head.project.works[0].units.slice(3), prev.project.works[0].units)
    assert.deepEqual(head.events, prev.events)
    await side.locator('.dwSceneMark').nth(5).waitFor()
    assert.equal(await select.inputValue(), '30')
    assert.equal(await text.inputValue(), prev.project.passages[0].text)
    assert.deepEqual(await scene.locator('option').allTextContents(), [
      'T3 · 听到敲击 · 第 1–7 段',
      'T9 · 找到缺口 · 第 8–22 段',
      'T15 · 借故找零 · 第 23–30 段',
      'T21 · 提出改期 · 第 31–46 段',
      'T27 · 带走存根 · 第 47–63 段',
      'T33 · 约定暗号 · 第 64–79 段'
    ])
    for (const n of [1, 8, 23, 64, 31]) {
      await scene.selectOption(String(n))
      assert.equal(await select.inputValue(), String(n - 1))
      assert.equal(await text.inputValue(), head.project.passages[n - 1].text)
    }
    await shot(side, 'reading')
    assert.ok(
      await scene.evaluate(
        (el) =>
          el.getBoundingClientRect().top >=
          el.closest('.dwe').querySelector('.dwNavigation').getBoundingClientRect().bottom - 1
      )
    )
    await side.evaluate((e) => (e.style.width = '320px'))
    await scene.selectOption('1')
    await shot(side, 'narrow')
    await side.evaluate((e) => (e.style.width = ''))
    await button('创作', side.locator('.dwNavigation')).click()
    const record = side.locator('.dwSceneRecord').filter({ hasText: '手稿第 31 段' })
    await record.locator('summary').click()
    await record.getByRole('button', { name: /手稿 · 第 31 段/ }).click()
    assert.equal(await select.inputValue(), '30')
    await select.selectOption('31')
    await side.getByRole('button', { name: /本段取材/ }).click()
    const source = side.locator('[data-source-step=true]')
    await source.locator('details[open]').waitFor()
    assert.match(await source.innerText(), /手稿第 32 段/)
    await shot(side, 'source')
    await button('读原稿接点', card).click()
    await page.locator('.dwSelected textarea').filter({ visible: true }).first().waitFor()
    await page.waitForFunction(
      (expected) =>
        Array.from(document.querySelectorAll('.dwSelected textarea')).some((el) => el.value === expected),
      prev.project.passages[0].text
    )
  } catch (e) {
    console.error(JSON.stringify(checks))
    if (process.env.WORLD_QA_DIR)
      await page.screenshot({ path: join(process.env.WORLD_QA_DIR, 'backfill-failed.png') }).catch(() => {})
    throw e
  } finally {
    db.close()
  }
}
