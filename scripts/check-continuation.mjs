import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { applyBatch } from '../dist/application/operations.js'

// Dense fixture with shared contacts, subgroups, settings and a short second
// chapter. Never load a real manuscript or contact a remote model in this test.
function fixture(p) {
  const people = Array.from({ length: 17 }, (_, i) => ({
    kind: 'character',
    id: 'p' + i,
    name: ['陈', '李', '沈', '吴', '林'][i % 5] + ['宁', '溪', '舟', '遥'][Math.floor(i / 5)],
    profile: { 性别: ['女', '男', '待定'][i % 3], 身份: '船员' }
  }))
  const groups = [
    '白塔',
    '海事局',
    '北岸学院',
    '铜钟社',
    '西风会',
    '巡灯司',
    '码头书店',
    '潮汐会',
    '行旅司',
    '滨海日报',
    '观测站',
    '南岸报',
    '青禾社',
    '造船厂',
    '潮神庙'
  ].map((name, i) => ({ kind: 'faction', id: 'f' + i, name }))
  const extra = [
    ['object', '罗盘', 16],
    ['location', '河道', 14],
    ['lore', '航海法', 22],
    ['thread', '航线', 9]
  ].flatMap(([kind, title, count]) =>
    Array.from({ length: count }, (_, i) => ({
      kind,
      id: kind + i,
      name: title + (i + 1),
      summary: i === 21 ? '待定。' : '沈宁记录的一份档案。'
    }))
  )
  const relations = []
  const add = (from, to, label, membership) =>
    relations.push({ id: 'r' + relations.length, from, to, label, membership })
  people.forEach((_, i) => {
    add('character:p' + i, 'faction:f' + (i % 15), '轮值', true)
    if (i < 14) add('character:p' + i, 'faction:f' + ((i + 1) % 15), '联络')
    if (i < 7) add('character:p' + i, 'faction:f' + ((i + 2) % 15), '成员', true)
    add('character:p' + i, 'character:p' + ((i + 1) % people.length), '同船')
  })
  groups.forEach((_, i) => add('faction:f' + i, 'faction:f' + ((i + 1) % 15), '合作'))
  add('faction:f5', 'faction:f0', '下辖分局', true)
  add('character:p0', 'object:object0', '持有')
  add('object:object0', 'lore:lore0', '适用')
  add('lore:lore0', 'location:location0', '管辖')
  const page = (at, chapter) => ({
    op: 'chapter.append',
    at,
    id: 'river' + at,
    chapter,
    paragraphs: ['渡口。']
  })
  return applyBatch(
    { ...p, entities: [...people, ...groups, ...extra], relations },
    [page(1, '第一章 暮色'), page(2, '第二章 出发')],
    'v2'
  ).project
}

export async function checkContinuation(page, file) {
  const trigger = (title) => page.getByRole('button', { name: '创作倾向 · ' + title, exact: true }).first()
  const picker = page.getByRole('group', { name: '选择创作倾向' })
  const chooseMode = async (from, to) => {
    await trigger(from).click()
    await picker.waitFor()
    assert.equal(await picker.getByRole('button').count(), 5)
    assert.equal(await picker.getByRole('button', { name: /作品解析/ }).count(), 1)
    await picker.getByRole('button', { name: new RegExp(to) }).click()
    await trigger(to).waitFor()
    await picker.waitFor({ state: 'hidden' })
  }
  await chooseMode('通用', '自动推进')
  await page.getByLabel('世界名称').fill('远航')
  await page.getByText('创建空白世界', { exact: true }).click()
  const panel = page.locator('.dwTerminal').last()
  const button = (name, root = panel) => root.getByRole('button', { name, exact: true })
  await panel.locator('.dwLineLink').waitFor()
  const db = new Library(file)
  try {
    const book = db.list()[0].book
    const saved = db.propose(book, 1, '初始设定', fixture(db.head(book).project))
    db.decide(saved.request, true)
    await panel
      .getByText(/正史 v2/)
      .first()
      .waitFor()
    await button('探索').click()
    await button('资料库').click()
    const art = panel.locator('.dwFileGrid .dwSpecimen[data-kind=character]')
    await art.first().waitFor()
    const portraits = await art.evaluateAll((tiles) => tiles.map((tile) => tile.dataset.portrait))
    assert.deepEqual(new Set(portraits), new Set(['male', 'female', 'neutral']))
    await button('创作').click()
    await button('手稿').click()
    await panel.getByLabel('选择段落').selectOption('1')
    const actions = panel.locator('.dwSelected .line')
    const styles = await actions.locator('button').evaluateAll((items) =>
      items.map((b) => {
        const css = getComputedStyle(b)
        return [css.font, css.color, css.backgroundColor, css.padding, css.border]
      })
    )
    assert.ok(styles.length >= 2)
    assert.deepEqual(styles[0], styles[1])
    await panel.getByText('整理章节与导出').click()
    await button('并入上一章送审').click()
    await panel
      .locator('.dwProposal h2')
      .filter({ hasText: /合并章节/ })
      .first()
      .waitFor()
    const merged = db.read(db.list()[0].request)
    assert.equal(merged.status, 'pending')
    assert.equal(merged.project.passages[1].chapter, '第一章 暮色')
    assert.equal(db.head(book).project.passages[1].chapter, '第二章 出发')
    db.decide(merged.request, false)
    await button('概览').click()
    await page.getByText('请选择模型', { exact: true }).first().click()
    await page.getByText('World Fixture', { exact: true }).last().click()
    const input = page.locator('[data-composer-input]:visible').first()
    await input.fill('这次只讨论潮汐，不要建稿。')
    await input.press('Enter')
    await page.getByText('本轮只讨论，不改稿。', { exact: true }).first().waitFor()
    assert.equal(db.list().filter((r) => r.status === 'pending').length, 0)
    await chooseMode('自动推进', '设定优先')
    await trigger('设定优先').click()
    await picker.screenshot({ path: 'dist/dsh-modes.png' })
    await page.keyboard.press('Escape')
    await button('续写范围').click()
    const composer = panel.locator('.dwContinue')
    assert.equal(await composer.getByLabel('推进场数').inputValue(), '0')
    await composer.getByLabel('推进场数').selectOption('3')
    await composer.getByLabel('分章方式').selectOption('continue')
    await input.fill('沿河而上')
    assert.equal(await composer.locator('textarea').count(),0)
    await composer.screenshot({ path: 'dist/dsh-continue.png' })
    await button('引用到对话', composer).click()
    await input.getByRole('button',{name:'移除引用'}).waitFor()
    assert.equal(db.list().filter((r) => r.status === 'pending').length,0)
    assert.match(await input.innerText(), /沿河而上/)
    await input.press('Enter')
    await page.getByText('本轮正文已送审。', { exact: true }).first().waitFor({ timeout: 30000 })
    const submitted = db.list().filter((r) => r.status === 'pending')
    assert.equal(submitted.length, 1)
    const story = db.read(submitted[0].request)
    assert.equal(story.through, 5)
    assert.equal(story.project.passages.length, 8)
    assert.ok(story.project.passages.slice(1).every((p) => p.chapter === '第二章 出发'))
    assert.equal(db.head(book).through, 2)
    await button('概览').click()
    await panel.getByText('关系图谱', { exact: true }).click()
    const net = panel.locator('.dwNetwork')
    await net.locator('.dwCompound[data-layout=factions]').waitFor()
    assert.equal(await net.locator('.dwFrameBadge').count(), 35)
    assert.equal(await net.locator('.dwFrameWire').count(), 74)
    assert.equal(await net.locator('.dwFrameBox[data-depth="1"]').count(), 1)
    assert.equal(await net.locator('.dwFrameWire[data-kind=people]').count(), 17)
    assert.equal(await net.locator('.dwFrameWire[data-kind=groups]').count(), 15)
    assert.equal(await net.locator('.dwFrameWire[data-kind=member]').count(), 25)
    await net.locator('.dwCompound').screenshot({ path: 'dist/dsh-frames-sidebar.png' })
    await button('展开沙盘', net).click()
    const frames = page.getByRole('dialog', { name: '关系沙盘' })
    const diagram = frames.locator('.dwCompound')
    const fits = (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1
    await diagram.waitFor()
    assert.ok(await diagram.evaluate(fits), 'wide frame diagram should fit the viewport')
    await frames.screenshot({ path: 'dist/dsh-frames.png' })
    const positions = () =>
      diagram.locator('.dwFrameBadge').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('transform')))
    const originalPositions = await positions()
    const peopleKey = button('高亮人物间 17 对', frames)
    await peopleKey.click()
    assert.equal(await peopleKey.getAttribute('aria-pressed'), 'true')
    assert.equal(await diagram.locator('.dwFrameWire[data-emphasis=true]').count(), 17)
    assert.equal(await diagram.locator('.dwFrameWire').count(), 74)
    assert.deepEqual(await positions(), originalPositions)
    await frames.screenshot({ path: 'dist/dsh-frame-people.png' })
    const relation = diagram.locator('.dwFrameLabel').first()
    await relation.hover()
    await frames.locator('.dwFrameTip').getByText(/同船/).waitFor()
    await relation.click()
    await frames.locator('.dwNetDetail b').filter({ hasText: '同船' }).first().waitFor()
    assert.equal(await diagram.locator('.dwFrameWire[aria-pressed=true]').count(), 1)
    await button('收起', frames).click()
    await peopleKey.click()
    assert.equal(await peopleKey.getAttribute('aria-pressed'), 'false')
    await button('查看档案 · 陈宁', frames).click()
    const previewCard = page.getByRole('dialog', { name: '实体档案' })
    await previewCard.getByRole('heading', { name: '陈宁' }).waitFor()
    await previewCard.press('Escape')
    await button('聚焦陈宁', frames).click()
    await frames.locator('.dwNetNode').first().waitFor()
    await button('返回全局', frames).click()
    await diagram.waitFor()
    assert.deepEqual(await positions(), originalPositions)
    await frames.locator('.dwNetDisplay > summary').click()
    await button('并排明细', frames).click()
    assert.equal(await frames.locator('.dwNetGrid').getAttribute('data-side'), 'true')
    await button('并排明细', frames).click()
    const display = frames.locator('.dwNetDisplay > summary')
    await display.click()
    await frames.getByLabel('切换至深色观测').click()
    assert.deepEqual(await positions(), originalPositions)
    await frames.screenshot({ path: 'dist/dsh-frames-night.png' })
    await frames.getByLabel('切换至浅色档案').click()
    await frames.getByLabel('按原尺寸阅读关系图').click()
    const actual = await diagram
      .locator('svg')
      .evaluate((el) => el.getBoundingClientRect().width / el.viewBox.baseVal.width)
    assert.ok(Math.abs(actual - 1) < 0.01)
    await frames.getByLabel('适配关系图').click()
    assert.ok(await diagram.evaluate(fits))
    await frames.getByLabel('恢复自动缩放').click()
    const original = page.viewportSize()
    await page.setViewportSize({ width: 750, height: 900 })
    await page.waitForFunction(
      () => document.querySelector('dialog.dwNetDesk .dwCompound svg')?.viewBox.baseVal.width === 848
    )
    assert.ok(
      await diagram.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      'intermediate width should fit three columns'
    )
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForFunction(
      () => document.querySelector('dialog.dwNetDesk .dwCompound svg')?.viewBox.baseVal.width < 600
    )
    assert.ok(
      await frames.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      'narrow screen should only scroll inside the diagram'
    )
    assert.ok(
      await diagram.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      'both columns fit at phone width'
    )
    await frames.screenshot({ path: 'dist/dsh-frames-narrow.png' })
    const shelf = frames.getByRole('region', { name: '独立档案' })
    await button('独立档案 58', frames).click()
    await button('查看线索 · 罗盘2', shelf).click()
    await shelf.getByText('沈宁记录的一份档案', { exact: true }).waitFor()
    assert.ok(await shelf.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), 'narrow archive width')
    await shelf.screenshot({ path: 'dist/dsh-independent-narrow.png' })
    await button('独立档案 58', frames).click()
    await frames.getByLabel('适配关系图').click()
    assert.ok(await diagram.evaluate(fits), 'narrow full diagram')
    await page.setViewportSize(original)
    await frames.getByLabel('恢复自动缩放').click()
    await display.click()
    await button('类型框图', frames).click()
    await display.click()
    await frames.locator('.dwCompound[data-layout=types]').waitFor()
    assert.equal(await frames.locator('.dwFrameWire').count(), 74)
    assert.equal(await frames.locator('.dwFrameRole').count(), 0)
    assert.equal(await diagram.locator('.dwFrameBox[data-kind=character]').count(), 1)
    assert.equal(await diagram.locator('.dwFrameBox[data-kind=faction]').count(), 1)
    await frames.screenshot({ path: 'dist/dsh-types.png' })
    await display.click()
    const layer = frames.getByLabel('关系图层')
    for (const [value, count] of [
      ['people', 17],
      ['groups', 16],
      ['settings', 3],
      ['hints', 60]
    ]) {
      await layer.selectOption(value)
      assert.equal(await diagram.locator('.dwFrameWire').count(), count, value)
    }
    assert.equal(await diagram.locator('.dwWireStroke[stroke-dasharray]').count(), 60)
    await button('虚线提及', frames).click()
    assert.equal(await layer.inputValue(), 'all')
    await button('显示无连线实体 58', frames).click()
    assert.equal(await diagram.locator('.dwFrameBadge').count(), 93)
    await button('隐藏无连线实体 58', frames).click()
    assert.equal(await diagram.locator('.dwFrameBadge').count(), 35)
    await button('势力框图', frames).click()
    await button('仅按隶属分组', frames).click()
    await frames.locator('.dwCompound[data-layout=strict]').waitFor()
    assert.equal(await frames.locator('.dwFrameWire').count(), 74)
    await button('收回', frames).click()
    await net.locator('.dwNetDisplay > summary').click()
    await button('势力交叉表', net).click()
    assert.equal(await net.locator('.dwNetMatrix tbody tr').count(), 17)
    assert.equal(await net.locator('.dwNetMatrix td button[data-member=true]').count(), 24)
    await net.getByLabel('陈宁 ／ 北岸学院 · 成员').click()
    await net
      .locator('.dwNetDetail')
      .getByText(/隶属 · 成员/)
      .waitFor()
    await button('展开沙盘', net).click()
    const desk = page.getByRole('dialog', { name: '关系沙盘' })
    await button('显示关系名', desk).click()
    await button('多重归属 7', desk).click()
    assert.equal(await desk.locator('.dwNetMatrix tbody tr').count(), 7)
    assert.equal(await desk.locator('.dwNetMatrix td button[data-member=true]').count(), 14)
    await button('全部人物 17', desk).click()
    await desk.screenshot({ path: 'dist/dsh-cross.png' })
    await desk.locator('.dwNetDisplay > summary').click()
    await button('连线图', desk).click()
    assert.equal(await desk.locator('.dwNetNode').count(), 35)
    await button('收起', desk).click()
    const trace = desk.locator('.dwFreeWire')
    assert.equal(await trace.count(), 74)
    const spots = () => desk.locator('.dwNetNode').evaluateAll((nodes) => nodes.map((n) => n.style.transform))
    const firstFree = await spots()
    await desk.screenshot({ path: 'dist/dsh-free.png' })
    const focusPeople = button('高亮人物间 17 对', desk)
    await focusPeople.click()
    assert.equal(await desk.locator('.dwFreeWire[data-emphasis=true]').count(), 17)
    assert.deepEqual(await spots(), firstFree)
    await desk.screenshot({ path: 'dist/dsh-free-people.png' })
    await focusPeople.click()
    const mainWire = desk.locator('.dwFreeWire[data-kind=people]').first()
    await mainWire.focus()
    await desk.locator('.dwFrameTip').getByText(/同船/).waitFor()
    await mainWire.press('Enter')
    await desk.locator('.dwNetDetail b').filter({ hasText: '同船' }).first().waitFor()
    await button('收起', desk).click()
    for (const [name, total] of [
      ['世界观联系', 2],
      ['物品联系', 1]
    ]) {
      const key = button('高亮' + name + ' ' + total + ' 对', desk)
      await key.click()
      assert.equal(await desk.locator('.dwFreeWire[data-emphasis=true]').count(), total)
      await key.click()
    }
    assert.deepEqual(await spots(), firstFree)
    await desk.getByLabel('适配关系图').click()
    assert.ok(await desk.locator('.dwNetField').evaluate(fits))
    await desk.getByLabel('恢复自动缩放').click()
    await button('独立档案 58', desk).click()
    await shelf.getByText(/有线索 57.*暂无新线索 1/).waitFor()
    await button('下一页', shelf).click()
    await shelf.getByText('2 / 10').waitFor()
    await button('暂无新线索', shelf).click()
    assert.equal(await shelf.locator('.dwFreeEntry').count(), 1)
    assert.equal(await shelf.getByText('建立联系').count(), 0)
    await button('打开独立档案 · 航海法22', shelf).click()
    await previewCard.getByRole('heading', { name: '航海法22' }).waitFor()
    await previewCard.press('Escape')
    await button('有线索', shelf).click()
    await shelf.getByLabel('独立档案类型').selectOption('location')
    await shelf.getByLabel('搜索独立档案').fill('河道2')
    assert.equal(await shelf.locator('.dwFreeEntry').count(), 1)
    await button('查看线索 · 河道2', shelf).click()
    await desk.evaluate((el) => {
      el.scrollTop = 0
    })
    await desk.screenshot({ path: 'dist/dsh-independent.png' })
    await button('核对联系 · 河道2 与 沈宁', shelf).click()
    await desk
      .locator('.dwNetDetail')
      .getByText(/沈宁记录的一份档案/)
      .waitFor()
    assert.equal(await desk.getByLabel('聚焦实体').inputValue(), 'location:location1')
    assert.equal(await desk.locator('.dwNetNode').count(), 2)
    await button('返回全局', desk).click()
    assert.equal(await button('虚线提及', desk).getAttribute('aria-pressed'), 'false')
    assert.equal(await desk.locator('.dwNetNode').count(), 35)
    assert.equal(await shelf.getByLabel('搜索独立档案').inputValue(), '河道2')
    await button('重置筛选', shelf).click()
    await button('独立档案 58', desk).click()
    await button('显示无连线实体 58', desk).click()
    assert.equal(await desk.locator('.dwNetNode').count(), 93)
    await button('分层总览', desk).click()
    await desk.getByLabel('关系图层').selectOption('settings')
    assert.equal(await button('所有实体 62', desk).getAttribute('aria-pressed'), 'true')
    await desk.getByLabel('关系图层').selectOption('all')
    await button('跨势力人物 14', desk).click()
    assert.equal(await desk.locator('.dwBranchLink .dwNetRef:not([data-kind=faction])').count(), 0)
    await desk.screenshot({ path: 'dist/dsh-shared.png' })
    await button('物品 16', desk).click()
    await desk
      .getByRole('button', { name: /核实提及/ })
      .first()
      .click()
    await desk.locator('.dwNetNode').nth(1).waitFor()
    await button('返回全局', desk).click()
    await button('查看档案 · 罗盘1', desk).click()
    const card = page.getByRole('dialog', { name: '实体档案' })
    await card.getByRole('heading', { name: '罗盘1' }).waitFor()
    await card.screenshot({ path: 'dist/dsh-preview-check.png' })
    await card.press('Escape')
    await button('收回', desk).click()
    await net.getByLabel('聚焦实体').selectOption('object:object0')
    await net
      .locator('.dwNetNode')
      .filter({ hasText: '航海法1' })
      .click({ modifiers: ['Shift'] })
    await card.getByRole('heading', { name: '航海法1' }).waitFor()
    await card.press('Escape')
    await net.getByLabel('查看档案 · 罗盘1', { exact: true }).click()
    await card.waitFor()
    await card.press('Escape')
    await net.locator('.dwNetDisplay > summary').click()
    await button('● 跟随中', net).click()
    await net.getByLabel('查看档案 · 罗盘1', { exact: true }).click()
    await panel.locator('.dwFile').getByRole('heading', { name: '罗盘1' }).waitFor()
    assert.equal(await panel.locator('.dwContact').count(), 2)
    db.decide(submitted[0].request, true)
    await chooseMode('设定优先', '自动推进')
    await input.fill('续写')
    await input.press('Enter')
    await page.getByText('已接续末章。', { exact: true }).first().waitFor({ timeout: 30000 })
    const next = db.list().filter((r) => r.status === 'pending')
    assert.equal(next.length, 1)
    assert.equal(db.head(book).through, 5)
    const extended = db.read(next[0].request)
    assert.equal(extended.through, 8)
    assert.equal(extended.project.passages.length, 14)
    assert.ok(extended.project.passages.slice(1).every((p) => p.chapter === '第二章 出发'))
    await input.fill('核对本场道具。只拟稿和试演，保留正史。')
    await input.press('Enter')
    await page
      .getByText('草稿中有二十件，试演卸下一件后余十九件。', { exact: true })
      .first()
      .waitFor({ timeout: 30000 })
    assert.equal(db.head(book).through, 5)
    assert.equal(db.head(book).project.entities.length, 93)
    assert.equal(db.head(book).project.relations.length, 74)
    assert.equal(db.list().filter((r) => r.status === 'pending').length, 1)
    await button('概览').click()
    await panel.getByText('关系图谱', { exact: true }).first().click()
    await net.getByLabel('聚焦实体').waitFor()
    await net.locator('.dwNetDisplay > summary').click()
    if (await button('跟随 Agent', net).count()) await button('跟随 Agent', net).click()
    await net.getByText(/草稿 · 第 1 步/).waitFor()
    await net.getByLabel('聚焦实体').selectOption('character:p1')
    await net.getByLabel('查看档案 · 李宁', { exact: true }).click()
    await card.getByRole('heading', { name: '李宁' }).waitFor()
    const contacts = card.locator('.dwContactList')
    await button('物品 20', contacts).click()
    assert.equal(await contacts.locator('.dwContact').count(), 6)
    await button('再看 12 项', contacts).click()
    await button('再看 2 项', contacts).click()
    assert.equal(await contacts.locator('.dwContact').count(), 20)
    await contacts.getByLabel('搜索当前联系').fill('涨潮')
    assert.equal(await contacts.locator('.dwContact').count(), 4)
    await contacts.getByText('工具20', { exact: true }).waitFor()
    await card.screenshot({ path: 'dist/dsh-pack.png' })
    await contacts.getByText('工具20', { exact: true }).click()
    await card.getByRole('heading', { name: '工具20' }).waitFor()
    assert.equal(await card.locator('.dwContact').count(), 2)
    await card.press('Escape')
    await page.reload()
    await trigger('自动推进').waitFor()
    await page.getByRole('button', { name: '收起右侧边栏' }).first().click()
    const left = page.getByRole('button', { name: /收起侧边栏|展开／收起左侧栏/ }).first()
    if (await left.isVisible()) await left.click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.locator('[data-rightbar-col=true]').first().waitFor({ state: 'hidden' })
    await trigger('自动推进').click()
    await picker.waitFor()
    const bounds = await picker.boundingBox()
    assert.ok(
      bounds.x >= 0 && bounds.x + bounds.width <= 390 && bounds.y >= 0 && bounds.y + bounds.height <= 844
    )
    await page.screenshot({ path: 'dist/dsh-mobile-mode.png' })
    await page.keyboard.press('Escape')
  } finally {
    db.close()
  }
}
