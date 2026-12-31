import assert from 'node:assert/strict'
import { join } from 'node:path'
import { editTask } from '../dist/application/tasks.js'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { cast, checks, samplePrompt, repairPrompt, sourcePrompt } from './fixture-progression.mjs'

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
    const preview = side.getByRole('region', { name: '本会话草稿预览' })
    await nav('创作')
    await button('剧本与作品', side.locator('.dwNavigation')).click()
    const scenes = side.locator('.dwReadingStream .dwBeat')
    const drafts = side.locator('.dwReadingStream .dwBeat[data-draft]')
    await drafts.nth(6).waitFor()
    assert.equal(await scenes.count(), 7)
    assert.equal(await preview.count(), 0)
    await drafts.first().getByText('草稿 · 待审').waitFor()
    await shot(drafts.first(), 'script-preview')
    const step = drafts.first().locator('.dwHistoryRow').first()
    await step.locator('summary').click()
    await step.getByText(/个可选片段/).waitFor()
    const reply = drafts.first().locator('[data-step-id="line-zhou"]')
    await reply.locator('summary').click()
    await reply.getByText(/逐字 · 别人说/).waitFor()
    const answer = drafts.first().locator('[data-step-id="line-lan"]')
    await answer.locator('summary').click()
    await answer.getByText(/逐字 · 本人说/).waitFor()
    await shot(drafts.first(), 'script-speakers')
    assert.equal(await drafts.getByRole('button', { name: /引用/ }).count(), 0)
    await accepted(2)
    await drafts.first().waitFor({ state: 'detached' })
    await scenes.nth(6).waitFor()
    assert.equal(await scenes.count(), 7)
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
    await settings.getByRole('button', { name: /加入随场推荐/ }).click()
    await settings.getByRole('button', { name: /移除随场字段/ }).click()
    await settings.locator('summary').filter({ hasText: '选择常识与场景资料' }).click()
    const location = settings.getByLabel('查阅 寄存处 · 方位')
    await location.check()
    assert.ok(await location.isChecked())
    await location.uncheck()
    await settings.locator('summary').filter({ hasText: '选择常识与场景资料' }).click()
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
    await nav('创作')
    await button('手稿', side.locator('.dwNavigation')).click()
    await preview.getByLabel('选择变更分卷').selectOption('main')
    await preview.locator('.dwResearch summary').click()
    await preview.getByText(/寄存处 · 类型/).waitFor()
    await shot(preview, 'manuscript-preview')
    await accepted(3)
    await preview.waitFor({ state: 'detached' })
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
    // The adjacent offstage disclosure uses the same card styling.
    const details = side.locator('.dwJourneyReview:not(.dwOffstageReview)')
    await details.locator('summary').filter({ hasText: '13 / 13' }).click()
    // A later reading preference must not rewrite the accepted task.
    await details.getByText('渡口全景 · 主稿', { exact: true }).waitFor()
    await details.getByText('隔窗听信', { exact: true }).waitFor()
    await details.locator('.dwPastResearch>summary').click()
    const record = details.locator('.dwPastResearch .dwResearch').first()
    await record.locator('summary').click()
    await record.getByText(/查证命中/).waitFor()
    await details.locator('.dwPastResearch>summary').click()
    await shot(details, 'follow-summary')
    await list.nth(1).click()
    await details.locator('summary').filter({ hasText: '4 / 4' }).click()
    await details.getByText(/并行现场 · 誊下信封编号/).waitFor()
    assert.doesNotMatch(await details.innerText(), /main-\d+|second-\d+/)
    await shot(details, 'journey')
    await nav('创作')
    await send(sourcePrompt, '已核对原场来源并送审。')
    assert.deepEqual(checks.errors, [])
    assert.ok(checks.corrected && checks.restored)
    assert.equal(checks.local, 7)
    assert.equal(checks.global, 8)
    assert.deepEqual(db.head(book).project, head.project)
    const pending = db.tasks(book).filter((r) => r.status === 'pending')
    assert.equal(pending.length, 1)
    const draft = JSON.parse(db.task(book, pending[0].task).payload)
    assert.equal(draft.viewWrites.length, 2)
    assert.equal(new Set(draft.viewWrites.map((w) => w.child)).size, 2)
    assert.ok(draft.viewWrites.every((w) => w.child))
    assert.equal(draft.viewWrites.find((w) => w.work === 'main').action, 'refresh')
    assert.equal(draft.project.passages.length, head.project.passages.length + 2)
    // Continue reading across the seam between accepted and pending scenes.
    await nav('创作')
    await button('剧本与作品', side.locator('.dwNavigation')).click()
    const latest = side.locator('[data-read-id="main-7"] .dwBeat[data-draft="新增"]')
    await latest.waitFor()
    assert.equal(await scenes.count(), 8)
    assert.equal(await drafts.count(), 1)
    await button('定位草稿 · 1 场').click()
    await latest.locator('.dwDraftMark').waitFor()
    assert.equal(await side.getByLabel('选择剧情节点').inputValue(), 'main-7')
    await shot(side, 'live-script')
    await button('只看正史').click()
    assert.equal(await scenes.count(), 7)
    assert.equal(await drafts.count(), 0)
    await button('显示草稿 · 1 场').click()
    await latest.waitFor()
    assert.equal(await scenes.count(), 8)
    await accepted(4)
    await drafts.first().waitFor({ state: 'detached' })
    assert.equal(db.head(book).through, 7)
    // Two author-side saves on the same base. The second grows an earlier
    // scene. Expanded details, scroll position and canon must all survive.
    const original = db.head(book).project
    const revise = (step, id, title) => {
      const { version, ...beat } = original.beats.find((b) => b.id === id)
      editTask(
        db,
        book,
        {
          task: 'scene-preview',
          base: 4,
          step,
          ...(!step && {
            objective: '核对相邻两场',
            checks: [{ kind: 'history.delivery', beats: ['main-1', 'main-2'] }]
          }),
          operations: [
            {
              op: 'beat.put',
              ...beat,
              title,
              history: { ...beat.history, start: '风吹着柜台上的登记簿。'.repeat(step ? 10 : 1) }
            }
          ]
        },
        false,
        draft.session
      )
    }
    revise(0, 'main-2', '试探缺口')
    const revision = side.locator('[data-read-id="main-2"] .dwBeat[data-draft="改写"]')
    await revision.getByText('草稿 · 变更中').waitFor()
    await revision.locator('.dwOriginalScene>summary').click()
    await revision.locator('.dwPriorBeat h3').getByText('找到缺口', { exact: true }).waitFor()
    await shot(revision, 'script-compare')
    await revision.locator('.dwOriginalScene>summary').click()
    // The original has its own record until the native toggle event is
    // processed. Verify it collapsed and open only the current draft.
    await revision.locator('.dwPriorBeat').waitFor({ state: 'detached' })
    await revision.locator(':scope > .dwSceneRecord > summary').click()
    assert.equal(await revision.getByRole('button').count(), 0)
    const detail = revision.locator('.dwHistoryRow').first()
    await detail.locator('summary').click()
    await detail.locator('details[open]').waitFor()
    await detail.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    )
    const y = (el) => el.getBoundingClientRect().top
    const position = await detail.evaluate(y)
    revise(1, 'main-1', '敲窗应答')
    await button('定位草稿 · 2 场').waitFor()
    await detail.locator('details[open]').waitFor()
    assert.ok(Math.abs(position - (await detail.evaluate(y))) < 2)
    assert.equal(await scenes.count(), 8)
    assert.deepEqual(db.head(book).project, original)
    // Check the wide reader in the conversation tab as well as the sidebar.
    await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
    await page.getByText('世界', { exact: true }).first().click()
    const full = page.locator('.dwTerminal[data-surface=full]').first()
    await page.setViewportSize({ width: 1560, height: 1320 })
    await button('创作', full.locator('.dwNavigation')).click()
    const reader = full.locator('.dwProduction')
    const rail = reader.locator('.dwSceneList')
    await rail.getByText('试探缺口', { exact: false }).first().waitFor()
    assert.equal(await rail.locator('strong').count(), 2)
    await rail.getByRole('button', { name: /试探缺口/ }).click()
    await reader.locator('[data-current=true][data-draft="改写"]').waitFor()
    if (process.env.WORLD_QA_DIR)
      await page.screenshot({
        path: join(process.env.WORLD_QA_DIR, 'progress-script-wide.png'),
        animations: 'disabled'
      })
    const lens = reader.getByLabel('核对视角')
    await lens.selectOption('actor:lan')
    await reader.getByLabel('视角内容').waitFor()
    assert.doesNotMatch(await reader.innerText(), /试探缺口|敲窗应答|风吹着柜台上的登记簿/)
    await lens.selectOption('')
    await reader.locator('.dwBeat[data-draft]').nth(1).waitFor()
    await button('只看正史', reader).click()
    const source = reader.locator('[data-read-id="main-2"]')
    await source.locator('h3').getByText('找到缺口', { exact: true }).waitFor()
    const notes = source.locator('.dwSceneRecord')
    if (!(await notes.evaluate((el) => el.open))) await notes.locator('summary').click()
    await button('引用到对话', notes).waitFor()
    assert.ok(await reader.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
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
