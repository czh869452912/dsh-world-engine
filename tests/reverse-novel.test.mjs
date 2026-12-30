import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { blank } from '../dist/project/schema.js'
import { authorTools } from './world-tools-fixture.mjs'

// The host owns the text. The agent's interpretation, including a wrong first
// reading of the date, travels through the same five tools as in the author UI.
const chapters = [
  '一更，北闸落锁。二更水退，北闸重开。台上的岑只认河哨，哨声沿峡谷传一更。',
  '“四更前没人吹过河哨，北闸也从未开过。”守闸人说。五更，岑应着开闸的河哨，点亮了塔灯。',
  '日志末页粘在了一起。揭开薄纸，才见第三更的放哨记录。签名处是个指印。'
]
const version = 'sha256:' + createHash('sha256').update(chapters.join('\n')).digest('hex')
const cite = (n) => ({ source: '河哨', version, locator: 'L' + n, quote: chapters[n - 1] })
const opened = { kind: 'fact', key: '闸', at: 2, equals: '开' }
const heard = {
  id: 'heard',
  title: '四更结束前岑已得知闸开',
  condition: { kind: 'belief', actor: '岑', key: '闸', at: 4, equals: '开' }
}
const move = { op: 'event.patch', event: 'whistle', at: 3 }

test('reconstruct a short novel, test an off-stage explanation and revise it against an independent anchor', async (t) => {
  const { db, book, edit, read, query, simulate, submit } = authorTools(t, blank('河哨'))
  db.setWritingMode('author', 'analysis')
  const first = await edit(
    [
      { op: 'entity.put', kind: 'character', name: '岑' },
      { op: 'entity.put', kind: 'character', name: '守闸人' },
      { op: 'domain.set', key: '闸', values: ['开', '闭'] },
      { op: 'event.put', item: { id: 'close', at: 1, sets: { 闸: '闭' } } },
      { op: 'event.put', item: { id: 'open', at: 2, sets: { 闸: '开' } } },
      {
        op: 'event.put',
        item: {
          id: 'whistle',
          at: 4,
          needs: { 闸: '开' },
          messages: [{ to: '岑', via: '河哨', delay: 1, believes: { 闸: '开' } }]
        }
      },
      { op: 'event.put', item: { id: 'light', at: 5, actor: '岑', expects: { 闸: '开' } } },
      { op: 'advance', to: 5 },
      { op: 'anchor.put', item: { ...heard, strength: 'locked' } },
      {
        op: 'claim.put',
        id: 'river',
        text: '北闸二更开',
        status: 'observed',
        tags: ['明线'],
        at: 2,
        about: ['event:open'],
        supports: [cite(1)],
        test: opened
      },
      {
        op: 'claim.put',
        id: 'denial',
        text: '守闸人说闸没开',
        status: 'reported',
        tags: ['伏笔'],
        about: ['character:守闸人'],
        supports: [cite(2)],
        test: { ...opened, equals: '闭' }
      },
      {
        op: 'claim.put',
        id: 'sender',
        text: '守闸人亲自吹了河哨',
        status: 'hypothesis',
        tags: ['暗线'],
        about: ['event:whistle', 'character:守闸人'],
        supports: [{ ref: 'claim:denial' }],
        test: { kind: 'event', event: 'whistle', actor: '守闸人', before: 5 }
      }
    ],
    {
      objective: '拆解三章，核实河哨传递与亮灯时序',
      key: 'river',
      checks: [
        { kind: 'coverage', refs: ['event:light', 'claim:river', 'claim:denial', 'claim:log'] },
        { kind: 'history.assert', expected: heard }
      ],
      checkpoint: { stage: '拆解', done: ['第一章', '第二章'], next: '核第三章原文', open: ['谁吹了哨？'] }
    }
  )
  assert.equal(first.status, 'blocked')
  assert.equal(first.validation.results[1].actual, 'unknown')
  const { draft, checkpoint } = await read({ resume: true })
  assert.equal(checkpoint.next, '核第三章原文')
  const reports = await read({ draft, refs: ['claim:river', 'claim:denial'] })
  assert.deepEqual(reports.results[0].data.report.alternatives, ['denial'])
  assert.equal(reports.results[1].data.report.result.state, 'violated')
  const trial = await simulate({
    draft,
    rewind: 2,
    until: 5,
    shared: ['heard'],
    paths: [
      { id: '照口供' },
      { id: '日志', changes: [move] },
      { id: '猜测吹哨人', changes: [{ ...move, actor: '守闸人' }] }
    ]
  })
  assert.deepEqual(
    trial.paths.map((p) => p.taskChecks.items[1].actual),
    ['unknown', 'met', 'met']
  )
  assert.ok(trial.paths.every((p) => p.valid && !p.taskChecks.ok))
  assert.equal(trial.shared[0].allMet, false)
  const projected = await simulate({ draft, rewind: 2, until: 5, assumptions: [move] })
  assert.deepEqual(projected.taskChecks, trial.paths[1].taskChecks)
  assert.equal((await read({ draft, refs: ['action:whistle'] })).results[0].data.at, 4)
  assert.equal(db.head(book).project.actions.length, 0)
  const fixed = await edit(
    [
      move,
      {
        op: 'claim.put',
        id: 'log',
        status: 'observed',
        text: '三更放哨，日志无署名',
        about: ['event:whistle'],
        tags: ['暗线', '伏笔'],
        supports: [cite(3)]
      },
      {
        op: 'claim.patch',
        id: 'denial',
        changes: { status: 'refuted', counters: [{ ref: 'claim:log' }, { ref: 'claim:river' }] }
      }
    ],
    { draft, checkpoint: { stage: '复核', next: '核对签名', refs: ['claim:sender'] } }
  )
  assert.equal(fixed.status, 'validated')
  assert.equal((await simulate({ draft: fixed.draft, rewind: 2, until: 5 })).taskChecks.ok, true)
  const { batch } = await query({
    draft: fixed.draft,
    batch: [
      { type: 'fact', at: 1, fields: ['value'] },
      { type: 'fact', at: 2, fields: ['value'] },
      { actor: '岑', type: 'belief', at: 3 },
      { actor: '岑', type: 'belief', at: 4, fields: ['value'] },
      { type: 'claim', where: { tags: '暗线', status: 'hypothesis' } }
    ]
  })
  assert.deepEqual(
    batch.slice(0, 4).map((b) => b.results[0]?.data.value),
    ['闭', '开', undefined, '开']
  )
  assert.deepEqual(
    batch[4].results.map((r) => r.ref),
    ['claim:sender']
  )
  assert.doesNotMatch(JSON.stringify(batch.slice(2, 4)), /指印|守闸人|sender/)
  const ready = await submit(fixed.draft)
  assert.equal(ready.status, 'pending')
  assert.equal(db.head(book).project.actions.length, 0)
  const adopted = db.decide(ready.request, true)
  assert.equal(adopted.project.actions.find((a) => a.id === 'whistle').actor, undefined)
  assert.equal(adopted.project.claims.find((c) => c.id === 'sender').status, 'hypothesis')
  assert.equal((await query({ type: 'claim', since: 1 })).total, 4)
})
