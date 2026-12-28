// Run against an installed, unmodified official CLI in a disposable local profile.
import { chromium } from 'playwright-core'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { model } from './fixture-model.mjs'
import { prepareAnalysis, checkAnalysis } from './check-analysis.mjs'
import { seedVersions, checkVersions } from './check-versions.mjs'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { beliefs, received } from '../dist/engine/index.js'
function inspectBook(check) {
  const db = new Library(env.DSH_WORLD_DB)
  try {
    const { book } = db.list().find((e) => e.status === 'accepted')
    return check(db, db.head(book))
  } finally {
    db.close()
  }
}

import { bundle, cli, node, path } from './dsh.mjs'
const live = process.argv.includes('--live')
const workspace = process.argv.includes('--workspace')
const projectFileTest = process.argv.includes('--project-file')
const analysisTest = process.argv.includes('--analysis')
const versionTest = process.argv.includes('--versions')
const historyTest = process.argv.includes('--history')
const { WORLD_MODEL_URL: endpoint, WORLD_MODEL: modelId, WORLD_MODEL_KEY: key } = process.env
if (live) {
  if (!endpoint || !modelId || !key) throw Error('请配置 WORLD_MODEL_URL、WORLD_MODEL 和 WORLD_MODEL_KEY')
  const url = new URL(endpoint)
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
    throw Error('外部模型需要 HTTPS')
}
const home = mkdtempSync(join(tmpdir(), 'world-dsh-'))
const env = {
  ...process.env,
  PATH: path,
  DSH_HOME: home,
  DSH_WORLD_DB: join(home, 'fixture.db'),
  WORLD_FIXTURE_KEY: live ? key : 'test-only'
}
delete env.DSH_WORLD_VIEWER
delete env.DSH_WORLD_GIT_HOME
delete env.DSH_WORLD_SOURCES
if (versionTest) delete process.env.DSH_WORLD_GIT_HOME
if (workspace) env.WORLD_QA_TIMING = '1'
const plugin = (...args) =>
  execFileSync(node, [cli, 'plugin', '--profile', 'web', ...args], {
    env,
    stdio: 'pipe',
    windowsHide: true
  })
let host,
  browser,
  analysis,
  installed = false
try {
  const branches = versionTest && !live ? seedVersions(env.DSH_WORLD_DB) : undefined
  if (analysisTest) {
    assert.ok(!live && !workspace)
    analysis = prepareAnalysis(home)
    env.DSH_WORLD_SOURCES = analysis.sources
    delete env.DSH_WORLD_FILES
  }
  let measure
  if (projectFileTest) {
    assert.ok(!live && !workspace)
    const { seedProjectFile } = await import('./check-project-file.mjs')
    seedProjectFile(env.DSH_WORLD_DB)
  }
  if (workspace) {
    assert.ok(!live, 'Only use the isolated local fixture for measurements')
    const { workspaceFixture } = await import('./check-workspace.mjs')
    const size = process.argv[process.argv.indexOf('--workspace') + 1]
    measure = workspaceFixture(env.DSH_WORLD_DB, Number(!size || size.startsWith('--') ? 5000 : size))
  }
  if (process.argv.includes('--backfill')) {
    assert.ok(!live && !workspace)
    const { seedBackfill } = await import('./check-backfill.mjs')
    seedBackfill(env.DSH_WORLD_DB)
  }
  if (process.argv.includes('--progression')) {
    assert.ok(!live && !workspace)
    const { seedProgression } = await import('./check-progression.mjs')
    seedProgression(env.DSH_WORLD_DB)
  }
  if (process.argv.includes('--follow')) {
    assert.ok(!live && !workspace)
    const { seedFollow } = await import('./check-follow.mjs')
    seedFollow(env.DSH_WORLD_DB)
  }
  if (process.argv.includes('--reading')) {
    assert.ok(!live && !workspace)
    const { seedReading } = await import('./check-reading.mjs')
    seedReading(env.DSH_WORLD_DB)
  }
  if (!live) {
    model.listen(0, '127.0.0.1')
    await once(model, 'listening')
  }
  plugin('add', analysis?.link || process.env.DSH_TEST_PLUGIN || 'link:' + process.cwd())
  installed = true
  writeFileSync(
    join(home, 'profiles/web/cordis.patch.yml'),
    `
- insert:
    - id: world-fixture-model
      name: '@deepseek-ai/dsh-llm-pi-ai/provider'
      config:
        provider: world-fixture
        displayName: World Fixture
        apiKeyEnv: WORLD_FIXTURE_KEY
        api: openai-completions
        baseURL: ${JSON.stringify(live ? endpoint : `http://127.0.0.1:${model.address().port}/v1`)}
        models:
          - id: ${JSON.stringify(live ? modelId : 'world-fixture')}
            name: World Fixture
            contextWindow: 65536
${analysis ? '- id: workspace-controller\n  config:\n    documentsDirectory: '+JSON.stringify(home) : ''}
`
  )
  host = spawn(node, [cli, 'web', '--no-open', '--port', '0'], {
    cwd: analysis?.cwd,
    env,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  })
  if (measure) {
    host.stdout.on('data', measure.receive)
    host.stderr.on('data', measure.receive)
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
    host.once('exit', (code) => {
      clearTimeout(timer)
      reject(Error('DSH exited ' + code))
    })
  })
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1480, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  if (historyTest || projectFileTest || analysisTest || versionTest) {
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
  if (!process.argv.includes('--first-story') && !analysisTest) {
    await click('选择世界')
    if (!projectFileTest && !versionTest) await click('手动创建世界或从样例开始')
  }
  const example = async (name) => {
    await page.getByLabel('创作起点').selectOption({ label: name + '样例' })
    await click('从' + name + '样例创建')
  }
  const catalog = async () => {
    await click('探索')
    await click('资料库')
  }
  if (branches) {
    await checkVersions(page,env.DSH_WORLD_DB,branches)
    assert.deepEqual(errors, [])
  } else if (analysisTest) {
    await checkAnalysis(page, env.DSH_WORLD_DB, analysis.cwd)
    assert.deepEqual(errors, [])
  } else if (workspace) {
    await measure.check(page)
    assert.deepEqual(errors, [])
  } else if (projectFileTest) {
    const { checkProjectFile } = await import('./check-project-file.mjs')
    await checkProjectFile(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: portable project preview, cancel, import, export and media round trip')
  } else if (process.argv.includes('--backfill')) {
    const { checkBackfill } = await import('./check-backfill.mjs')
    await checkBackfill(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: backfill review, preserved text, scene clocks, paragraph links and navigation')
  } else if (process.argv.includes('--progression')) {
    const { checkProgression } = await import('./check-progression.mjs')
    await checkProgression(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: turn steering, parallel history, viewpoint agents, scoped world lookup and switching manuscripts')
  } else if (process.argv.includes('--follow')) {
    const { checkFollow } = await import('./check-follow.mjs')
    await checkFollow(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: settings, manuscript follow, preflight, paragraph and map links')
  } else if (process.argv.includes('--reading')) {
    const { checkReading } = await import('./check-reading.mjs')
    await checkReading(page)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: continuous script, thread, links, themes and return')
  } else if (historyTest) {
    const { checkHistory } = await import('./check-history.mjs')
    await checkHistory(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: full history, returned draft, POV, citations, approval and revalidation')
  } else if (process.argv.includes('--production')) {
    const { checkProduction } = await import('./check-production.mjs')
    await checkProduction(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: script, POV, work modules, style and approval')
  } else if (process.argv.includes('--continuation')) {
    const { checkContinuation } = await import('./check-continuation.mjs')
    await checkContinuation(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: multi-scene continuation, merge review and entity overview')
  } else if (process.argv.includes('--navigation')) {
    const { checkNavigation } = await import('./check-navigation.mjs')
    await checkNavigation(page)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: navigation, scroll, drafts, reviews and theme')
  } else if (process.argv.includes('--dossiers')) {
    const { checkDossiers } = await import('./check-dossiers.mjs')
    await checkDossiers(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: dossiers, media, draft movement and author review')
  } else if (process.argv.includes('--network')) {
    const { checkNetwork } = await import('./check-network.mjs')
    await checkNetwork(page, env.DSH_WORLD_DB)
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: setting, draft, network, branch and parallel story')
  } else if (process.argv.includes('--first-story')) {
    assert.equal(await page.locator('.dwTerminal').count(), 0)
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const input = page.locator('[data-composer-input]:visible').first()
    await input.fill('新建故事《末班车》，写第一章，司机发现一张明天的车票。请直接写好送审。')
    await input.press('Enter')
    await wait('本轮正文已送审。')
    const card = page.getByRole('article', { name: '对话审阅' })
    await card.getByText(/日期是明天/).waitFor()
    assert.equal(await page.locator('.dwTerminal').count(), 0)
    const db = new Library(env.DSH_WORLD_DB)
    try {
      const [first] = db.list()
      assert.equal(first.status, 'pending')
      assert.equal(db.head(first.book), null)
      await page.reload()
      await card.getByText('等待审阅').waitFor()
      const processLog = page.locator('.dwHistoryRun').first()
      await processLog.getByText('创作过程').click()
      await processLog.getByRole('button', { name: /第 2 次操作/ }).click()
      await processLog.locator('.dwRunFocus').getByText(/待复核剧情/).waitFor()
      await processLog.getByRole('button', { name: /第 3 次操作/ }).click()
      await processLog.locator('.dwRunFocus').getByText(/送审前复核/).waitFor()
      await processLog.getByText('逐项记录').click()
      assert.equal(await processLog.locator('li').count(), 4)
      await processLog.locator('.dwCheckpoint').getByText('已送审', { exact: true }).waitFor()
      await processLog.getByText('创作过程').click()
      await page.setViewportSize({ width: 390, height: 844 })
      await card.scrollIntoViewIfNeeded()
      assert.ok(await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
      await page.setViewportSize({ width: 1480, height: 900 })
      const panel = page.locator('.dwTerminal').last()
      await card.locator('.dwReviewNote summary').click()
      await card.getByLabel('审核意见',{exact:true}).fill('保留车票的悬念')
      await card.getByText('采纳本稿',{exact:true}).click()
      await card.getByText('已采纳 · v1').waitFor()
      assert.equal(await page.locator('.dwTerminal').count(),0)
      assert.equal(db.head(first.book).project.beats.length, 1)
      assert.equal(db.head(first.book).project.passages.length, 2)
      assert.equal(db.feedback(first.request), '保留车票的悬念')
      await card.getByText('查看详情').click()
      await panel.getByText(/作者意见 · 保留车票的悬念/).waitFor()
      await panel.getByText('创作', { exact: true }).click()
      await panel.getByText('手稿', { exact: true }).click()
      assert.match(await panel.getByLabel('正史原文').inputValue(), /日期是明天/)
      await panel.getByText('概览', { exact: true }).click()
      const navigation = panel.getByRole('navigation', { name: '工作台' })
      await navigation.getByText('审阅 0').waitFor()
      const position = await navigation.boundingBox()
      for (const tab of ['创作', '探索', '审阅 0', '概览']) {
        await navigation.getByText(tab, { exact: true }).click()
        assert.deepEqual(await navigation.boundingBox(), position, tab + ' 的主导航位置发生变化')
      }
      await card.getByText('在手稿中读').click()
      await panel.getByLabel('正史原文').waitFor()
      assert.match(await panel.getByLabel('正史原文').inputValue(), /关了车灯/)
      await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
      await input.fill('补充人物和车站的设定，先不续写，交我审阅。')
      await input.press('Enter')
      const setup = card.filter({ hasText: '青桥站' })
      await setup.getByRole('button', { name: /新增人物 · 周宁/ }).click()
      await setup.locator('.dwDeltaInspect').getByText('从未误过点的夜班司机').waitFor()
      await input.fill('把车站修订为仍在运营，其他内容保留。')
      await setup.locator('.dwReviewNote summary').click()
      await setup.getByLabel('审核意见',{exact:true}).fill('车站还在运营')
      const originalTask = db.tasks(first.book)[0].task
      await setup.getByText('退回并修订',{exact:true}).click()
      await setup.getByText('已退回').waitFor()
      await setup.getByText('审核意见 · 车站还在运营').waitFor()
      assert.equal(db.head(first.book).request, first.request)
      assert.equal(db.list()[0].status, 'rejected')
      await card.first().getByText('已采纳 · v1').waitFor()
      await input.getByRole('button',{name:'移除引用'}).waitFor()
      assert.match(await input.innerText(), /把车站修订为仍在运营/)
      assert.equal(db.tasks(first.book)[0].status,'rejected')
      await input.press('Enter')
      const updated = card.filter({ hasText: '仍在运营的夜班车站' })
      await updated.getByText('采纳本稿',{exact:true}).click()
      await updated.getByText('已采纳 · v2').waitFor()
      assert.equal(
        db.head(first.book).project.entities.find((e) => e.id === 'station').summary,
        '仍在运营的夜班车站'
      )
      assert.equal(db.tasks(first.book)[0].step, 2)
      assert.equal(db.tasks(first.book)[0].task, originalTask)
      await input.fill('细写发现车票的过程，改写第二段后送审。')
      await input.press('Enter')
      const revision = card.filter({ hasText: '改写发现车票的过程' })
      await revision.getByText('改写 1 段').waitFor()
      await revision.getByText('阅读完整稿件 · 1 段').click()
      await revision.getByText('原文', { exact: true }).click()
      await revision.getByText(/后排的座椅/).waitFor()
      await revision.getByText('提案', { exact: true }).click()
      await revision.getByText(/车票印的是明天的日期/).waitFor()
      await revision.getByText('查看详情 ↗').click()
      const scene = panel.locator('.dwProposal .dwDeltaPreview')
      await panel.locator('.dwProposal .dwMovement').getByText('查看场景 ↗').click()
      await scene.getByText(/车票印的是明天的日期/).waitFor()
      await scene.getByText('对照原场景').click()
      await scene.getByText(/后排的座椅/).waitFor()
      assert.doesNotMatch(await scene.innerText(), /车票印的是明天的日期/)
      await scene.getByText('切到提案').click()
      await scene.getByText(/车票印的是明天的日期/).waitFor()
      await scene.getByText('收起预览').click()
      await panel.getByText('采纳本稿').click()
      await revision.getByText('已采纳 · v3').waitFor()
      assert.match(db.head(first.book).project.passages[1].text, /车票印的是明天的日期/)
      assert.equal(await card.count(), 4)
      await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
      await input.fill('删除误建的周临，别改成作废。保留周宁和正文，送审。')
      await input.press('Enter')
      await wait('人物和关系移除稿已送审。')
      const correction = card.filter({ hasText: '移除人物' })
      await correction.locator('.dwDeltaInfo').getByText('移除关系', { exact: true }).waitFor()
      await correction.getByRole('button', { name: /移除人物 · 周临/ }).press('Enter')
      await correction.locator('.dwDeltaInfo').getByText('character:extra', { exact: true }).waitFor()
      await correction.getByText(/核对设定明细/).click()
      await correction.locator('.dwSettings').getByText('移除关系', { exact: true }).waitFor()
      await correction.locator('.dwSettings').getByText('character:extra', { exact: true }).waitFor()
      assert.equal(db.head(first.book).project.relations.length, 1)
      await correction.getByText('查看详情 ↗').click()
      await panel.getByText('采纳本稿',{exact:true}).click()
      await correction.getByText('已采纳 · v4').waitFor()
      const final = db.head(first.book).project
      assert.deepEqual(
        final.entities.map((e) => e.id),
        ['zhou', 'station']
      )
      assert.equal(final.relations.length, 0)
      assert.match(final.passages[1].text, /车票印的是明天的日期/)
      await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
      await input.fill('编排车站的明暗线，先只设计剧情，不写手稿。')
      await input.press('Enter')
      await wait('明暗线剧本已送审。')
      const history = card.filter({ hasText: '编排明暗线剧本' })
      await history.locator('.dwScriptChange summary').filter({hasText:'核对日期'}).click()
      await history.getByText(/发现值班簿也比今天快了/).first().waitFor()
      await history.getByText('明线 / 值班簿',{exact:true}).waitFor()
      assert.equal(db.head(first.book).project.beats.length,1)
      await history.getByText('采纳本稿',{exact:true}).click()
      await history.getByText('已采纳 · v5').waitFor()
      const scripted = db.head(first.book)
      assert.equal(scripted.project.beats.length,3)
      assert.equal(scripted.through,2)
      assert.deepEqual(scripted.project.passages,final.passages)
      assert.deepEqual(scripted.project.works,final.works)
      await history.getByText('查看详情',{exact:true}).click()
      await panel.getByText('探索',{exact:true}).click()
      await panel.locator('.dwPages').getByText('故事线',{exact:true}).click()
      const ledger=panel.locator('.dwThreads')
      await ledger.locator('.dwThreadGrid').getByText('值班簿',{exact:true}).click()
      await ledger.getByText('阅读本线剧本 ↗').click()
      const script=panel.locator('.dwProduction')
      assert.equal(await script.getByLabel('筛选剧本故事线').inputValue(),'ledger')
      await script.locator('.dwBeat h3').getByText('未寄出的信',{exact:true}).first().waitFor()
      await script.getByText(/尚未发生/).first().waitFor()
      assert.equal(await script.getByText('‹ 上一节点').count(),0)
      await script.locator('.dwBeat').getByText(/发现值班簿也比今天快了/).waitFor()
      await page.setViewportSize({width:390,height:844})
      assert.ok(await script.evaluate((el) => el.scrollWidth <= el.clientWidth+1))
      assert.deepEqual(errors, [])
      console.log(
        'Official DSH Web passed: first story, replay, inline approval and rejection, manuscript and entity removal'
      )
    } finally {
      db.close()
    }
  } else if (process.argv.includes('--resume')) {
    await page.getByLabel('世界名称').fill('潮汐来信')
    await example('港口')
    await wait('故事脉络')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const { resume } = await import('./resume.mjs')
    await resume({ page, click, wait, inspectBook })
    assert.deepEqual(errors, [])
  } else if (live && process.argv.includes('--thread-journal')) {
    await page.getByLabel('世界名称').fill('双灯记')
    await click('创建空白世界')
    await wait('写下第一个场景')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const { threadJournal } = await import('./thread-journal.mjs')
    await threadJournal({ page, click, wait, inspectBook })
    assert.deepEqual(errors, [])
  } else if (live && process.argv.includes('--open-book')) {
    await page.getByLabel('世界名称').fill('末班车')
    await click('创建空白世界')
    await wait('写下第一个场景')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const { openBook } = await import('./open-book.mjs')
    await openBook({ page, click, wait, inspectBook })
    assert.deepEqual(errors, [])
  } else if (process.argv.includes('--open-campus')) {
    await page.getByLabel('世界名称').fill('纸条的背面')
    await example('文化祭')
    await wait('故事脉络')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const { continueCampus } = await import('./open-campus.mjs')
    await continueCampus({ page, click, wait, inspectBook, live })
    assert.deepEqual(errors, [])
  } else if ((live && process.argv.includes('--serial')) || process.argv.includes('--open-writing')) {
    await page.getByLabel('世界名称').fill('潮汐来信')
    await example('港口')
    await wait('故事脉络')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const { serial } = process.argv.includes('--open-writing')
      ? await import('./open-writing.mjs')
      : await import('./serial.mjs')
    await serial({ page, click, wait, inspectBook })
    assert.deepEqual(errors, [])
  } else if (live && process.argv.includes('--lines')) {
    await page.getByLabel('世界名称').fill('纸条的背面')
    await example('文化祭')
    const panel = page.locator('.dwe').last()
    await panel.locator('.dwGap').waitFor()
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    await panel.locator('.dwLineLink').click()
    const desk = page.locator('dialog.dwLineDesk')
    await desk.getByLabel('在世界线上添加锚点').click()
    const goal = desk.getByLabel('锚点事件')
    await goal.fill('礼堂门口等人')
    await desk.getByLabel('行动人物').selectOption('小满')
    await desk.getByText('＋ 添加锚点').click()
    await goal.fill('把误会说清')
    await desk.getByLabel('故事时刻').fill('6')
    await desk.getByLabel('从礼堂门口等人连线').click()
    await desk.getByLabel('选择锚点 把误会说清').click()
    await desk.getByText('保存草图').click()
    await desk.getByText('已保存独立草稿。').waitFor()
    const start = Date.now()
    await desk.getByText('引用草图到对话').click()
    const sketchInput=page.locator('[data-composer-input]:visible').first()
    await sketchInput.getByRole('button',{name:'移除引用'}).waitFor()
    await page.keyboard.insertText('比较鼓起勇气坦白和仍然犹豫两条走向。只试演，保留两个版本的差异。')
    await sketchInput.press('Enter')
    await panel.locator('.dwLineLink').click()
    await desk.getByText('＋ 规划推演').click()
    const streamed = desk
      .locator('.dwLive[data-tick]')
      .first()
      .waitFor({ timeout: 180000 })
      .then(
        () => true,
        () => false
      )
    await desk.getByText(/已收到推演结果/).waitFor({ timeout: 180000 })
    await page
      .getByText(/已完成，用时/)
      .first()
      .waitFor({ state: 'attached', timeout: 120000 })
    await desk.getByText(/已收到推演结果/).waitFor()
    const report = inspectBook((db, head) => {
      assert.equal(head.base, 0)
      assert.equal(head.through, 3)
      assert.equal(db.list().length, 1)
      const session = db.trace(head.book).find((e) => e.source === '保存推演草图').session
      return db.sketch(session, head.book, head.request).report
    })
    console.log(
      'Sketch',
      Date.now() - start,
      report.firstDifference,
      report.paths.map((p) => [p.id, p.valid, p.anchors.map((a) => a.state), p.blockers])
    )
    for (const p of report.paths) await desk.locator('.dwOutcome').getByText(p.id, { exact: true }).waitFor()
    await desk.screenshot({ path: 'dist/flash-lines.png' })
    assert.ok(await streamed)
    assert.ok(report.firstDifference !== null)
    const usable = report.paths.filter((p) => p.valid && p.anchors.some((a) => a.state === 'met'))
    assert.ok(usable.length >= 2)
    assert.ok(usable.some((p) => p.anchors.every((a) => a.state === 'met')))
    assert.deepEqual(errors, [])
  } else if (process.argv.includes('--campus')) {
    await page.getByLabel('世界名称').fill('纸条的背面')
    await example('文化祭')
    page.on('console', (m) => {
      if (m.type() === 'error' && m.text().includes('THREE.WebGL')) errors.push(m.text())
    })
    const panel = page.locator('.dwe').last()
    await panel.locator('.dwGap').click()
    const contrast = panel.locator('.dwContrast')
    await contrast.waitFor()
    await panel.screenshot({ path: 'dist/dsh-campus.png' })
    await contrast.getByText('查看事实依据', { exact: false }).click()
    await wait('事件资料')
    await click('概览')
    await panel.locator('.dwGap').click()
    await contrast.getByText('查看小满的视角 ↗').click()
    await wait('暗恋')
    const viewpoint = panel.getByLabel('人物视角')
    assert.equal(await viewpoint.locator('option:checked').innerText(), '小满')
    await panel.screenshot({ path: 'dist/dsh-attitude.png' })
    await viewpoint.selectOption({ label: '林澈' })
    assert.equal(await viewpoint.locator('option:checked').innerText(), '林澈')
    assert.doesNotMatch(await panel.innerText(), /暗恋|自作多情/)
    await click('概览')
    await catalog()
    const filters = page.getByLabel('资料类型')
    await filters.locator('option[value="attitude"]').waitFor({ state: 'attached' })
    assert.doesNotMatch(await filters.innerText(), /势力|协商|行程|占用|日程/)
    assert.deepEqual(errors, [])
    await click('概览')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    const input = page.locator('[data-composer-input]:visible').first()
    await input.fill(
      '保留纸条误会。先试演到语音送达，给小满设计一个没有预设的回应并写一段喜剧正文。请用 event.put 的 response 标注消息依据和动机，在草稿核对小满和林澈所知，推进到 T5 并送审。'
    )
    await input.press('Enter')
    await page
      .getByText('审阅 1', { exact: true })
      .first()
      .waitFor({ timeout: live ? 180000 : 20000 })
    if (!live) {
      await wait('本轮正文已送审。')
      await page
        .getByText(/已完成，用时/)
        .first()
        .click()
      await page.getByText('已调用工具', { exact: true }).first().click()
      const paths = page.locator('.dwPaths').first()
      await paths.getByRole('button', { name: /直说/ }).click()
      assert.match(await paths.innerText(), /直接要回纸条/)
      await paths.getByRole('button', { name: /试探/ }).click()
      assert.match(await paths.innerText(), /各线均达成/)
      await paths.screenshot({ path: 'dist/dsh-worldlines.png' })
      await paths.getByRole('button', { name: /直说/ }).click()
      await paths.getByText('保存选中路径 ↗').click()
      const desk = page.locator('dialog.dwLineDesk')
      await desk.getByText('预览世界线').click()
      await desk.getByText('确认创建世界线').click()
      await desk.getByText(/已创建「直说」/).waitFor()
      await desk.getByText('关闭').click()
      assert.match(await panel.innerText(), /正史 v1 · T3/)
      await paths.getByText('保存选中路径 ↗').click()
      await desk.getByRole('button', { name: '另存为候选稿' }).click()
      await desk.waitFor({ state: 'hidden' })
      await panel.locator('.dwTaskReport').getByText('只留草稿', { exact: true }).waitFor()
      await panel.getByRole('button', { name: '试演 · 直说', exact: true }).waitFor()
      assert.match(await panel.innerText(), /正史 v1 · T3/)
      await panel.locator('.dwTasks').screenshot({ path: 'dist/dsh-trial-draft.png' })
    }
    await click('审阅 1')
    await page.locator('.dwProposal').filter({ hasText: '对比基线 v1' }).first().waitFor()
    const reason = panel.locator('.dwResponse').first()
    await reason.waitFor()
    if (!live) assert.match(await panel.locator('.dwAnchors').innerText(), /小满知道了邀约对象/)
    assert.match(await reason.innerText(), /T4 收到 · 夏禾的语音/)
    await panel.locator('.dwRevision').first().waitFor()
    await panel.screenshot({ path: 'dist/dsh-response.png' })
    assert.match(await panel.innerText(), /正史 v1 · T3/)
    await click('采纳本稿')
    await page
      .locator('.dwTerminal .dwHeading')
      .getByText(/正史 v2 · T5/)
      .first()
      .waitFor()
    await click('概览')
    if (!live) assert.equal(await panel.locator('.dwGap').count(), 0)
    else
      inspectBook((db, head) => {
        const old = db.baseline(head)
        assert.deepEqual(
          head.events.filter((e) => e.at <= 3),
          old.events
        )
        assert.ok(
          head.project.passages.some(
            (p) =>
              p.text.trim() &&
              !old.project.passages.some((before) => before.id === p.id && before.text === p.text)
          )
        )
        const reports = received(head.events, '小满', 5)
        assert.ok(
          reports.some(
            (r) => r.source === 'clarify' && r.delivered === 4 && r.message.believes?.邀约对象 === '小满'
          )
        )
        assert.ok(
          head.events.some(
            (e) =>
              e.status === 'success' &&
              e.actor === '小满' &&
              e.response?.source === 'clarify' &&
              e.at >= 4 &&
              e.at <= 5
          )
        )
        const belief = beliefs(head.events, '小满', 5).get('邀约对象')
        if (belief?.value !== '小满')
          assert.ok(
            reports.some(
              (r) => r.delivered >= 4 && r.source !== 'clarify' && r.message.believes?.邀约对象 === '夏禾'
            )
          )
        console.log('T5 belief', belief)
      })
    if (!live) {
      await panel.locator('.dwLineLink').click()
      const desk = page.locator('dialog.dwLineDesk')
      const map = desk.getByLabel('世界线谱系图')
      const hover = desk.getByRole('tooltip')
      const past = map.getByRole('button', { name: '主线 v1 · T3' })
      await desk.locator('.dwTickFlow').waitFor()
      await past.hover()
      await hover.getByText(/起始线/).waitFor()
      assert.equal(await past.getAttribute('aria-pressed'), 'false')
      await page.keyboard.press('Escape')
      await hover.waitFor({ state: 'hidden' })
      await past.click()
      await desk.getByLabel('追踪实体').selectOption('character:小满')
      const note = desk.locator('.dwTickFlow').getByText('纸条背面')
      await note.hover()
      await hover.getByText(/那行字/).waitFor()
      await note.click()
      await desk
        .getByLabel('节点详情', { exact: true })
        .getByText(/那行字/)
        .waitFor()
      await map.getByRole('button', { name: '直说 v1 · T5' }).click()
      await desk.locator('.dwTickFlow').getByText('夏禾的语音').click()
      assert.match(await desk.getByLabel('节点详情', { exact: true }).innerText(), /T4/)
      await desk
        .locator('.dwPins')
        .getByText(/小满知道了邀约对象/)
        .click()
      await desk
        .getByLabel('节点详情', { exact: true })
        .getByText(/追溯依据/)
        .click()
      assert.match(await desk.getByLabel('节点详情', { exact: true }).innerText(), /发出语音/)
      await map.getByRole('button', { name: '主线 v2 · T5' }).press('Enter')
      await desk.getByLabel('放大谱系').click()
      await desk.locator('.dwZoomLabel').first().waitFor()
      await desk.getByText('115%', { exact: true }).click()
      await desk.getByLabel('世界线操作').selectOption('compare')
      await desk.getByText(/事件差异/).waitFor()
      await desk.screenshot({ path: 'dist/dsh-lines.png' })
      await desk.getByLabel('世界线操作').selectOption('parallel')
      await desk.getByLabel('新世界线名称').fill('试探之后')
      await desk.getByPlaceholder('第二条新线名称').fill('直说之后')
      await desk.getByPlaceholder('共同章节名称').fill('放学')
      await desk.getByRole('checkbox', { name: /小满知道了邀约对象/ }).check()
      await desk.locator('textarea').fill('钟声响起，礼堂的大门开了。')
      await desk.getByText('预览世界线').click()
      await desk.getByText('确认创建世界线').click()
      await desk.getByText(/已创建「试探之后」/).waitFor()
      await desk.getByLabel('切换到直说之后', { exact: true }).waitFor()
      await desk.getByLabel('世界线操作').selectOption('meeting')
      await desk.getByLabel('对方版本').selectOption({ label: '直说 · v1 · T5' })
      await desk.getByLabel('来访人物').selectOption({ label: '小满' })
      await desk.getByLabel('本线接触人').selectOption({ label: '林澈' })
      await desk.getByLabel('来访者新身份').fill('另一个小满')
      await desk.getByLabel('新世界线名称').fill('两封情书')
      await desk.locator('textarea').fill('另一个小满站在礼堂门口。')
      await desk.getByText('预览世界线').click()
      await desk.getByText('确认创建世界线').click()
      await desk.getByText(/已创建「两封情书」/).waitFor()
      await map.getByRole('button', { name: '两封情书 v1 · T6' }).click()
      await desk.getByLabel('追踪实体').selectOption('character:另一个小满')
      await desk.locator('.dwTickFlow').getByText('小满 跨线来访').waitFor()
      await desk.getByLabel('追踪实体').selectOption('character:小满')
      await desk.screenshot({ path: 'dist/dsh-line-map.png' })
      await page.setViewportSize({ width: 390, height: 844 })
      await desk.locator('.dwMapPort').waitFor()
      assert.ok(await desk.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
      await desk.screenshot({ path: 'dist/dsh-line-mobile.png' })
      await page.setViewportSize({ width: 1480, height: 900 })
      await desk.getByLabel('切换到两封情书').click()
      await panel
        .getByText(/两封情书 · 正史 v1 · T6/)
        .first()
        .waitFor()
      await panel.locator('.dwLineLink').click()
      await desk.getByLabel('回看视角').selectOption('author')
      await desk
        .getByText(/另一个小满站在礼堂门口/)
        .first()
        .waitFor()
      await desk.getByLabel('切换到直说', { exact: true }).click()
      await panel
        .getByText(/直说 · 正史 v1 · T5/)
        .first()
        .waitFor()
      await panel.locator('.dwLineLink').click()
      await desk.getByLabel('世界线操作').selectOption('fork')
      await desk.getByLabel('新世界线名称').fill('再试一次')
      await desk.getByRole('checkbox', { name: /直接开口/ }).check()
      await desk.getByText('预览世界线').click()
      await desk.getByText('确认创建世界线').click()
      await desk.getByText(/已创建「再试一次」/).waitFor()
      await desk.getByLabel('切换到主线').click()
      await panel
        .getByText(/主线 · 正史 v2 · T5/)
        .first()
        .waitFor()
      await panel.locator('.dwLineLink').click()
      const mountedMap = await map.elementHandle()
      await desk.getByLabel('在世界线上添加锚点').click()
      assert.ok(await mountedMap.evaluate((el) => el.isConnected))
      const goal = desk.getByLabel('锚点事件')
      await goal.fill('礼堂门口等人')
      await desk.getByLabel('行动人物').selectOption('小满')
      await desk.getByText('＋ 添加锚点').click()
      await goal.fill('把误会说清')
      await desk.getByLabel('故事时刻').fill('8')
      await desk.getByLabel('从礼堂门口等人连线').click()
      await desk.getByLabel('选择锚点 把误会说清').click()
      await desk.getByText('撤销', { exact: true }).click()
      assert.equal(await desk.getByLabel('前置条件').inputValue(), '')
      await desk.getByText('重做', { exact: true }).click()
      assert.match(await desk.getByLabel('前置条件').inputValue(), /^p/)
      const second = desk.getByLabel('选择锚点 把误会说清')
      await second.click({ modifiers: ['Shift'] })
      await desk.getByText(/仅保留选中及前置 · 2/).waitFor()
      await desk.getByText('取消框选').click()
      const firstBox = await desk.getByLabel('选择锚点 礼堂门口等人').boundingBox()
      await page.keyboard.down('Shift')
      await page.mouse.move(firstBox.x - 8, firstBox.y - 12)
      await page.mouse.down()
      await page.mouse.move(firstBox.x + firstBox.width + 6, firstBox.y + firstBox.height + 8, { steps: 5 })
      await page.mouse.up()
      await page.keyboard.up('Shift')
      await desk.getByText(/仅保留选中及前置 · 1/).click()
      assert.equal(await desk.locator('.dwBeat').count(), 1)
      await desk.getByText('撤销', { exact: true }).click()
      assert.equal(await desk.locator('.dwBeat').count(), 2)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const beat = desk.locator('.dwBeat').last()
      await page.setViewportSize({ width: 394, height: 844 })
      await beat.focus()
      await page.setViewportSize({ width: 390, height: 844 })
      await hover.waitFor()
      await page.setViewportSize({ width: 386, height: 844 })
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      )
      assert.equal(await beat.getAttribute('aria-describedby'), await hover.getAttribute('id'))
      const r = await hover.boundingBox()
      assert.ok(r.x >= 0 && r.x + r.width <= 386)
      assert.ok(await desk.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
      await page.keyboard.press('Escape')
      await hover.waitFor({ state: 'hidden' })
      assert.ok(await desk.isVisible())
      await page.setViewportSize({ width: 1480, height: 900 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await desk.getByText('保存草图').click()
      await desk.getByText('已保存独立草稿。').waitFor()
      await desk.getByText('← 返回谱系').click()
      await desk.getByText('＋ 规划推演').click()
      await desk.getByText('已保存独立草稿。').waitFor()
      await desk.getByLabel('选择锚点 把误会说清').focus()
      await hover.getByText(/前置 · 礼堂门口等人/).waitFor()
      await page.keyboard.press('Escape')
      await desk.screenshot({ path: 'dist/dsh-plan.png' })
      await desk.getByText('引用草图到对话').click()
      const sketchInput=page.locator('[data-composer-input]:visible').first()
      await sketchInput.getByRole('button',{name:'移除引用'}).waitFor()
      await page.keyboard.insertText('比较鼓起勇气坦白和仍然犹豫两条走向。只试演，保留两个版本的差异。')
      await sketchInput.press('Enter')
      await panel.locator('.dwLineLink').click()
      await desk.getByText('＋ 规划推演').click()
      // A quick first tick can pass between browser paints. Assert that
      // streaming is visible, then inspect each exact tick via saved frames.
      const liveFrame = desk.locator('.dwLive[data-mode="live"]')
      await liveFrame.waitFor()
      assert.equal(await desk.getByText('保存选中路径 ↗').count(), 0)
      await desk.screenshot({ path: 'dist/dsh-live.png' })
      // Leaving the desk must not abort the agent turn or dispatch another one.
      await desk.getByText('关闭', { exact: true }).click()
      await panel.locator('.dwLineLink').click()
      await desk.getByText('＋ 规划推演').click()
      await desk.getByText(/已收到推演结果/).waitFor({ timeout: 18000 })
      await desk.getByRole('button', { name: /回看推演 ·/ }).click()
      await desk.locator('.dwLive[data-mode="replay"][data-tick="6"]').waitFor()
      assert.equal(await desk.locator('.dwBeat[data-hit="met"]').count(), 1)
      assert.equal(await desk.locator('.dwBeat[data-hit="waiting"]').count(), 1)
      assert.equal(await desk.getByText('保存选中路径 ↗').count(), 0)
      await desk.getByRole('button', { name: '下一步', exact: true }).click()
      await desk.locator('.dwLive[data-tick="7"]').waitFor()
      await desk.locator('.dwStop').getByText('礼堂钟响').waitFor()
      await desk.screenshot({ path: 'dist/dsh-replay.png' })
      await desk.getByLabel('推演回看时刻').press('End')
      await desk.locator('.dwLive[data-tick="8"]').waitFor()
      await desk.getByText('返回推演结果').click()
      await desk.locator('.dwPaths').getByRole('button', { name: /犹豫/ }).click()
      assert.equal(await desk.locator('.dwBeat[data-hit=violated]').count(), 1)
      const outcome = desk.locator('.dwOutcome').filter({ hasText: '坦白' })
      await outcome.hover()
      await hover.getByText(/校验通过/).waitFor()
      assert.equal(await outcome.getAttribute('aria-pressed'), 'false')
      console.log('GPU layer:', await desk.locator('.dwSpace').getAttribute('data-ready'))
      await desk.screenshot({ path: 'dist/dsh-hover.png' })
      await page.keyboard.press('Escape')
      await desk.screenshot({ path: 'dist/dsh-plan-result.png' })
      await outcome.click()
      assert.equal(await outcome.getAttribute('aria-pressed'), 'true')
      await desk.locator('.dwPaths').getByRole('button', { name: /坦白/ }).click()
      await desk.getByText('保存选中路径 ↗').click()
      await desk.getByText('预览世界线').click()
      await desk.getByText('确认创建世界线').click()
      await desk.getByText(/已创建「坦白」/).waitFor()
      await desk.getByText('关闭').click()
      await wait('两条候选已试演。')
      assert.match(await panel.innerText(), /主线 · 正史 v2 · T5/)
    }
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: school festival, private feelings, receipt, response and approval')
  } else if (process.argv.includes('--tide')) {
    await page.getByLabel('世界名称').fill('渡口')
    await example('渡船会')
    await page.locator('.dwSchedule').filter({ hasText: '油坊早班' }).click()
    const stopped = page.locator('.dwInterrupted').first()
    await stopped.waitFor()
    assert.match(await stopped.innerText(), /油籽 −1 · 未产出/)
    await stopped.screenshot({ path: 'dist/dsh-stop.png' })
    await stopped.getByText('查看日程 ↗').click()
    await page
      .getByText(/下次 T8/)
      .first()
      .waitFor()
    await click('‹ 返回')
    await stopped.getByText('查看原因 · 山口起风').click()
    await page
      .locator('.dwe section')
      .filter({ hasText: '山风吹开了油坊的顶窗' })
      .getByText('事件资料', { exact: true })
      .waitFor()
    await click('概览')
    const busy = page.locator('.dwBusy').first()
    await busy.waitFor()
    await busy.screenshot({ path: 'dist/dsh-occupation.png' })
    await busy.click()
    await wait('可再次行动　T6')
    await click('受阻 · 周掌柜 · 借船 ↗')
    await click('查看占用 · 白鹭号')
    await wait('灯油 −2 · 余 1')
    await click('概览')
    await page.locator('.dwPulse .dwItem').filter({ hasText: '亲自绕行北汊' }).first().click()
    const decision = page.locator('.dwPursuit').first()
    await decision.waitFor()
    assert.match(await decision.innerText(), /对周掌柜的信任为 -30/)
    await decision.screenshot({ path: 'dist/dsh-pursuit.png' })
    await decision.getByText('查看依据 · 核查名册').click()
    await page
      .locator('.dwe section')
      .filter({ hasText: '沈澄在名册上找到了周掌柜涂改的船号。' })
      .getByText('事件资料', { exact: true })
      .waitFor()
    await click('概览')
    await catalog()
    const topics = page.getByLabel('资料专题')
    await topics.selectOption({
      label: await topics
        .locator('option')
        .filter({ hasText: /^势力 ·/ })
        .innerText()
    })
    await wait('渡船会 · 已送达')
    await click('时间线')
    await page.getByLabel('按主题查看').selectOption({ label: '故事线' })
    await wait('渡口 · 阶段 1/1')
    await wait('引航 · 阶段 0/1')
    await page.screenshot({ path: 'dist/dsh-storylines.png' })
    await click('图谱')
    const map = page.locator('.dwTerminal .atlas').first()
    const pick = map.getByLabel('聚焦人物或地点')
    await pick.selectOption({ label: '地点 · 南渡口' })
    assert.equal(await map.locator('.dwSatellite.person').count(), 0)
    await map.getByLabel('世界时间').press('Home')
    await map.locator('.dwSatellite.person').filter({ hasText: '叶舟' }).click()
    assert.match(await map.locator('.dwInspector').innerText(), /当前状态 · 南渡口/)
    await map.getByLabel('世界时间').press('End')
    assert.match(await map.locator('.dwInspector').innerText(), /当前状态 · 在途/)
    await map.getByLabel('筛选事件').fill('叶舟')
    await pick.selectOption({ label: '地点 · 南渡口' })
    assert.equal(await map.locator('.dwSatellite.person').count(), 0)
    await map.getByLabel('筛选事件').fill('')
    await map.getByLabel('观察视角').selectOption({ label: '沈澄 所知' })
    await map.locator('.dwHub').waitFor()
    assert.doesNotMatch(
      await map
        .locator('.dwMapGrid')
        .allInnerTexts()
        .then((rows) => rows.join('')),
      /南渡口|查看事件资料/
    )
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: tide scenario, faction, receipt, storyline stages')
  } else if (process.argv.includes('--pact')) {
    await page.getByLabel('世界名称').fill('雾港')
    await example('雾港同盟')
    await wait('故事脉络')
    const digest = page.locator('.dwe').last()
    const scope = digest.locator('.dwChart')
    const readout = scope.locator('.dwReadout')
    const lastEvent = await readout.innerText()
    await scope.getByLabel('上一事件').click()
    assert.notEqual(await readout.innerText(), lastEvent)
    await scope.getByLabel('下一事件').click()
    assert.equal(await readout.innerText(), lastEvent)
    await digest.screenshot({ path: 'dist/dsh-digest.png' })
    await digest.getByLabel('切换至深色观测').click()
    await digest.getByLabel('切换至浅色档案').waitFor()
    await digest.screenshot({ path: 'dist/dsh-night.png' })
    await digest.getByLabel('切换至浅色档案').click()
    await digest.evaluate((el) => (el.style.width = '320px'))
    assert.ok(await digest.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await digest.screenshot({ path: 'dist/dsh-compact.png' })
    await digest.evaluate((el) => el.style.removeProperty('width'))
    const group = scope.locator('.dwPoint').filter({ hasText: '3' }).first()
    await group.click()
    const before = await readout.innerText()
    await group.click()
    assert.notEqual(await readout.innerText(), before)
    await readout.click()
    await digest.getByLabel('选择故事线').waitFor()
    await click('概览')
    const pulse = digest.locator('.dwPulse')
    await pulse.screenshot({ path: 'dist/dsh-pulse.png' })
    const more = pulse.locator('.dwExpand')
    const folded = await pulse.locator('.dwItem').count()
    await more.click()
    assert.ok((await pulse.locator('.dwItem').count()) > folded)
    await more.click()
    await pulse.getByText('证据已齐 · 下一段进入回收期').click()
    const clue = digest.locator('.dwCheck')
    await clue.screenshot({ path: 'dist/dsh-clue.png' })
    await clue.getByText('缺口正对着旗上的那一半').click()
    assert.match(await digest.getByLabel('正史原文').inputValue(), /岸哨取出/)
    await click('概览')
    await pulse.locator('.dwSources button').first().click()
    await wait('滩头升起求救旗')
    await click('概览')
    await pulse.locator('.dwItem').first().click()
    await wait('事件资料')
    await click('概览')
    await catalog()
    await page.getByLabel('资料专题').selectOption({ label: '协商 · 1' })
    await wait('雾港同盟 · 要求加价')
    await click('资料库')
    await page.getByLabel('资料专题').selectOption({ label: '动机 · 1' })
    await wait('沈澄 · 先救滩头 · 自认达成')
    await click('时间线')
    await page.getByLabel('按主题查看').selectOption({ label: '暗线' })
    await wait('T5 · 沈澄放下救生筏')
    await page.screenshot({ path: 'dist/dsh-opportunities.png' })
    await click('查看来源 · T5')
    await wait('沈澄放下救生筏')
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: pact, drives, negotiations and opportunities')
  } else await harbor()
  async function harbor() {
    await page.getByLabel('世界名称').fill('潮汐来信')
    await example('港口')
    await wait('故事脉络')
    await page.locator('.dwMore summary').click()
    await page.locator('.dwe').getByRole('button', { name: '上下文', exact: true }).click()
    await page
      .locator('.dwe')
      .getByText(/本轮世界摘要/)
      .waitFor()
    await page
      .locator('.dwe')
      .getByText(/simulation · 已纳入/)
      .waitFor()
    assert.doesNotMatch(await page.locator('.dwe').last().innerText(), /逾期伏笔 0|素材版本 0/)
    await click('概览')
    await click('请选择模型')
    await page.getByText('World Fixture', { exact: true }).last().click()
    if (live) {
      const start = Date.now()
      const input = page.locator('[data-composer-input]:visible').first()
      await input.fill(
        '请先搜索罗岚并沿关系查证，再写到 T9，追加一段包含“铁索”的正文，保留密报的悬念。使用可恢复任务，验收条件必须包含正文中的铁索，再验证并送审。送审后只回复「已送审」。'
      )
      await input.press('Enter')
      await page.getByText('审阅 1', { exact: true }).first().waitFor({ timeout: 180000 })
      await page
        .getByText(/^已送审[。.]?$/)
        .first()
        .waitFor({ timeout: 60000 })
      await click('轨迹')
      await page
        .getByText(/world_submit/)
        .first()
        .waitFor()
      const trail = await page.locator('body').innerText()
      for (const name of ['world_query', 'world_edit', 'world_submit'])
        assert.ok(trail.includes(name), '缺少 ' + name)
      await click('对话')
      await click('审阅 1')
      await page.locator('.dwProposal').filter({ hasText: '对比基线 v1' }).first().waitFor()
      await wait('世界变化 · T8 → T9')
      await page.locator('.dwe p').filter({ hasText: '铁索' }).first().waitFor()
      await click('采纳本稿')
      await page
        .locator('.dwTerminal .dwHeading')
        .getByText(/正史 v2 · T9/)
        .first()
        .waitFor()
      inspectBook((db, head) => {
        const task = db.tasks(head.book).find((t) => t.proposal === head.request)
        const { checks } = JSON.parse(db.task(head.book, task.task).payload)
        assert.ok(
          checks.some(
            (c) =>
              c.kind === 'passage' &&
              c.contains.includes('铁索') &&
              head.project.passages.some((p) => p.id === c.id && p.text.includes(c.contains))
          )
        )
      })
      await input.fill('核对刚才的任务，查询作者决定与增量变化，若已采纳只回复「确认版本 v2」。')
      await input.press('Enter')
      await page
        .getByText(/^确认版本 v2[。.]?$/)
        .first()
        .waitFor({ timeout: 120000 })
      await click('轨迹')
      for (const name of ['world_read']) await page.getByText(new RegExp(name)).first().waitFor()
      assert.deepEqual(errors, [])
      console.log('Live model authoring and review passed in', Date.now() - start, 'ms')
    } else {
      for (const [round, prompt] of ['让沈澄在灯塔修灯，写到下次变化。', '沿用前文，再写一段。'].entries()) {
        const input = page.locator('[data-composer-input]:visible').first()
        await input.fill(prompt)
        await input.press('Enter')
        await wait('审阅 1')
        await page.getByText('本轮正文已送审。', { exact: true }).nth(round).waitFor()
        if (round === 0) {
          await click('轨迹')
          await page
            .getByText(/world_submit/)
            .first()
            .waitFor()
          const trajectory = await page.locator('body').innerText()
          for (const tool of ['world_read', 'world_query', 'world_edit', 'world_submit'])
            assert.ok(trajectory.includes(tool))
          assert.match(trajectory, /world_simulate/)
          assert.ok(trajectory.includes(prompt))
          assert.equal(trajectory.match(/当前创作倾向「通用」/g)?.length, 1, 'mode reminder should appear once')
          await page.screenshot({ path: 'dist/dsh-trajectory.png' })
          await click('对话')
          await page
            .getByText(/已完成，用时/)
            .first()
            .click()
          await page.getByText('已调用工具', { exact: true }).first().click()
          await wait('提交审阅')
          await page.screenshot({ path: 'dist/dsh-chat.png' })
          await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
          await click('查看送审稿')
          await wait('世界变化 · T8 → T9')
          await click('概览')
        }
        await click('审阅 1')
        await page
          .locator('.dwProposal')
          .filter({ hasText: '对比基线 v' + (round + 1) })
          .first()
          .waitFor()
        await wait('灯芯轻轻一跳，远处的铁索又响了。')
        await wait('世界变化 · T' + (round + 8) + ' → T' + (round + 9))
        const review = page.locator('.dwProposal').first()
        const scene = round === 0 ? '夜调港簿' : '封存港簿'
        await review.locator('.dwMovement').getByRole('button', { name: /剧情演进/ }).click()
        await review.locator('.dwChangePoint').filter({ hasText: scene }).click()
        await review.locator('.dwDeltaInspect strong').filter({ hasText: scene }).waitFor()
        await review.getByText(/核对事件与信任明细/).click()
        await page
          .locator('.dwe summary')
          .filter({ hasText: scene })
          .first()
          .waitFor()
        if (!round) await wait('罗岚 对 值夜人 的信任 · 40 → 55')
        if (!round) await page.screenshot({ path: 'dist/dsh-review.png' })
        if (round) await page.locator('.dwReviewDecision summary').first().click()
        if (round) await page.locator('.dwReviewDecision:visible').getByLabel('审核意见').fill('保留悬念')
        await page.locator('.dwReviewDecision:visible').getByText(round === 0 ? '采纳本稿' : '仅退回',{exact:true}).click()
        await click('概览')
        await wait('审阅 0')
        await page
          .locator('.dwTerminal .dwHeading')
          .getByText(/正史 v2 · T9/)
          .first()
          .waitFor()
      }
      await page.locator('.dwShift').filter({ hasText: '40 → 55' }).getByText('+15').click()
      await wait('对值夜人的信任 55')
      await click('概览')
      await click('审阅 0')
      await page.locator('.dwe').last().getByText('任务', { exact: true }).click()
      await page.locator('.dwTerminal').getByText('推进暗线并写出铁索声', { exact: true }).first().click()
      await wait('作者意见 · 保留悬念')
      await page.screenshot({ path: 'dist/dsh-tasks.png' })
      await click('概览')
      await catalog()
      await page.getByLabel('搜索世界').fill('罗岚')
      await page.locator('.dwItem').filter({ hasText: '人物罗岚' }).first().click()
      await wait('对值夜人的信任 55')
      await page.locator('.dwe').last().screenshot({ path: 'dist/dsh-person.png' })
      await click('切换人物视角')
      const actor = page.getByLabel('人物视角')
      await actor.selectOption({ label: '罗岚' })
      await wait('对值夜人的信任 55')
      await wait('值夜人交来的油箱拓印与封条吻合。')
      await page.screenshot({ path: 'dist/dsh-mind.png' })
      await actor.selectOption({ label: '沈澄' })
      assert.doesNotMatch(await page.locator('.dwe').last().innerText(), /油箱拓印|对值夜人的信任/)
      await click('概览')
      await click('审阅 0')
      await click('记录')
      assert.match(await page.locator('.dwe').last().innerText(), /world_submit/)
      await click('世界')
      await page.locator('.dwe nav').first().waitFor()
      const atlas = page.locator('.dwe .atlas').first()
      const time = atlas.getByLabel('世界时间')
      await time.waitFor()
      assert.equal(await time.inputValue(), '9')
      await atlas.getByLabel('回放速度').selectOption('375')
      await atlas.getByLabel('播放演进').click()
      await atlas.getByLabel('暂停演进').waitFor()
      await page.waitForFunction(() => document.querySelector('.atlas input[type=range]')?.value === '1')
      await atlas.getByLabel('暂停演进').click()
      const pausedAt = await time.inputValue()
      await page.waitForTimeout(490)
      assert.equal(await time.inputValue(), pausedAt)
      await atlas.getByLabel('上一时刻').click()
      assert.equal(await time.inputValue(), '0')
      await atlas.getByLabel('下一时刻').click()
      assert.equal(await time.inputValue(), '1')
      await atlas.getByLabel('播放演进').click()
      await atlas.getByLabel('播放演进').waitFor()
      assert.equal(await time.inputValue(), '9')
      await time.press('Home')
      assert.equal((await atlas.locator('table button').count()) < 5, true)
      await time.press('End')
      await atlas.locator('table button').filter({ hasText: '印痕吻合' }).click()
      const graph = atlas.locator('svg[aria-label^="人物关系"]')
      await graph.getByRole('button', { name: '沈澄' }).click()
      await graph.locator('[aria-pressed=true]').waitFor()
      await time.press('ArrowLeft')
      assert.equal(await graph.getByRole('button', { name: '沈澄' }).getAttribute('aria-pressed'), 'true')
      await time.press('End')
      await atlas.locator('table button').filter({ hasText: '印痕吻合' }).click()
      assert.ok(await atlas.locator('.currentLane button.active').count())
      await graph.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await graph.screenshot({ path: 'dist/dsh-relations.png' })
      await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
      await page.locator('.dwe h2').filter({ hasText: '潮汐来信' }).last().scrollIntoViewIfNeeded()
      await page.locator('.dwe nav').nth(1).waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.dwe nav:visible button').count(), 4)
      await page.waitForFunction(() => document.querySelector('.dwe .atlas')?.clientWidth > 900)
      await page
        .locator('.dwBody')
        .first()
        .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      const scopeChart = atlas.locator('.dwField')
      const hub = scopeChart.locator('.dwHub')
      const toggleSky = scopeChart.getByLabel('切换星图与局部关联')
      await toggleSky.click()
      const sky = scopeChart.locator('.dwSky')
      const dial = sky.locator('.dwBearing')
      await dial.filter({ hasText: 'AZ' }).waitFor()
      const beforeAngle = await dial.innerText()
      await atlas.locator('.dwMapGrid').screenshot({ path: 'dist/dsh-orbits.png' })
      await scopeChart.locator('.dwViewport').press('ArrowRight')
      await dial.filter({ hasText: 'AZ 10°' }).waitFor()
      assert.notEqual(await dial.innerText(), beforeAngle)
      const shell = page.locator('.dwTerminal').first()
      const skyStyle = () =>
        sky
          .locator('canvas')
          .evaluate((el) => [
            getComputedStyle(el.parentElement).backgroundImage,
            getComputedStyle(el).getPropertyValue('--particle')
          ])
      const daySky = await skyStyle()
      await shell.getByLabel('切换至深色观测').click()
      await dial.filter({ hasText: 'AZ 10°' }).waitFor()
      assert.notDeepEqual(await skyStyle(), daySky)
      await atlas.locator('.dwMapGrid').screenshot({ path: 'dist/dsh-orbits-night.png' })
      await shell.getByLabel('切换至浅色档案').click()
      assert.deepEqual(await skyStyle(), daySky)
      await sky.getByRole('button', { name: '追溯人物 · 沈澄' }).press('Enter')
      assert.match(await hub.innerText(), /沈澄/)
      await scopeChart.getByText('引用到对话').click()
      const ask = page.locator('[data-composer-input]:visible').first()
      await ask.getByRole('button',{name:'移除引用'}).waitFor()
      await scopeChart.getByLabel('返回上一节点').click()
      assert.match(await hub.innerText(), /印痕吻合/)
      await click('对话')
      await ask.press('End')
      await page.keyboard.insertText('核对星图选中对象。')
      await ask.press('Enter')
      await wait('已核对沈澄在 T9 的关联。')
      await click('世界')
      assert.equal(await page.locator('.dwAgentRef').count(),0)
      await atlas.locator('table button').filter({ hasText: '印痕吻合' }).click()
      if (await sky.isVisible()) await toggleSky.click()
      assert.match(await hub.innerText(), /印痕吻合/)
      await scopeChart.getByLabel('放大画布').click()
      assert.equal(await scopeChart.getByLabel('重置视野').innerText(), '115%')
      await scopeChart.getByLabel('重置视野').click()
      await scopeChart.getByLabel('聚焦人物或地点').selectOption({ label: '人物 · 沈澄' })
      assert.match(await hub.innerText(), /沈澄/)
      await scopeChart.locator('.dwSatellite.event').first().click()
      await scopeChart.getByLabel('返回上一节点').click()
      assert.match(await hub.innerText(), /沈澄/)
      await scopeChart.getByLabel('返回上一节点').click()
      assert.match(await hub.innerText(), /印痕吻合/)
      await scopeChart.evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished))
      )
      await atlas.locator('.dwMapGrid').screenshot({ path: 'dist/dsh-field.png' })
      await page.locator('.dwBody').first().screenshot({ path: 'dist/dsh-atlas.png' })
      const full = page.locator('.dwTerminal').first()
      await full.getByLabel('切换至深色观测').click()
      await full.getByLabel('切换至浅色档案').waitFor()
      await scopeChart.getByLabel('聚焦人物或地点').selectOption({ label: '人物 · 沈澄' })
      await scopeChart.evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished))
      )
      await atlas.locator('.dwMapGrid').screenshot({ path: 'dist/dsh-field-night.png' })
      await scopeChart.getByLabel('返回上一节点').click()
      await full.screenshot({ path: 'dist/dsh-atlas-night.png' })
      await full.getByLabel('切换至浅色档案').click()
      await atlas.getByText('查看原文', { exact: true }).first().click()
      const field = page.getByLabel('正史原文').first()
      await field.waitFor()
      const book = page.locator('.dwBook').first()
      await book.getByLabel('检索手稿').fill('右下角')
      await book.locator('.dwOutline button').first().click()
      assert.match(await field.inputValue(), /右下角/)
      await book.getByLabel('增大字号').click()
      assert.equal(await field.evaluate((el) => getComputedStyle(el).fontSize), '20px')
      await book.getByText('专注阅读').click()
      await book.getByText('显示目录').click()
      await book.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await book.screenshot({ path: 'dist/dsh-manuscript.png' })
      await field.focus()
      await field.evaluate((el) => el.setSelectionRange(0, 4))
      await book.getByText('引用选段到对话').click()
      await ask.getByRole('button',{name:'移除引用'}).click()
      await book.locator('.dwSelected button').last().click()
      await page.getByText('‹ 返回', { exact: true }).first().click()
      assert.deepEqual(
        await field.evaluate((el) => [el.selectionStart, el.selectionEnd, getComputedStyle(el).fontSize]),
        [0, 4, '20px']
      )
      const source = await field.inputValue()
      assert.match(source, /右下角/)
      await field.evaluate((el) => el.setSelectionRange(0, 0))
      await book.getByText('引用整段到对话').click()
      await ask.getByRole('button',{name:'移除引用'}).click()
      assert.equal(await field.evaluate((el) => el.selectionEnd - el.selectionStart), 0)
      await book.getByText('改写本段').click()
      const revised = source.replace('石缝', '门缝').replace('父亲', '祖父')
      await book.getByLabel('修改正文').fill(revised)
      await book.getByText('送审', { exact: true }).click()
      const diff = page.locator('.dwRevision').first()
      await diff.locator('ins').first().waitFor()
      await diff.locator('del').first().waitFor()
      await diff.screenshot({ path: 'dist/dsh-redline.png' })
      assert.match(await page.locator('.dwWarnings').first().innerText(), /铺垫「右下角缺了一小块」/)
      for (const [mode, expected] of [
        ['原文', source],
        ['提案', revised]
      ]) {
        await diff.getByRole('button', { name: mode, exact: true }).click()
        assert.equal(await diff.locator('p').first().textContent(), expected)
      }
      assert.deepEqual(errors, [])
      console.log(
        'Official DSH Web passed: preset, sidebar, graph lookup, failed check, repair, resumption, tool card, trace, approval, second-turn rejection and full view'
      )
    }
  }
} catch (error) {
  for (const p of browser?.contexts()[0]?.pages() ?? [])
    console.log(
      (
        await p
          .locator('.dwe')
          .last()
          .innerText({ timeout: 1000 })
          .catch(() => '')
      ).slice(0, 640)
    )
  throw error
} finally {
  await browser?.close()
  if (!live) model.close()
  if (host && host.exitCode === null) {
    const ended = once(host, 'exit')
    host.kill()
    await ended
  }
  try {
    if (installed) plugin('remove', bundle)
  } finally {
    analysis?.dispose()
    rmSync(home, { recursive: true, force: true, maxRetries: 4 })
  }
}
