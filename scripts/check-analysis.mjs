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
        case 4:
          assert.equal(result.status, 'blocked')
          original = result.draft
          call = ['create_goal', { objective: '补齐两章证词，核对后保留草稿。', max_goal_rounds: 2 }]
          break
        case 5:
          assert.ok(result.goal)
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
          assert.equal(result.context, 'unbound')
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
          const next = messages.findLast((m) => m.role === 'user')
          const quote = JSON.stringify(next)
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

export async function checkAnalysis(page, file) {
  await page.getByRole('button', { name: '创作倾向 · 通用' }).first().click()
  await page.getByText('作品解析', { exact: true }).last().click()
  await page.getByRole('button', { name: '创作倾向 · 作品解析' }).first().waitFor()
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
  await panel.locator('.dwTaskRow').first().click()
  const verification = panel.locator('.dwDeliveryChecks')
  await verification.locator(':scope > summary').click()
  await verification.getByText(/外部引文.*逐字吻合 2 处/).waitFor()
  await panel
    .locator('.dwCheckpoint')
    .getByText(/寻找独立证人/)
    .waitFor()
  await panel.locator('.dwClaims>summary').click()
  const ledger = panel.locator('.dwClaimLedger')
  await ledger.getByText('来信否认钟声', { exact: true }).waitFor()
  assert.equal(await ledger.locator('.dwStatement').count(), 2)
  await ledger.getByLabel('陈述范围').selectOption('review')
  await ledger.getByText(/1 条匹配/).waitFor()
  assert.equal(await ledger.locator('.dwStatement').count(), 1)
  const left = page.getByRole('button', { name: /收起侧边栏|展开／收起左侧栏/ }).first()
  if (await left.isVisible()) await left.click()
  await page.setViewportSize({ width: 360, height: 850 })
  assert.ok(await ledger.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await page.setViewportSize({ width: 1460, height: 1050 })
  await panel.locator('.dwTaskReport').screenshot({ path: 'dist/analysis-checkpoint.png' })
  await panel.locator('.dwTaskPath button').first().click()
  await verification.getByText(/外部引文.*尚无这条陈述/).waitFor()
  await panel
    .locator('.dwCheckpoint')
    .getByText(/核对回信/)
    .waitFor()
  await panel
    .locator('.dwCheckpoint')
    .getByText(/程序校验未通过/)
    .waitFor()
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
  const origin = panel.locator('.dwCheckpoint')
  await origin.getByText(/继承 2 条验收条件/).click()
  await origin.getByText(/原目标.*比对两章证词/).waitFor()
  await origin.getByText(/去货场问站长/).waitFor()
  await panel.locator('.dwTaskReport').screenshot({ path: 'dist/analysis-branch.png' })
  await page.setViewportSize({ width: 360, height: 850 })
  await origin.getByText(/继承 2 条验收条件/).click({ trial: true, position: { x: 20, y: 8 } })
  assert.ok(await origin.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await panel.locator('.dwTaskReport').screenshot({ path: 'dist/analysis-branch-narrow.png' })
  const db = new Library(file)
  try {
    assert.equal(db.list().length, 0, '不应自动送审或采纳')
  } finally {
    db.close()
  }
  console.log('Host read, grep, goal, compaction, recovery, and unsent draft passed. Summaries', summaries)
}
