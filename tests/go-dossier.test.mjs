import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction } from './go-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { kinds, templates } from '../dist/project/dossier.js'
import { project } from '../scripts/fixture-scale.mjs'

test('Go traces directed memberships through later evidence without replacing their history', (t) => {
  const p = project(2).project
  p.entities.push({ kind: 'faction', id: 'harbor', name: '港务局' })
  const { person, tap, head, approve, text } = setup(t, p)
  const manage = () => {
    person('林岚')
    tap('管理关系')
  }
  manage()
  tap('登记关系')
  tap('查找对象', { query: '势力' })
  tap('港务局')
  tap('作为初始关系')
  tap('设为隶属关系')
  assert.match(tap('提交关系待审', { label: '领航员' }).toast, /待审/)
  assert.equal(head().relations?.length ?? 0, 0)
  approve()
  const [original] = head().relations
  assert.equal(original.membership, true)
  assert.equal(original.from, 'character:lan')
  assert.equal(original.to, 'faction:harbor')
  manage()
  tap('港务局')
  tap('隶属 · 领航员')
  tap('登记解除')
  tap('第2盏灯')
  const before = head().passages
  tap('提交解除待审')
  assert.match(text(), /核对关联原稿/)
  assert.match(text(), /第2盏灯亮了/)
  assert.equal(head().relations.length, 1)
  assert.match(tap('保留原稿并提交待审').toast, /待审/)
  approve()
  assert.deepEqual(head().passages, before)
  assert.deepEqual(head().relations[0], original)
  assert.equal(head().relations[1].ended, true)
  assert.equal(head().relations[1].event, 'e2')
  manage()
  tap('港务局')
  assert.match(text(), /目前无生效关系/)
  tap('隶属 · 领航员 · 已解除')
  tap('查看依据事件')
  assert.match(text(), /T2/)
  tap('创作台')
  manage()
  tap('按时刻查看', { time: '1' })
  tap('港务局')
  assert.doesNotMatch(text(), /已解除/)
  tap('隶属 · 领航员')
  assert.match(text(), /有效/)
  assert.doesNotMatch(text(), /提交移除误录待审/)
})

function setup(t, p = blank('港口')) {
  const f = fixture(t)
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  const head = () => f.db.head(book).project
  const approve = () => {
    f.tap('采纳本稿')
    assert.match(f.tap('确认采纳').toast, /已采纳/)
  }
  const person = (name) => {
    f.tap('档案与关系')
    f.tap(name)
  }
  return { ...f, book, head, approve, person }
}

test('Go creates each dossier type from its template and preserves typed edits and aliases in review', (t) => {
  const { tap, head, view, invoke, approve, person, text } = setup(t)
  for (const kind of kinds) {
    tap('档案与关系')
    tap('新建档案')
    tap('新建' + templates[kind].title)
    const name = '新' + templates[kind].title
    const submit = findAction(view(), '提交新档案', {
      name,
      core0: '第一项',
      aliases: '小名、别称、别称',
      summary: '简介'
    })
    assert.match(invoke(submit).toast, /待审/)
    assert.ok(!head().entities?.some((e) => e.kind === kind))
    assert.match(invoke(submit).toast, /更新/)
    approve()
    const entity = head().entities.find((e) => e.kind === kind)
    const [a, b] = templates[kind].core
    assert.equal(entity.profile[a], '第一项')
    assert.equal(entity.profile[b], '待定')
    assert.deepEqual(entity.aliases, ['小名', '别称'])
  }
  const open = () => {
    person('新人物')
    tap('档案字段')
  }
  open()
  tap('身份')
  assert.doesNotMatch(text(), /提交移除字段待审/)
  tap('提交字段待审', { value: '引航员' })
  approve()
  open()
  tap('新增字段')
  tap('数字')
  assert.match(tap('提交字段待审', { key: '__proto__', value: '3' }).toast, /有效字段名/)
  assert.match(tap('提交字段待审', { key: '年龄', value: '三十' }).toast, /有效数字/)
  tap('提交字段待审', { key: '年龄', value: '30' })
  approve()
  open()
  tap('修改别名')
  tap('提交别名待审', { aliases: '阿岚，阿岚' })
  approve()
  const e = head().entities.find((x) => x.name === '新人物')
  assert.deepEqual(e.aliases, ['阿岚'])
  assert.deepEqual(e.profile, { 性别: '第一项', 身份: '引航员', 年龄: 30 })
  open()
  tap('年龄')
  tap('提交移除字段待审')
  approve()
  assert.equal(head().entities.find((x) => x.name === '新人物').profile.年龄, undefined)
  open()
  tap('检查移除影响')
  tap('提交移除待审')
  assert.equal(head().entities.length, 6)
  approve()
  assert.equal(head().entities.length, 5)
})

test('Go blocks removing entities whose names still appear in structured scene references', (t) => {
  const { person, tap, text } = setup(t, project(2).project)
  person('林岚')
  tap('档案字段')
  tap('检查移除影响')
  assert.doesNotMatch(text(), /提交移除待审/)
  assert.match(tap('引用到对话核对').insert, /character:lan/)
})
