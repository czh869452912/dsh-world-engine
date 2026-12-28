import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { editTask } from '../dist/application/tasks.js'

const shared = '码头每晚封门后，值班的人要逐一核对船期，把变更抄在交接簿里。'.repeat(84)
export function seedVersions(file) {
  const db = new Library(file)
  try {
    db.createBound('A', {
      ...blank('南岸纪事'),
      claims: [
        { id: 'gate', text: '守门人不见了。', status: 'hypothesis' },
        { id: 'log', text: shared + '去向不明。', status: 'reported' }
      ]
    })
    const book = db.bound('A'),
      req = db.head(book).request
    const first = db.versions.save('A', book, req)
    const other = db.versions.fork('A', book, req, '线索组')
    const source = db.versions.open('B', first.repository, other.branch, other.commit)
    function edit(session, target, text) {
      const { project } = db.head(target)
      project.claims[0].text = text
      project.claims[1].text = shared + (session === 'A' ? '交接簿记着南港。' : '交接簿记着北关。')
      project.claims[1].supports = [
        { source: '交接簿', locator: session === 'A' ? 'L3' : 'L7', version: 'v1' }
      ]
      const row = db.propose(target, 1, '修订记载', project)
      db.decide(row.request, true)
      return db.versions.save(session, target, row.request)
    }
    const incoming = edit('B', source, '守门人跟随商队去了北方。')
    const local = edit('A', book, '守门人登上了南去的渡船。')
    return { incoming, local }
  } finally {
    db.close()
  }
}

export async function checkVersions(page, file, fixture) {
  const panel = page.locator('.dwTerminal').last()
  const modal = panel.locator('.dwVersions')
  const click = (target, name) => target.getByRole('button', { name, exact: true }).first().click()
  const fits = (el) => el.scrollWidth <= el.clientWidth + 1
  await click(panel, '打开工作分支')
  await modal.getByLabel('世界工程').selectOption(fixture.local.repository)
  await modal.getByLabel('工作分支', { exact: true }).selectOption('main')
  await click(modal, '浏览历史')
  const commits = modal.getByLabel('Git 提交', { exact: true })
  await commits.selectOption({ index: 1 })
  await click(modal, '预览工作副本')
  await modal.getByLabel('新本地分支名').waitFor()
  await commits.selectOption('')
  await click(modal, '预览工作副本')
  await modal.getByLabel('本机书架名称').fill('校订工作副本')
  await click(modal, '打开独立副本')
  await modal.waitFor({ state: 'hidden' })
  await panel.getByLabel('更多选项').click()
  await click(panel, '版本与分支')
  await modal.getByLabel('新工作分支名').fill('第二卷')
  await click(modal, '新建分支')
  await modal.getByText(/已创建 第二卷/).waitFor()
  await modal.getByLabel('来源工作分支').selectOption('线索组')
  await click(modal, '比较差异')
  await click(modal, '引用到对话比较')
  await modal.waitFor({ state: 'hidden' })
  const editor = page.locator('[data-composer-input]:visible').first()
  await editor.getByRole('button', { name: '移除引用' }).click()
  await panel.getByLabel('更多选项').click()
  await click(panel, '版本与分支')
  await modal.getByLabel('来源工作分支').selectOption('线索组')
  await click(modal, '比较差异')
  await modal.getByText('查看完整内容', { exact: true }).click()
  await modal
    .locator('.dwConflictText')
    .getByText(/南去的渡船/)
    .waitFor()
  await click(modal, '线索组稿')
  await modal
    .locator('.dwConflictText')
    .getByText(/跟随商队/)
    .waitFor()
  await click(modal, '下一处分歧')
  assert.equal(await modal.locator('.dwConflictText').count(), 0)
  await click(modal, '上一处分歧')
  await modal.getByText('采用线索组稿', { exact: true }).click()
  await page.setViewportSize({ width: 360, height: 850 })
  assert.ok(await modal.evaluate(fits), '冲突选择超出窄屏')
  await modal.screenshot({ path: 'dist/versions-conflict.png' })
  await click(modal, '下一处分歧')
  await modal.locator('.dwDifference').filter({ hasText: '南港' }).waitFor()
  await modal.locator('.dwDifference').filter({ hasText: '北关' }).waitFor()
  assert.deepEqual(await modal.locator('.dwDifference mark').allTextContents(), ['南港', '北关'])
  await modal.getByText(/直接关联.*L7/).waitFor()
  assert.ok(await modal.evaluate(fits), '长共同前缀预览超出窄屏')
  await modal.locator('.dwConflict').screenshot({ path: 'dist/versions-long.png' })
  await click(modal, '查看完整内容')
  await click(modal, '下一段')
  await modal.locator('.dwConflictText').filter({ hasText: '南港' }).waitFor()
  await click(modal, '线索组稿')
  await modal.locator('.dwConflictText').filter({ hasText: '北关' }).waitFor()
  await click(modal, '收起完整内容')
  await modal.getByText('采用线索组稿', { exact: true }).click()
  await click(modal, '应用选择并比较')
  await modal.getByText('重放与结构检查通过', { exact: true }).waitFor()
  await page.setViewportSize({ width: 1480, height: 900 })
  await modal.screenshot({ path: 'dist/versions-review.png' })
  await click(modal, '提交合并审阅')
  await modal.waitFor({ state: 'hidden' })
  await panel.getByText('工作分支合并', { exact: true }).waitFor()
  const ledger = panel.locator('.dwClaimLedger')
  await ledger.getByText('守门人跟随商队去了北方。', { exact: true }).waitFor()
  await ledger.getByText('守门人登上了南去的渡船。', { exact: true }).waitFor()
  await ledger.screenshot({ path: 'dist/versions-claims.png' })
  await ledger.getByRole('button', { name: '对照原状' }).click()
  await ledger.getByText('守门人登上了南去的渡船。', { exact: true }).waitFor()
  await ledger.getByText('守门人跟随商队去了北方。', { exact: true }).waitFor({ state: 'hidden' })
  await ledger.getByRole('button', { name: '显示变化' }).click()
  await ledger.getByText('守门人跟随商队去了北方。', { exact: true }).waitFor()
  const db = new Library(file)
  try {
    const pending = db.list().find((e) => e.status === 'pending')
    assert.ok(pending)
    assert.equal(db.head(pending.book).project.claims[0].text, '守门人登上了南去的渡船。')
    await click(panel, '采纳本稿')
    await panel.getByText('审阅 0', { exact: true }).first().waitFor()
    assert.equal(db.head(pending.book).project.claims[0].text, '守门人跟随商队去了北方。')
    assert.equal(db.head(pending.book).project.claims[1].text, shared + '交接簿记着北关。')
    assert.equal(db.versions.hasPendingSave(pending.book), false)
    const parents = execFileSync('git', ['rev-list', '--parents', '-1', 'main'], {
      cwd: fixture.local.directory,
      windowsHide: true,
      encoding: 'utf8'
    })
      .trim()
      .split(' ')
    assert.deepEqual(parents.slice(1), [fixture.local.tip, fixture.incoming.tip])
    const base = db.currentRevision(pending.book)
    for (let step = 0; step < 25; step++)
      editTask(db, pending.book, {
        base,
        step,
        task: 'handover',
        ...(step === 0 && {
          objective: '核对北方商队',
          checks: [{ kind: 'coverage', refs: ['claim:gate'] }]
        }),
        checkpoint: { stage: '取证', next: '调查第' + (step + 1) + '封信' },
        operations: []
      })
    for (let i = 0; i < 21; i++)
      editTask(db, pending.book, {
        base,
        step: 0,
        task: 'later-' + i,
        objective: '其他线索 ' + i,
        checks: [{ kind: 'coverage', refs: ['claim:gate'] }],
        operations: [{ op: 'claim.put', item: { id: 'clue', text: '线索' + i } }]
      })
    await panel.getByText('审阅 0', { exact: true }).first().click()
    await click(panel, '任务')
    const tasks = panel.locator('.dwTasks')
    await tasks.getByText('1–20 / 22', { exact: true }).waitFor()
    await click(tasks, '下一页')
    await tasks.getByText('核对北方商队', { exact: true }).waitFor()
    await tasks.getByLabel('筛选创作任务').selectOption('tracked')
    await tasks.getByLabel('查找创作任务').fill('北方')
    await click(tasks, '核对北方商队')
    await tasks.getByText(/调查第25封信/).waitFor()
    await tasks.getByLabel('步骤号').fill('1')
    await click(tasks, '跳转')
    await tasks.getByText(/调查第1封信/).waitFor()
    await tasks.screenshot({ path: 'dist/versions-task-history.png' })
    await click(tasks, '回到最新第 25 步')
    await tasks.getByText(/调查第25封信/).waitFor()
    // Exercise a long manifest over the real DSH panel transport.
    editTask(db, pending.book, {
      base,
      step: 0,
      task: 'archive-index',
      objective: '逐章核对清单',
      checks: [{ kind: 'coverage', refs: Array.from({ length: 5000 }, (_, i) => 'claim:chapter' + (i + 1)) }],
      operations: [{ op: 'claim.put', item: { id: 'chapter1', text: '第一章' } }]
    })
    await tasks.getByLabel('筛选创作任务').selectOption('all')
    await tasks.getByLabel('查找创作任务').fill('逐章核对清单')
    await click(tasks, '逐章核对清单')
    const manifest = tasks.locator('.dwManifest')
    await click(manifest, '查看清单 · 5000 项')
    await manifest.getByText('1–20 / 5000').waitFor()
    assert.equal(await manifest.getByRole('listitem').count(), 20)
    await click(manifest, '下一页')
    await manifest.getByText('21–40 / 5000').waitFor()
    const left = page.getByRole('button', { name: /收起侧边栏|展开／收起左侧栏/ }).first()
    if (await left.isVisible()) await left.click()
    await page.setViewportSize({ width: 360, height: 850 })
    const index = manifest.getByLabel('清单序号')
    await index.fill('5001')
    assert.ok(await manifest.getByRole('button', { name: '跳至该项' }).isDisabled())
    await index.fill('5000')
    const start = Date.now()
    await index.press('Enter')
    await manifest.locator('li[aria-current=true]').filter({ hasText: 'chapter5000' }).waitFor()
    await manifest.getByText('4981–5000 / 5000').waitFor()
    console.log('Manifest jump to item 5000, browser ms', Date.now() - start)
    // A different task entering the same book must not reset this page.
    editTask(db, pending.book, {
      base,
      step: 0,
      task: 'other-project',
      objective: '另一个目标',
      checks: [{ kind: 'coverage', refs: ['claim:extra'] }],
      operations: [{ op: 'claim.put', item: { id: 'extra', text: '独立陈述' } }]
    })
    await panel.getByText('· 24', { exact: true }).waitFor()
    await manifest.getByText('4981–5000 / 5000').waitFor()
    assert.ok(await manifest.evaluate(fits))
    const bounds = await manifest
      .locator('.dwFlex button')
      .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().y))
    assert.equal(bounds[0], bounds[1])
    await page.mouse.move(1, 1)
    await tasks
      .locator('.dwClaimLedger')
      .screenshot({ path: 'dist/versions-manifest.png', animations: 'disabled' })
    await click(manifest, '上一页')
    await manifest.getByText('4961–4980 / 5000').waitFor()
    await click(manifest, '下一页')
    await manifest.getByText('4981–5000 / 5000').waitFor()
    await click(manifest, '收起清单')
    assert.equal(await manifest.getByRole('listitem').count(), 0)
    console.log(
      'Git working copy, branch, conflict resolution, narrow screen, author review and merge passed.'
    )
  } finally {
    db.close()
  }
}
