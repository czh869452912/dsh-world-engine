import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, findAction } from './go-fixture.mjs'
import { blank } from '../dist/project/schema.js'
import { kinds, templates } from '../dist/project/dossier.js'
import { project } from '../scripts/fixture-scale.mjs'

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
