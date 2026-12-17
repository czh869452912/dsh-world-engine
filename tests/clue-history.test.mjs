import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, evaluate } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'
import { promiseChanges } from '../dist/application/manuscript.js'
test('review exposes exact chapter evidence, omits invalid references, and notices evidence-only edits', () => {
  const p = blank('邮局')
  const first = applyBatch(
    p,
    [
      { op: 'chapter.append', id: 'c1', chapter: '第一章', at: 1, paragraphs: ['晚了一天。'] },
      { op: 'chapter.append', id: 'c2', chapter: '第二章', at: 2, paragraphs: ['缺了一个角。'] },
      {
        op: 'promise.put',
        item: {
          id: 'mail',
          question: '为何？',
          seed: { passage: 'c1-1', quote: '晚了一天' },
          evidence: [],
          earliest: 4,
          due: 8
        }
      }
    ],
    'v1'
  )
  const next = applyBatch(
    first.project,
    [
      {
        op: 'promise.put',
        item: { ...first.project.promises[0], evidence: [{ passage: 'c2-1', quote: '缺了一个角' }] }
      }
    ],
    'v2'
  )
  const [c] = promiseChanges(first, next)
  assert.equal(c.before, c.state)
  assert.equal(c.evidence[0].position, 2)
  assert.equal(c.evidence[0].chapter, '第二章')
  const revised = structuredClone(next.project)
  revised.passages[1].version = 'v3'
  const [invalid] = promiseChanges(next, evaluate(revised))
  assert.deepEqual(invalid.evidence, [])
  assert.equal(invalid.state, '待复核')
})
