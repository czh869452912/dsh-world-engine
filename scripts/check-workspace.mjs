// Measure the real, isolated Web RPC and first usable overview. The two
// animation frames bound the first paint opportunity, not GPU completion.
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { applyBatch } from '../dist/application/operations.js'
import { project } from './fixture-scale.mjs'

async function observeBind(page, legacy) {
  await page.evaluate((legacy) => {
    const times = {}
    const { stringify, parse } = JSON
    // Only intercept the test page during one bind. Both ends of the RPC
    // use durations, so browser and server clocks need not be synchronized.
    JSON.stringify = function (value, ...args) {
      if (value?.action?.op === 'bind' && value.session) {
        times.start = performance.now()
        JSON.stringify = stringify
        if (legacy) value = { session: value.session, action: value.action }
      }
      return stringify(value, ...args)
    }
    JSON.parse = function (raw, ...args) {
      const start = performance.now()
      const data = parse(raw, ...args)
      if (times.start && data?.stamp && data.book && data.library) {
        times.received = start
        times.parsed = performance.now()
        times.chars = raw.length
        JSON.parse = parse
      }
      return data
    }
    const monitor = new MutationObserver(() => {
      if (!times.parsed || !document.querySelector('.dwTerminal .dwScene')) return
      monitor.disconnect()
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          window.workspaceTiming = { ...times, painted: performance.now() }
        })
      )
    })
    monitor.observe(document.body, { childList: true, subtree: true })
  }, legacy)
}

export function workspaceFixture(file, n) {
  assert.ok(Number.isSafeInteger(n) && n >= 1 && n <= 5000)
  const legacy = process.argv.includes('--legacy')
  assert.ok(!legacy || !process.argv.includes('--journey'), 'Measure the complete bind separately')
  const db = new Library(file)
  let book
  try {
    db.createBound('fixture', project(n).project)
    book = db.bound('fixture')
  } finally {
    db.close()
  }
  let buffer = ''
  const receive = (chunk) => {
    buffer = (buffer + String(chunk)).slice(-65536)
  }
  async function check(page) {
    page.setDefaultTimeout(45000)
    const side = page.locator('.dwTerminal[data-surface=sidebar]')
    const origin = new URL(page.url()).origin
    const title = await page.title()
    assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/)
    assert.match(title, /DeepSeek Harness/)
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning')
        errors.push(
          m
            .text()
            .replace(/token=[^\s]+/g, 'token=…')
            .slice(0, 300)
        )
    })
    await observeBind(page, legacy)
    await side.getByText('审查·长篇', { exact: true }).click()
    await side
      .locator('.dwScene')
      .getByText('第' + n + '盏灯亮了。', { exact: false })
      .waitFor()
    await page.waitForFunction(() => !!window.workspaceTiming)
    const t = await page.evaluate(() => window.workspaceTiming)
    const records = [...buffer.matchAll(/world-timing\s+(\{[^\n]*?\})/g)].map((m) => JSON.parse(m[1]))
    const sample = records.find((r) => r.op === 'bind' && r.chars === t.chars)
    assert.ok(sample, 'Missing official-host bind timing')
    const { query, serialize, chars } = sample
    const ms = {
      query,
      serialize,
      hostRoundTrip: t.received - t.start - query - serialize,
      parse: t.parsed - t.received,
      render: t.painted - t.parsed,
      total: t.painted - t.start
    }
    console.log(
      JSON.stringify({ origin, title, n, legacy, chars, ms }, (_, v) =>
        typeof v === 'number' ? +v.toFixed(2) : v
      )
    )
    assert.equal(sample.wireChars, chars, 'Cold directory and legacy binds both use plain JSON')
    assert.match(await side.locator('.dwSubnav').innerText(), new RegExp(n + ' 个剧本节点'))
    assert.equal(
      await page.locator('vite-error-overlay, nextjs-portal [data-nextjs-dialog-overlay]').count(),
      0
    )
    const qa = process.env.WORLD_QA_DIR
    if (qa) await side.screenshot({ path: join(qa, 'workspace-' + n + (legacy ? '-legacy' : '') + '.png') })
    await side.locator('[data-return-key=excerpt]').click()
    assert.match(await side.getByLabel('正史原文').inputValue(), new RegExp('第' + n + '盏灯亮了。'))
    if (legacy) {
      assert.equal(await side.locator('.dwPaged').count(), 0)
      if (n >= 500) assert.ok(chars > 256 * 1024)
    } else if (n >= 500) {
      assert.ok(chars < 32768)
      assert.ok(await side.locator('.dwPaged').isVisible())
      await checkReading(side, n, qa)
    }
    await side.locator('.dwBack').click()
    await side.locator('.dwScene').waitFor()
    if (!legacy && n >= 500) {
      const seen = [...buffer.matchAll(/world-timing\s+(\{[^\n]*?\})/g)].map((m) => JSON.parse(m[1]))
      assert.ok(seen.some((m) => m.op === 'manuscriptPage'))
      assert.ok(seen.some((m) => m.op === 'timelinePage'))
      assert.ok(
        seen.every((m) => m.chars < 32768),
        'Reading alone should not transfer the whole book'
      )
      if (process.argv.includes('--journey')) {
        await checkRevision(side, file, book, n, qa)
        const full = [...buffer.matchAll(/world-timing\s+(\{[^\n]*?\})/g)]
          .map((m) => JSON.parse(m[1]))
          .filter((r) => r.chars >= 256 * 1024)
        assert.ok(full.some((r) => r.op === 'state'))
        assert.ok(full.some((r) => r.op === 'read'))
        assert.ok(full.every((r) => r.wireChars < r.chars / 2))
        console.log(JSON.stringify({ full }))
        const { checkLongReader } = await import('./check-reading.mjs')
        await checkLongReader(side, n)
      }
    }
    assert.deepEqual(errors, [])
    console.log('Official DSH Web passed: workspace ' + n)
  }
  return { receive, check }
}

async function checkReading(side, n, qa) {
  const original = side.getByLabel('正史原文')
  const search = side.getByLabel('检索手稿')
  const fits = (el) => el.scrollWidth <= el.clientWidth + 1
  const last = '第' + n + '盏灯亮了。'
  await side.getByLabel('目录上一页').click()
  await side.getByLabel('目录下一页').click()
  await side
    .getByText('第' + Math.ceil(n / 10) + '章', { exact: true })
    .first()
    .waitFor()
  await side.getByLabel('上一段', { exact: true }).click()
  assert.ok((await original.inputValue()).startsWith('第' + (n - 1) + '盏灯亮了。'))
  await side.getByLabel('下一段', { exact: true }).click()
  assert.ok((await original.inputValue()).startsWith(last))
  await search.fill('第1盏灯')
  await side.locator('.dwOutline button').filter({ hasText: '第1盏灯亮了' }).click()
  assert.ok((await original.inputValue()).startsWith('第1盏灯亮了。'))
  await side.evaluate((el) => {
    el.style.width = '320px'
  })
  assert.ok(await side.evaluate(fits))
  assert.ok(await side.locator('.dwOutline button').first().isVisible(), 'Chapter list must remain visible')
  if (qa) await side.screenshot({ path: join(qa, 'workspace-' + n + '-narrow.png') })
  await side.locator('[data-return-key="passage-event:u1-1"]').click()
  const selected = side.locator('.dwEvent[data-selected=true]')
  await selected.getByText('T1', { exact: true }).waitFor()
  assert.ok(await side.evaluate(fits))
  await side.getByLabel('时间线上一页').click()
  await side.getByLabel('时间线下一页').click()
  await side.getByText('T1', { exact: true }).waitFor()
  await side.locator('.dwBack').click()
  assert.ok((await original.inputValue()).startsWith('第1盏灯亮了。'))
  await side.evaluate((el) => el.style.removeProperty('width'))
  await side.getByLabel('选择段落').fill(String(n))
  await side.getByRole('button', { name: '定位', exact: true }).click()
  assert.ok((await original.inputValue()).startsWith(last))
}

async function checkRevision(side, file, book, n, qa) {
  const agent = new Library(file)
  try {
    await side.locator('[data-return-key=excerpt]').click()
    const original = side.getByLabel('正史原文')
    const start = '第' + n + '盏灯亮了。'
    assert.ok((await original.inputValue()).startsWith(start))
    const moved = applyBatch(
      agent.head(book).project,
      [{ op: 'work.order', unit: 'u' + n, before: 'u1' }],
      'move'
    )
    agent.decide(agent.propose(book, 1, '末场移到开头', moved.project).request, true)
    await side.locator('input[aria-label="选择段落"][value="1"]').waitFor()
    assert.ok((await original.inputValue()).startsWith(start))
    await side.getByRole('button', { name: '改写本段', exact: true }).click()
    const field = side.getByLabel('修改正文')
    assert.ok((await field.inputValue()).startsWith(start))
    const draft = '窗外的灯灭了。这段文字还没送审。'
    await field.fill(draft)
    const p = agent.head(book).project
    p.passages[1].version = 'other-version'
    p.passages[1].text += '另一个作者的修改。'
    const proposal = agent.propose(book, 2, '修改第二段', p)
    await side.getByText('审阅 1', { exact: true }).waitFor()
    assert.equal(await field.inputValue(), draft)
    assert.ok(await side.getByRole('button', { name: '送审', exact: true }).isEnabled())
    agent.decide(proposal.request, true)
    await side.getByText(/正史已更新，请复制草稿/).waitFor()
    assert.equal(await field.inputValue(), draft)
    assert.ok(await side.getByRole('button', { name: '送审', exact: true }).isDisabled())
    if (qa) await side.screenshot({ path: join(qa, 'workspace-' + n + '-draft.png') })
    await side.getByText('取消编辑', { exact: true }).click()
    await side.locator('.dwBack').click()
    await side.locator('[data-return-key=changes]').click()
    await side.locator('.dwProposal').getByText('修改第二段', { exact: true }).waitFor()
    await side.locator('.dwBack').click()
    await side.locator('.dwScene').waitFor()
    assert.equal(agent.head(book).request, proposal.request)
    assert.ok(!agent.head(book).project.passages.some((p) => p.text === draft))
    await side.locator('.dwNavigation button').first().press('/')
    const search = side.page().getByRole('dialog', { name: '功能索引' }).getByLabel('查找功能')
    await search.fill('故事轨迹')
    await search.press('ArrowDown')
    await side.page().keyboard.press('Enter')
    const titles = side.locator('.dwEventTitle')
    await titles.first().waitFor()
    assert.equal(await titles.count(), 20)
    await side.getByLabel('时间线下一页').click()
    assert.equal(await titles.first().innerText(), '第' + (n - 20) + '盏灯')
    await titles.first().click()
    await side
      .locator('.dwEvent[data-selected=true]')
      .getByText('原文第 ' + (n - 19) + ' 段')
      .click()
    assert.match(await original.inputValue(), new RegExp('第' + (n - 20) + '盏灯亮了。'))
    await side.locator('.dwBack').click()
    assert.equal(await titles.first().getAttribute('aria-expanded'), 'true')
  } finally {
    agent.close()
  }
}
