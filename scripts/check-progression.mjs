import assert from 'node:assert/strict'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { cast, checks, samplePrompt, repairPrompt } from './fixture-progression.mjs'

export function seedProgression(file) {
  const db = new Library(file)
  try {
    db.createBound('seed', {
      ...blank('双视角演练'),
      entities: cast.map((e) => (e.id === 'gate' ? { ...e, profile: { 类型: '柜台', 方位: '北堤' } } : e))
    })
  } finally {
    db.close()
  }
}
export async function checkProgression(page, file) {
  const db = new Library(file)
  const side = page.locator('.dwTerminal[data-surface=sidebar]').last()
  const button = (name, root = side) => root.getByRole('button', { name, exact: true })
  const nav = (name) => button(name, side.locator('.dwNavigation')).click()
  const settings = side.getByRole('dialog', { name: '创作设置' })
  const shot = async (root, name) => {
    if (process.env.WORLD_QA_DIR)
      await root.screenshot({
        path: join(process.env.WORLD_QA_DIR, 'progress-' + name + '.png'),
        animations: 'disabled'
      })
    assert.equal(await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true)
  }
  const input = page.locator('[data-composer-input]:visible').first()
  const send = async (text, message) => {
    if (text === repairPrompt) await input.press('End')
    await input.pressSequentially(text)
    await input.press('Enter')
    await Promise.race([
      page.getByText(message, { exact: true }).first().waitFor({ timeout: 55000 }),
      page
        .getByText(/^测试(工具|校验)错误。/)
        .first()
        .waitFor({ timeout: 55000 })
        .then(() => {
          throw Error('unexpected tool result')
        })
    ])
  }
  const accepted = async (version) => {
    const card = page.locator('.dwSubmission').last()
    await button('采纳本稿', card).click()
    await card.getByText('已采纳 · v' + version, { exact: true }).waitFor()
  }
  const { book } = db.list()[0]
  try {
    await side.getByText('双视角演练', { exact: true }).click()
    await side.locator('.dwLineLink').waitFor()
    await button('创作倾向 · 通用', page).first().click()
    await page
      .getByRole('group', { name: '选择创作倾向' })
      .getByRole('button', { name: /自动推进/ })
      .click()
    await page.getByText('请选择模型', { exact: true }).first().click()
    await page.getByText('World Fixture', { exact: true }).last().click()
    await send(samplePrompt, '已推进到约定暗号。')
    assert.ok(checks.stop && checks.steered)
    assert.equal(db.head(book).through, 0)
    await accepted(2)
    const before = db.head(book)
    assert.equal(before.through, 6)
    assert.equal(before.project.beats.length, 7)
    assert.equal(before.project.passages.length, 0)
    await side.getByLabel('更多选项').click()
    await button('创作设置').click()
    const add = button('添加视角', settings)
    const isolate = () => settings.getByRole('switch', { name: '独立视角子智能体' })
    await add.click()
    await settings.getByLabel('手稿名称').fill('隔窗听信')
    await settings.getByLabel('手稿视角', { exact: true }).selectOption('character')
    await settings.getByLabel('视角人物', { exact: true }).selectOption('lan')
    await isolate().click()
    await settings.getByLabel('声线与文风').fill('低声短句。')
    await settings.locator('summary').filter({ hasText: '可查设定' }).click()
    await settings.getByLabel('选择档案').selectOption('location:gate')
    await settings.getByLabel('开放字段').selectOption('类型')
    await button('加入设定', settings).click()
    await settings.getByText('待补 6 场', { exact: true }).waitFor()
    await shot(settings, 'grants')
    await add.click()
    await settings.getByLabel('手稿名称').fill('渡口全景')
    await settings.getByLabel('手稿视角', { exact: true }).selectOption('global')
    await isolate().click()
    await settings.getByLabel('将视角 2 设为主稿').check()
    await settings.getByText('待补 7 场', { exact: true }).waitFor()
    await settings.evaluate((el) => (el.scrollTop = 0))
    await shot(settings, 'views')
    // Constrain the native dialog while keeping the sidebar mounted.
    await settings.evaluate((el) => {
      el.style.width = '324px'
    })
    await shot(settings, 'narrow')
    await settings.evaluate((el) => {
      el.style.width = ''
    })
    await add.click()
    await settings.getByLabel('手稿视角', { exact: true }).selectOption('narrator')
    await settings.getByLabel('将视角 3 设为主稿').check()
    assert.equal(await settings.locator('input[type=radio]:checked').count(), 1)
    await button('移除视角', settings).click()
    assert.ok(await settings.getByLabel('将视角 1 设为主稿').isChecked())
    await settings.getByLabel('将视角 2 设为主稿').check()
    await settings.getByText('待补 7 场', { exact: true }).waitFor()
    await button('保存并引用补写', settings).click()
    await settings.waitFor({ state: 'hidden' })
    await input.getByRole('button', { name: '移除引用' }).waitFor()
    await send(repairPrompt, '两份手稿已补齐。')
    assert.equal(checks.global, 7)
    assert.equal(checks.local, 6)
    assert.equal(checks.grants, 6)
    assert.equal(checks.lookups, 13)
    assert.deepEqual(checks.errors, [])
    assert.equal(db.head(book).project.passages.length, 0)
    await accepted(3)
    const head = db.head(book)
    assert.deepEqual(head.events, before.events)
    assert.equal(head.project.works.length, 2)
    assert.equal(head.project.works.find((w) => w.title === '隔窗听信').units.length, 6)
    assert.equal(head.project.works.find((w) => w.title === '渡口全景').units.length, 7)
    await nav('创作')
    await button('手稿').click()
    const picker = side.getByLabel('切换手稿视角')
    await picker.waitFor()
    assert.match(await picker.locator('option:checked').innerText(), /渡口全景.*主稿/)
    await side.getByRole('heading', { name: '渡口全景' }).waitFor()
    await shot(side, 'reader')
    await picker.selectOption('main')
    await side.getByLabel('正史原文').waitFor()
    const panoramic = head.project.works.find((w) => w.title === '渡口全景')
    await picker.selectOption(panoramic.id)
    await side.getByRole('heading', { name: '渡口全景' }).waitFor()
    await side.getByLabel('更多选项').click()
    await button('创作设置').click()
    assert.ok(await settings.getByLabel('将视角 2 设为主稿').isChecked())
    await settings.getByLabel('将视角 1 设为主稿').check()
    await button('保存设置', settings).click()
    await settings.waitFor({ state: 'hidden' })
    assert.match(await picker.locator('option:checked').innerText(), /隔窗听信.*主稿/)
    assert.deepEqual(db.head(book).project, head.project)
    await side.getByText('审阅 0', { exact: true }).first().click()
    await button('任务').click()
    const list = side.locator('.dwTaskRow')
    await list.first().click()
    const details = side.locator('.dwJourneyReview')
    await details.locator('summary').filter({ hasText: '13 / 13' }).click()
    // A later reading preference must not rewrite the accepted task.
    await details.getByText('渡口全景 · 主稿', { exact: true }).waitFor()
    await details.getByText('隔窗听信', { exact: true }).waitFor()
    await shot(details, 'follow-summary')
    await list.nth(1).click()
    await details.locator('summary').filter({ hasText: '4 / 4' }).click()
    await details.getByText(/并行现场 · 誊下信封编号/).waitFor()
    assert.doesNotMatch(await details.innerText(), /main-\d+|second-\d+/)
    await shot(details, 'journey')
  } catch (e) {
    console.error(JSON.stringify(checks))
    console.error(
      db
        .trace(book)
        .slice(0, 6)
        .map((r) => r.source)
    )
    if (process.env.WORLD_QA_DIR)
      await page.screenshot({ path: join(process.env.WORLD_QA_DIR, 'progress-failed.png') }).catch(() => {})
    throw e
  } finally {
    db.close()
  }
}
