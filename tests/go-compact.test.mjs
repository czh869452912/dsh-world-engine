import assert from 'node:assert/strict'
import test from 'node:test'
import { pact } from '../dist/sample/pact.js'
import { controls, findAction, fixture, manuscript } from './go-fixture.mjs'

const compact = (t, components = ['segmented', 'collapsible']) =>
  fixture(t, ['canvas', 'files'], {}, undefined, components)

function checkPanel(tree) {
  const paths = new Set()
  assert.equal(tree.style.gap, 'S')
  for (const node of controls(tree)) {
    if (node.type === 'actions') assert.ok(node.items.length <= 2)
    if (node.type === 'text') assert.ok(!['title', 'display', 'subtitle'].includes(node.style?.size))
    if (!['segmented', 'chips'].includes(node.type)) continue
    assert.equal(node.onChange.id, 'navigate')
    assert.ok(!paths.has(node.bind))
    paths.add(node.bind)
    assert.ok(node.options.length >= 2)
    for (const choice of node.options) assert.match(choice.value, /^[0-9a-f-]{36}$/)
  }
}

test('Go short home labels still open all sections, including the full searchable directory', (t) => {
  const { db, view, tap } = compact(t)
  db.createBound('a', pact('雾港', db.registry))
  const sections = controls(view()).filter((n) => n.type === 'segmented')
  assert.deepEqual(
    sections.map((n) => n.options.length),
    [3, 3, 6, 3]
  )
  const labels = sections.flatMap((n) => n.options.map((o) => o.label))
  for (const name of labels) {
    assert.ok([...name].length <= 4, name)
    assert.equal(tap(name).refresh, true)
    assert.notEqual(view().title, '雾港')
    checkPanel(view())
    tap('返回')
    assert.equal(view().title, '雾港')
  }
  tap('功能索引')
  tap('查找功能', { query: '档案与关系' })
  tap('档案与关系')
  assert.equal(view().title, '档案与关系')
  tap('返回')
  assert.equal(controls(view()).find((n) => n.type === 'textField').value, '档案与关系')
  tap('查找功能', { query: '档案关系' })
  tap('档案与关系')
  assert.equal(view().title, '档案与关系')
  assert.equal(db.currentRevision(db.bound('a')), 1)
})

test('Go ignores delayed, cross-group, cross-session and non-navigation selection changes', (t) => {
  const { db, view, tap, invoke, session } = compact(t)
  const first = findAction(view(), '新建世界')
  const other = session('b')
  other.view()
  other.invoke(first)
  assert.equal(other.view().title, '世界创作')
  invoke(first)
  const title = view().title
  const create = findAction(view(), '创建并打开', { title: '雾港' })
  const back = findAction(view(), '返回')
  invoke({ action: 'navigate', value: { ...back.value, ...create.value, value: create.value.ticket } })
  assert.equal(db.bound('a'), undefined)
  assert.equal(view().title, title)
  invoke(create)
  const read = findAction(view(), '阅读作品')
  const log = findAction(view(), '创作记录')
  invoke({ ...read, value: { ...read.value, bind: log.value.bind } })
  assert.equal(view().title, '雾港')
  invoke(read)
  assert.match(view().title, /阅读/)
  tap('返回')
  invoke(read)
  assert.equal(view().title, '雾港')
  assert.equal(db.list().length, 1)
})

test('Go keeps reading, quotation and folded editing independent and preserves filter inputs', (t) => {
  const { db, view, tap } = compact(t)
  db.createBound('a', pact('雾港', db.registry))
  tap('阅读作品')
  tap('手稿正文')
  tap('从头阅读')
  const first = view()
  checkPanel(first)
  const fold = first.children.find((n) => n.type === 'collapsible')
  assert.ok(fold && !fold.expanded)
  assert.ok(findAction(fold, '修改段落'))
  assert.ok(findAction(first, '下一节'))
  assert.ok(tap('引用到对话').insert.includes('world_read'))
  tap('下一节')
  assert.notEqual(view().title, first.title)
  tap('上一节')
  tap('修改段落')
  assert.ok(controls(view()).some((n) => n.type === 'textField' && n.value))
  tap('创作台')
  tap('世界图谱')
  tap('按时刻查找', { query: '渡船会', at: '2' })
  const search = view().children.find((n) => n.type === 'collapsible')
  assert.deepEqual(
    controls(search)
      .filter((n) => n.bind)
      .map((n) => n.value),
    ['渡船会', '2']
  )
  tap('清除筛选')
  assert.equal(
    controls(view()).some((n) => n.type === 'textField' && n.value),
    false
  )
  assert.equal(db.currentRevision(db.bound('a')), 1)
})

test('Go review leaves both decisions outside disclosures and requires a second explicit tap', async (t) => {
  const { db, view, tap, invoke } = compact(t)
  await manuscript(db, 'a', '首稿')
  tap('审阅稿件')
  tap('记录领航员的身份')
  const review = view()
  checkPanel(review)
  const decisions = review.children
    .filter((n) => n.type === 'actions')
    .flatMap((n) => n.items.map((x) => x.label))
  assert.ok(decisions.includes('采纳本稿') && decisions.includes('退回'))
  tap('采纳本稿')
  const approve = findAction(view(), '确认采纳')
  const back = findAction(view(), '返回')
  invoke({ ...back, value: { ...back.value, value: approve.value.ticket } })
  assert.equal(db.currentRevision(db.bound('a')), 0)
  assert.ok(findAction(view(), '确认采纳'))
  invoke(approve)
  assert.equal(db.currentRevision(db.bound('a')), 1)
})

test('Go supports independent capability fallback for navigation and folded sections', (t) => {
  for (const available of [[], ['segmented'], ['chips'], ['chips', 'collapsible'], ['collapsible']]) {
    const { db, view, tap } = compact(t, available)
    db.createBound('a', pact('雾港', db.registry))
    tap(available.includes('segmented') || available.includes('chips') ? '档案关系' : '档案与关系')
    checkPanel(view())
    for (const type of ['segmented', 'chips', 'collapsible'])
      assert.equal(
        controls(view()).some((n) => n.type === type),
        available.includes(type)
      )
    tap('搜索档案', { search: '渡船会' })
    assert.equal(controls(view()).find((n) => n.type === 'textField').value, '渡船会')
    tap('清除筛选')
    tap('创作台')
    assert.equal(view().title, '雾港')
  }
})
