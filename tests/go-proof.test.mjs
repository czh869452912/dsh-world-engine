import test from 'node:test'
import assert from 'node:assert/strict'
import { editTask, candidate } from '../dist/application/tasks.js'
import { fixture, findAction } from './go-fixture.mjs'
import { project } from '../scripts/fixture-scale.mjs'
import { reviewed } from './preflight-fixture.mjs'

function setup(t, changes, writer) {
  const f = fixture(t)
  const p = project(1).project
  f.db.createBound('a', p)
  const book = f.db.bound('a')
  f.db.bind('b', book)
  const edit = (step, operations) =>
    editTask(
      f.db,
      book,
      { base: 1, step, task: 'task', objective: '修改稿件', operations },
      true,
      'a',
      writer
    )
  edit(0, changes(p))
  f.tap('创作记录')
  f.tap('修改稿件')
  f.tap('校验与送审')
  return { ...f, p, book, edit }
}
const advance = () => [{ op: 'advance', to: 2 }]
const notes = reviewed({ required: ['offstage', 'relations', 'effects'] })

test('Go preflight collects each required topic and only the owner can submit a validated draft', (t) => {
  const { tap, text, session, invoke, view, book, db } = setup(t, advance)
  tap('复核剧情')
  assert.match(text(), /T1 → T2/)
  tap('填写复核意见')
  assert.match(tap('确认送审', {}).toast, /必填/)
  assert.match(tap('确认送审', { ...notes, effects: notes.relations }).toast, /单独/)
  const send = findAction(view(), '确认送审', notes)
  assert.match(session('b').invoke(send).toast, /更新/)
  assert.equal(db.submissions(book, 'a').length, 0)
  assert.match(invoke(send).toast, /已提交/)
  assert.match(invoke(send).toast, /更新/)
  const [pending] = db.submissions(book, 'a')
  assert.equal(db.reviewNotes(pending.request).effects, notes.effects)
  assert.equal(db.head(book).through, 1)
  tap('查看复核意见')
  assert.ok(text().includes(notes.effects))
  tap('返回')
  tap('采纳本稿')
  tap('确认采纳')
  assert.equal(db.head(book).through, 2)
})

test('Go rejects a preflight ticket when a newer step has arrived', (t) => {
  const { tap, invoke, view, edit, db, book } = setup(t, advance)
  tap('复核剧情')
  tap('填写复核意见')
  const old = findAction(view(), '确认送审', notes)
  edit(1, [{ op: 'advance', to: 3 }])
  assert.match(invoke(old).toast, /已更新/)
  assert.equal(db.submissions(book, 'a').length, 0)
})

test('Go quote selection saves exactly the selected evidence in a new step before submission', (t) => {
  const { tap, db, book, text } = setup(
    t,
    (p) => [{ op: 'work.write', unit: 'u1', paragraphs: [p.passages[0].text] }],
    { work: 'main', unit: 'u1', quotes: [{ index: 0, row: 1, quote: '灯亮了' }] }
  )
  tap('核对候选引文')
  tap('灯亮了')
  assert.match(text(), /可见依据/)
  tap('选用此处')
  assert.match(tap('确认所选引文').toast, /第 2 步/)
  assert.equal(candidate(db, book, 'task', 2).project.works[0].units[0].result.uses[0].quote, '灯亮了')
  assert.equal(db.submissions(book, 'a').length, 0)
  tap('校验与送审')
  tap('准备送审')
  assert.match(tap('确认送审').toast, /已提交/)
  assert.equal(db.submissions(book, 'a').length, 1)
})

test('Go reaffirms unchanged prose after showing an internal motive edit, with no implicit canon write', (t) => {
  const { tap, text, db, book, p } = setup(t, (p) => [
    { ...p.beats[0], op: 'beat.put', intent: '坚持到最后一班船。', version: undefined }
  ])
  assert.doesNotMatch(text(), /准备送审/)
  tap('复核原稿依据')
  assert.match(text(), /坚持到最后一班船/)
  assert.match(tap('确认保留原稿').toast, /第 2 步/)
  assert.deepEqual(db.head(book).project.passages, p.passages)
  assert.deepEqual(candidate(db, book, 'task', 2).project.passages, p.passages)
  assert.equal(db.submissions(book, 'a').length, 0)
})
