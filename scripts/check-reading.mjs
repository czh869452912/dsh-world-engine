import assert from 'node:assert/strict'
import { join } from 'node:path'
import { Library } from '../dist/project/store.js'
import { applyBatch } from '../dist/application/operations.js'
import { blank } from '../dist/project/schema.js'
import { people, preparation, handover } from './fixture-history.mjs'

// Eight legacy fragments, four actual events, then two structured scenes.
// Everything runs in the disposable official Web profile.
export function seedReading(file) {
  const db = new Library(file)
  try {
    const actions = ['快艇靠岸', '栈桥落锁', '雨棚避雨', '邮局开门']
    const verbs = ['系缆', '卸货', '清点木箱', '核对姓名', '收起货单', '上锁', '抖落雨水', '跨过门槛']
    const commands = [
      ...people.map((item) => ({ op: 'entity.put', item })),
      ...actions.map((_, i) => ({ op: 'event.put', item: { id: 'pier-' + i, at: i + 1, actor: 'lan' } })),
      ...verbs.map((choice, i) => ({
        op: 'beat.put',
        id: 'old-' + i,
        threads: ['正文'],
        sources: ['event:pier-' + Math.max(0, i - 4)],
        place: 'location:gate',
        cast: [{ ref: 'character:lan', role: '取件人' }],
        choice,
        intent: '按时抵达寄存处',
        stakes: '错过末班船',
        story: actions[Math.max(0, i - 4)] + '。林岚' + choice + '。'
      })),
      { op: 'domain.set', key: '持有/letter', values: ['lan', 'zhou'] },
      { op: 'domain.set', key: '持有/original', values: ['zhou', 'lan'] },
      preparation,
      {
        ...handover,
        history: {
          ...handover.history,
          steps: handover.history.steps.map((s) =>
            s.id === 'thread' ? { ...s, links: [{ ref: 'object:letter', role: '推出' }] } : s
          )
        }
      },
      { op: 'advance', to: 8 }
    ]
    db.createBound('fixture', applyBatch(blank('寄存处的来信'), commands, 'reading').project)
  } finally {
    db.close()
  }
}
const go = (root, name) => root.locator('.dwNavigation').getByRole('button', { name, exact: true }).click()
const fits = (el) => el.scrollWidth <= el.clientWidth + 1
const frame = (page) =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  )
async function shot(root, name) {
  if (process.env.WORLD_QA_DIR)
    await root.screenshot({
      path: join(process.env.WORLD_QA_DIR, 'reading-' + name + '.png'),
      animations: 'disabled'
    })
}

export async function checkReading(page) {
  const side = page.locator('.dwTerminal[data-surface=sidebar]').last()
  await side.getByText('寄存处的来信', { exact: true }).click()
  await side.locator('.dwLineLink').waitFor()
  await go(side, '创作')
  const desk = side.locator('.dwProduction')
  const stream = desk.locator('.dwReadingStream')
  const scenes = stream.locator('.dwBeat')
  await scenes.first().waitFor()
  assert.equal(await scenes.count(), 10)
  assert.equal(await stream.getByRole('button').count(), 0)
  assert.match(await stream.innerText(), /系缆[^]*收起货单[^]*上锁[^]*抖落雨水[^]*跨过门槛[^]*铃声[^]*取信/)
  assert.doesNotMatch(await stream.innerText(), /old-0|下一节点/)
  await shot(side, 'legacy')
  const middle = desk.locator('[data-read-id="old-2"]')
  await middle.locator('.dwSceneRecord>summary').click()
  await middle.getByRole('button', { name: '明线 ↗', exact: true }).click()
  const linked = side.locator('[data-read-id="beat:old-2"] .dwThreadEntry[data-current=true]')
  await linked.waitFor()
  await frame(page)
  assert.ok(await linked.isVisible(), 'A shared event should land on the selected sibling')
  await linked.locator('h3 button').click()
  await middle.locator('.dwBeat[data-current=true]').waitFor()
  await side.locator('.dwBack').click()
  await linked.waitFor()
  await side.locator('.dwBack').click()
  await middle.locator('.dwSceneRecord[open]>summary').click()
  const filter = desk.getByLabel('查找剧情节点')
  await filter.fill('object:letter')
  assert.equal(await scenes.count(), 1)
  await filter.fill('推出')
  assert.equal(await scenes.count(), 1)
  await filter.fill('替信')
  assert.equal(await scenes.count(), 2)
  await filter.fill('')
  const select = desk.getByLabel('选择剧情节点')
  await select.selectOption('hand')
  const hand = desk.locator('[data-read-id="hand"]')
  const step = hand.locator('.dwHistoryRow').filter({ hasText: '蓝线勾住' })
  await step.locator('summary').click()
  await step.getByRole('button', { name: /推出 · 替信/ }).click()
  await side.locator('.dwBack').click()
  await step.getByRole('button', { name: /推出 · 替信/ }).waitFor()
  await hand.locator('.dwSceneRecord>summary').click()
  await hand.getByRole('button', { name: '明线 ↗', exact: true }).click()
  const line = side.locator('.dwThreads')
  const entries = line.locator('.dwThreadEntry')
  await entries.first().waitFor()
  assert.equal(await entries.count(), 9)
  assert.match(await line.innerText(), /林岚系缆[^]*林岚卸货[^]*林岚清点木箱[^]*林岚核对姓名[^]*林岚收起货单/)
  assert.doesNotMatch(await line.innerText(), /周叔把名单原信/)
  const current = line.locator('[data-read-id="beat:hand"]')
  await frame(page)
  assert.ok(
    await current.evaluate((el) => {
      const box = el.getBoundingClientRect(),
        port = el.closest('.dwTerminal').getBoundingClientRect()
      return box.top < port.bottom && box.bottom > port.top
    }),
    'A cross-link must land on its scene'
  )
  await current.locator('h3 button').click()
  assert.equal(await desk.getByLabel('筛选剧本故事线').inputValue(), '正文')
  await side.locator('.dwBack').click()
  assert.equal(await entries.count(), 9)
  await line.locator('.dwThreadGrid').getByText('名单', { exact: true }).click()
  assert.equal(await entries.count(), 2)
  await side.getByLabel('切换至深色观测').click()
  await shot(side, 'threads-dark')
  await side.evaluate((el) => (el.style.width = '320px'))
  assert.ok(await side.evaluate(fits))
  await shot(side, 'threads-320')
  await line.getByLabel('切换故事线').selectOption('main')
  assert.equal(await entries.count(), 9)
  await line.getByRole('button', { name: '并行对照' }).click()
  await line.locator('.dwThreadGrid').waitFor()
  assert.ok(await side.evaluate(fits))
  await side.evaluate((el) => el.style.removeProperty('width'))
  await side.getByLabel('切换至浅色档案').click()
  await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
  // The full conversation view appears after the first turn in DSH.
  await page.getByRole('button', { name: '创作倾向 · 通用' }).first().click()
  await page.getByRole('group', { name: '选择创作倾向' }).getByText('自动推进', { exact: true }).click()
  await page.getByRole('button', { name: '创作倾向 · 自动推进' }).first().waitFor()
  await page.getByText('请选择模型', { exact: true }).first().click()
  await page.getByText('World Fixture', { exact: true }).last().click()
  const input = page.locator('[data-composer-input]:visible').first()
  await input.fill('这次只讨论潮汐，不要建稿。')
  await input.press('Enter')
  await page.getByText('本轮只讨论，不改稿。', { exact: true }).first().waitFor()
  await page.getByText('世界', { exact: true }).first().click()
  const full = page.locator('.dwTerminal[data-surface=full]').first()
  await page.setViewportSize({ width: 1560, height: 2250 })
  await go(full, '创作')
  const script = full.locator('.dwProduction')
  await script.getByLabel('筛选剧本故事线').selectOption('list')
  await frame(page)
  assert.equal(await script.locator('.dwBeat').count(), 2)
  assert.ok(await script.evaluate(fits))
  assert.equal(await script.getByLabel('选择剧情节点').isVisible(), false)
  await script.locator('.dwSceneList').getByRole('button', { name: /取信/ }).click()
  await frame(page)
  await script.locator('.dwSceneList').getByRole('button', { name: /铃声/ }).click()
  await shot(script, 'wide')
  await full.getByLabel('切换至深色观测').click()
  await shot(script, 'wide-dark')
  await go(full, '探索')
  await go(full, '故事线')
  await full.locator('.dwThreadGrid').getByText('名单', { exact: true }).click()
  await shot(full.locator('.dwThreads'), 'lines')
}

export async function checkLongReader(side, n) {
  const page = side.page()
  await go(side, '创作')
  const desk = side.locator('.dwProduction')
  const select = desk.getByLabel('选择剧情节点')
  const i = Math.floor(n / 2)
  const target = desk.locator('[data-read-id="b' + i + '"]')
  await select.selectOption('b' + i)
  await frame(page)
  const inView = (el) => {
    const box = el.getBoundingClientRect()
    const port = el.closest('.dwTerminal').getBoundingClientRect()
    return box.top < port.bottom && box.bottom > port.top
  }
  assert.ok(await target.evaluate(inView), 'Jump to middle of long book')
  const read = async (direction) => {
    for (let step = 0; step < 18; step++) {
      await side.evaluate((el, delta) => el.scrollBy(0, delta), direction * 310)
      await frame(page)
    }
    assert.ok((await desk.locator('.dwBeat').count()) < 60, 'Keep only nearby scenes mounted')
    const id = await select.inputValue()
    assert.ok(
      await desk.locator('[data-read-id="' + id + '"]').evaluate(inView),
      'Current scene should follow scroll: ' + id
    )
    return Number(id.slice(1))
  }
  const later = await read(1)
  assert.ok(later > i + 8)
  const earlier = await read(-1)
  assert.ok(earlier < later - 8)
  const previous = await read(-1)
  assert.ok(previous < i - 8, 'Read into unvisited groups above the jump target')
  await select.selectOption('b' + n)
  const last = desk.locator('[data-read-id="b' + n + '"]')
  await last.locator('.dwSceneRecord>summary').click()
  await last.getByRole('button', { name: '明线 ↗', exact: true }).click()
  const row = side.locator('[data-read-id="beat:b' + n + '"]')
  await row.waitFor()
  await frame(page)
  assert.ok(await row.evaluate(inView), 'Long thread must land on linked scene')
  await side.locator('.dwBack').click()
  await last.locator('.dwSceneRecord[open]').waitFor()
  assert.ok(await last.evaluate(inView), 'Preserve scroll on Back')
  assert.ok(await side.evaluate(fits))
  if (n >= 100) {
    const lens = desk.getByLabel('核对视角')
    const seen = desk.getByLabel('视角内容')
    await lens.selectOption('work:main')
    const cut = desk.getByLabel('已读位置')
    await cut.fill('65')
    await seen.getByText(/已筛选 · 65 段/).waitFor()
    // The preceding revision test moved the last scene to print position 1
    // and edited the second passage. A cut at 65 ends at world scene 64.
    for (const k of [18, 38, 58, 64, 58, 38, 18, 2])
      await seen
        .getByText('第' + k + '盏灯亮了。岸边的沙子被照得雪白。', { exact: true })
        .scrollIntoViewIfNeeded()
    assert.doesNotMatch(await seen.innerText(), /第65盏灯|螃蟹/)
    await cut.fill('1')
    await seen.getByText('第' + n + '盏灯亮了。岸边的沙子被照得雪白。', { exact: true }).waitFor()
    assert.doesNotMatch(await seen.innerText(), /第2盏灯|已筛选/)
    await lens.selectOption('actor:lan')
    await seen.getByText(/我看见第18盏灯/).scrollIntoViewIfNeeded()
    await seen.getByText(/我看见第27盏灯/).scrollIntoViewIfNeeded()
    assert.ok((await seen.locator('.dwLensRow').count()) <= 100)
    await desk.getByLabel('核对时刻').fill('3')
    await seen.getByText(/我看见第3盏灯/).waitFor()
    assert.doesNotMatch(await seen.innerText(), /第4盏灯|第27盏灯|已筛选/)
  }
  console.log('Continuous reading passed', { n, i, later, earlier, previous })
}
