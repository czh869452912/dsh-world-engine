import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, linkSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { project } from '../scripts/fixture-scale.mjs'
import { fixture, findAction, pixel } from './go-fixture.mjs'

function workspace(t, options = {}) {
  const root = mkdtempSync(join(tmpdir(), 'world-go-files-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const f = fixture(t, ['open-params', ...(options.readPickedFile ? ['files'] : [])], options, () => root)
  f.db.createBound('a', project(2).project)
  const book = f.db.bound('a')
  const archive = f.db.exportProject('a', book, f.db.head(book).request).file
  return { ...f, root, book, archive }
}

test('Go native media picks stage checked bytes, then submit a versioned author proposal', async (t) => {
  let file = pixel
  const { db, root, book, session, view, tap, text, invoke } = workspace(t, { readPickedFile: () => file })
  const select = (name = 'one.png', mediaType = 'image/png') =>
    invoke({
      action: 'selected',
      value: { status: 'selected', files: [{ bytes: file.length, name, mediaType, handle: 'image' }] }
    })
  const open = () => {
    tap('档案与关系')
    tap('林岚')
    tap('档案素材')
  }
  open()
  assert.equal(tap('从相册选择').type, 'pickImage')
  file = Buffer.from('invalid')
  assert.match(select().toast, /格式不符/)
  file = pixel
  tap('从相册选择')
  assert.equal(select('../one.png').refresh, true)
  assert.doesNotMatch(text(), /iVBOR|\.\.\//)
  assert.match(tap('提交素材待审', {}).toast, /必填/)
  const submit = findAction(view(), '提交素材待审', { name: '港口立绘', target: '头像', credit: '本人绘制' })
  assert.match(session('b').invoke(submit).toast, /更新/)
  assert.equal(db.head(book).project.assets.length, 0)
  assert.equal(db.submissions(book, 'a').length, 0)
  assert.match(invoke(submit).toast, /待审/)
  assert.match(invoke(submit).toast, /更新/)
  assert.equal(db.head(book).project.assets.length, 0)
  const [draft] = db.submissions(book, 'a')
  tap('查看书稿素材')
  tap('港口立绘')
  assert.match(text(), /本人绘制/)
  assert.doesNotMatch(text(), /追加图片版本|iVBOR/)
  const preview = findAction(view(), '预览图片')
  assert.match((await session('b').invoke(preview)).toast, /更新/)
  const interrupted = invoke(preview)
  tap('返回')
  assert.match((await interrupted).toast, /更新/)
  assert.doesNotMatch(text(), /data:image/)
  tap('港口立绘')
  assert.equal((await tap('预览图片')).refresh, true)
  const picture = view().children.find((c) => c.type === 'image')
  assert.match(picture.src, /^data:image\/webp;base64,/)
  assert.doesNotMatch(text(), /iVBOR/)
  tap('返回')
  assert.doesNotMatch(text(), /data:image/)
  assert.deepEqual(readdirSync(root), [])
  tap('保存素材副本')
  const folder = join(root, 'world-exports')
  const [name] = readdirSync(folder)
  assert.match(name, /^media-v1-.*\.png$/)
  assert.deepEqual(readFileSync(join(folder, name)), pixel)
  tap('创作台')
  tap(draft.label)
  tap('采纳本稿')
  tap('确认采纳')
  assert.equal(db.head(book).project.assets.length, 1)
  open()
  tap('港口立绘')
  assert.equal((await tap('预览图片')).refresh, true)
  assert.match(text(), /图片预览 · v1/)
  tap('返回')
  tap('追加文件版本')
  file = Buffer.from('ID3' + 'a'.repeat(40))
  assert.match(select('audio.mp3', 'audio/mpeg').toast, /同类/)
  tap('追加图片版本')
  file = pixel
  assert.equal(select().refresh, true)
  assert.match(text(), /追加到/)
  tap('提交素材待审', { target: '头像', credit: '本人修订' })
  tap('采纳本稿')
  tap('确认采纳')
  const assets = db.head(book).project.assets
  assert.deepEqual(
    assets.map((a) => a.revision),
    [1, 2]
  )
  assert.equal(assets[0].mediaId, assets[1].mediaId)
})

test('Go only creates files after a dedicated confirmation and restores into a new world', (t) => {
  const { db, root, book, session, tap, view, invoke, text } = workspace(t)
  tap('导出与迁移')
  tap('导出完整工程')
  assert.match(text(), /未加密/)
  assert.deepEqual(readdirSync(root), [])
  const confirm = findAction(view(), '确认保存到会话目录')
  const saved = invoke(confirm)
  assert.equal(saved.insert, undefined)
  assert.match(invoke(confirm).toast, /更新/)
  const out = join(root, 'world-exports')
  const [name] = readdirSync(out)
  assert.match(name, /^world-v1-[0-9a-f-]+\.dshworld$/)
  assert.deepEqual(tap('打开导出目录').open, {
    page: 'files',
    params: { sessionId: 'a', path: 'world-exports' }
  })
  const b = session('b')
  b.tap('导入工程')
  assert.doesNotMatch(b.text(), /从设备选择/)
  b.tap('从会话目录选择')
  b.tap(name)
  assert.match(b.text(), /审查·长篇/)
  assert.equal(db.bound('b'), undefined)
  const importCopy = findAction(b.view(), '确认导入副本', { title: '长篇副本' })
  assert.match(invoke(importCopy).toast, /更新/)
  assert.match(b.invoke(importCopy).toast, /已导入/)
  assert.match(b.invoke(importCopy).toast, /更新/)
  assert.notEqual(db.bound('b'), book)
  assert.match(b.text(), /长篇副本/)
  assert.equal(db.head(db.bound('b')).project.passages.length, 2)
  assert.equal(db.bound('a'), book)
  tap('创作台')
  tap('导出与迁移')
  tap('手稿正文')
  const copy = tap('复制 Markdown').copy
  assert.match(copy, /第2盏灯/)
  tap('确认保存到会话目录')
  const md = readdirSync(out).find((x) => x.endsWith('.md'))
  assert.equal(readFileSync(join(out, md), 'utf8'), copy)
  assert.equal(readdirSync(out).length, 2)
})

test('Go rechecks workspace files at selection and refuses hard links and stale entries', (t) => {
  const { root, archive, session, db } = workspace(t)
  const selected = join(root, 'draft.dshworld')
  writeFileSync(selected, archive)
  linkSync(selected, join(root, 'alias.dshworld'))
  const b = session('b')
  b.tap('导入工程')
  b.tap('从会话目录选择')
  assert.match(b.tap('alias.dshworld').toast, /重新选择/)
  const old = findAction(b.view(), 'draft.dshworld')
  writeFileSync(selected, 'changed')
  assert.match(b.invoke(old).toast, /重新选择/)
  assert.equal(db.bound('b'), undefined)
})

test('Go picker rejects stale callbacks, corrupt or truncated bytes and consumes each preview once', (t) => {
  let bytes
  const { db, book, session, archive } = workspace(t, {
    readPickedFile: (h) => {
      assert.equal(h, 'one')
      return bytes
    }
  })
  const b = session('b')
  const select = (size = bytes.length) =>
    b.invoke({
      action: 'selected',
      value: {
        status: 'selected',
        files: [{ bytes: size, name: 'file.dshworld', handle: 'one', mediaType: 'application/octet-stream' }]
      }
    })
  bytes = Buffer.from('not an archive')
  b.tap('导入工程')
  assert.deepEqual(b.tap('从设备选择'), { type: 'pickFile', action: 'selected', maxFiles: 1 })
  b.tap('返回')
  assert.match(select().toast, /重选/)
  b.tap('导入工程')
  b.tap('从设备选择')
  assert.ok(select().toast)
  bytes = archive
  b.tap('从设备选择')
  assert.match(select(bytes.length + 1).toast, /不完整/)
  b.tap('从设备选择')
  assert.equal(select().refresh, true)
  assert.match(select().toast, /重选/)
  assert.equal(db.bound('b'), undefined)
  assert.match(b.tap('确认导入副本').toast, /已导入/)
  assert.notEqual(db.bound('b'), book)
  assert.ok(db.head(db.bound('b')))
})
