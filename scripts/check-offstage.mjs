import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { cast, checks, rolePrompt } from './fixture-progression.mjs'
import { fixture } from '../tests/role-fixture.mjs'

export function seedOffstage(file) {
  const db = new Library(file)
  try {
    const project = fixture('pei')
    project.entities.push(...cast.filter((e) => ['lan', 'zhou', 'gate'].includes(e.id)))
    db.createBound('seed', project)
  } finally {
    db.close()
  }
}

export async function checkOffstage(page, file) {
  const db = new Library(file)
  const side = page.locator('.dwTerminal[data-surface=sidebar]').last()
  const button = (name, root = side) => root.getByRole('button', { name, exact: true })
  const settings = side.getByRole('dialog', { name: '创作设置' })
  const toggle = async (expected) => {
    await side.getByLabel('更多选项').click()
    await button('创作设置').click()
    const control = settings.getByRole('switch', { name: '允许场外人物独立选择回应' })
    assert.equal(await control.isChecked(), !expected)
    await control.click()
    assert.equal(await control.isChecked(), expected)
    await button('保存设置', settings).click()
    await settings.waitFor({ state: 'hidden' })
  }
  try {
    const { book } = db.list()[0]
    await side.getByText('渡口', { exact: true }).click()
    await side.locator('.dwLineLink').waitFor()
    await button('创作倾向 · 通用', page).first().click()
    await page
      .getByRole('group', { name: '选择创作倾向' })
      .getByRole('button', { name: /故事推进/ })
      .click()
    await toggle(true)
    await page.getByText('请选择模型', { exact: true }).first().click()
    await page.getByText('World Fixture', { exact: true }).last().click()
    const input = page.locator('[data-composer-input]:visible').first()
    await input.pressSequentially(rolePrompt)
    await input.press('Enter')
    await page
      .getByText(/^(取信受阻，已送审|场外选择演练失败)。$/)
      .first()
      .waitFor({ timeout: 55000 })
    assert.deepEqual(checks.errors, [])
    assert.equal(checks.roles, 1)
    assert.equal(db.head(book).through, 0)
    await side.getByText('审阅 1', { exact: true }).first().click()
    await button('任务').click()
    await side.locator('.dwTaskRow').first().click()
    const details = side.locator('.dwOffstageReview')
    await details.locator('summary').click()
    await details.getByText('请柜台留件 · 成功', { exact: true }).waitFor()
    await details.getByText('主戏 · T3 · 取件', { exact: true }).waitFor()
    await details.getByText('受阻', { exact: true }).waitFor()
    await details.getByText('收信人0 · old-3 第 2 段', { exact: true }).waitFor()
    assert.match(await details.innerText(), /核对称呼 1 处/)
    assert.match(await details.innerText(), /核对口信 1 处/)
    assert.doesNotMatch(await details.innerText(), /不公开的动机|私密事件原文|private-origin|请拦一下取信的人/)
    assert.ok(await details.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    const card = page.locator('.dwSubmission').last()
    await button('采纳本稿', card).click()
    await card.getByText('已采纳 · v2', { exact: true }).waitFor()
    const head = db.head(book)
    assert.equal(head.events.find((e) => e.id === 'pick').status, 'failed')
    assert.equal(head.events.filter((e) => e.decision).length, 1)
    assert.equal(head.project.goals[0].trigger.exact.source, 'private-origin')
    // The approval card and sidebar receive the accepted version separately.
    // Do not open a settings editor bound to the sidebar's previous version.
    await side.getByText(/正史 v2 · T/).first().waitFor()
    await toggle(false)
    assert.equal(checks.roles, 1)
  } finally {
    db.close()
  }
}
