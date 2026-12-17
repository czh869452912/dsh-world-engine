import assert from 'node:assert/strict'
import { mind } from '../dist/engine/index.js'

function knows(view, at) {
  return mind({ ...view, world: view.project.world, branch: view.project.branch }, '小满', at).beliefs
    .邀约对象
}

// Do not tell the author model how to resolve the misunderstanding. The test
// checks continuity and delivery independently of the model's choice of plot.
export async function continueCampus({ page, click, wait, inspectBook, live }) {
  const before = inspectBook((_, head) => head)
  const read = () =>
    inspectBook((db, head) => ({
      current: head.request,
      pending: db.list().filter((e) => e.book === before.book && e.status === 'pending'),
      tasks: db.tasks(before.book)
    }))
  assert.equal(knows(before, 3), '夏禾')
  const input = page.locator('[data-composer-input]:visible').first()
  const start = Date.now()
  await input.fill('继续写下一章')
  await input.press('Enter')
  const done = page.getByText(/已完成，用时/).first()
  await page.getByText('审阅 1', { exact: true }).first().or(done).first().waitFor({ timeout: 240000 })
  const state = read()
  console.log(
    'campus response',
    Date.now() - start,
    state.tasks.map((t) => t.status)
  )
  assert.equal(state.current, before.request)
  assert.equal(state.pending.length, 1)
  const pending = inspectBook((db) => db.read(state.pending[0].request))
  const old = before.project.passages
  const fresh = pending.project.passages.slice(old.length)
  const prose = fresh.map((p) => p.text).join('\n')
  console.log({
    until: pending.through,
    chapters: [...new Set(fresh.map((p) => p.chapter))],
    chars: prose.length,
    events: pending.events.slice(before.events.length).map((e) => e.fragment?.title ?? e.id),
    excerpt: prose.slice(0, 420)
  })
  assert.deepEqual(pending.project.passages.slice(0, old.length), old)
  assert.deepEqual(
    pending.events.filter((e) => e.at <= before.through),
    before.events
  )
  assert.ok(fresh.some((p) => p.chapter && p.chapter !== old.at(-1).chapter && p.text.trim()))
  assert.ok(pending.through >= 4)
  assert.equal(knows(pending, 3), '夏禾')
  assert.equal(knows(pending, 4), '小满')
  assert.deepEqual(pending.review.stale, [])
  await wait('审阅 1')
  await click('审阅 1')
  await page.locator('.dwProposal').filter({ hasText: '对比基线 v1' }).first().waitFor()
  const panel = page
    .locator('.dwe')
    .filter({ has: page.locator('.dwRevision') })
    .first()
  await panel.locator('.dwRevision').waitFor()
  if (!live) assert.equal(await panel.locator('.dwReadThrough p').count(), fresh.length)
  await click('采纳正文和世界')
  await click('概览')
  await wait('审阅 0')
  assert.equal(read().current, pending.request)
  await done.waitFor({ timeout: 60000 })
  assert.equal(read().pending.length, 0)
  console.log('campus chapter accepted and chat complete')
}
