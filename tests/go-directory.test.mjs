import assert from 'node:assert/strict'
import test from 'node:test'
import { pact } from '../dist/sample/pact.js'
import { controls, fixture, manuscript } from './go-fixture.mjs'

test('Go directory opens every visible destination and keeps the page and search when returning', (t) => {
  const { db, view, tap, text } = fixture(t)
  db.createBound('a', pact('海风', db.registry))
  const tree = view()
  assert.equal(tree.accent, '#a83a0a')
  const titles = tree.children.filter((item) => item.spans)
  assert.deepEqual(titles.map((item) => item.spans[0].text.trim()), ['///', '01', '02', '03'])
  assert.equal(titles[1].spans[1].color, '#06685f')
  assert.ok(tree.children.filter((item) => item.type === 'actions').every((item) => item.items.length <= 2))
  const quick = controls(view())
    .filter((x) => x.label)
    .map((x) => x.label)
  assert.deepEqual(quick.slice(0, 3), ['继续创作', '阅读作品', '功能索引'])
  tap('功能索引')
  const names = () =>
    controls(view())
      .filter((x) => x.title && x.action)
      .map((x) => x.title)
  let visited = 0
  for (let n = 0; n < 12; n++) {
    const here = names()
    for (const title of here) {
      assert.equal(tap(title).refresh, true, title)
      assert.notEqual(view().title, '功能索引', title)
      tap('返回')
      assert.deepEqual(names(), here, title)
      visited++
    }
    if (!controls(view()).some((x) => x.label === '下一页')) break
    tap('下一页')
  }
  assert.ok(visited >= 35)
  tap('查找功能', { query: '协商' })
  assert.equal(names()[0], '协商')
  tap('协商')
  assert.equal(view().title, '协商')
  tap('返回')
  assert.equal(names()[0], '协商')
  tap('查找功能', { query: '分镜' })
  assert.match(text(), /新建作品/)
  tap('查找功能', { query: '不存在的功能' })
  assert.equal(names().length, 0)
  tap('查找功能', { query: '' })
  assert.ok(names().length)
  tap('返回')
  assert.equal(view().title, '海风')
  assert.equal(db.currentRevision(db.bound('a')), 1)
})
test('Go index hides canon operations before first approval', async (t) => {
  const { db, tap, text } = fixture(t)
  await manuscript(db, 'a', '首稿')
  tap('功能索引')
  tap('查找功能', { query: '剧本管理' })
  assert.match(text(), /没有找到/)
  tap('查找功能', { query: '审阅' })
  tap('审阅稿件')
  assert.match(text(), /记录领航员的身份/)
})
