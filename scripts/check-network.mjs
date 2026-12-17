import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { editTask, submit } from '../dist/application/tasks.js'
import { dispatch } from '../dist/dsh/remote.js'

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
    const accept = ({ task, step }) => {
      const { request } = submit(db, book, task, step)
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
      { op: 'relation.put', item: { id: 'r', from: 'character:许川', to: 'faction:照影会', label: '会长' } }
    ])
    await panel.getByText('关系图谱', { exact: true }).click()
    const net = panel.locator('.dwNetwork')
    await net.getByText(/草稿 · 第 1 步/).waitFor()
    assert.equal(await net.locator('.dwNetNode').count(), 3)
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
    assert.equal(await net.locator('.dwNetNode').count(), 4)
    await net.getByLabel('聚焦许川', { exact: true }).click()
    assert.equal(await net.locator('.dwNetNode').count(), 3)
    await net.getByText('返回全局').click()
    await net.screenshot({ path: 'dist/dsh-live-network.png' })
    accept(next)
    await net.getByText('正史 v2', { exact: true }).waitFor()
    await panel.locator('.dwLineLink').click()
    const desk = page.locator('dialog.dwLineDesk')
    await desk.getByText(/设定阶段/).waitFor()
    // The relationship snapshot is fetched separately from the timeline.
    await desk.locator('.dwNetNode').nth(3).waitFor()
    assert.equal(await desk.locator('.dwMapPort .dwPoint[data-current]').count(), 0)
    assert.equal(await desk.locator('.dwNetNode').count(), 4)
    await desk.getByLabel('起点版本').selectOption({ index: 1 })
    await desk.getByText(/尚无人物或势力/).waitFor()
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
    assert.equal(db.list().length, 3)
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
    const actor = net.getByLabel('聚焦人物或势力')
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
    assert.equal(await desk.getByLabel('聚焦人物或势力').inputValue(), 'character:许川')
    await desk.getByText('关闭', { exact: true }).click()
    await net.getByLabel('关系下一刻').click()
    await net.getByText('返回全局').click()
    await openIndex()
    await index.getByLabel('查找功能').fill('暗线')
    await index.getByLabel('查找功能').press('Enter')
    await desk.getByRole('button', { name: '夜航 T2 船已离岸' }).click()
    await desk.getByText(/对应场景/).click()
    await desk.getByText('从这里补叙暗线或修正历史').click()
    await desk.getByLabel('历史修订意图').waitFor()
    await desk.getByText('查看当时关系').click()
    const chart = desk.locator('.dwNetwork')
    await chart.locator('.dwNetRows').getByText(/决裂/).click()
    await chart.locator('.dwNetDetail').getByText(/同门/).waitFor()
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
    await desk.getByLabel('暗线名称').fill('密信')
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
    assert.equal(await table.locator('.dwNetNode').count(), 46)
    assert.equal(await table.locator('.dwNetRows button').count(), 69)
    await table.screenshot({ path: 'dist/dsh-network-wide.png' })
    await table.getByLabel('切换至深色观测').click()
    await table.screenshot({ path: 'dist/dsh-network-wide-night.png' })
    await table.getByLabel('聚焦流萤会', { exact: true }).click()
    assert.equal(await table.locator('.dwNetNode').count(), 11)
    await table.screenshot({ path: 'dist/dsh-network-local.png' })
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
    await table.getByText('势力分区').waitFor()
    assert.equal(await table.locator('.dwNetNode').count(), 46)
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
  } finally {
    db.close()
  }
}
