// Three disposable DSH Web profiles use a private local Git mirror, no external service.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { once } from 'node:events'
import { webFixture } from './dsh-web-fixture.mjs'
import { model } from './fixture-model.mjs'
import { Library } from '../dist/project/store.js'

const author = webFixture(),
  archive = webFixture(),
  branch = webFixture()
const remote = join(author.home, 'mirror.git')
const url = 'dsh://private'
async function open(fixture) {
  fixture.env.DSH_WORLD_GIT_REMOTES = JSON.stringify({ private: remote })
  const { page, click, errors } = await fixture.start({
    link: process.env.DSH_TEST_PLUGIN,
    endpoint: 'http://127.0.0.1:' + model.address().port + '/v1',
    modelId: 'world-fixture'
  })
  await click('选择世界')
  const panel = page.locator('.dwTerminal').last()
  const modal = panel.locator('.dwProjectFile')
  const button = (name) => panel.getByRole('button', { name, exact: true }).first().click()
  async function menu(name) {
    await panel.getByLabel('更多选项').click()
    await button(name)
  }
  return { page, panel, modal, button, menu, errors }
}
try {
  execFileSync('git', ['init', '--bare', '--initial-branch=main', remote], { windowsHide: true })
  model.listen(0, '127.0.0.1')
  await once(model, 'listening')
  const a = await open(author)
  await a.panel.getByText('手动创建世界或从样例开始').click()
  await a.panel.getByLabel('世界名称').fill('私有港口')
  await a.panel.getByLabel('创作起点').selectOption({ label: '港口样例' })
  await a.button('从港口样例创建')
  await a.menu('同步工程')
  await a.modal.getByLabel('私有 Git 仓库地址').fill(url)
  await a.button('推送完整工程')
  const link = await a.modal.getByLabel('订阅链接').inputValue()
  assert.equal(link, url)
  await a.button('关闭')
  await a.menu('版本与分支')
  await a.button('建立本地版本库')
  await a.modal.getByText('跨设备同步', { exact: true }).click()
  await a.modal.getByLabel('私有 Git 仓库地址').fill(url)
  await a.button('推送当前分支')
  const subscription = await a.modal.getByLabel('订阅链接').inputValue()
  await a.button('关闭')

  const b = await open(archive)
  await b.button('订阅工程')
  await b.modal.getByLabel('工程订阅链接').fill(link)
  await b.button('预览远端工程')
  await b.modal.getByLabel('书架名称').fill('异地副本')
  await b.button('订阅并打开副本')
  await b.panel.getByRole('heading', { name: '异地副本' }).waitFor()
  await b.menu('同步工程')
  await b.button('检查更新')
  await b.modal.getByText(/远端没有新版本/).waitFor()
  await b.page.setViewportSize({ width: 360, height: 800 })
  assert.ok(await b.modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await b.modal.screenshot({ path: 'dist/project-sync-phone.png' })
  await b.button('推送完整工程')
  await b.modal.getByText(/内容未变化/).waitFor()
  await a.menu('同步工程')
  await a.button('检查更新')
  await a.modal.getByText(/远端没有新版本/).waitFor()

  // A new submission changes the archive without advancing the accepted edition.
  const db = new Library(archive.env.DSH_WORLD_DB)
  try {
    const { book } = db.list()[0]
    const { project, base } = db.head(book)
    project.claims = [...(project.claims ?? []), { id: 'reply', text: '回信', status: 'reported' }]
    db.propose(book, base + 1, '异地编辑', project)
  } finally {
    db.close()
  }
  await b.button('推送完整工程')
  await b.modal.getByText(/已推送完整工程/).waitFor()
  await a.button('检查更新')
  await a.modal.getByText(/远端版本已变化/).waitFor()

  const c = await open(branch)
  await c.button('打开工作分支')
  await c.modal.getByLabel('分支订阅链接').fill(subscription)
  await c.button('获取订阅分支')
  await c.button('浏览历史')
  await c.modal.getByLabel('Git 提交').waitFor()
  await c.button('取消预览')
  await c.modal.getByText(/可在另一台设备/).waitFor()
  await c.button('获取订阅分支')
  await c.button('预览工作副本')
  assert.equal(await c.modal.getByLabel('新本地分支名').inputValue(), 'main')
  await c.button('打开独立副本')
  await c.menu('版本与分支')
  await c.modal.getByText('跨设备同步', { exact: true }).click()
  await c.button('获取远端更新')
  await c.modal.getByText('远端没有新版本。').waitFor()
  assert.deepEqual([...a.errors, ...b.errors, ...c.errors], [])
  console.log('DSH Web project subscription and branch sync passed')
} finally {
  model.close()
  await Promise.all([branch.close(), archive.close(), author.close()])
}
