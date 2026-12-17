import test from 'node:test'
import assert from 'node:assert/strict'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { blank, evaluate } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'
import { editTask, submit, candidate } from '../dist/application/tasks.js'
import { query } from '../dist/knowledge/query.js'
import { dispatch } from '../dist/dsh/remote.js'
import { mind } from '@czh869452912/dsh-world-engine/engine'

test('school comedy: an unscripted reply stays a proposal and changes only the intended perspective', async () => {
  const app = await openWorld(':memory:')
  try {
    const { db } = app
    const { book } = dispatch(db, { session: 'c', action: { op: 'create', name: '背面', sample: 'campus' } })
    const task = editTask(db, book, {
      task: '接话',
      objective: '写小满听完语音后的反应',
      step: 0,
      base: 1,
      operations: [
        {
          op: 'event.put',
          item: {
            id: 'ask-back',
            actor: '小满',
            at: 5,
            expects: { 邀约对象: '小满' },
            fragment: { title: '借橡皮', track: '纸条', detail: '小满假装借橡皮，想拿回纸条。' },
            messages: [
              {
                to: '小满',
                via: '自言自语',
                memory: {
                  note: '先去借块橡皮。',
                  attitude: { person: '林澈', aspects: { 心愿: '悄悄拿回纸条' } }
                }
              }
            ]
          }
        },
        { op: 'advance', to: 5 },
        {
          op: 'passage.write',
          id: 'next',
          event: 'ask-back',
          chapter: '背面',
          text: '“橡皮借我一下。”她说。夏禾低头看了眼小满手里的两块橡皮。'
        }
      ],
      checks: [
        { kind: 'attitude', actor: '小满', person: '林澈', aspect: '心愿', equals: '悄悄拿回纸条' },
        { kind: 'event', id: 'ask-back' }
      ]
    })
    assert.equal(task.status, 'validated')
    const draft = candidate(db, book, '接话')
    assert.equal(query(draft, { type: 'gap' }).results.length, 0)
    assert.ok(draft.events.at(-1).informedBy.includes('clarify'))
    assert.doesNotMatch(JSON.stringify(mind(draft, '林澈')), /拿回纸条/)
    const sent = submit(db, book, '接话', 1)
    assert.equal(db.head(book).through, 3)
    db.decide(sent.request, true)
    assert.equal(db.head(book).through, 5)
  } finally {
    await app.close()
  }
})
test('cultivation: a realm and obligations use project vocabulary and no economic simulation', () => {
  const p = blank('问山')
  p.domains = { 境界: ['筑基', '金丹'] }
  p.horizon = 1
  p.actions = [
    {
      id: '破境',
      actor: '闻溪',
      at: 1,
      sets: { 境界: '金丹' },
      messages: [
        {
          to: '闻溪',
          via: '内观',
          believes: { 境界: '金丹' },
          memory: {
            note: '师兄替我护法',
            attitude: { person: '师兄', aspects: { 因果债: '护法之恩', 师承: '同门' } }
          }
        }
      ]
    }
  ]
  const v = evaluate(p)
  assert.equal(mind(v, '闻溪').relations[0].value, '护法之恩')
  assert.equal(query(v, { type: 'deal' }).results.length, 0)
})
test('mystery: a false alibi can disagree with the world before the reader is shown the evidence', () => {
  const p = blank('停钟')
  p.horizon = 2
  p.domains = { 案发地: ['塔楼', '车站'] }
  p.actions = [
    { id: 'truth', at: 1, sets: { 案发地: '塔楼' } },
    { id: 'alibi', at: 2, messages: [{ to: '探长', via: '证言', believes: { 案发地: '车站' } }] }
  ]
  p.passages = [{ id: 'statement', event: 'alibi', version: '1', text: '他说是车站。', reveals: ['alibi'] }]
  const v = evaluate(p)
  assert.deepEqual(v.review.disclosed, ['alibi'])
  assert.doesNotMatch(JSON.stringify(mind(v, '探长')), /塔楼/)
  assert.equal(query(v, { type: 'gap' }).results.length, 1)
})
test('fantasy: a faction can be added to a light project without activating diplomacy', () => {
  const p = blank('星火')
  const v = applyBatch(
    p,
    [
      {
        op: 'faction.put',
        item: { id: '北境议会', purpose: '守住山口', members: [{ actor: '岚', role: '信使' }] }
      }
    ],
    'v'
  )
  assert.equal(query(v, { type: 'faction' }).results[0].title, '北境议会')
  assert.deepEqual(Object.keys(v.project.extensions), ['society'])
  assert.equal(p.extensions, undefined)
})
