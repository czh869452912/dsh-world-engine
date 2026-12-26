import assert from 'node:assert/strict'
export async function serial({ page, click, wait, inspectBook }) {
  const read = () => inspectBook((db, head) => head)
  const input = page.locator('[data-composer-input]:visible').first()
  async function turn(prompt, at, reject = false) {
    const before = read()
    const start = Date.now()
    await input.fill(
      prompt + ' 只追加一段约100字。先读正史，保持已有行动、正文和伏笔。用工具送审后只回复「已送审」。'
    )
    await input.press('Enter')
    await page.getByText('审阅 1', { exact: true }).first().waitFor({ timeout: 180000 })
    await page
      .getByText(/已完成，用时/)
      .first()
      .waitFor({ timeout: 60000 })
    await click('审阅 1')
    await page.locator('.dwProposal').filter({ hasText: '对比基线 v' + (before.base + 1) }).first().waitFor()
    await wait('采纳本稿')
    const pending = inspectBook((db) => db.read(db.list().find((e) => e.status === 'pending').request))
    assert.equal(pending.through, at)
    assert.deepEqual(pending.project.passages.slice(0, -1), before.project.passages)
    assert.equal(pending.project.passages.length, before.project.passages.length + 1)
    if (reject) await page.locator('.dwReviewDecision summary').first().click()
    const decision = page.locator('.dwReviewDecision:visible').first()
    if (reject) await decision.getByLabel('审核意见').fill('请把暗号改成“三短一长”，不要写出密报内容。')
    await decision.getByText(reject ? '仅退回' : '采纳本稿', { exact: true }).click()
    await click('概览')
    await wait('审阅 0')
    const head = read()
    console.log(
      'T' + at,
      reject ? 'rejected' : 'v' + (head.base + 1),
      Date.now() - start,
      pending.project.passages.at(-1).text,
      head.review.promises.map((q) => q.state)
    )
    if (reject) assert.deepEqual(head, before)
    else assert.equal(head.request, pending.request)
    return head
  }
  const first = await turn(
    '续写第一章，推进到T9。埋下“蓝绳结”是谁留下的伏笔，用 promise.put 登记，id 为 knot，最早第7段、最迟第8段回收，无需额外证据，evidence 为空数组。可用 world_read capabilities 查 narrative。',
    9
  )
  assert.ok(first.project.promises.some((q) => q.id === 'knot'))
  await turn('第二章推进至T10。写灯塔下有人敲窗的暗号，暂不回收。', 10, true)
  const revised = await turn('读取上一份被拒草稿的作者意见，修订第二章到T10，按意见改掉暗号再送审。', 10)
  assert.match(revised.project.passages.at(-1).text, /三短[，、\s]*一长/)
  await input.fill('/compact')
  await input.press('Enter')
  const compact = page
    .getByText(/Compacted [0-9]+ history items|No compactable history|已压缩|压缩了/)
    .first()
  await compact.waitFor({ timeout: 45000 }).catch(() => {})
  const result = await compact.textContent({ timeout: 1000 }).catch(() =>
    page
      .locator('body')
      .innerText()
      .then((t) => t.slice(-650))
  )
  console.log('compact', result)
  const last = await turn(
    '续写第三章推进到T14。承接已采纳的暗号，揭晓先前留下绳结的人，把真正揭晓的原句登记为对应伏笔的回收。',
    14
  )
  const pos = last.project.promises.findIndex((q) => q.id === 'knot')
  assert.equal(last.review.promises[pos].state, '已回收')
  assert.equal(last.project.promises[pos].payoff.passage, last.project.passages.at(-1).id)
  assert.ok(last.events.some((e) => e.sets.港簿 === '封存'))
  assert.ok(last.events.some((e) => e.sets.接应 === '撤离'))
  assert.match(last.project.passages.at(-1).text, /三短[，、\s]*一长/)
  assert.match(result, /(?:Compacted |已压缩\s*|压缩了\s*)[1-9]/)
}
