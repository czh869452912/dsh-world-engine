import { checkedTask } from './preflight-fixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { query } from '../dist/knowledge/query.js'
import { authorBrief } from '../dist/application/brief.js'
import { blank } from '../dist/project/model.js'
import { Library } from '../dist/project/store.js'
import { editTask, candidate, submit } from '../dist/application/tasks.js'
import { applyBatch } from '../dist/application/operations.js'
import { readScene } from '../dist/dsh/scene.js'
import { authorContext } from '../dist/services/context.js'
const write = (i) => ({
  op: 'passage.write',
  id: 'p' + i,
  chapter: '章' + i,
  text: '第' + i + '段，绳结' + i + '。'
})
const seed = {
  op: 'promise.put',
  item: {
    id: 'knot',
    question: '谁打的结',
    earliest: 29,
    due: 30,
    seed: { passage: 'p1', quote: '绳结1' },
    evidence: [null]
  }
}
const payoff = { op: 'promise.payoff', id: 'knot', passage: 'p30', quote: '绳结30' }
test('thirty chapters retain original anchors and recheck a revised seed', () => {
  const db = new Library(':memory:')
  try {
    let p = blank('海')
    for (let i = 1; i <= 30; i++) {
      const ops = [{ op: 'advance', to: i }, write(i)]
      if (i === 1) ops.push(seed)
      if (i === 20)
        ops.push({
          op: 'promise.put',
          item: { ...seed.item, evidence: [{ passage: 'p20', quote: '绳结20' }] }
        })
      if (i === 29) {
        const scene = JSON.parse(readScene(db, 'book', undefined, {}))
        assert.equal(scene.promises[0].id, 'knot')
        assert.deepEqual(scene.promises[0].seed, { passage: 'p1', quote: '绳结1', truncated: false })
        const pov = JSON.parse(readScene(db, 'book', undefined, { actor: '旁观者' }))
        assert.doesNotMatch(JSON.stringify(pov), /绳结1/)
        assert.equal(scene.passages.length, 4)
        assert.match(authorContext(db, db.head('book')).text, /knot/)
      }
      if (i === 30) ops.push(payoff)
      p = applyBatch(p, ops, 'v' + i).project
      db.decide(db.propose('book', i - 1, '第' + i + '章', p).request, true)
    }
    const saved = db.head('book')
    assert.equal(saved.review.promises[0].state, '已回收')
    const q = p.promises[0]
    assert.deepEqual([q.seed.version, q.evidence[0].version, q.payoff.version], ['v1', 'v20', 'v30'])
    const edited = applyBatch(p, [{ ...write(1), text: '绳结1改写。' }], 'new')
    assert.equal(edited.review.promises[0].state, '待复核')
    assert.throws(() => applyBatch(edited.project, [payoff], 'v31'), /过期/)
    assert.deepEqual(db.head('book'), saved)
  } finally {
    db.close()
  }
})
test('refuse missing evidence, premature payoff and invented quotes', () => {
  const p = applyBatch(blank('海'), [write(1), seed], 'v1').project
  assert.throws(() => applyBatch(p, [{ ...payoff, passage: 'p1', quote: '绳结1' }], 'v2'), /最早/)
  assert.throws(() => applyBatch(p, [write(30), { ...payoff, quote: '虚构' }], 'v2'), /未匹配/)
  p.promises[0].earliest = 2
  assert.throws(() => applyBatch(p, [write(30), payoff], 'v2'), /补齐/)
})

const chapter = {
  op: 'chapter.append',
  id: 'c2',
  chapter: '第二章',
  at: 3,
  paragraphs: ['门没锁。', '她认出了父亲留下的绳结。', '雨停了。']
}
const clue = { ...seed, item: { ...seed.item, earliest: 2, due: 3, evidence: [] } }
const resolve = { op: 'promise.payoff', id: 'knot', quote: '父亲留下的绳结' }
const chapterBase = () => applyBatch(blank('海'), [{ op: 'advance', to: 2 }, write(1), clue], 'v1').project

test('a chapter shares a single scene with uniquely citable paragraphs', () => {
  const before = chapterBase()
  const next = applyBatch(before, [chapter, resolve], 'v2')
  assert.equal(next.through, 3)
  assert.equal(next.events.length, 2)
  assert.deepEqual(
    next.project.passages.slice(1).map((p) => [p.id, p.event, p.text]),
    chapter.paragraphs.map((t, i) => ['c2-' + (i + 1), 'scene-c2', t])
  )
  assert.equal(next.review.promises[0].state, '已回收')
  assert.deepEqual(next.project.promises[0].payoff, { passage: 'c2-2', quote: resolve.quote, version: 'v2' })
  assert.throws(() => applyBatch(next.project, [chapter], 'v3'), /场景/)
  assert.throws(
    () => applyBatch(before, [{ ...write(2), id: 'c2-2', event: 'scene-p1' }, chapter], 'v2'),
    /段落 c2-2/
  )
  assert.throws(() => applyBatch(before, [chapter, { ...resolve, quote: '绳结1' }], 'v2'), /未匹配/)
  assert.throws(
    () =>
      applyBatch(
        before,
        [
          { ...chapter, paragraphs: ['雨', '雨'] },
          { ...resolve, quote: '雨' }
        ],
        'v2'
      ),
    /多段/
  )
  assert.throws(() => applyBatch(before, [{ ...chapter, paragraphs: [' '] }], 'v2'))
  assert.equal(before.passages.length, 1)
})

test('append protection spans rejected revisions but permits new writing and intentional rewrites in a separate task', () => {
  const db = new Library(':memory:')
  try {
    const base = chapterBase()
    const book = 'book'
    db.decide(db.propose(book, 0, '原文', base).request, true)
    const save = (step, ...operations) =>
      editTask(db, book, { task: 'a', base: 1, step, operations, ...(!step && { objective: '继续' }) }, true)
    assert.throws(() => save(0, { ...chapter, at: 2 }), /已有时段/)
    assert.throws(() => save(0, chapter, { op: 'event.put', item: { id: 'past', at: 1 } }), /已有时段/)
    assert.throws(() => save(0, chapter, { op: 'remove', type: 'promise', id: 'knot' }), /原伏笔/)
    assert.equal(db.task(book, 'a'), undefined)
    const first = save(0, chapter, resolve)
    assert.ok(first.preserveHistory)
    assert.equal(first.writing.added, 3)
    assert.equal(first.writing.revised, 0)
    assert.equal(first.writing.promises[0].before, '已埋设')
    assert.equal(first.writing.promises[0].seed.quote, '绳结1')
    assert.equal(first.writing.promises[0].payoff.quote, resolve.quote)
    assert.equal(first.writing.ending.id, 'c2-3')
    assert.equal(first.historyChange, undefined)
    db.decide(submit(db, book, 'a', 1, undefined, checkedTask(db, book, 'a', 1)).request, false, '换个结尾')
    assert.throws(() => save(1, { ...write(1), text: '偷换原段' }), /原段/)
    assert.throws(() => save(1, { op: 'remove', type: 'event', id: 'scene-p1' }), /已有时段/)
    assert.equal(db.task(book, 'a').step, 1)
    const second = save(1, { op: 'passage.write', id: 'c2-3', chapter: '第二章', text: '雨下大了。' })
    assert.equal(second.status, 'validated')
    const next = candidate(db, book, 'a')
    assert.deepEqual(next.project.passages[0], base.passages[0])
    assert.equal(next.project.passages.at(-1).text, '雨下大了。')
    assert.equal(next.review.promises[0].state, '已回收')
    assert.equal(db.head(book).project.passages.length, 1)
    const rewrite = editTask(
      db,
      book,
      { task: 'b', step: 0, objective: '改写开篇', base: 1, operations: [{ ...write(1), text: '改写' }] },
      true
    )
    assert.equal(rewrite.step, 1)
    assert.equal(rewrite.writing.revised, 1)
    assert.equal(rewrite.writing.promises[0].state, '待复核')
    assert.equal(rewrite.writing.promises[0].seed, undefined)
  } finally {
    db.close()
  }
})

test('a chapter carries its actors, relationship and delayed memory into the next author read', () => {
  const db = new Library(':memory:')
  try {
    const book = 'book'
    const first = applyBatch(
      blank('海'),
      [
        { op: 'entity.put', item: { kind: 'character', id: 'zhou', name: '周宁', summary: '末班车司机' } },
        {
          ...chapter,
          actor: 'zhou',
          detail: '周宁把车票交给老赵',
          track: '末班车',
          relation: ['zhou', 'zhao', '交接'],
          messages: [{ to: 'zhao', via: '票根', delay: 2, memory: { note: '水印印反了' } }],
          paragraphs: ['周宁递出一张车票。', '老赵没抬头。']
        }
      ],
      '1'
    )
    db.decide(db.propose(book, 0, '开篇', first.project).request, true)
    const brief = JSON.parse(authorBrief(db, db.head(book)))
    assert.equal(brief.entities[0].name, '周宁')
    assert.equal(brief.events[0].detail, '周宁把车票交给老赵')
    assert.deepEqual(brief.events[0].relation, ['zhou', 'zhao', '交接'])
    assert.deepEqual(brief.scheduled, [{ source: 'scene-c2', to: 'zhao', delivered: 5, via: '票根' }])
    assert.doesNotMatch(JSON.stringify(brief), /水印/)
    assert.equal(query(first, { from: 'character:zhou', to: 'passage:c2-2', depth: 2 }).results.length, 1)
    assert.equal(
      query(first, { from: 'character:zhou', to: 'character:zhao' }).results[0].path[0].kind,
      '交接'
    )
    db.decide(db.propose(book, 1, '晚班', { ...first.project, horizon: 5 }).request, true)
    const noted = JSON.parse(authorBrief(db, db.head(book)))
    assert.equal(noted.people[0].note, '水印印反了')
    assert.doesNotMatch(readScene(db, book, undefined, { actor: 'zhou' }), /水印/)
  } finally {
    db.close()
  }
})
