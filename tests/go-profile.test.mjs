import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'
import { previewWriting } from '../dist/application/authorization.js'

function setup(t) {
  const f = fixture(t)
  const p = project(2).project
  p.works[0].style = {
    version: 'old',
    guide: '前'.repeat(600) + '风过山崖。',
    avoid: ['绝对'],
    examples: ['晚钟来自山谷。']
  }
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const accept = () => {
    f.tap('采纳本稿')
    f.tap('确认采纳')
  }
  const work = (title = '主手稿') => {
    f.tap('剧本与作品')
    f.tap(title)
    f.tap('作品与文风')
  }
  return { ...f, p, book, accept, work, head: () => f.db.head(book) }
}
test('Go authors create a separate work, copy its style and preserve canon pending explicit review', (t) => {
  const { tap, text, head, accept, work } = setup(t)
  tap('剧本与作品')
  tap('新建作品')
  for (const label of ['小说', '漫画', '影视剧本', '文字分镜']) assert.ok(text().includes(label))
  assert.doesNotMatch(text(), /建立主手稿/)
  tap('漫画')
  assert.match(tap('送审新作品', { work: 'main', title: '光与影' }).toast, /保留/)
  assert.match(tap('送审新作品', { work: 'ink', title: '光与影' }).toast, /待审/)
  assert.equal(head().project.works.length, 1)
  accept()
  assert.equal(head().project.works[1].module, 'comic')
  work('光与影')
  tap('复用文风')
  tap('主手稿')
  accept()
  assert.deepEqual(head().project.works[1].style.examples, ['晚钟来自山谷。'])
  work('光与影')
  tap('送审恢复默认文风')
  accept()
  assert.equal(head().project.works[1].style, undefined)
  assert.equal(head().project.works[0].style.version, 'old')
})
test('Go changes a single style segment or voice without replacing other material or existing prose', (t) => {
  const { db, book, p, tap, head, accept, work, text } = setup(t)
  work()
  tap('编辑文风指引')
  tap('下一部分')
  assert.match(text(), /风过山崖/)
  tap('送审文风指引', { value: '雨落海上。' })
  accept()
  work()
  tap('人物声线')
  tap('林岚')
  tap('送审人物声线', { value: '短句，克制。' })
  accept()
  const { brief } = previewWriting(db, book, { request: head().request, work: 'main', unit: 'u1' })
  assert.deepEqual(brief.scene.style, {
    guide: '前'.repeat(600) + '雨落海上。',
    examples: ['晚钟来自山谷。'],
    avoid: ['绝对'],
    voice: '短句，克制。'
  })
  work()
  tap('慎用词')
  tap('慎用词 1')
  tap('送审移除此项')
  accept()
  assert.equal(head().project.works[0].style.avoid, undefined)
  assert.deepEqual(head().project.passages, p.passages)
})
