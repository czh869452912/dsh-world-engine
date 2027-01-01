import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { editTask, preflightTask, submit } from '../dist/application/tasks.js'
import { dispatch } from '../dist/dsh/remote.js'

// Exercise Chromium's native Ctrl+wheel path used by precision trackpads.
// Native panning is tested separately at a scale where both axes overflow.
async function zoomPlot(page, plot, checkPan = false) {
  await plot.scrollIntoViewIfNeeded()
  const bounds = await plot.boundingBox()
  const x = Math.round(bounds.x + bounds.width * 0.43)
  const y = Math.round(bounds.y + bounds.height * 0.48)
  await page.mouse.move(x, y)
  const measure = () =>
    plot.evaluate((el) => {
      const box = el.querySelector('svg').getBoundingClientRect()
      return {
        left: box.left,
        top: box.top,
        w: box.width,
        scrollX: el.scrollLeft,
        scrollY: el.scrollTop,
        pageScale: window.visualViewport.scale,
        outer: window.innerWidth
      }
    })
  const before = await measure()
  const zoom = async (dy) => {
    await page.keyboard.down('Control')
    try {
      await page.mouse.wheel(0, dy)
    } finally {
      await page.keyboard.up('Control')
    }
  }
  const svg = await plot.locator('svg').first().elementHandle()
  await zoom(-48)
  await page.waitForFunction(({ svg, w }) => svg.getBoundingClientRect().width > 1.2 * w, {
    svg,
    w: before.w
  })
  const after = await measure()
  assert.equal(before.pageScale, after.pageScale)
  assert.equal(before.outer, after.outer)
  if (checkPan) {
    const ratio = after.w / before.w
    assert.ok(Math.abs(after.left + (x - before.left) * ratio - x) < 2, 'pinch anchor x')
    assert.ok(Math.abs(after.top + (y - before.top) * ratio - y) < 2, 'pinch anchor y')
    await page.mouse.wheel(34, 38)
    await page.waitForFunction(
      ({ svg, after }) =>
        svg.parentElement.scrollLeft > after.scrollX + 20 && svg.parentElement.scrollTop > after.scrollY + 20,
      { svg, after }
    )
  }
  await zoom(48)
  await page.waitForFunction(({ svg, w }) => Math.abs(svg.getBoundingClientRect().width - w) < 2, {
    svg,
    w: before.w
  })
  if (!checkPan) return
  // A pinch can deliver more packets than React can commit in one frame.
  const start = await measure()
  const factor = await plot.evaluate(
    async (el, { x, y }) => {
      for (let i = 0; i < 12; i++) {
        for (let n = 0; n < 3; n++) {
          const event = new WheelEvent('wheel', {
            ctrlKey: true,
            clientX: x,
            clientY: y,
            deltaY: -1,
            cancelable: true,
            bubbles: true
          })
          if (el.dispatchEvent(event)) throw Error('diagram did not handle pinch')
        }
        await new Promise(requestAnimationFrame)
      }
      return Math.exp(36 * 0.009)
    },
    { x, y }
  )
  await page.waitForFunction(({ svg, w }) => Math.abs(svg.getBoundingClientRect().width - w) < 2, {
    svg,
    w: start.w * factor
  })
  const end = await measure()
  assert.ok(Math.abs(end.left + (x - start.left) * factor - x) < 2, 'continuous pinch x')
  assert.ok(Math.abs(end.top + (y - start.top) * factor - y) < 2, 'continuous pinch y')
}

export async function checkNetwork(page, file) {
  await page.getByLabel('世界名称').fill('雾中信')
  await page.getByText('创建空白世界', { exact: true }).click()
  const panel = page.locator('.dwTerminal').last()
  await panel.locator('.dwLineLink').waitFor()
  const db = new Library(file)
  try {
    const book = db.list()[0].book
    const session = db.trace(book)[0].session
    const edit = (task, operations, step = 0) =>
      editTask(
        db,
        book,
        { task, base: db.head(book).base + 1, step, objective: '试写', operations },
        true,
        session
      )
    const accept = ({ task, step, preflight }) => {
      const input = preflight && {
        preflight: preflightTask(db, book, task, step, session).preflight,
        offstage: '信件尚未交给下一位行动者。',
        relations: '现有的师门关系没有新的转折。',
        effects: '暂时没有新的物品交接或消息送达。'
      }
      const { request } = submit(db, book, task, step, undefined, input)
      assert.ok(request)
      dispatch(db, { session, action: { op: 'decide', book, request, approve: true } })
    }
    const entity = (id, kind = 'character', summary = '') => ({
      op: 'entity.put',
      item: { kind, name: id, id, summary }
    })
    const setting = edit('开篇', [
      entity('许川'),
      entity('何弦', 'character', '许川的老师。'),
      entity('照影会', 'faction'),
      entity('夜航', 'thread'),
      entity('密信', 'thread', '等候下一封密信。'),
      { op: 'relation.put', item: { id: 'r', from: 'character:许川', to: 'faction:照影会', label: '会长' } }
    ])
    await panel.getByText('关系图谱', { exact: true }).click()
    const net = panel.locator('.dwNetwork')
    await net.getByText(/草稿 · 第 1 步/).waitFor()
    assert.equal(await net.locator('.dwNetNode').count(), 5)
    const next = edit(
      '开篇',
      [
        entity('白枫', 'character', '何弦的邻居。'),
        {
          op: 'relation.put',
          item: { id: 'r2', from: 'character:许川', to: 'character:何弦', label: '同门' }
        }
      ],
      setting.step
    )
    await net.getByText(/草稿 · 第 2 步/).waitFor()
    assert.equal(await net.locator('.dwNetNode').count(), 6)
    const mistaken = edit(
      '开篇',
      [
        entity('错录者'),
        {
          op: 'relation.put',
          item: { id: 'wrong', from: 'character:错录者', to: 'character:许川', label: '误录关系' }
        }
      ],
      next.step
    )
    await net.getByLabel('聚焦错录者', { exact: true }).waitFor()
    await net
      .locator('.dwNetRows')
      .getByText(/误录关系/)
      .waitFor()
    const correctedSetting = edit(
      '开篇',
      [{ op: 'remove', type: 'entity', id: 'character:错录者' }],
      mistaken.step
    )
    await net.getByText(/草稿 · 第 4 步/).waitFor()
    assert.equal(await net.locator('.dwNetNode').count(), 6)
    assert.equal(await net.getByLabel('聚焦错录者', { exact: true }).count(), 0)
    assert.equal(await net.getByText(/误录关系/).count(), 0)
    await net.getByLabel('聚焦许川', { exact: true }).click()
    assert.equal(await net.locator('.dwNetNode').count(), 3)
    await net.getByText('返回全局').click()
    await net.screenshot({ path: 'dist/dsh-live-network.png' })
    accept(correctedSetting)
    await net.getByText('正史 v2', { exact: true }).waitFor()
    const shelf = net.getByRole('region', { name: '独立档案' })
    await shelf.getByRole('button', { name: '独立档案 3' }).click()
    await shelf.getByRole('button', { name: '新建联系 · 夜航' }).click()
    await net.getByLabel('关系终点').waitFor()
    assert.equal(await net.getByLabel('关系起点').inputValue(), 'thread:夜航')
    await net.getByText('返回全局').click()
    await shelf.getByRole('button', { name: '查看线索 · 白枫' }).click()
    await shelf.getByRole('button', { name: '核对联系 · 白枫 与 何弦' }).click()
    await net.getByText('把提及整理成关系').click()
    assert.equal(await net.getByLabel('关系起点').inputValue(), 'character:白枫')
    assert.equal(await net.getByLabel('关系终点').inputValue(), 'character:何弦')
    await net.getByText('返回全局').click()
    await shelf.getByRole('button', { name: '独立档案 3' }).click()
    await net.getByLabel('关系图层').selectOption('hints')
    await net.locator('.dwNetRows').getByText(/白枫/).click()
    await net.getByText('把提及整理成关系').click()
    await net.getByLabel('关系说明').fill('邻居')
    await net.getByText('暂存这条').click()
    await net.getByText('虚线提及', { exact: true }).click()
    await net.getByText(/暂存关系 · 1 条/).click()
    await net.getByText('＋ 建立关系').click()
    await net.getByLabel('关系起点').selectOption('character:白枫')
    await net.getByLabel('关系终点').selectOption('faction:照影会')
    await net.getByLabel('关系说明').fill('见习研究员')
    await net.getByText('暂存这条').click()
    await net.getByText('合并送审 · 2 条').click()
    await panel
      .locator('.dwProposal')
      .getByText(/人物与势力关系/)
      .first()
      .waitFor()
    const draft = db.read(db.list()[0].request)
    const review = page.locator('dialog.dwNetDesk')
    await panel.getByText('对照提案关系图 ↗').click()
    await review
      .locator('.dwNetRows')
      .getByText(/见习研究员/)
      .waitFor()
    assert.equal(await review.locator('.dwNetRows button').count(), 2)
    assert.equal(await review.locator('.dwRelationForm').count(), 0)
    await review.press('Escape')
    assert.equal(draft.project.relations.at(-2).label, '邻居')
    assert.equal(draft.project.relations.at(-1).label, '见习研究员')
    assert.equal(draft.events.length, 0)
    assert.equal(db.head(book).project.relations.length, 2)
    dispatch(db, { session, action: { op: 'decide', book, request: draft.request, approve: false } })
    await panel.locator('.dwBack').click()
    await net.getByText('正史 v2', { exact: true }).waitFor()
    await panel.locator('.dwLineLink').click()
    const desk = page.locator('dialog.dwLineDesk')
    await desk.getByText(/设定阶段/).waitFor()
    // The relationship snapshot is fetched separately from the timeline.
    await desk.locator('.dwNetNode').nth(3).waitFor()
    assert.equal(await desk.locator('.dwMapPort .dwPoint[data-current]').count(), 0)
    assert.equal(await desk.locator('.dwNetNode').count(), 6)
    await zoomPlot(page, desk.locator('.dwNetField'))
    await desk.getByLabel('适配关系图').click()
    await desk.getByText('固定对照').click()
    await desk.getByLabel('起点版本').selectOption({ index: 1 })
    await desk.getByText(/尚无实体/).waitFor()
    await desk.getByText('减少 6 个对象').waitFor()
    await desk
      .locator('.dwNetRows')
      .getByText(/已移除.*同门/)
      .click()
    await desk
      .locator('.dwNetDetail')
      .getByText(/以下为对照时的记录/)
      .waitFor()
    await desk.getByText('关闭', { exact: true }).click()
    accept(
      edit('第一章', [
        { op: 'chapter.append', id: 'c', chapter: '雾里', at: 2, actor: '许川', paragraphs: ['雾还未散。'] },
        {
          op: 'thread.step',
          thread: '夜航',
          id: 'late',
          actor: '何弦',
          origin: 'scene-c',
          title: '船已离岸',
          detail: '信藏在船舱。',
          relation: ['许川', '何弦', '决裂']
        }
      ])
    )
    await net.getByText('正史 v3', { exact: true }).waitFor()
    await net.getByLabel('关系上一刻').click()
    await net.getByLabel('聚焦许川', { exact: true }).click({ modifiers: ['Shift'] })
    const snapshot = page.getByRole('dialog', { name: '实体档案' })
    await snapshot.getByText(/正史 v3 · 只读/).waitFor()
    await snapshot.locator('.dwContact').getByText(/同门/).waitFor()
    assert.doesNotMatch(await snapshot.innerText(), /决裂/)
    await snapshot.locator('.dwContact').getByText('何弦', { exact: true }).click()
    await snapshot.locator('.dwContact').getByText('许川', { exact: true }).waitFor()
    assert.doesNotMatch(await snapshot.innerText(), /决裂|参与过/)
    await snapshot.getByRole('button', { name: '‹ 上一份档案' }).click()
    await snapshot.locator('.dwContact').getByText('何弦', { exact: true }).waitFor()
    assert.match(await snapshot.locator('button:focus').innerText(), /何弦/)
    assert.doesNotMatch(await snapshot.innerText(), /决裂|上一份档案/)
    await snapshot.press('Escape')
    await net.getByText('固定对照').click()
    await net.getByLabel('关系下一刻').click()
    await net.getByLabel('关系图层').selectOption('changes')
    await net.locator('.dwNetRows').getByText(/决裂/).click()
    await net
      .locator('.dwNetDetail')
      .getByText(/对照时.*同门/)
      .waitFor()
    await net.getByText('变更或解除关系').click()
    await net.getByRole('checkbox', { name: '解除「决裂」' }).check()
    await net.screenshot({ path: 'dist/dsh-net-pin.png' })
    await net.getByText('生成关系提案').click()
    await panel
      .locator('.dwProposal')
      .getByText(/人物与势力关系/)
      .first()
      .waitFor()
    const removal = db.read(db.list()[0].request)
    await panel.getByText('对照提案关系图 ↗').click()
    await review
      .locator('.dwNetRows')
      .getByText(/已移除.*决裂/)
      .waitFor()
    await review.getByLabel('关系上一刻').click()
    await review.getByText(/移除 0 对/).waitFor()
    await review.press('Escape')
    assert.equal(removal.project.relations.at(-1).ended, true)
    assert.equal(removal.project.relations.at(-1).event, 'late')
    assert.equal(db.head(book).project.relations.length, 2)
    dispatch(db, { session, action: { op: 'decide', book, request: removal.request, approve: false } })
    await panel.locator('.dwBack').click()
    await net.getByText('取消对照').click()
    await net.getByLabel('关系图层').selectOption('all')
    const index = page.getByRole('dialog', { name: '功能索引' })
    const openIndex = async () => {
      await panel.getByRole('button', { name: '功能索引' }).click()
      await index.waitFor()
    }
    const back = () => panel.locator('.dwBack').click()
    await openIndex()
    await index.getByText('版本对照', { exact: true }).waitFor()
    assert.equal(await index.getByText('跨线相遇', { exact: true }).count(), 0)
    await index.screenshot({ path: 'dist/dsh-index.png' })
    await index.getByLabel('查找功能').fill('人物视角')
    await index.getByLabel('查找功能').press('Enter')
    await panel.getByText('关系', { exact: true }).waitFor()
    await index.waitFor({ state: 'hidden' })
    await back()
    await openIndex()
    await index.getByText('从此分岔', { exact: true }).click()
    await desk.getByLabel('新世界线名称').waitFor()
    await desk.getByText('关闭', { exact: true }).click()
    await openIndex()
    await index.getByText('版本对照', { exact: true }).click()
    await desk.getByText(/事件差异/).waitFor()
    await desk.getByText('关闭', { exact: true }).click()
    await openIndex()
    await index.getByText('规划推演', { exact: true }).click()
    await desk.getByText('← 返回谱系').click()
    await desk.getByLabel('世界线操作').waitFor()
    await desk.getByText('关闭', { exact: true }).click()
    assert.equal(db.head(book).base, 2)
    assert.equal(db.list().filter((r) => r.status === 'accepted').length, 3)
    assert.equal(db.list().filter((r) => r.status === 'rejected').length, 2)
    assert.equal(new Set(db.list().map((e) => e.book)).size, 1)
    const layer = net.getByLabel('关系图层')
    await layer.selectOption('members')
    assert.equal(await net.locator('.dwNetNode').count(), 2)
    await layer.selectOption('all')
    const bounds = () => net.locator('.dwNetField svg').boundingBox()
    const fit = await bounds()
    await net.getByLabel('放大关系图').click()
    assert.ok((await bounds()).width > fit.width)
    await net.getByLabel('适配关系图').click()
    await net.getByLabel('缩小关系图').click()
    assert.ok((await bounds()).width < fit.width)
    await net.getByLabel('适配关系图').click()
    await net.getByLabel('聚焦许川', { exact: true }).click()
    const actor = net.getByLabel('聚焦实体')
    await net.getByText('资料 ↗', { exact: true }).click()
    await back()
    assert.equal(await actor.inputValue(), 'character:许川')
    await net.getByLabel('关系图层').selectOption('people')
    await net.getByText('展开沙盘').click()
    const table = page.getByRole('dialog', { name: '关系沙盘' })
    await table.waitFor()
    await net.locator('.dwNetRows').getByText(/决裂/).click()
    await net.getByText('追溯事件 ↗').click()
    const event = panel.locator('.dwEvent[data-selected=true]')
    assert.match(await event.innerText(), /船已离岸/)
    await event.getByText('当时关系 · T2').click()
    assert.equal(await actor.inputValue(), 'character:何弦')
    await back()
    await event.getByText('定位世界线 ↗').click()
    await desk
      .locator('.dwEvidence')
      .getByText(/船已离岸/)
      .first()
      .waitFor()
    await desk.press('Escape')
    await back()
    await table.waitFor()
    await table.getByText('收回').click()
    assert.equal(await actor.inputValue(), 'character:许川')
    assert.equal(await net.getByLabel('关系图层').inputValue(), 'people')
    await net.getByText('追溯事件 ↗').waitFor()
    await net.getByLabel('关系上一刻').click()
    await net.getByText('世界线回看 ↗').click()
    assert.equal(await desk.getByLabel('回看时刻').inputValue(), '0')
    assert.equal(await desk.getByLabel('聚焦实体').inputValue(), 'character:许川')
    await desk.getByText('关闭', { exact: true }).click()
    await net.getByLabel('关系下一刻').click()
    await net.getByText('返回全局').click()
    await openIndex()
    await index.getByLabel('查找功能').fill('暗线')
    await index.getByLabel('查找功能').press('Enter')
    const threads = panel.locator('.dwThreads')
    await threads.getByLabel('筛选故事线状态').selectOption({label:'未行动 1'})
    await threads.getByText('从已有场景补叙').click()
    await threads.getByText('引用到对话 · 补叙「密信」').click()
    const inputRef = page.locator('[data-composer-input]:visible').first()
    await inputRef.getByRole('button',{name:'移除引用'}).click()
    await threads.getByLabel('筛选故事线状态').selectOption({label:'全部 2'})
    await threads.getByLabel('搜索故事线').fill('何弦')
    await threads.getByRole('button', { name: '夜航 T2 · 船已离岸' }).click()
    await threads.getByText('关联到已有场景').click()
    await threads.getByLabel('归入登记暗线').selectOption('密信')
    await threads.getByLabel('搜索故事线').fill('')
    await threads.screenshot({ path: 'dist/dsh-threads.png' })
    const entry = threads.locator('.dwThreadEntry[data-current=true]')
    await entry.getByText('事件与关联').click()
    await entry.getByText('世界线节点 ↗').click()
    await desk
      .locator('.dwEvidence')
      .getByText(/船已离岸/)
      .first()
      .waitFor()
    await desk.getByText('关闭', { exact: true }).click()
    await back()
    await openIndex()
    await index.getByLabel('查找功能').fill('观测台')
    await index.getByLabel('查找功能').press('Enter')
    await desk.getByRole('button', { name: '夜航 T2 船已离岸' }).click()
    await desk.getByText(/对应场景/).click()
    await desk.getByText('引用到对话 · 补叙或修订').waitFor()
    await desk.getByText('查看当时关系').click()
    const chart = desk.locator('.dwNetwork')
    await chart.locator('.dwNetRows').getByText(/决裂/).click()
    await chart.locator('.dwNetDetail b').filter({ hasText: /同门/ }).waitFor()
    await chart.getByLabel('关系上一刻').click()
    await desk.locator('.dwEvidence').waitFor({ state: 'hidden' })
    await desk.getByText(/故事线 · 2 件事/).click()
    await desk.getByText(/此时尚无剧情事件/).waitFor()
    await desk.getByText('关系快照 · T0').click()
    await desk.getByLabel('回看时刻').evaluate((el) => {
      if (el.value !== '0') throw Error('clock not synchronized')
    })
    assert.doesNotMatch(await chart.innerText(), /决裂/)
    await chart.getByLabel('关系下一刻').click()
    await chart.screenshot({ path: 'dist/dsh-network.png' })
    await desk.getByRole('button', { name: '版本历史', exact: true }).click()
    await desk.evaluate((el) => {
      el.scrollTop = 0
    })
    await page.screenshot({ path: 'dist/dsh-network-desk.png' })
    const palette = () =>
      desk.evaluate((el) => [
        getComputedStyle(el.querySelector('.dwMapPort')).backgroundImage,
        getComputedStyle(el.querySelector('.dwNetField')).backgroundImage,
        getComputedStyle(el.querySelector('.dwNetNode rect')).fill,
        getComputedStyle(el.querySelector('.dwNetNode text')).fill
      ])
    const paper = await palette()
    await zoomPlot(page, desk.locator('.dwMapPort'))
    await desk.getByLabel('切换至深色观测').click()
    await desk.getByLabel('切换至浅色档案').waitFor()
    const night = await palette()
    night.forEach((v, i) => assert.notEqual(v, paper[i]))
    assert.equal(await desk.getByLabel('回看时刻').inputValue(), '2')
    await page.screenshot({ path: 'dist/dsh-network-night.png' })
    await desk.getByLabel('切换至浅色档案').click()
    assert.deepEqual(await palette(), paper)
    const fits = (el) => el.scrollWidth <= el.clientWidth + 1
    const viewport = page.viewportSize()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 390, height: 844 })
    await desk.screenshot({ path: 'dist/dsh-network-narrow.png' })
    assert.ok(await desk.evaluate(fits), 'desk horizontal overflow')
    assert.ok(await chart.evaluate(fits), 'network horizontal overflow')
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await desk.getByText(/故事线 · 2 件事/).click()
    await desk.getByRole('button', { name: '夜航 T2 船已离岸' }).click()
    await desk.getByText('关联到已有场景').click()
    await desk.getByLabel('归入登记暗线').selectOption('密信')
    await desk.getByText('生成修订稿并审阅').click()
    await panel
      .locator('.dwProposal')
      .getByText(/修订暗线/)
      .first()
      .waitFor()
    assert.equal(db.head(book).base, 2)
    assert.equal(db.list()[0].status, 'pending')
    assert.equal(db.read(db.list()[0].request).events.find((e) => e.id === 'late').fragment.track, '密信')
    await panel.getByText('概览', { exact: true }).click()
    await panel.locator('.dwCall').waitFor()
    await panel.screenshot({ path: 'dist/dsh-stations.png' })
    await panel.locator('.dwTotals').getByText('待解').click()
    await panel.locator('.dwBody[data-view="promises"]').waitFor()
    await back()
    await panel.getByLabel('切换至深色观测').click()
    await panel.screenshot({ path: 'dist/dsh-stations-night.png' })
    await panel.locator('.dwThreadSummary').click()
    await threads.getByRole('button', { name: '夜航 T2 · 船已离岸' }).click()
    await threads.screenshot({ path: 'dist/dsh-threads-night-wide.png' })
    const leftToggle = page.getByRole('button', { name: /收起侧边栏|展开／收起左侧栏/ }).first()
    if (await leftToggle.isVisible()) await leftToggle.click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.keyboard.press('Escape')
    await threads.screenshot({ path: 'dist/dsh-threads-night.png' })
    assert.ok(await threads.evaluate(fits), 'threads horizontal overflow')
    await back()
    await openIndex()
    await page.setViewportSize({ width: 390, height: 844 })
    await index.screenshot({ path: 'dist/dsh-index-narrow.png' })
    assert.ok(await index.evaluate(fits), 'index horizontal overflow')
    await page.keyboard.press('Escape')
    await page.setViewportSize(viewport)
    await panel.getByLabel('切换至浅色档案').click()
    await panel.getByText('关系图谱', { exact: true }).click()
    await net.getByText('虚线提及', { exact: true }).click()
    await net.locator('.dwNetRows').getByText(/白枫/).click()
    await net.getByText('把提及整理成关系').click()
    await net.getByLabel('关系说明').fill('邻居')
    await net.getByText('生成关系提案').click()
    await panel
      .locator('.dwProposal')
      .getByText(/人物与势力关系/)
      .first()
      .waitFor()
    assert.equal(db.head(book).project.relations.length, 2)
    assert.equal(db.read(db.list()[0].request).project.relations.at(-1).label, '邻居')
    // Scale and density of an established manuscript, in the isolated test library.
    const factions = ['沿岸观测站', '流萤会', '远洋商社', '回声工坊']
    const crowd = Array.from(
      { length: 38 },
      (_, i) => '陈林季周方南江许'[i % 8] + ['辰', '雨', '昭', '七', '遥'][Math.floor(i / 8)]
    )
    edit('群像', [
      ...factions.map((n) => entity(n, 'faction')),
      ...crowd.map((n, i) =>
        entity(
          n,
          'character',
          factions[i % 4] + '的成员。' + (i < 28 ? '曾拜访' + crowd[(i + 4) % crowd.length] + '。' : '')
        )
      )
    ])
    await panel.getByText('概览', { exact: true }).click()
    await panel.getByText('关系图谱', { exact: true }).click()
    await net.getByText(/草稿 · 第 1 步/).waitFor()
    await net.getByText('虚线提及', { exact: true }).click()
    await net.getByText('展开沙盘').click()
    await table.waitFor()
    await table.locator('.dwCompound').waitFor()
    assert.equal(await table.locator('.dwFrameWire').count(), 70)
    await table.locator('.dwNetDisplay > summary').click()
    await table.getByText('分层总览', { exact: true }).click()
    await table.locator('.dwNetBranches').waitFor()
    await table.screenshot({ path: 'dist/dsh-overview.png' })
    await table.getByText('连线图', { exact: true }).click()
    assert.equal(await table.locator('.dwNetNode').count(), 47)
    await table.getByText('显示无连线实体 1', { exact: true }).click()
    assert.equal(await table.locator('.dwNetNode').count(), 48)
    assert.equal(await table.locator('.dwNetRows button').count(), 70)
    await table.locator('.dwNetRows').getByText(/何弦.*夜航.*参与过/).waitFor()
    await table.screenshot({ path: 'dist/dsh-network-wide.png' })
    await zoomPlot(page, table.locator('.dwNetField'))
    await table.getByLabel('恢复自动缩放').click()
    await table.getByLabel('切换至深色观测').click()
    await table.screenshot({ path: 'dist/dsh-network-wide-night.png' })
    await table.getByLabel('聚焦流萤会', { exact: true }).click()
    assert.equal(await table.locator('.dwNetNode').count(), 11)
    await table.screenshot({ path: 'dist/dsh-network-local.png' })
    await zoomPlot(page, table.locator('.dwNetField'))
    await table.getByLabel('适配关系图').click()
    await table.press('Escape')
    assert.equal(await actor.inputValue(), 'faction:流萤会')
    await net.getByText('返回全局').click()
    const stations = Array.from({ length: 19 }, (_, i) => '北岸' + String(i + 1).padStart(2, '0') + '站')
    edit('多站协作', [
      ...stations.map((n, i) => entity(n, 'faction', '与' + stations[(i + 1) % 19] + '联络。')),
      ...crowd
        .slice(0, 23)
        .map((n, i) =>
          entity(
            n,
            'character',
            (i < 8 ? stations[i] : i < 10 ? stations[8] : i < 17 ? stations[9] : '') + '。与许川相识。'
          )
        ),
      entity('许川', 'character', stations.slice(10, 15).join('。'))
    ])
    await net.getByLabel('聚焦北岸01站', { exact: true }).waitFor()
    await net.getByText('展开沙盘').click()
    await table.locator('.dwNetDisplay > summary').click()
    await table.getByText('势力分区').waitFor()
    assert.equal(await table.locator('.dwNetNode').count(), 48)
    assert.equal(await table.locator('.dwNetField g[aria-hidden="true"]').count(), 10)
    await table.screenshot({ path: 'dist/dsh-network-sectors.png' })
    await table.getByText('势力分区').click()
    assert.equal(await table.locator('.dwNetField g[aria-hidden="true"]').count(), 0)
    await table.getByText('势力分区').click()
    await page.setViewportSize({ width: 390, height: 844 })
    await table.getByLabel('按原尺寸阅读关系图').click()
    await page.waitForFunction(
      () => document.querySelector('dialog.dwNetDesk .dwNetNode rect')?.getBoundingClientRect().width >= 94
    )
    assert.ok(await table.evaluate(fits), 'expanded mobile horizontal overflow')
    await table.getByLabel('适配关系图').click()
    await page.setViewportSize(viewport)
    await table.getByLabel('聚焦许川', { exact: true }).click()
    assert.ok((await table.locator('.dwNetNode').count()) >= 29)
    assert.equal(db.head(book).base, 2)
    await table.press('Escape')
    await panel.getByText('故事线', { exact: true }).click()
    const legacy = edit('原有暗线', [
      ...[3, 4, 5, 6, 7].map((at) => ({
        op: 'event.put',
        item: {
          id: 'legacy-' + at,
          at,
          actor: at % 2 ? '白枫' : '何弦',
          fragment: { track: '暗线', title: '靠岸 ' + at, detail: '雾散。' }
        }
      })),
      { op: 'advance', to: 7 }
    ])
    await threads.getByLabel('筛选故事线状态').locator('option').filter({hasText:'未关联场景 5'}).waitFor({state:'attached'})
    await threads.getByText(/草稿 · 第 1 步/).waitFor()
    assert.equal(await threads.locator('td[data-changed=true]').count(), 5)
    assert.equal(await threads.locator('.dwThreadBatch').count(), 0)
    await threads.screenshot({ path: 'dist/dsh-threads-live.png' })
    await threads.getByText(/跟随中/).click()
    await threads.getByLabel('筛选故事线状态').locator('option').filter({hasText:'未关联场景 0'}).waitFor({state:'attached'})
    await threads.getByText('跟随 Agent', { exact: true }).click()
    await threads.getByLabel('筛选故事线状态').locator('option').filter({hasText:'未关联场景 5'}).waitFor({state:'attached'})
    accept(legacy)
    await threads
      .locator('header')
      .getByText(/正史 v4/)
      .waitFor()
    await threads.getByText(/批量关联场景/).click()
    await threads.getByLabel('对应场景 · 靠岸 3').selectOption('scene-c')
    await threads.getByLabel('所属暗线 · 靠岸 3').selectOption('夜航')
    await threads.getByLabel('同步 T3 → T2').check()
    await threads.getByLabel('对应场景 · 靠岸 4').selectOption('scene-c')
    await threads.getByLabel('所属暗线 · 靠岸 4').selectOption('密信')
    await threads.locator('.dwThreadBatch').screenshot({ path: 'dist/dsh-thread-batch.png' })
    await threads.getByText('生成修订稿 · 2 件').click()
    await panel
      .locator('.dwProposal')
      .getByText(/修订暗线/)
      .first()
      .waitFor()
    const corrected = db.read(db.list()[0].request)
    await panel
      .locator('.dwThreadReview')
      .getByText(/核对场外时刻与场景/)
      .click()
    await panel
      .locator('.dwThreadReview')
      .getByText(/提案.*T2.*夜航.*雾里/)
      .waitFor()
    await panel
      .locator('.dwThreadReview')
      .getByText(/提案.*T4.*密信.*雾里/)
      .waitFor()
    assert.equal(db.head(book).base, 3)
    assert.equal(corrected.through, 7)
    assert.equal(corrected.events.find((e) => e.id === 'legacy-3').at, 2)
    assert.equal(corrected.events.find((e) => e.id === 'legacy-4').at, 4)
    assert.equal(corrected.events.find((e) => e.id === 'legacy-4').fragment.track, '密信')
    // Keep authored claims visible but distinguish the simulated owner.
    dispatch(db, { session, action: { op: 'decide', book, request: corrected.request, approve: false } })
    await panel.locator('.dwBack').click()
    const inventory = edit('库存核对', [
      entity('雾灯', 'object'),
      { op: 'relation.put', item: { id: 'kept', from: 'character:许川', to: 'object:雾灯', label: '持有' } },
      { op: 'stock.put', item: { id: '雾灯', owner: 'faction:照影会' } }
    ])
    await panel.getByText('关系', { exact: true }).click()
    await net.getByText(/草稿 · 第 1 步/).waitFor()
    await net.getByLabel('聚焦实体').selectOption('object:雾灯')
    await net.getByLabel('查看档案 · 雾灯', { exact: true }).click()
    await snapshot.locator('.dwContact').getByText(/持有 · 待核对/).click()
    await net.locator('.dwNetDetail').getByText(/持有\/雾灯 = faction:照影会/).waitFor()
    assert.equal(db.head(book).base, 3)
    assert.equal(inventory.step, 1)

    // One faction, distinct membership, custody and contact areas, and one real header.
    await actor.selectOption('')
    const harbor = '海上联合观测总局'
    const contacts = edit('来往登记', [
      entity(harbor, 'faction'),
      entity('备用船钟', 'object'),
      entity('港务年鉴', 'object'),
      ...crowd.map((name) => entity(name))
    ])
    edit(
      '来往登记',
      [
        ...crowd.map((name, i) => ({
          op: 'relation.put',
          item: {
            id: 'courier-' + i,
            from: 'character:' + name,
            to: 'faction:' + harbor,
            label: i < 12 ? '巡查员' : '递交回执',
            membership: i < 12
          }
        })),
        { op: 'stock.put', item: { id: '备用船钟', owner: 'faction:' + harbor } },
        {
          op: 'relation.put',
          item: { id: 'yearbook', from: 'faction:' + harbor, to: 'object:港务年鉴', label: '编订' }
        }
      ],
      contacts.step
    )
    await net.getByText(/草稿 · 第 2 步/).waitFor()
    await net.getByText('展开沙盘').click()
    const options = table.locator('.dwNetDisplay')
    if (!(await options.evaluate((el) => el.open))) await options.locator('summary').click()
    await options.getByText('势力框图', { exact: true }).click()
    const field = table.locator('.dwCompound')
    await field.locator('.dwFrameArea[data-kind=held]').waitFor()
    assert.equal(await field.locator('.dwFrameArea[data-kind=member]').count(), 1)
    const frameCount = await field.locator('.dwFrameBox[data-kind=faction]').count()
    assert.equal(frameCount, await field.locator('.dwFrameBadge[data-header=true]').count())
    assert.equal(await field.locator('.dwFrameRole[data-member=true]').count(), 12)
    assert.equal(await field.getByLabel('聚焦' + harbor, { exact: true }).count(), 1)
    const contact = field.getByRole('button', { name: crowd.at(-1) + ' · 联系 · 递交回执', exact: true })
    await contact.press('Enter')
    await table.locator('.dwNetDetail').getByText(harbor, { exact: true }).waitFor()
    await table.locator('.dwNetDetail').getByText(crowd.at(-1), { exact: true }).waitFor()
    assert.equal(await field.locator('.dwFrameWire[aria-pressed=true]').count(), 1)
    await table.locator('.dwNetDetail').getByText('收起').click()
    await field.getByLabel('查看档案 · ' + crowd.at(-1), { exact: true }).click()
    await snapshot.getByRole('heading', { name: crowd.at(-1), exact: true }).waitFor()
    await snapshot.press('Escape')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForFunction(() => {
      const el = document.querySelector('dialog.dwNetDesk .dwCompound')
      return el && el.clientWidth < 390 && el.scrollWidth <= el.clientWidth + 1
    })
    assert.equal(await field.locator('.dwFrameBox[data-kind=faction]').count(), frameCount)
    await field.screenshot({ path: 'dist/dsh-frame-columns.png' })
    await zoomPlot(page, field, true)
    await table.getByLabel('恢复自动缩放').click()
    const wires = await field.locator('.dwFrameWire').count()
    await options.getByText('仅按隶属分组').click()
    await table.locator('.dwCompound[data-layout=strict]').waitFor()
    assert.equal(await field.locator('.dwFrameArea:not([data-kind=member])').count(), 0)
    assert.equal(await field.locator('.dwFrameArea[data-kind=member]').count(), 1)
    assert.equal(await field.locator('.dwFrameWire').count(), wires)
    await table.getByLabel('关系图层').selectOption('kind:member')
    assert.equal(await field.locator('.dwFrameWire').count(), 12)
    assert.equal(await field.locator('.dwFrameWire:not([data-kind=member])').count(), 0)
    await table.getByLabel('关系图层').selectOption('kind:state')
    assert.equal(await field.locator('.dwFrameWire').count(), 1)
    await table.getByLabel('关系图层').selectOption('all')
    await page.setViewportSize(viewport)
    await table.press('Escape')
    assert.equal(db.head(book).base, 3)

    // Once the draft is accepted the settings are unchanged at the prior tick.
    // All 120 cross-frame pairs can be read individually from one summary.
    const rules = Array.from({ length: 10 }, (_, i) => '航行规则' + i)
    const boats = Array.from({ length: 12 }, (_, i) => '信号艇' + i)
    const fleet = edit('船队登记', [
      ...rules.map((name) => entity(name, 'lore')),
      ...boats.map((name) => entity(name, 'object')),
      ...rules.map((name, i) => ({
        op: 'relation.batch',
        id: 'ship-rule-' + i,
        from: 'lore:' + name,
        to: boats.map((b) => 'object:' + b),
        label: '限制'
      }))
    ])
    accept(fleet)
    await net.getByText('正史 v5', { exact: true }).waitFor()
    await net.getByText('展开沙盘').click()
    if (!(await options.evaluate((el) => el.open))) await options.locator('summary').click()
    await options.getByText('势力框图', { exact: true }).click()
    const strictToggle = options.getByText('仅按隶属分组')
    if ((await strictToggle.getAttribute('aria-pressed')) === 'true') await strictToggle.click()
    await options.locator('summary').click()
    const arrow = field.locator('.dwFrameBridge[data-count="120"]')
    await arrow.waitFor()
    const visible = await field.locator('.dwFrameWire').count()
    const positions = () =>
      field.locator('.dwFrameBadge').evaluateAll((els) => els.map((el) => el.getAttribute('transform')))
    const beforePositions = await positions()
    await arrow.press('Enter')
    const choices = table.getByRole('region', { name: '框间联系明细' })
    await choices.getByRole('searchbox').fill('航行规则8')
    const rows = choices.locator('.dwBridgeRows button')
    assert.equal(await rows.count(), 12)
    await rows.first().focus()
    assert.equal(await field.locator('.dwFrameWire[data-emphasis=true]').count(), 1)
    await rows.first().press('Escape')
    await choices.getByRole('button', { name: '关闭框间联系明细' }).click()
    assert.deepEqual(await positions(), beforePositions)
    const showAll = table.getByRole('button', { name: '显示全部联系', exact: true })
    assert.equal(await showAll.getAttribute('aria-expanded'), 'false')
    await showAll.click()
    assert.equal(await field.locator('.dwFrameBridge').count(), 0)
    assert.equal(await field.locator('.dwFrameWire').count(), visible + 120)
    assert.deepEqual(await positions(), beforePositions)
    const summarize = table.getByRole('button', { name: '恢复汇总显示', exact: true })
    assert.equal(await summarize.getAttribute('aria-expanded'), 'true')
    await summarize.press('Enter')
    await showAll.waitFor()
    assert.deepEqual(await positions(), beforePositions)
    await arrow.locator('text').click()
    await rows.first().click()
    await table.locator('.dwNetDetail b').filter({ hasText: /限制/ }).first().waitFor()
    await table.locator('.dwNetDetail').getByText('收起').click()
    await table.press('Escape')
  } finally {
    db.close()
  }
}
