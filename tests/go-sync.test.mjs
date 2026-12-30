import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { setTimeout as delay } from 'node:timers/promises'
import { blank } from '../dist/project/schema.js'
import { fixture, findAction, manuscript } from './go-fixture.mjs'

const url = 'dsh://private'
function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-go-sync-'))
  const remote = join(dir, 'private.git')
  const git = (...args) => execFileSync('git', args, { windowsHide: true, encoding: 'utf8' }).trim()
  git('init', '--bare', '--initial-branch=main', remote)
  const prior = process.env.DSH_WORLD_GIT_REMOTES
  process.env.DSH_WORLD_GIT_REMOTES = JSON.stringify({ private: remote })
  t.after(() => {
    if (prior === undefined) delete process.env.DSH_WORLD_GIT_REMOTES
    else process.env.DSH_WORLD_GIT_REMOTES = prior
    rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
  })
  const device = (name) => {
    const previous = process.env.DSH_WORLD_GIT_HOME
    process.env.DSH_WORLD_GIT_HOME = join(dir, name)
    try {
      return fixture(t, [], {}, undefined, ['chips', 'collapsible'])
    } finally {
      if (previous === undefined) delete process.env.DSH_WORLD_GIT_HOME
      else process.env.DSH_WORLD_GIT_HOME = previous
    }
  }
  const a = device('A'),
    b = device('B')
  a.db.createBound('a', { ...blank('夜航'), claims: [{ id: 'letter', text: '一封信', status: 'reported' }] })
  const edit = (db, text) => {
    const book = db.bound('a')
    const { base, project } = db.head(book)
    project.claims[0].text = text
    db.decide(db.propose(book, base + 1, '改稿', project).request, true)
  }
  return { a, b, edit, read: (...args) => git('-C', remote, ...args) }
}

async function settle(f, match) {
  for (let i = 0; i < 200; i++) {
    await delay(40)
    const tree = f.view()
    if (tree.title === '正在同步') continue
    assert.match(JSON.stringify(tree), match)
    return
  }
  assert.fail('sync timed out')
}

test('Go publishes only on confirmation, binds the reviewed archive, detects newer copies and consumes tickets', async (t) => {
  const { a, b, edit, read } = setup(t)
  a.tap('导出迁移')
  a.tap('同步工程')
  const error = a.tap('核对工程仓库', { url: 'https://user:secret@example.org/private.git' })
  assert.match(error.toast, /HTTPS/)
  assert.doesNotMatch(JSON.stringify(error) + a.text(), /secret/)
  a.tap('核对工程仓库', { url })
  assert.equal(read('branch', '--list'), '')
  const push = findAction(a.view(), '确认推送完整工程')
  assert.equal(push.action, 'transfer')
  assert.match(a.session('b').invoke(push).toast, /更新/)
  assert.match(a.invoke({ ...push, action: 'run' }).toast, /更新/)
  a.invoke(push)
  assert.match(a.invoke(push).toast, /更新/)
  await settle(a, /已推送完整工程/)
  assert.equal(a.tap('复制订阅链接').copy, url)
  const first = read('rev-parse', 'dsh-world')
  b.tap('订阅工程')
  b.tap('预览订阅', { url })
  await settle(b, /订阅并打开副本/)
  assert.equal(b.db.bound('a'), undefined)
  const old = findAction(b.view(), '订阅并打开副本')
  b.tap('返回')
  assert.match(b.invoke(old).toast, /更新/)
  b.tap('预览订阅', { url })
  await settle(b, /订阅并打开副本/)
  b.tap('订阅并打开副本', { title: '夜航副本' })
  assert.equal(b.db.subscriptions.status('a', b.db.bound('a')).tip, first)
  b.tap('导出迁移')
  b.tap('同步工程')
  b.tap('推送完整工程')
  b.tap('确认推送完整工程')
  await settle(b, /内容未变化/)
  assert.equal(read('rev-parse', 'dsh-world'), first)
  b.tap('创作台')
  assert.equal(b.session('b').tap('订阅工程').refresh, true)
  assert.match(b.session('b').text(), /最近订阅/)
  edit(a.db, '来自甲')
  a.tap('导出迁移')
  a.tap('同步工程')
  a.tap('推送完整工程')
  a.tap('确认推送完整工程')
  await settle(a, /已推送完整工程/)
  b.tap('导出迁移')
  b.tap('同步工程')
  b.tap('检查更新')
  await settle(b, /远端已有变化/)
  b.tap('推送完整工程')
  b.tap('确认推送完整工程')
  await settle(b, /未推送/)
  assert.equal(read('rev-parse', 'dsh-world^'), first)
  assert.equal(b.db.head(b.db.bound('a')).project.claims[0].text, '一封信')
  b.tap('创作台')
  b.tap('导出迁移')
  b.tap('同步工程')
  b.tap('断开工程关联')
  assert.equal(b.db.subscriptions.status('a', b.db.bound('a')), undefined)
})

test('only the importing author can review a received submission, without inheriting a tool call or another draft', async (t) => {
  const { a, b } = setup(t)
  const original = a.db.bound('a')
  a.db.bind('c', original)
  await manuscript(a.db, 'c', undefined, 'old-call')
  const source = a.db.submissions(original, 'c')[0]
  const link = await a.db.subscriptions.publish('a', original, a.db.head(original).request, url)
  b.tap('订阅工程')
  b.tap('预览订阅', { url })
  await settle(b, /1 份待审/)
  assert.match(b.text(), /审阅稿件/)
  assert.equal(b.db.bound('a'), undefined)
  b.tap('订阅并打开副本', { title: '接收方' })
  const book = b.db.bound('a')
  b.db.bind('b', book)
  const [received] = b.db.submissions(book, 'a')
  assert.notEqual(received.request, source.request)
  assert.equal(received.call, null)
  assert.equal(b.db.submitted(book, 'a', 'old-call'), undefined)
  assert.deepEqual(b.db.sessionTasks(book, 'a'), [])
  assert.deepEqual(b.db.submissions(book, 'b'), [])
  const retry = await b.db.subscriptions.publish('a', book, b.db.head(book).request, url, link.tip)
  assert.equal(retry.unchanged, true)
  b.tap('审阅稿件')
  b.tap(received.label)
  assert.doesNotMatch(b.text(), /退回并修订/)
  b.tap('采纳本稿')
  assert.match(b.tap('确认采纳').toast, /已采纳/)
  assert.equal(b.db.head(book).project.entities[0].name, '林岚')
  assert.deepEqual(b.db.submissions(book, 'a'), [])
  assert.equal(a.db.read(source.request).status, 'pending')
})

test('Go subscription form cannot deliver a late preview to a different page or a revoked session', async (t) => {
  const { b } = setup(t)
  let release
  const started = new Promise((resolve) => {
    b.db.subscriptions.download = () =>
      new Promise((done) => {
        release = done
        resolve()
      })
  })
  b.tap('订阅工程')
  b.tap('预览订阅', { url })
  await started
  b.tap('创作台')
  release({ file: Buffer.from('invalid'), link: { url, tip: 'f'.repeat(40) } })
  await delay(50)
  assert.equal(b.view().title, '世界创作')
  b.tap('订阅工程')
  b.tap('预览订阅', { url })
  b.allowed.delete('a')
  b.view()
  await delay(50)
  b.allowed.add('a')
  assert.equal(b.view().title, '世界创作')
  assert.equal(b.db.bound('a'), undefined)
})

test('Go reports a pure reorder before submission and only adopts it after author approval', async (t) => {
  const { a, b } = setup(t)
  const book = a.db.bound('a')
  const { project } = a.db.head(book)
  project.horizon = 10
  project.actions = [{ id: '到港', at: 1 }]
  project.passages = ['序', '正文', '尾'].map((id) => ({
    id, text: id, version: 'v1', reveals: [], event: '到港'
  }))
  const push = async (title) => {
    const head = a.db.decide(a.db.propose(book, a.db.currentRevision(book), title, project).request, true)
    const { cursor } = a.db.versions.save('a', book, head.request)
    return a.db.versions.sync('a', book, head.request, url, true, cursor)
  }
  const first = await push('原序')
  b.tap('订阅工程')
  b.tap('预览订阅', { url: first.link })
  await settle(b, /工作分支预览/)
  b.tap('打开工作副本')
  project.passages.reverse()
  await push('调序')
  b.tap('导出迁移')
  b.tap('工作分支')
  b.tap('获取远端更新')
  await settle(b, /已获取远端更新/)
  b.tap('比较差异')
  await settle(b, /2 处变化/)
  assert.match(b.text(), /调序/)
  const order = () => b.db.head(b.db.bound('a')).project.passages.map((r) => r.id)
  b.tap('提交合并审阅')
  assert.deepEqual(order(), ['序', '正文', '尾'])
  b.tap('采纳本稿')
  b.tap('确认采纳')
  assert.deepEqual(order(), ['尾', '正文', '序'])
})

test('Go branch subscriptions preserve local changes until a conflict is resolved, proposed and approved', async (t) => {
  const { a, b, edit, read } = setup(t)
  const open = (f) => {
    f.tap('导出迁移')
    f.tap('工作分支')
  }
  open(a)
  a.tap('建立本地版本库')
  a.tap('核对分支仓库', { url })
  a.tap('确认推送分支')
  await settle(a, /已与远端分支一致/)
  const link = a.tap('复制订阅链接').copy
  assert.match(link, /#.+\/main$/)
  b.tap('订阅工程')
  b.tap('预览订阅', { url: link })
  await settle(b, /工作分支预览/)
  assert.equal(b.db.bound('a'), undefined)
  assert.deepEqual(b.db.versions.catalog(), [])
  const cancelled = findAction(b.view(), '打开工作副本')
  b.tap('返回')
  assert.match(b.invoke(cancelled).toast, /更新/)
  assert.deepEqual(b.db.versions.catalog(), [])
  b.tap('预览订阅', { url: link })
  await settle(b, /工作分支预览/)
  b.tap('打开工作副本')
  const book = b.db.bound('a')
  assert.ok(book)
  edit(a.db, '南港')
  edit(b.db, '北岸')
  open(a)
  a.tap('保存正式版')
  a.tap('推送当前分支')
  a.tap('确认推送分支')
  await settle(a, /已与远端分支一致/)
  const remote = read('rev-parse', 'main')
  open(b)
  b.tap('保存正式版')
  b.tap('获取远端更新')
  await settle(b, /已获取远端更新/)
  b.tap('比较差异')
  await settle(b, /尚有 1 处分歧/)
  b.tap('查看完整内容')
  await settle(b, /南港/)
  assert.match(b.text(), /北岸/)
  b.tap('返回')
  b.tap('采用来源')
  await settle(b, /提交合并审阅/)
  b.tap('提交合并审阅')
  assert.equal(b.db.head(book).project.claims[0].text, '北岸')
  assert.equal(b.db.submissions(book, 'a').length, 1)
  assert.equal(b.db.submissions(book, 'b').length, 0)
  assert.match(b.text(), /远端需另行推送/)
  b.tap('采纳本稿')
  b.tap('确认采纳')
  assert.equal(b.db.head(book).project.claims[0].text, '南港')
  assert.equal(read('rev-parse', 'main'), remote)
  open(b)
  b.tap('推送当前分支')
  b.tap('确认推送分支')
  await settle(b, /已与远端分支一致/)
  assert.equal(read('rev-parse', 'main^2'), remote)
  b.tap('断开分支关联')
  assert.doesNotMatch(b.text(), /dsh:\/\/private/)
})
