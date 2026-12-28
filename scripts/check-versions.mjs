import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { editTask } from '../dist/application/tasks.js'

export function seedVersions(file) {
  const db = new Library(file)
  try {
    db.createBound('A', {
      ...blank('南岸纪事'),
      claims: [{ id: 'gate', text: '守门人不见了。', status: 'hypothesis' }]
    })
    const book = db.bound('A'),
      req = db.head(book).request
    const first = db.versions.save('A', book, req)
    const other = db.versions.fork('A', book, req, '线索组')
    const source = db.versions.open('B', first.repository, other.branch, other.commit)
    function edit(session, target, text) {
      const { project } = db.head(target)
      project.claims[0].text = text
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
  await modal.getByText('采用来源', { exact: true }).click()
  await page.setViewportSize({ width: 360, height: 850 })
  assert.ok(await modal.evaluate(fits), '冲突选择超出窄屏')
  await modal.screenshot({ path: 'dist/versions-conflict.png' })
  await click(modal, '应用选择并比较')
  await modal.getByText('重放与结构检查通过', { exact: true }).waitFor()
  await page.setViewportSize({ width: 1480, height: 900 })
  await modal.screenshot({ path: 'dist/versions-review.png' })
  await click(modal, '提交合并审阅')
  await modal.waitFor({ state: 'hidden' })
  await panel.getByText('工作分支合并', { exact: true }).waitFor()
  const ledger = panel.locator('.dwClaimLedger')
  await ledger.getByText('守门人跟随商队去了北方。', { exact: true }).waitFor()
  await ledger.getByText('查看修改前的记载', { exact: true }).click()
  await ledger.getByText('守门人登上了南去的渡船。', { exact: true }).waitFor()
  await ledger.screenshot({ path: 'dist/versions-claims.png' })
  const db = new Library(file)
  try {
    const pending = db.list().find((e) => e.status === 'pending')
    assert.ok(pending)
    assert.equal(db.head(pending.book).project.claims[0].text, '守门人登上了南去的渡船。')
    await click(panel, '采纳本稿')
    await panel.getByText('审阅 0', { exact: true }).first().waitFor()
    assert.equal(db.head(pending.book).project.claims[0].text, '守门人跟随商队去了北方。')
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
    console.log(
      'Git working copy, branch, conflict resolution, narrow screen, author review and merge passed.'
    )
  } finally {
    db.close()
  }
}
