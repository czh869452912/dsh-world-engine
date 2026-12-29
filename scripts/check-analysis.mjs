import { cpSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'

let step = 0,
  summaries = 0,
  original,
  version,
  failure
const source = 'station.txt'
export function prepareAnalysis(home) {
  const cwd = join(home, 'deepseek-harness', 'default-workspace')
  mkdirSync(cwd, { recursive: true })
  writeFileSync(join(cwd, source), '第一章 北站\n林岚听见了钟声。\n第二章 回信\n昨夜北站的钟没有响。')
  // The official compactor's threshold is lowered only in a disposable bundle.
  mkdirSync(resolve('.world'), { recursive: true })
  const dir = mkdtempSync(resolve('.world/host-analysis-'))
  for (const part of [
    'package.json',
    'README.md',
    'dist/client.js',
    'dist/atlas.html',
    'dist/engine',
    'dist/dsh',
    'dist/application',
    'dist/knowledge',
    'dist/plugins',
    'dist/project',
    'dist/sample',
    'dist/services',
    'dist/go-atlas',
    'locale',
    'docs/overview/images/icon.png',
    'src/engine/media.ts'
  ])
    cpSync(resolve(part), join(dir, part), { recursive: true })
  const config = readFileSync('cordis.patch.yml', 'utf8')
  const marker = "name: '@deepseek-ai/dsh-compaction-basic'"
  assert.ok(config.includes(marker))
  writeFileSync(
    join(dir, 'cordis.patch.yml'),
    config.replace(
      marker,
      marker +
        '\n                config:\n                  thresholdRatio: 0.3\n                  headroomTokens: 2048\n                  retainTokens: 320'
    )
  )
  return {
    cwd,
    sources: JSON.stringify({ [source]: join(cwd, source) }),
    link: 'link:' + dir,
    dispose: () => rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
  }
}

export function analysisResponse(request, res) {
  const names = request.tools?.map((t) => t.function?.name) ?? []
  const messages = request.messages
  let call,
    content = '风灯'
  try {
    if (JSON.stringify(messages.at(-1)).includes('CONTEXT CHECKPOINT COMPACTION')) {
      summaries++
      content = '保留原书。'
    } else if (names.includes('world_read') && !failure) {
      const raw = messages.findLast((m) => m.role === 'tool')?.content ?? ''
      let result = {}
      try {
        result = JSON.parse(raw)
      } catch {}
      const stage = step++
      switch (stage) {
        case 0:
          for (const tool of ['read', 'grep', 'glob', 'get_goal', 'create_goal', 'update_goal'])
            assert.ok(names.includes(tool), tool)
          for (const tool of ['bash', 'write', 'edit', 'apply_patch']) assert.ok(!names.includes(tool), tool)
          assert.match(JSON.stringify(messages), /作品解析/)
          call = ['read', { file_path: source, offset: 1, limit: 4 }]
          break
        case 1:
          assert.match(raw, /钟没有响/)
          call = ['grep', { pattern: '^第.+章', path: source }]
          break
        case 2:
          assert.match(raw, /第一章/)
          assert.match(raw, /第二章/)
          call = ['world_read', { capabilities: ['source.quotes'] }]
          break
        case 3:
          assert.equal(result[0].resources[0].lines, 4)
          version = result[0].resources[0].version
          assert.match(version, /^sha256:/)
          call = ['create_goal', { objective: '补齐两章证词，核对后保留草稿。', max_goal_rounds: 2 }]
          break
        case 4:
          assert.ok(result.goal)
          call = [
            'world_edit',
            {
              title: '钟声',
              key: 'station',
              objective: '比对两章证词',
              checkpoint: { next: '核对回信' },
              checks: [
                { kind: 'coverage', refs: ['claim:heard', 'claim:letter'] },
                { kind: 'source.quotes', source, version, ids: ['heard', 'letter'] }
              ],
              changes: [
                {
                  op: 'claim.put',
                  id: 'heard',
                  text: '她听到钟声',
                  status: 'observed',
                  supports: [{ source, version, locator: 'L2', quote: '林岚听见了钟声。' }]
                }
              ]
            }
          ]
          break
        case 5:
          assert.equal(result.status, 'blocked')
          original = result.draft
          content = '第一章已记录。' + '非常久以前的故事。'.repeat(9000)
          break
        case 6:
          assert.match(JSON.stringify(messages), /<goal_round>/)
          call = ['get_goal', {}]
          break
        case 7:
          assert.ok(result.goal)
          assert.ok(summaries > 0)
          assert.ok(!JSON.stringify(messages).includes(original))
          call = ['world_read', { resume: true }]
          break
        case 8:
          assert.equal(result.draft, original)
          assert.equal(result.hostGoal.phase, 'active')
          assert.equal(result.context, 'matched')
          assert.equal(result.acceptance.readOnly, false)
          assert.equal(result.checkpoint.next, '核对回信')
          assert.deepEqual(result.validation.results[0].missing, ['claim:letter'])
          call = [
            'world_edit',
            {
              draft: result.draft,
              checkpoint: {
                stage: '复核',
                done: ['两章出处已登记'],
                open: ['钟声的来源'],
                next: '寻找独立证人'
              },
              changes: [
                {
                  op: 'claim.put',
                  id: 'letter',
                  text: '来信否认钟声',
                  status: 'reported',
                  counters: [{ ref: 'claim:heard' }],
                  supports: [{ source, version, locator: 'L4', quote: '昨夜北站的钟没有响。' }]
                }
              ]
            }
          ]
          break
        case 9:
          assert.equal(result.status, 'validated')
          assert.equal(result.validation.results[1].verified, 2)
          assert.equal(result.draft, original.replace(/@1$/, '@2'))
          call = ['world_read', { resume: true }]
          break
        case 10:
          assert.equal(result.context, 'matched')
          assert.equal(result.draft, original.replace(/@1$/, '@2'))
          assert.equal(result.hostGoal.maxGoalRounds, 2)
          call = ['world_query', { draft: result.draft, type: 'claim' }]
          break
        case 11:
          assert.equal(result.total, 2)
          call = ['get_goal', {}]
          break
        case 12:
          call = [
            'update_goal',
            { goal_id: result.goal.id, revision: result.goal.revision, action: 'complete' }
          ]
          break
        case 13:
          assert.equal(result.goal.phase, 'complete')
          content = '原作复核完毕。'
          break
        case 14: {
          // DSH may append an author settings reminder as a user-role
          // message after the actual composer submission.
          const next = messages.findLast(
            (m) => m.role === 'user' && JSON.stringify(m).includes('调查另一个证人')
          )
          assert.ok(next, 'missing the author edit')
          const quote = JSON.stringify(next)
          assert.match(JSON.stringify(messages), /核对两章原话/)
          assert.doesNotMatch(quote, /只引用材料|只核对此处分歧/)
          assert.ok(quote.includes('fromDraft') && quote.includes(original))
          assert.ok(quote.includes('调查另一个证人'))
          call = [
            'world_edit',
            {
              fromDraft: original,
              objective: '调查另一个证人',
              checkpoint: { next: '去货场问站长' },
              changes: [{ op: 'claim.put', id: 'station', text: '站长可能听见钟声', status: 'hypothesis' }]
            }
          ]
          break
        }
        case 15:
          assert.equal(result.status, 'blocked')
          assert.equal(result.derivedFrom.step, 1)
          assert.equal(result.derivedFrom.checks, 2)
          assert.equal(result.derivedFrom.objective, '比对两章证词')
          assert.deepEqual(result.validation.results[0].missing, ['claim:letter'])
          assert.notEqual(result.draft, original)
          content = '已另存证人调查稿。'
          break
        default:
          throw Error('意外的宿主续轮')
      }
    }
  } catch (error) {
    failure = error
    content = '原作复核出错。'
  }
  const delta = call
    ? {
        role: 'assistant',
        tool_calls: [
          {
            index: 0,
            id: 'call_' + crypto.randomUUID(),
            type: 'function',
            function: { name: call[0], arguments: JSON.stringify(call[1]) }
          }
        ]
      }
    : { role: 'assistant', content }
  const chunk = (delta, finish_reason = null) => ({
    id: 'test',
    object: 'chat.completion.chunk',
    created: 1,
    model: 'world-fixture',
    choices: [{ index: 0, delta, finish_reason }]
  })
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  for (const part of [chunk(delta), chunk({}, call ? 'tool_calls' : 'stop')])
    res.write('data: ' + JSON.stringify(part) + '\n\n')
  res.end('data: [DONE]\n\n')
}

export async function checkAnalysis(page, file, cwd) {
  await page.getByRole('button', { name: '创作倾向 · 通用' }).first().click()
  await page.getByText('作品解析', { exact: true }).last().click()
  await page.getByRole('button', { name: '创作倾向 · 作品解析' }).first().waitFor()
  const chooser = page.getByRole('button', { name: '创作倾向 · 作品解析' }).first()
  await page.setViewportSize({ width: 1280, height: 720 })
  assert.ok(await chooser.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await page.locator('.dwEntry [title="打开世界动态"]:visible').first().click()
  const guide = page.locator('.dwSourceGuide:visible').first()
  await guide.getByText(/station.txt.*行/).waitFor()
  await page.locator('.dwLibrary:visible').first().screenshot({ path: 'dist/analysis-start.png' })
  await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
  await page.setViewportSize({ width: 1460, height: 1050 })
  await page.getByText('请选择模型', { exact: true }).first().click()
  await page.getByText('World Fixture', { exact: true }).last().click()
  const input = page.locator('[data-composer-input]:visible').first()
  await input.fill('请持续解析 @station.txt 的两章证词，第二轮核对后保留草稿。')
  await input.press('Enter')
  await page
    .getByText(/原作复核完毕。|原作复核出错。/)
    .first()
    .waitFor({ timeout: 30000 })
  if (failure) throw failure
  assert.equal(step, 14)
  await page.locator('.dwEntry [title="打开世界动态"]:visible').first().click()
  const panel = page.locator('.dwTerminal').last()
  await panel.getByText('审阅 0', { exact: true }).first().click()
  await panel.getByRole('button', { name: '任务', exact: true }).first().click()
  const rowButton = panel.locator('.dwTaskRow').first()
  assert.ok(await rowButton.getAttribute('aria-describedby'))
  await rowButton.click()
  const ledger = panel.locator('.dwClaimLedger')
  const verification = ledger.locator('.dwDeliveryChecks')
  const detail = ledger.locator('.dwDeltaInspect')
  const graph = ledger.getByLabel('陈述与证据关系', { exact: true })
  const task = panel.locator('.dwTaskReport')
  const button = (name) => ledger.getByRole('button', { name, exact: true })
  const fits = (el) => el.scrollWidth <= el.clientWidth + 1
  const capture = (el, name) =>
    el.screenshot({ path: 'dist/analysis-' + name + '.png', animations: 'disabled' })
  await panel
    .locator('.dwTaskNotes')
    .getByText(/寻找独立证人/)
    .waitFor()
  await detail.getByText('来信否认钟声', { exact: true }).waitFor()
  await detail.getByText('昨夜北站的钟没有响。', { exact: true }).waitFor()
  await detail.getByText('林岚听见了钟声。', { exact: true }).waitFor()
  await ledger.getByText('1 条待复核', { exact: true }).waitFor()
  assert.equal(await ledger.locator('details').count(), 0)
  assert.equal(await graph.locator('.dwChangeNode').count(), 3)
  assert.equal(await graph.locator('.dwChangeWire').count(), 2)
  assert.ok(!(await task.innerText()).includes('sha256:'))
  await button('验收 2/2').click()
  await verification.getByText(/外部引文.*逐字吻合 2 处/).waitFor()
  await button('查看核验记录').click()
  await verification.getByText(/sha256:/).waitFor()
  await button('证据关系').click()
  await graph.locator('.dwChangeNode').filter({ hasText: '她听到钟声' }).press('Enter')
  await detail.getByText('她听到钟声', { exact: true }).waitFor()
  await button('只引用这条关联').click()
  await input.getByRole('button', { name: '移除引用' }).click()
  assert.equal(step, 14)
  await button('查看关联陈述 ↗').click()
  await button('‹ 返回原陈述').click()
  await detail.getByText('来信否认钟声', { exact: true }).waitFor()
  await button('引用这处分歧到对话').click()
  await input.getByRole('button', { name: '移除引用' }).click()
  assert.equal(step, 14)
  await button('保留分歧').click()
  await ledger.getByLabel('保留分歧的理由').fill('两处声音可能来自不同的钟。')
  await button('记录意见').click()
  await ledger.getByText(/作者保留分歧.*不同的钟/).waitFor()
  assert.equal(await ledger.getByText('1 条待复核').count(), 0)
  await capture(ledger, 'opinion')
  await button('重新复核').click()
  await ledger.getByText('1 条待复核').waitFor()
  await button('‹ 返回陈述列表').click()
  await graph.waitFor()
  await graph.locator('.dwChangeWire').filter({ hasText: '支持' }).click()
  await detail.getByText('station.txt · L4', { exact: true }).waitFor()
  assert.doesNotMatch(await detail.innerText(), /sha256:/)
  await capture(ledger, 'citation')
  await button('查看完整引文版本').press('Space')
  await detail.getByText(/sha256:/).waitFor()
  assert.ok(await ledger.evaluate(fits))
  await button('收起引文版本').press('Enter')
  await button('回到陈述').click()
  await button('下一条陈述').click()
  await detail.getByText('她听到钟声', { exact: true }).waitFor()
  await button('查找陈述与筛选').click()
  await ledger.getByLabel('陈述范围').selectOption('review')
  await ledger.getByText(/1 条匹配/).waitFor()
  await detail.getByText('林岚听见了钟声。', { exact: true }).waitFor()
  await ledger.getByLabel('查找陈述', { exact: true }).fill('从未出现')
  await ledger.getByText('没有匹配的陈述', { exact: true }).waitFor()
  await button('查找陈述与筛选').click()
  await detail.getByText('来信否认钟声', { exact: true }).waitFor()
  await button('收起').click()
  await graph.waitFor({ state: 'hidden' })
  await button('展开').click()
  await graph.waitFor()
  const left = page.getByRole('button', { name: /收起侧边栏|展开／收起左侧栏/ }).first()
  if (await left.isVisible()) await left.click()
  await page.setViewportSize({ width: 360, height: 850 })
  assert.ok(await ledger.evaluate(fits))
  await capture(task, 'narrow')
  await capture(ledger, 'narrow-evidence')
  await graph.locator('.dwChangeNode').filter({ hasText: '她听到钟声' }).click()
  await button('回到陈述').click()
  await button('验收 2/2').click()
  await button('证据关系').click()
  await page.setViewportSize({ width: 1460, height: 1050 })
  await capture(task, 'checkpoint')
  await panel.getByLabel('切换至深色观测').click()
  await capture(ledger, 'night')
  await panel.getByLabel('切换至浅色档案').click()
  const taskButton = (name) => task.getByRole('button', { name, exact: true })
  await taskButton('管理草稿').click()
  await taskButton('设为当前稿').click()
  await task.getByText('当前稿', { exact: true }).waitFor()
  await taskButton('管理草稿').click()
  await taskButton('暂停写入').click()
  await task.getByText('已暂停写入', { exact: true }).waitFor()
  assert.equal(await taskButton('送审此稿').count(), 0)
  await taskButton('管理草稿').click()
  await taskButton('恢复写入').click()
  await taskButton('送审此稿').waitFor()
  await panel.getByRole('button', { name: '设置委托范围' }).click()
  const mandate = panel.locator('form.dwMandate')
  await mandate.getByLabel('创作要求').fill('核对两章原话')
  await mandate.getByLabel('何时停下').fill('有分歧就停')
  await mandate.getByLabel('建议轮数').fill('2')
  await capture(mandate, 'mandate')
  await mandate.getByLabel(/Agent 权限/).selectOption('read')
  await mandate.getByRole('button', { name: '保存委托' }).click()
  await task.getByText('当前稿 · 只查阅与试演', { exact: true }).waitFor()
  assert.equal(await taskButton('引用到对话修订').count(), 0)
  assert.equal(await taskButton('引用第 2 步另起一稿').count(), 0)
  await taskButton('只引用材料').waitFor()
  // The author may still submit manually.
  assert.ok(await taskButton('送审此稿').isEnabled())
  await panel.getByRole('button', { name: '委托范围 · 只查阅与试演' }).click()
  await mandate.getByLabel(/Agent 权限/).selectOption('draft')
  await mandate.getByRole('button', { name: '保存委托' }).click()
  await panel.getByRole('button', { name: '委托范围 · 只留草稿' }).waitFor()
  await task.getByText('当前稿 · 只留草稿', { exact: true }).waitFor()
  await taskButton('引用到对话修订').waitFor()
  await panel.locator('.dwTaskPath button').first().click()
  await verification.getByText('请补上陈述「letter」及对应引文').waitFor()
  await verification.getByText(/外部引文.*station.txt/).waitFor()
  await panel
    .locator('.dwTaskNotes')
    .getByText(/核对回信/)
    .waitFor()
  await capture(task, 'failed')
  await button('查看核验记录').click()
  assert.match(await verification.locator('pre').innerText(), /missing-claim/)
  await button('收起核验记录').click()
  await taskButton('只引用材料').click()
  await input.getByRole('button', { name: '移除引用' }).click()
  await panel.getByRole('button', { name: '引用第 1 步另起一稿' }).click()
  await input.getByRole('button', { name: '移除引用' }).waitFor()
  assert.equal(step, 14, '插入引用不能发消息')
  await page.keyboard.insertText('调查另一个证人，保留原稿。')
  await input.press('Enter')
  await page
    .getByText(/已另存证人调查稿。|原作复核出错。/)
    .first()
    .waitFor()
  if (failure) throw failure
  assert.equal(step, 16)
  await panel.getByRole('button', { name: '调查另一个证人', exact: true }).first().click()
  const origin = panel.locator('.dwTaskNotes')
  await origin.getByText(/继承 2 条验收条件/).click()
  await origin.getByText(/原目标.*比对两章证词/).waitFor()
  await origin.getByText(/去货场问站长/).waitFor()
  await origin.getByText(/继承 2 条验收条件/).click()
  await capture(task, 'branch')
  await page.setViewportSize({ width: 360, height: 850 })
  await origin.getByText(/继承 2 条验收条件/).click({ trial: true, position: { x: 20, y: 8 } })
  assert.ok(await origin.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await panel.locator('.dwTaskReport').screenshot({ path: 'dist/analysis-branch-narrow.png' })
  // The catalog still says "validated". A fresh read must surface the changed
  // source and offer revision, even when the step and canonical base are stable.
  await page.setViewportSize({ width: 1480, height: 1050 })
  const authorFile = join(cwd, source)
  const known = readFileSync(authorFile)
  writeFileSync(authorFile, '第一章 北站\n旧原文已改动。')
  const originalTask = panel.getByRole('button', { name: '比对两章证词', exact: true })
  await originalTask.click()
  await verification.getByText(/原著文件版本已改变/).waitFor()
  assert.match(await originalTask.innerText(), /待修正/)
  assert.equal(await task.getByRole('button', { name: '送审此稿' }).count(), 0)
  await capture(task, 'changed-source')
  await button('查看陈述与原句').click()
  await detail.getByText('她听到钟声', { exact: true }).waitFor()
  await button('‹ 返回未通过项').click()
  await button('交给 Agent 核对').click()
  await input.getByRole('button', { name: '移除引用' }).click()
  assert.equal(step, 16)
  writeFileSync(authorFile, known)
  await taskButton('重新核验').click()
  await graph.waitFor()
  assert.match(await originalTask.innerText(), /待送审/)
  // No click or database write: the open review must converge on both
  // transitions via the existing host subscription alone.
  writeFileSync(authorFile, '自动复验原著')
  await verification.getByText(/原著文件版本已改变/).waitFor({ timeout: 12000 })
  assert.equal(await taskButton('送审此稿').count(), 0)
  writeFileSync(authorFile, known)
  await taskButton('送审此稿').waitFor({ timeout: 12000 })
  await graph.waitFor()
  await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
  await page.getByText('世界', { exact: true }).first().click()
  const full = page.locator('.dwTerminal:visible').first()
  await full.getByText('审阅 0', { exact: true }).first().click()
  await full.getByRole('button', { name: '任务', exact: true }).first().click()
  const row = full.getByRole('button', { name: '比对两章证词', exact: true })
  if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click()
  const wide = full.locator('.dwClaimLedger')
  await wide.getByLabel('陈述与证据关系', { exact: true }).waitFor()
  await wide.locator('.dwChangeNode').last().click({ trial: true })
  await wide.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await page.mouse.move(2, 2)
  await capture(wide, 'wide')
  await full.getByLabel('切换至深色观测').click()
  await wide.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await capture(wide, 'wide-night')
  assert.ok(await wide.evaluate(fits))
  const db = new Library(file)
  try {
    assert.equal(db.list().length, 0, '不应自动送审或采纳')
  } finally {
    db.close()
  }
  // Only a separate, explicit author action may submit the retained draft.
  await full.getByRole('button', { name: '送审此稿', exact: true }).click()
  const approve = full.getByRole('button', { name: '采纳本稿', exact: true })
  await approve.waitFor()
  await full.getByRole('button', { name: '当前复验 2/2' }).waitFor()
  assert.ok(await approve.isEnabled())
  writeFileSync(authorFile, '审批期间的变动')
  await full
    .getByText(/原著文件版本已改变/)
    .first()
    .waitFor({ timeout: 12000 })
  assert.ok(await approve.isDisabled())
  await capture(full.locator('.dwClaimLedger').last(), 'blocked-proposal')
  writeFileSync(authorFile, known)
  await full.getByRole('button', { name: '当前复验 2/2' }).waitFor({ timeout: 12000 })
  assert.ok(await approve.isEnabled())
  await full.getByRole('button', { name: '仅退回' }).click()
  await full.getByText('审阅 0', { exact: true }).first().waitFor()
  const reviewed = new Library(file)
  try {
    assert.equal(reviewed.list().filter((v) => v.status === 'accepted').length, 0)
    assert.equal(reviewed.list().filter((v) => v.status === 'rejected').length, 1)
  } finally {
    reviewed.close()
  }
  console.log(
    'Host read, grep, goal, compaction, recovery, draft control and live proposal revalidation passed. Summaries',
    summaries
  )
}
