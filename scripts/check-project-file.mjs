import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/model.js'
import { archiveChunk } from '../dist/project/archiveLimits.js'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask } from '../dist/application/tasks.js'

const title = '航灯日志'
const button = (root, name) => root.getByRole('button', { name, exact: true })
const fits = (el) => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth

export function seedProjectFile(file) {
  const db = new Library(file)
  try {
    db.createBound('existing', blank(title))
  } finally {
    db.close()
  }
}

function fixture() {
  const db = new Library(':memory:')
  try {
    const session = 'source'
    const run = (action) => dispatch(db, { session, action })
    const { book, head } = run({ op: 'create', name: title, sample: true })
    const character = head.project.entities.find((e) => e.kind === 'character')
    const image = readFileSync(new URL('../docs/overview/images/west-light.png', import.meta.url))
    const { request } = run({
      op: 'importMedia',
      book,
      source: head.request,
      ref: 'character:' + character.id,
      name: '灯塔',
      credit: '示例',
      target: '工作台',
      mime: 'image/png',
      data: image.toString('base64')
    })
    const accepted = db.decide(request, true)
    const [child] = db.publishLines(session, book, [
      {
        name: '船已离港',
        origin: { kind: 'fork', parents: [request] },
        project: accepted.project
      }
    ])
    db.switchLine(session, book, child)
    db.setAuthorSettings(session, child, 1, { follow: true, perspective: 'external' })
    editTask(
      db,
      child,
      {
        task: '补记',
        base: 1,
        step: 0,
        objective: '补记灯色',
        operations: [{ op: 'domain.set', key: '灯色', values: ['红', '白'] }]
      },
      true,
      session
    )
    const line = db.head(child)
    db.propose(child, 1, '查验船期', { ...line.project, horizon: 9 })
    const { file } = db.exportProject(session, child, line.request)
    assert.ok(file.length > archiveChunk)
    return { file, image, project: line.project }
  } finally {
    db.close()
  }
}

export async function checkProjectFile(page, file) {
  const { file: buffer, image, project } = fixture()
  const upload = { name: '航灯日志.dshworld', mimeType: 'application/octet-stream', buffer }
  const panel = page.locator('.dwTerminal').last()
  const modal = panel.locator('.dwProjectFile')
  const healthy = async () => {
    assert.ok(await panel.isVisible())
    assert.ok((await panel.innerText()).trim().length > 20)
    assert.equal(
      await page.locator('vite-error-overlay, nextjs-portal, #webpack-dev-server-client-overlay').count(),
      0
    )
  }
  console.log('Project file QA', new URL(page.url()).origin, page.context().browser().version())
  const open = () => button(panel, '导入工程').click()
  const choose = (file) => modal.locator('input[type=file]').setInputFiles(file)
  await panel.getByRole('heading', { name: '开始创作' }).waitFor()
  await healthy()
  await panel.screenshot({ path: 'dist/project-library.png' })
  await open()
  await modal.screenshot({ path: 'dist/project-select.png' })
  await choose({ ...upload, buffer: buffer.subarray(0, 150) })
  await modal.getByRole('alert').filter({ hasText: '损坏' }).waitFor()
  await choose(upload)
  const name = modal.getByLabel('书架名称')
  await name.waitFor()
  assert.equal(await name.inputValue(), title + '（副本）')
  await modal.screenshot({ path: 'dist/project-import.png' })
  await page.keyboard.press('Escape')
  await modal.waitFor({ state: 'hidden' })
  const db = new Library(file)
  try {
    assert.equal(db.list().length, 1, 'Preview and cancellation must not write to the library')
    await button(panel, '切换至深色观测').click()
    await page.setViewportSize({ width: 320, height: 710 })
    // The host retracts its left navigation on the desktop-to-phone change.
    await panel.getByRole('heading', { name: '开始创作' }).click({ trial: true })
    assert.ok(await panel.evaluate(fits))
    await panel.screenshot({ path: 'dist/project-library-phone.png', animations: 'disabled' })
    await open()
    await choose(upload)
    await name.waitFor()
    await name.fill('港口副本')
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await modal.evaluate(fits))
    await modal.screenshot({ path: 'dist/project-import-phone.png' })
    await button(modal, '导入并打开').click()
    await panel.getByRole('heading', { name: '港口副本' }).waitFor()
    await healthy()
    assert.equal(db.list().length, 5)
    assert.equal(db.head(db.bound('existing')).project.assets.length, 0)
    const copy = db.list().find((v) => v.branch === '船已离港').book
    assert.deepEqual(db.head(copy).project, project)
    assert.ok(db.taskState(copy, '补记'))
    await panel.getByLabel('更多选项').click()
    await panel.screenshot({ path: 'dist/project-menu.png' })
    await button(panel, '导出工程').click()
    await modal.waitFor()
    assert.ok(await modal.evaluate(fits))
    await modal.screenshot({ path: 'dist/project-export-phone.png' })
    await button(modal, '关闭').click()
    await page.setViewportSize({ width: 1480, height: 900 })
    await button(panel, '切换至浅色档案').click()
    await button(panel, '功能索引').click()
    await panel.getByLabel('查找功能').fill('导出工程')
    await panel.locator('.dwIndexGrid button').filter({ hasText: '导出工程' }).click()
    await modal.screenshot({ path: 'dist/project-export.png' })
    const [download] = await Promise.all([page.waitForEvent('download'), button(modal, '下载工程包').click()])
    assert.match(download.suggestedFilename(), /^港口副本-.*\.dshworld$/)
    const other = new Library(':memory:')
    try {
      const book = other.importProject('another', readFileSync(await download.path()), '校验')
      assert.deepEqual(other.head(book).project, project)
      assert.equal(other.lines(book).length, 2)
      assert.equal(other.summary('another').pending, 1)
      assert.equal(other.liveDraft(book, 'another', 1).task, '补记')
      assert.equal(other.authorSettings('another', book).follow, false)
      assert.deepEqual(Buffer.from(other.media(book, project.assets.at(-1).uri.split(':')[1]).content), image)
    } finally {
      other.close()
    }
    await button(modal, '关闭').click()
    await healthy()
    await page.reload()
    await page.locator('.dwEntry button').filter({ hasText: '港口副本' }).first().waitFor()
  } finally {
    db.close()
  }
}
