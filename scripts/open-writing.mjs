import assert from 'node:assert/strict'
import { applyBatch } from '../dist/application/operations.js'

// Seed only through the normal proposal and approval path in the disposable
// book. No extra conversation, tool hints, or story instructions to the model.
export async function serial({ page, click, wait, inspectBook }) {
  const read = () => inspectBook((db, head) => head)
  const before = inspectBook((db, head) => {
    const { project } = applyBatch(
      head.project,
      [
        {
          op: 'passage.write',
          id: 'blue',
          chapter: '第一章',
          text: '信角还系着一小截蓝绳结。沈澄在灯下认了很久。父亲只打活扣，这却是个死结，绳尾还凝着一层新盐。窗外，岸边两盏接应灯亮着。'
        },
        {
          op: 'promise.put',
          item: {
            id: 'knot',
            question: '谁系上了信角的蓝绳结？',
            seed: { passage: 'blue', quote: '蓝绳结' },
            evidence: [],
            earliest: 6,
            due: 7
          }
        }
      ],
      'opening'
    )
    const pending = db.propose(head.book, 1, '第一章', project)
    return db.decide(pending.request, true)
  })
  await page
    .locator('.dwTerminal .dwHeading')
    .getByText(/正史 v2 · T8/)
    .first()
    .waitFor()
  const input = page.locator('[data-composer-input]:visible').first()
  const start = Date.now()
  await input.fill('继续写下一章')
  await input.press('Enter')
  const done = page.getByText(/已完成，用时/).first()
  const review = page.getByText('审阅 1', { exact: true }).first()
  await review.or(done).first().waitFor({ timeout: 240000 })
  const finished = await done.isVisible()
  const state = inspectBook((db) => ({
    pending: db.list().filter((r) => r.status === 'pending'),
    tasks: db.tasks(before.book)
  }))
  console.log(
    finished ? 'chat completed' : 'proposal ready',
    Date.now() - start,
    state.pending.length,
    state.tasks.map((t) => t.status)
  )
  const previous = read()
  assert.equal(previous.request, before.request)
  assert.equal(state.pending.length, 1, '未得到唯一送审稿')
  await wait('审阅 1')
  let pending = inspectBook((db) => db.read(state.pending[0].request))
  const pages = pending.project.passages.slice(before.project.passages.length)
  const text = pages.map((p) => p.text).join('\n')
  console.log({
    until: pending.through,
    chapters: [...new Set(pages.map((p) => p.chapter))],
    chars: text.length,
    events: pending.events.slice(before.events.length).map((e) => e.fragment?.title ?? e.id),
    promises: pending.review.promises.map((q) => q.state),
    excerpt: text.slice(-350)
  })
  assert.deepEqual(pending.project.passages.slice(0, before.project.passages.length), before.project.passages)
  assert.ok(text.trim())
  assert.ok(pages.some((p) => p.chapter && p.chapter !== '第一章'))
  assert.deepEqual(
    pending.events.filter((e) => e.at <= 8),
    before.events
  )
  assert.ok(
    pending.events.some((e) => e.at > 8 && e.sets.港簿),
    '没有推进已安排的场外行动'
  )
  assert.ok(pending.project.promises.some((q) => q.id === 'knot'))
  assert.ok(pending.review.promises.every((q) => q.state !== '待复核'))
  await click('审阅 1')
  await page.locator('.dwProposal').filter({ hasText: '对比基线 v2' }).first().waitFor()
  const panel = page
    .locator('.dwe')
    .filter({ has: page.locator('.dwRevision') })
    .first()
  await panel.locator('.dwRevision').waitFor()
  if (!process.argv.includes('--live')) {
    assert.equal(await panel.locator('.dwReadThrough h4').count(), 1)
    assert.deepEqual(
      await panel.locator('.dwReadThrough p').allTextContents(),
      pages.map((p) => p.text)
    )
    assert.equal(await panel.locator('.dwHistoryNotice').count(), 0)
    const proof = panel.locator('.dwClueProof')
    await proof.getByText(/谁系上了信角的蓝绳结/).click()
    const quotes = proof.locator('.dwCitation')
    await quotes.nth(0).locator('summary').click()
    await quotes.nth(1).locator('summary').click()
    assert.deepEqual(await proof.locator('mark').allTextContents(), ['蓝绳结', '蓝绳结是他打的'])
    assert.ok(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
    await proof.screenshot({ path: 'dist/dsh-writing-proof.png' })
    await panel.locator('.dwRevision').screenshot({ path: 'dist/dsh-writing-chapter.png' })
    await proof.getByText('建议暂缓回收').click()
    const feedback = panel.getByLabel('审核意见')
    assert.match(await feedback.inputValue(), /未回收/)
    assert.equal(read().request, before.request)
    await panel.getByText('退回并修订', { exact:true }).click()
    await input.getByRole('button',{name:'移除引用'}).waitFor()
    await click('概览')
    await click('继续草稿 · 1')
    await panelForTask(page)
    await input.press('Enter')
    await click('概览')
    await wait('审阅 1')
    const revised = inspectBook((db) => db.tasks(before.book))
    assert.equal(revised.length, 1)
    assert.equal(revised[0].step, 2)
    assert.equal(revised[0].status, 'pending')
    assert.equal(revised[0].task, state.tasks[0].task)
    pending = inspectBook((db) => db.read(revised[0].proposal))
    assert.equal(pending.project.promises.find((q) => q.id === 'knot').payoff, undefined)
    assert.equal(
      pending.project.passages.find((p) => p.id === 'answer-2').text,
      '陆七看了眼蓝绳结，摇了摇头。'
    )
    assert.deepEqual(
      pending.project.passages.slice(0, before.project.passages.length),
      before.project.passages
    )
    assert.deepEqual(
      pending.events.filter((e) => e.at <= before.through),
      before.events
    )
    assert.equal(read().request, before.request)
    await click('审阅 1')
    await page.locator('.dwProposal').filter({ hasText: '对比基线 v2' }).first().waitFor()
    await page
      .locator('.dwReadThrough')
      .getByText(/摇了摇头/)
      .waitFor()
  }
  await click('采纳本稿')
  await click('概览')
  await wait('审阅 0')
  assert.equal(read().request, pending.request)
  const completed =
    finished ||
    (await done.waitFor({ timeout: 60000 }).then(
      () => true,
      () => false
    ))
  console.log('approval persisted', pending.request, 'chat completed', completed)
  assert.ok(completed, '提案已采纳，但会话未正常结束')
}
async function panelForTask(page) {
  const panel = page.locator('.dwBody[data-view="tasks"]').first()
  const row = panel.locator('.dwTasks [data-state=rejected] .dwTaskRow').first()
  if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click()
  await panel.getByText(/作者意见.*未回收/).waitFor()
  await panel.getByText('查看草稿正文').click()
  await panel
    .locator('.dwReadThrough')
    .getByText(/陆七承认/)
    .waitFor()
}
