import test from 'node:test'
import assert from 'node:assert/strict'
import { Library } from '../dist/project/store.js'
import { authorBrief, briefLimit } from '../dist/application/brief.js'
import { blank } from '../dist/project/model.js'
import { campus } from '../dist/sample/campus.js'
import { readScene } from '../dist/dsh/scene.js'
import { dispatch } from '../dist/dsh/remote.js'
import { editTask, submit } from '../dist/application/tasks.js'
import { applyBatch } from '../dist/application/operations.js'

test('a chapter brief distinguishes truth, mistaken belief, transit, and the source of the next correction', () => {
  const db = new Library(':memory:')
  try {
    const p = campus('文化祭')
    p.actions.find((a) => a.id === 'clarify').messages[0].memory.note = '未来提醒'
    db.createBound('author', p)
    const book = db.bound('author')
    const read = () => JSON.parse(authorBrief(db, db.head(book)))
    const v1 = read()
    assert.equal(v1.facts.find((f) => f.key === '邀约对象').value, '小满')
    assert.equal(v1.people.find((a) => a.actor === '小满').beliefs[0].value, '夏禾')
    assert.deepEqual(v1.scheduled, [{ to: '小满', via: '夏禾的语音', delivered: 4, source: 'clarify' }])
    assert.doesNotMatch(JSON.stringify(v1), /未来提醒/)
    assert.doesNotMatch(readScene(db, book, 'author', { actor: '林澈' }), /暗恋|scheduled|未来提醒/)
    db.decide(db.propose(book, 1, '语音送达', { ...p, horizon: 4 }).request, true)
    const v2 = read()
    assert.equal(v2.scheduled, undefined)
    const me = v2.people.find((a) => a.actor === '小满')
    assert.equal(me.note, '未来提醒')
    assert.deepEqual(me.beliefs[0], { key: '邀约对象', value: '小满', source: 'clarify' })
    assert.deepEqual(v2, read())
  } finally {
    db.close()
  }
})

test('clip large scenes without splitting a quote or displacing an older, due clue', () => {
  const p = blank('长篇')
  p.actions = [{ id: 'event', at: 0 }]
  for (let i = 0; i < 180; i++) {
    p.passages.push({
      id: 'p' + i,
      chapter: '章' + i,
      text: '雪' + '🌧'.repeat(2100) + '原句' + i,
      event: 'event',
      reveals: [],
      version: '1'
    })
    p.promises.push({
      id: 'q' + i,
      question: '问题' + i,
      seed: { passage: 'p' + i, quote: '原句' + i, version: '1' },
      evidence: [],
      earliest: 181,
      due: i === 92 ? 181 : 500
    })
  }
  const db = new Library(':memory:')
  try {
    db.createBound('s', p)
    const book = db.bound('s')
    const json = authorBrief(db, db.head(book))
    const brief = JSON.parse(json)
    assert.ok(json.length <= briefLimit)
    assert.equal(brief.promises[0].id, 'q92')
    assert.equal(brief.promises[0].seed.quote, '原句92')
    assert.ok(brief.omitted.promises >= 174)
    assert.equal(brief.omitted.passages + brief.passages.length, 180)
    assert.equal(brief.passages.at(-1).excerpt, 'tail')
    assert.ok(brief.passages.at(-1).text.endsWith('原句179'))
    assert.equal(brief.passages.at(-1).text.isWellFormed(), true)
    const full = JSON.parse(readScene(db, book, 's', { passage: 'p179' }))
    assert.equal(full.passages.at(-1).text, p.passages.at(-1).text)
    const edited = applyBatch(p, [{ op: 'passage.write', id: 'p92', chapter: '改稿', text: '雪' }], '2')
    db.decide(db.propose(book, 1, '改稿', edited.project).request, true)
    const after = JSON.parse(authorBrief(db, db.head(book)))
    assert.equal(after.promises[0].state, '待复核')
    assert.equal(after.promises[0].seed, undefined)
  } finally {
    db.close()
  }
})

test('a rejected draft can be found after a fresh conversation without publishing any draft prose', () => {
  const db = new Library(':memory:')
  try {
    const { book } = dispatch(db, { session: 's', action: { op: 'create', name: '港口', sample: true } })
    const report = editTask(
      db,
      book,
      {
        task: 'try',
        step: 0,
        base: 1,
        objective: '修订',
        operations: [{ op: 'passage.write', id: 'new', text: '未定稿', chapter: '夜' }]
      },
      true
    )
    db.decide(submit(db, book, report.task, report.step).request, false, '改成三短一长')
    db.bind('second', book)
    const data = authorBrief(db, db.head(book))
    assert.doesNotMatch(data, /未定稿/)
    const brief = JSON.parse(data)
    assert.equal(brief.drafts[0].feedback, '改成三短一长')
    assert.equal(brief.drafts[0].status, 'rejected')
    assert.ok(brief.goals.some((g) => g.id === '封存港簿'))
    assert.equal(brief.base, 1)
  } finally {
    db.close()
  }
})

test('reopen a validated draft from a new session and submit it once without granting approval', () => {
  const db = new Library(':memory:')
  try {
    const { book } = dispatch(db, { session: 's', action: { op: 'create', name: '港口', sample: true } })
    const send = (op, task = 'work', step = 1) =>
      dispatch(db, { session: 'reopened', action: { op, book, task, step } })
    const prepare = (task, step = 0, checks) =>
      editTask(
        db,
        book,
        {
          task,
          step,
          base: 1,
          ...(!step && { objective: '继续', checks }),
          operations: [{ op: 'passage.write', id: 'next', chapter: '潮汐', text: '下一段' + step }]
        },
        true
      )
    const first = prepare('work')
    assert.equal(first.passageChanges, undefined)
    assert.throws(() => send('taskSubmit'))
    db.bind('reopened', book)
    assert.equal(send('task').passageChanges[0].after.text, '下一段0')
    prepare('work', 1)
    assert.throws(() => send('taskSubmit'), /最新/)
    prepare('blocked', 0, [{ kind: 'passage', id: 'next', contains: '没有' }])
    assert.throws(() => send('taskSubmit', 'blocked'), /通过/)
    prepare('other')
    const ticket = send('taskSubmit', 'work', 2)
    assert.deepEqual(ticket, send('taskSubmit', 'work', 2))
    assert.equal(db.list().filter((r) => r.status === 'pending').length, 1)
    assert.equal(db.head(book).base, 0)
    db.decide(ticket.request, true)
    assert.throws(() => send('taskSubmit', 'other'), /最新/)
    assert.equal(db.head(book).project.passages.at(-1).text, '下一段1')
  } finally {
    db.close()
  }
})
