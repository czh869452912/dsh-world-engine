import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { editTask, submit } from '../dist/application/tasks.js'
import { registerWriter } from '../dist/dsh/writer.js'
import { novelWrite, inkWrite, preparation } from './fixture-history.mjs'

// Continue the same disposable Web session. Check the transitions between
// surfaces, including state restored by the real workspace Back button.
export async function historyJourneys({ page, panel, desk, button, db, book, shot, fits }) {
  const select = desk.getByLabel('选择作品')
  const lens = desk.getByLabel('核对视角')
  const cut = desk.getByLabel('已读位置')
  const back = panel.locator('.dwBack')
  const line = page.locator('dialog.dwLineDesk')
  const navigate = async (name) => button(name).click()
  const capture = async (name) => {
    const [download] = await Promise.all([page.waitForEvent('download'), navigate(name)])
    assert.match(download.suggestedFilename(), /阶段稿/)
    return readFile(await download.path(), 'utf8')
  }
  const approve = async (task, op, checks) => {
    const base = db.head(book).base + 1
    const result = editTask(
      db,
      book,
      { task, step: 0, base, checks, objective: task, operations: Array.isArray(op) ? op : [op] },
      true
    )
    assert.equal(result.status, 'validated')
    db.decide(submit(db, book, task, result.step).request, true)
    await panel
      .getByText(new RegExp('v' + (base + 1)))
      .first()
      .waitFor({ timeout: 18000 })
  }
  await navigate('创作')
  await select.selectOption('')
  const through = desk.getByLabel('核对时刻')
  await lens.selectOption('work:main')
  await cut.fill('2')
  await through.fill('7')
  await desk
    .getByLabel('视角内容')
    .getByText(/尚无可见/)
    .waitFor()
  await navigate('概览')
  await back.click()
  await lens.waitFor()
  assert.equal(await lens.inputValue(), 'work:main')
  assert.equal(await cut.inputValue(), '2')
  assert.equal(await through.inputValue(), '7')
  assert.equal(await desk.locator('.dwHistory').count(), 0)
  await button('按作品顺序连读', desk).click()
  assert.equal(await through.inputValue(), '8')
  await desk
    .getByLabel('视角内容')
    .getByText(/送来就这样/)
    .waitFor()
  assert.doesNotMatch(await desk.innerText(), /白纸|收进衣袋/)
  await shot(desk, 'returned-reader')
  await lens.selectOption('')
  const beat = desk.getByLabel('选择剧情节点')
  await beat.selectOption('hand')
  assert.equal(await desk.getByRole('checkbox', { name: /通读本幕/ }).count(), 0)
  const row = desk.locator('.dwHistoryRow').filter({ hasText: '林岚左手压信' })
  await row.locator('summary').click()
  const link = row.getByRole('button', { name: /把信收进衣袋.*↗/ })
  await link.click()
  const highlight = desk.locator('[data-linked=true]')
  await highlight.waitFor()
  assert.match(await highlight.innerText(), /收进衣袋/)
  await button('引用到对话', desk).click()
  const input = page.locator('[data-composer-input]:visible').first()
  await button('移除引用', input).waitFor()
  assert.match(await input.innerText(), /成稿引文|第 3 段/)
  await button('移除引用', input).click()
  await navigate('在手稿中读 ↗')
  const selected = panel.getByLabel('选择段落')
  await selected.waitFor()
  assert.equal(await selected.inputValue(), '2')
  assert.match(await panel.getByLabel('正史原文').inputValue(), /收进衣袋/)
  await back.click()
  await highlight.waitFor()
  await back.click()
  await link.waitFor()
  assert.ok(await row.locator('details').evaluate(el=>el.open))
  assert.equal(await beat.inputValue(), 'hand')
  await select.selectOption('ink')
  await select.selectOption('')
  assert.equal(await beat.inputValue(), 'hand')

  await panel.locator('.dwLineLink').click()
  await line.getByLabel('回看视角').selectOption('character')
  const people = line.getByLabel('回看人物')
  await people.selectOption('lan')
  assert.match(await people.locator('option:checked').innerText(), /林岚/)
  await line.getByText(/听到 · 「送来就这样/).waitFor()
  await line.getByText(/看到 · 「蓝线/).waitFor()
  await shot(line, 'character')
  await button('关闭', line).click()

  await select.selectOption('main')
  await desk.locator('.dwUnit > summary').first().click()
  const quotes = desk.locator('.dwQuotes')
  await quotes.locator('summary').click()
  await quotes.getByLabel('成稿原句').fill('不存在')
  assert.equal(await button('加入清单', quotes).isDisabled(), true)
  await quotes.getByLabel('成稿原句').fill('窗里咚的一声。')
  await button('加入清单', quotes).click()
  await fits(desk)
  await button('送审引文变更', quotes).click()
  await panel.getByLabel('审阅剧本和作品').waitFor()
  assert.equal(db.head(book).base + 1, 4)
  await navigate('采纳本稿')
  await panel.getByText(/v5/).first().waitFor()
  assert.equal(db.head(book).project.works[0].units[0].result.uses.length, 5)
  const original = db.head(book)
  await navigate('概览')
  const agenda = panel.locator('.dwReviewList:not(.dwRetained)')
  await agenda.locator(':scope > summary').click()
  await agenda.getByRole('button', { name: /1 份本地试样/ }).click()
  await desk.locator('.dwSamples[open]').waitFor()
  await desk.getByText('调整或撤销本场', { exact: true }).click()
  await desk.getByText(/旧版本和 1 份本地试样/).waitFor()
  await button('送审解绑并保留正文', desk).click()
  await panel
    .getByLabel('审阅剧本和作品')
    .getByText(/解绑并保留正文/)
    .first()
    .waitFor()
  const same = panel.locator('.dwQuoteLocation').filter({ hasText: '原句仍在手稿第 1 段' }).first()
  await same.locator('summary').click()
  await same.locator('mark').nth(1).waitFor()
  assert.equal(await same.locator('mark').first().innerText(), await same.locator('mark').last().innerText())
  assert.equal(db.head(book).request, original.request)
  await navigate('采纳本稿')
  await panel.getByText(/v6/).first().waitFor()
  await navigate('概览')
  await agenda.locator(':scope > summary').click()
  await agenda.getByRole('button', { name: /核对未关联原稿/ }).click()
  const binding = desk.locator('.dwBinding').first()
  await binding.getByText('可关联', { exact: true }).waitFor()
  await shot(binding, 'legacy-binding')
  await button('送审关联', binding).click()
  await navigate('采纳本稿')
  await panel.getByText(/v7/).first().waitFor()
  assert.deepEqual(db.head(book).project.passages, original.project.passages)
  assert.deepEqual(db.head(book).events, original.events)

  // Rebinding preserves the words but grants no disclosure. Only the
  // author should see the exact old quotations and their surviving pages.
  assert.equal(db.head(book).project.works[0].units[0].result.uses, undefined)
  await navigate('概览')
  const retained = panel.locator('.dwRetained')
  await retained.locator('summary').click()
  const blue = retained.getByRole('button', { name: /手稿第 1 段.*蓝线/ })
  await blue.waitFor()
  await fits(retained)
  await shot(retained, 'retained')
  await blue.click()
  assert.match(await panel.getByLabel('正史原文').inputValue(), /蓝线/)
  await back.click()
  await blue.waitFor()
  await navigate('创作')
  await approve('保存阶段稿', { ...novelWrite, paragraphs: ['草拟句，暂不向读者开放。'], uses: [] }, [
    { kind: 'work.delivery', work: 'main', stage: 'draft', units: ['window'] }
  ])
  await select.selectOption('main')
  await desk
    .getByText(/已采纳阶段稿/)
    .first()
    .waitFor()
  const tagged = await capture('导出阶段稿')
  assert.match(tagged, /阶段稿/)
  await navigate('手稿')
  await panel.getByText('整理章节与导出', { exact: true }).click()
  assert.equal(await capture('导出阶段稿 Markdown'), tagged)
  await panel.locator('.dwLineLink').click()
  await line.getByText(/均为阶段稿/).waitFor()
  assert.equal(await line.getByLabel('已读段数').inputValue(), '0')
  assert.equal(await line.getByRole('alert').count(), 0)
  await line.getByLabel('回看视角').selectOption('author')
  await line.getByText('草拟句，暂不向读者开放。', { exact: true }).waitFor()
  await button('关闭', line).click()
  await approve('重写漫画第一格', {
    ...inkWrite,
    output: [{ image: '白纸塞进信封，柜门在画面边缘。' }, inkWrite.output[1]]
  })
  await panel.locator('.dwLineLink').click()
  await line.getByLabel('世界线操作').selectOption('compare')
  const diff = line.locator('.dwDiffLines')
  await diff.getByText(/柜门在画面边缘/).waitFor()
  assert.match(await diff.innerText(), /作品差异 [1-9]/)
  assert.match(await diff.innerText(), /白纸折成三折/)
  await shot(line, 'works-compare')
  await button('关闭', line).click()

  await navigate('创作')
  await select.selectOption('main')
  const preview = desk.locator('.dwGrant').filter({ hasText: '核对独立写稿材料' })
  await preview.locator('summary').first().click()
  await button('允许独立写稿者使用本场材料', preview).click()
  await button('撤销本场授权', preview).waitFor()
  const head = db.head(book)
  const tools = new Map()
  registerWriter({ tools: { register: (t) => tools.set(t.name, t) } }, db, book, {
    session: 'guest',
    request: head.request,
    work: 'main',
    unit: 'window'
  })
  const suggestions = novelWrite.uses.map(({ pick, ...link }) => ({ index: pick, ...link }))
  await tools
    .get('world_edit')
    .execute(
      { paragraphs: novelWrite.paragraphs, quotes: suggestions },
      { agent: { session: { id: 'guest' } } }
    )
  await navigate('审阅 0')
  await navigate('任务')
  await navigate('作品草稿')
  const form = panel.locator('.dwSuggestedQuotes')
  await form.getByText(/听到 · 送来就这样/).waitFor()
  assert.equal(await form.getByRole('checkbox').count(), 4)
  assert.ok(await button('确认 0 条引文并另存一步', form).isDisabled())
  await form.getByRole('checkbox').nth(2).check()
  await fits(form)
  await shot(form, 'writer-suggestions')
  await button('确认 1 条引文并另存一步', form).click()
  await panel
    .locator('.dwTaskPath')
    .getByText(/第 2 步/)
    .waitFor()
  assert.equal(await form.count(), 0)
  await navigate('送审此稿')
  await panel.getByLabel('审阅剧本和作品').waitFor()
  assert.equal(db.head(book).request, head.request)
  await navigate('采纳本稿')
  await panel.getByText(/v10/).first().waitFor()
  assert.deepEqual(db.head(book).project.works[0].units[0].result.uses, [novelWrite.uses[2]])
  assert.equal(db.retainedCount(db.head(book).request), 0)

  // The script flows across act boundaries. Perception pages have a separate
  // filtered cursor which must survive Back and cannot follow another POV.
  const { attempt, ...bell } = preparation
  await approve(
    '补记寄存处的钟声',
    Array.from({ length: 23 }, (_, i) => ({
      ...bell,
      id: 'bell-' + (i + 1),
      sources: ['event:' + attempt.id],
      title: '第' + (i + 1) + '响',
      history: {
        ...bell.history,
        act: 'bells',
        order: i + 1,
        steps: [
          {
            id: 'sound',
            kind: 'sound',
            text: '叫号铃又响了一声。',
            facets: [
              { id: 'heard', viewer: 'zhou', via: 'hearing', text: '周叔听到第' + (i + 1) + '次铃响。' }
            ]
          }
        ]
      }
    }))
  )
  await navigate('创作')
  await select.selectOption('')
  await beat.selectOption('bell-1')
  const scenes=desk.locator('.dwHistory')
  assert.equal(await scenes.count(),25)
  assert.equal(await desk.getByText(/本幕上一页|本幕下一页|下一节点/).count(),0)
  const lastBell=desk.locator('[data-read-id="bell-23"]')
  await lastBell.scrollIntoViewIfNeeded()
  await lastBell.locator('.dwHistoryRow summary').click()
  await lastBell.getByText(/第23次铃响/).waitFor()
  await navigate('概览')
  await back.click()
  await lastBell.getByText(/第23次铃响/).waitFor()
  await beat.selectOption('bell-1')
  assert.equal(await beat.inputValue(), 'bell-1')
  await lens.selectOption('actor:zhou')
  const seen = desk.getByLabel('视角内容')
  await seen.getByText(/第1次铃响/).waitFor()
  await seen.getByText(/第18次铃响/).scrollIntoViewIfNeeded()
  assert.equal(await desk.getByText(/回看上一页|回看下一页/).count(),0)
  await seen.getByText(/第23次铃响/).scrollIntoViewIfNeeded()
  await seen.getByText(/第1次铃响/).waitFor()
  await navigate('概览')
  await back.click()
  await seen.getByText(/第23次铃响/).waitFor()
  await fits(desk)
  await shot(desk, 'perception-page')
  await lens.selectOption('actor:lan')
  await seen
    .getByText(/送来就这样/)
    .first()
    .waitFor()
  assert.doesNotMatch(await seen.innerText(), /次铃响/)
  assert.equal(await button('回看下一页 ›', desk).count(), 0)

  const accepted = db.head(book)
  const task = '移动周叔答话'
  const [firstPage, secondPage] = accepted.project.passages
  const operations = [
    {
      op: 'passage.write',
      id: firstPage.id,
      chapter: firstPage.chapter,
      text: firstPage.text + secondPage.text
    },
    { op: 'passage.write', id: secondPage.id, chapter: secondPage.chapter, text: '我看了看他。' }
  ]
  const save = (step, ops) => {
    const result = editTask(
      db,
      book,
      {
        task,
        step,
        base: accepted.base + 1,
        objective: task,
        operations: ops
      },
      true
    )
    assert.equal(result.status, 'validated')
    return submit(db, book, task, result.step)
  }
  const ticket = save(0, operations)
  await navigate('审阅 1')
  const moved = panel.locator('.dwQuoteLocation').filter({ hasText: '原句移至手稿第 1 段' })
  await moved.locator('summary').click()
  await moved.locator('mark').nth(1).waitFor()
  assert.deepEqual(await moved.locator('mark').allTextContents(), ['送来就这样。', '送来就这样。'])
  await fits(moved)
  await shot(moved, 'relocated')
  await navigate('仅退回')
  await button('审阅 0').waitFor()
  assert.equal(db.head(book).request, accepted.request)
  assert.equal(db.retainedCount(ticket.request), 0)
  save(1, [{ ...operations[1], text: '我隔着玻璃看了看他。' }])
  await navigate('审阅 1')
  await moved.waitFor()
  await navigate('采纳本稿')
  await button('审阅 0').waitFor()
  await navigate('概览')
  if ((await retained.getAttribute('open')) == null) await retained.locator('summary').click()
  await retained.getByRole('button', { name: /手稿第 1 段.*送来就这样/ }).click()
  assert.match(await panel.getByLabel('正史原文').inputValue(), /送来就这样/)
  assert.equal(db.retainedCount(db.head(book).request), 1)
}
