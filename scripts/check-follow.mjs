import assert from 'node:assert/strict'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { applyBatch } from '../dist/application/operations.js'
import { historyExample } from '../dist/dsh/authoring.js'
import { blank } from '../dist/project/schema.js'
import { people, handover } from './fixture-history.mjs'

export function seedFollow(file) {
  const db = new Library(file)
  try {
    const { beat } = historyExample
    const first = applyBatch(
      { ...blank('渡口取件'), entities: people },
      [
        { ...beat, attempt: { ...beat.attempt, at: 1 }, history: { ...beat.history, act: 'before' } },
        { op: 'advance', to: 1 }
      ],
      'opening'
    )
    db.createBound('fixture', first.project)
  } finally {
    db.close()
  }
}

export async function checkFollow(page, file) {
  const side = page.locator('.dwTerminal[data-surface=sidebar]').last()
  const button = (name, root = side) => root.getByRole('button', { name, exact: true })
  const go = (name) => button(name, side.locator('.dwNavigation')).click()
  const shot = async (root, name) => {
    if (process.env.WORLD_QA_DIR)
      await root.screenshot({
        path: join(process.env.WORLD_QA_DIR, 'follow-' + name + '.png'),
        animations: 'disabled'
      })
  }
  const fits = async (root) => assert.ok(await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await side.getByText('渡口取件', { exact: true }).click()
  await side.locator('.dwLineLink').waitFor()
  await side.getByLabel('更多选项').click()
  await button('创作设置').click()
  const settings = side.getByRole('dialog', { name: '创作设置' })
  await button('添加视角', settings).click()
  await settings.getByLabel('手稿视角').selectOption('character')
  assert.equal(await button('保存设置', settings).isDisabled(), true)
  await settings.getByLabel('视角人物').selectOption('lan')
  await settings.getByText('待补 1 场', { exact: true }).waitFor()
  await settings.getByLabel('跟随范围').selectOption('new')
  await settings.getByRole('switch', { name: '新增剧本须交付完整现场' }).click()
  await shot(settings, 'settings')
  await button('保存设置', settings).click()
  await settings.waitFor({ state: 'hidden' })
  await go('创作')
  await button('手稿跟随 · 开').click()
  assert.equal(await settings.getByLabel('视角人物').inputValue(), 'lan')
  await page.keyboard.press('Escape')
  await settings.waitFor({ state: 'hidden' })
  await page.getByText('请选择模型', { exact: true }).first().click()
  await page.getByText('World Fixture', { exact: true }).last().click()
  const input = page.locator('[data-composer-input]:visible').first()
  await input.fill('推进渡口取件的剧情。')
  await input.press('Enter')
  const answer = page.getByText('已复核本轮变化并附上手稿。', { exact: true }).first()
  await Promise.race([
    answer.waitFor({ timeout: 30000 }),
    page.getByText('任务验收失败。', { exact: true }).first().waitFor({ timeout: 30000 })
  ])
  assert.ok(await answer.isVisible())
  const db = new Library(file)
  try {
    const { book } = db.list()[0]
    assert.equal(db.head(book).through, 1)
    assert.ok(db.trace(book).some((r) => r.source === '送审前复核'))
    const card = page.locator('.dwSubmission').last()
    await card.locator('.dwReviewRecord summary').click()
    await card.getByText(/当事人仍然按照原先的约定行动/).waitFor()
    await button('采纳本稿', card).click()
    await card.getByText('已采纳 · v2', { exact: true }).waitFor()
    const { project } = db.head(book)
    assert.equal(project.passages.length, 2)
    assert.deepEqual(project.works.find((w) => w.id === 'main').units[0].beats, [handover.id])
    await go('创作')
    const script = side.locator('.dwProduction')
    const record = script.locator('.dwSceneRecord').filter({ hasText: '手稿第 1 段' })
    await record.locator('summary').click()
    await record.getByRole('button', { name: /手稿 · 第 1 段/ }).click()
    await side.locator('.dwSelected').waitFor()
    assert.match(await side.getByLabel('正史原文').inputValue(), /咚的一声/)
    await side.getByRole('button', { name: /本段取材/ }).click()
    const cited = side.locator('[data-source-step=true]')
    await cited.locator('details[open]').waitFor()
    assert.match(await cited.innerText(), /抽屉/)
    await go('探索')
    const map = side.locator('.atlas')
    const evidence = map.getByLabel('所选事件')
    await evidence.getByText(/替信的持有人.*周叔.*林岚/).waitFor()
    await map.getByLabel('筛选事件').fill('替信')
    assert.equal(await map.getByLabel('切换星图与局部关联').getAttribute('aria-pressed'), 'true')
    await map.locator('.dwSky:visible').waitFor()
    await map.getByRole('button', { name: '追溯档案 · 替信' }).press('Enter')
    await map.locator('.dwOrbitDock:visible').getByText('替信', { exact: true }).waitFor()
    await map.getByRole('button', { name: /追溯事件 · T8/ }).press('Enter')
    await map.locator('.dwSky:visible').waitFor()
    await fits(side)
    await shot(side, 'atlas')
    await side.getByLabel('切换至深色观测').first().click()
    await side.evaluate((el) => (el.style.width = '320px'))
    await fits(side)
    await fits(map)
    await shot(side, 'atlas-narrow')
    await button('查看所选节点详情', map).click()
    await fits(evidence)
    assert.equal(await evidence.evaluate((el) => el === el.ownerDocument.activeElement), true)
    await shot(side, 'detail-narrow')
    await side.evaluate((el) => el.style.removeProperty('width'))
    await side.getByLabel('切换至浅色档案').first().click()
    await button('世界线定位 ↗', evidence).click()
    const desk = side.getByRole('dialog', { name: '世界线' })
    const detail = desk.getByLabel('节点详情', { exact: true })
    await detail.getByText(/替信的持有人.*周叔.*林岚/).waitFor()
    assert.equal(await desk.getByLabel('回看时刻').inputValue(), '8')
    await shot(desk, 'lines')
    await detail.getByRole('button', { name: /前因 · T7/ }).click()
    assert.equal(await desk.getByLabel('回看时刻').inputValue(), '7')
    await button('在星图定位 ↗', detail).click()
    await map.getByLabel('世界时间').waitFor()
    assert.equal(await map.getByLabel('世界时间').inputValue(), '7')
    await evidence.getByText('铃声', { exact: true }).waitFor()
    await map.getByLabel('观察视角').selectOption('lan')
    assert.doesNotMatch(await map.innerText(), /替信|名单|周叔坐在|世界线定位|阅读剧本/)
    await map.getByLabel('观察视角').selectOption('')
    await button('阅读剧本 ↗', evidence).click()
    await script.locator('.dwBeat[data-current=true] h3').filter({ hasText: '铃声' }).waitFor()
    await fits(side)
    const hidden = script.locator('.dwBeat[data-current=true]')
    assert.doesNotMatch(await hidden.locator('.dwSceneRecord').innerText(), /写成手稿/)
    const previous = script
      .locator('.dwBeat')
      .filter({ has: page.locator('h3').filter({ hasText: '关窗之前' }) })
    await previous.locator('.dwSceneRecord summary').click()
    await previous.getByRole('button', { name: /写成手稿/ }).click()
    await input.getByRole('button', { name: '移除引用' }).waitFor()
    assert.equal(db.list().filter((r) => r.status === 'pending').length, 0)
    assert.equal(db.head(book).project.passages.length, 2)
    await input.press('Enter')
    await page.getByText('已按引用补写原场，等待审阅。', { exact: true }).first().waitFor()
    const pending = db.list().filter((r) => r.status === 'pending')
    assert.equal(pending.length, 1)
    const current = db.head(book)
    const proposed = db.read(pending[0].request)
    assert.deepEqual(current.events, proposed.events)
    assert.equal(proposed.project.passages.length, 3)
    assert.deepEqual(current.project.passages, proposed.project.passages.slice(0, 2))
    assert.equal(
      proposed.project.works.find((w) => w.id === 'main').units.at(-1).result.uses[0].quote,
      '咚的一声'
    )
  } finally {
    db.close()
  }
}
