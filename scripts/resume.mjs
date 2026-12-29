import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { editTask } from '../dist/application/tasks.js'
import { randomUUID } from 'node:crypto'

// A persisted, unsubmitted draft, no chat turns. All decisions and the
// hand-off to the model are made with the native author's controls.
export async function resume({ page, click, wait, inspectBook }) {
  const task = randomUUID()
  const before = inspectBook((db, head) => {
    const r = editTask(
      db,
      head.book,
      {
        base: head.base + 1,
        task,
        step: 0,
        objective: '灯塔下的来客',
        operations: [
          {
            op: 'chapter.append',
            id: 'answer',
            chapter: '第二章 灯塔下的来客',
            at: 12,
            paragraphs: [
              '塔下的人停在了门口，手里是一小截蓝绳结。',
              '陆七承认，蓝绳结是他打的。',
              '沈澄把门推开了一道缝，风从门外钻进来。'
            ]
          },
          {
            op: 'promise.put',
            item: {
              id: 'knot',
              question: '谁打的蓝绳结？',
              earliest: 6,
              due: 9,
              seed: { passage: 'answer-1', quote: '蓝绳结' },
              evidence: []
            }
          },
          { op: 'promise.payoff', id: 'knot', quote: '蓝绳结是他打的' }
        ]
      },
      true
    )
    assert.equal(r.status, 'validated')
    return head
  })
  const current = () =>
    inspectBook((db, head) => ({
      head,
      task: db.task(head.book, task),
      tasks: db.tasks(head.book),
      pending: db.list().filter((r) => r.status === 'pending')
    }))
  assert.equal(current().pending.length, 0)
  const shortcut = async () => {
    await click('继续草稿 · 1')
    const task = page.locator('.dwBody[data-view="tasks"]').first()
    const row = task.getByRole('button', { name: '灯塔下的来客', exact: true })
    if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click()
    return task
  }
  const first = await shortcut()
  await first.getByText('查看草稿正文').click()
  await first
    .locator('.dwReadThrough')
    .getByText(/陆七承认/)
    .waitFor()
  assert.equal(await first.getByRole('button', { name: '送审此稿' }).count(), 0)
  await click('复核剧情')
  const review = first.locator('.dwPreflight')
  await first.getByRole('button', { name: '送审此稿' }).waitFor()
  for (const [label, reason] of Object.entries({
    场外行动: '来客在塔下停步，门外尚无人收到信号。',
    关系与态度: '陆七认下绳结，沈澄只开了一道门缝，尚未表态。',
    事实与消息: '绳结来历仅有陆七的说法，尚待查证。'
  })) {
    const field = review.getByLabel(label)
    if (await field.count()) await field.fill(reason)
  }
  await click('送审此稿')
  await wait('采纳本稿')
  const initial = inspectBook((db) => db.read(db.task(before.book, task).proposal))
  assert.equal(initial.status, 'pending')
  await page.locator('.dwReviewDecision summary').first().click()
  await page
    .getByLabel('审核意见')
    .fill(
      '请只改第二章的第二段，保留蓝绳结为未回收，撤回原来的回收标记。让陆七摇头，写出“摇了摇头”四个字。不要说出是谁打的结。其余段落和事件都保留。'
    )
  await click('仅退回')
  await click('概览')
  const second = await shortcut()
  await second.getByText(/作者意见.*摇了摇头/).waitFor()
  const start = Date.now()
  await click('引用到对话修订')
  const editor = page.locator('[data-composer-input]:visible').first()
  await editor.getByRole('button',{name:'移除引用'}).waitFor()
  await editor.press('Enter')
  await click('概览')
  const done = page.getByText(/已完成，用时/).first()
  await page.getByText('审阅 1', { exact: true }).first().or(done).first().waitFor({ timeout: 180000 })
  const state = current()
  console.log(
    'resume',
    Date.now() - start,
    state.tasks.map((t) => [t.step, t.status])
  )
  assert.deepEqual(state.head, before)
  assert.equal(state.pending.length, 1)
  assert.equal(state.tasks.length, 1)
  assert.ok(state.task.step > 1)
  assert.equal(state.task.proposal, state.pending[0].request)
  const draft = inspectBook((db) => db.read(state.task.proposal))
  assert.deepEqual(draft.events, initial.events)
  assert.equal(draft.project.promises.find((q) => q.id === 'knot').payoff, undefined)
  const untouched = (v) => v.project.passages.filter((p) => p.id !== 'answer-2')
  assert.deepEqual(untouched(draft), untouched(initial))
  const text = draft.project.passages.find((p) => p.id === 'answer-2').text
  console.log('revision', text)
  assert.match(text, /摇了摇头/)
  await done.waitFor({ timeout: 60000 })
  await click('审阅 1')
  await page.locator('.dwProposal').filter({ hasText: '对比基线 v1' }).first().waitFor()
  await click('采纳本稿')
  await click('概览')
  await wait('审阅 0')
  assert.equal(current().head.request, draft.request)
  await click('手稿 ↗')
  const download = page.waitForEvent('download')
  await click('整理章节与导出')
  await click('导出正文 Markdown')
  const file = await download
  assert.ok(file.suggestedFilename().endsWith('v2.md'))
  const markdown = await readFile(await file.path(), 'utf8')
  assert.match(markdown, /## 第二章 灯塔下的来客/)
  assert.ok(markdown.includes(text))
  assert.doesNotMatch(markdown, /陆七承认|谁打的蓝绳结|作者意见|请只改第二章|巡夜密报/)
  console.log('resumed, accepted and exported in the original task')
}
