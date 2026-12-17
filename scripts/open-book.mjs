import assert from 'node:assert/strict'

// Only the author prompt introduces the setting. Neither turn supplies object
// IDs, example tool calls, passage numbers or a preferred world clock.
export async function openBook({ page, click, wait, inspectBook }) {
  const input = page.locator('[data-composer-input]:visible').first()
  const done = page.getByText(/已完成，用时/)
  const read = () =>
    inspectBook((db, head) => ({
      current: head,
      pending: db.list().filter((e) => e.book === head.book && e.status === 'pending'),
      tasks: db.tasks(head.book)
    }))
  const turn = async (prompt) => {
    const before = read().current
    const n = await done.count()
    const start = Date.now()
    await input.fill(prompt)
    await input.press('Enter')
    const review = page.getByText('审阅 1', { exact: true }).first()
    await review.or(done.nth(n)).first().waitFor({ timeout: 240000 })
    const state = read()
    console.log(
      'book response',
      Date.now() - start,
      state.tasks.map((t) => t.status)
    )
    assert.equal(state.current.request, before.request)
    assert.equal(state.pending.length, 1, '未得到唯一送审稿')
    const pending = inspectBook((db) => db.read(state.pending[0].request))
    const chapters = before.project.passages
    const pages = pending.project.passages.slice(chapters.length)
    const prose = pages.map((p) => p.text).join('\n')
    console.log({
      time: pending.through,
      chapters: [...new Set(pages.map((p) => p.chapter))],
      chars: prose.length,
      scenes: pending.events.slice(before.events.length).map((e) => e.fragment?.title ?? e.id),
      action: pending.events
        .slice(before.events.length)
        .map((e) => ({
          actor: e.actor,
          detail: e.fragment?.detail?.slice(0, 64),
          messages: e.messages.length
        })),
      people: pending.project.entities?.filter((e) => e.kind === 'character').map((e) => e.id),
      clues: pending.review.promises.map((q) => q.state),
      excerpt: prose.slice(-260)
    })
    assert.ok(pages.some((p) => p.chapter && p.chapter !== chapters.at(-1)?.chapter && p.text.trim()))
    assert.deepEqual(pending.project.passages.slice(0, chapters.length), chapters)
    assert.deepEqual(pending.review.stale, [])
    if (chapters.length) {
      assert.deepEqual(
        pending.events.filter((e) => e.at <= before.through),
        before.events
      )
      assert.ok(pending.through > before.through)
    } else {
      assert.match(prose, /周宁/)
      assert.match(prose, /车票/)
      assert.ok(
        pending.project.promises.some((q) => !q.payoff),
        '未保留约定的伏笔'
      )
    }
    assert.ok(pending.review.promises.every((q) => q.state !== '待复核'))
    await done.nth(n).waitFor({ timeout: 60000 })
    await wait('审阅 1')
    await click('审阅 1')
    await page.locator('.dwProposal').filter({ hasText: '对比基线 v' + (before.base + 1) }).first().waitFor()
    await click('采纳正文和世界')
    await click('概览')
    await wait('审阅 0')
    assert.equal(read().current.request, pending.request)
  }
  await turn(
    '从零开始写《末班车》。女司机周宁在空无一人的末班公交上，捡到了一张明天的车票。把车票的来历作为伏笔，先别揭晓。写第一章，三百字左右，交给我审阅。'
  )
  await turn('继续写下一章')
  assert.equal(read().current.base, 2)
  console.log('blank project and two accepted chapters complete')
}
