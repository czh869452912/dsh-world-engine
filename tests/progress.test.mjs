import test from 'node:test'
import assert from 'node:assert/strict'
import { progress, progressKey, summarize, latestTurn } from '../src/client/progress.js'

function turnFixture() {
  const ctx = { state: progress.start(null, { event: { data: { turn: 4 }, time: 100 } }) }
  const turn = { status: 'open', data: new Map() }
  function add(type, data) {
    const event = { type, time: 123, data: { ...data, turn: 4 } }
    if (!progress.match(event)) return
    ctx.state = progress.update(ctx, { event })
    turn.data.set(progressKey, progress.buildLocationData(ctx, 'turn').value)
  }
  const call = (name, id, args) => add('tool/call', { name, callId: id, arguments: JSON.stringify(args) })
  const done = (id, value, isError = false) =>
    add('tool/result', {
      message: { source: { callId: id }, isError, content: [{ type: 'text', text: JSON.stringify(value) }] }
    })
  return { turn, call, done }
}

test('world progress pairs parallel calls and records sanitized retries exactly once', () => {
  const { turn, call, done } = turnFixture()
  call('shell', 'other', {})
  done('other', {})
  call('world_read', 'a', { actor: '林澈' })
  call('world_edit', 'b', { changes: [{ op: 'chapter.append', paragraphs: ['private writing'] }] })
  done('b', 'Invalid value for private writing', true)
  done('a', { mind: {}, horizon: 3, observations: [{ secret: 'private writing' }] })
  assert.equal(summarize(turn).heading, '等待修正')
  call('world_edit', 'c', { draft: 'private writing' })
  assert.equal(summarize(turn).heading, '修订草稿')
  done('c', { status: 'validated', writing: { revised: 2 }, changes: { from: 1, to: 3, totalEvents: 2 } })
  done('c', { status: 'blocked' })
  const run = summarize(turn)
  assert.equal(run.steps.length, 3)
  assert.equal(run.steps[0].actor, '林澈')
  assert.equal(run.steps[1].state, 'error')
  assert.match(run.steps[2].detail, /改写 2 段.*T1 → T3/)
  assert.doesNotMatch(JSON.stringify(run), /private writing/)
  assert.equal(
    latestTurn({
      views: new Map([['chat', { timeline: { turnOrder: [3, 4], turns: new Map([[4, turn]]) } }]])
    }),
    turn
  )
})

test('only a genuine submission shows sent status, with interrupt and clipped payloads handled', () => {
  const { turn, call, done } = turnFixture()
  call('world_submit', 's')
  done('s', null)
  assert.equal(summarize(turn).waiting, false)
  call('world_submit', 's2')
  done('s2', { status: 'pending' })
  assert.equal(summarize(turn).waiting, true)
  turn.end = { time: 405, data: { reason: { kind: 'completed' } } }
  assert.equal(summarize(turn).heading, '送审完成')
  turn.end.data.reason.kind = 'cancelled'
  assert.equal(summarize(turn).heading, '本轮已停止')
  assert.equal(latestTurn(undefined), undefined)
})

test('a saved draft stays visible during follow-up research and speculative time never overwrites its clock', () => {
  const { turn, call, done } = turnFixture()
  const receipt = {
    status: 'validated',
    objective: '创作草稿',
    writing: { chapters: ['第三章'], added: 3, ending: { text: 'private excerpt' } },
    changes: {
      from: 5,
      to: 8,
      paragraphTimes: [
        { at: 6, from: 8, to: 8 },
        { at: 7, from: 9, to: 9 },
        { at: 8, from: 10, to: 10 }
      ],
      scenes: [{ event: 'a', detail: 'private excerpt', check: 8 }]
    }
  }
  call('world_edit', 'save', {})
  done('save', receipt)
  for (let i = 0; i < 7; i++) {
    call('world_read', 'r' + i, { passage: 'x', draft: 'quote' })
    done('r' + i, { passage: { chapter: '第三章', text: 'private excerpt' }, horizon: 7 })
  }
  call('world_simulate', 'future', {})
  done('future', { until: 20, timeline: [{}] })
  const run = summarize(turn)
  assert.equal(run.marker.label, '第三章')
  assert.match(run.marker.totals, /T5 → T8.*场景摘要/)
  assert.deepEqual(
    run.marker.moments.map((m) => m.at),
    [6, 7, 8]
  )
  assert.equal(run.heading, '草稿已校验')
  assert.doesNotMatch(JSON.stringify(run), /private excerpt/)
  assert.equal(run.steps[1].title, '核对原文')
  assert.match(run.steps[1].detail, /第三章 · T7/)
  call('world_submit', 'fail')
  done('fail', '改稿必须更新段落版本 c1-4', true)
  assert.equal(summarize(turn).steps.at(-1).detail, '段落版本需要更新')
  call('world_submit', 'again')
  done('again', { ...receipt, status: 'pending' })
  call('world_read', 'final', {})
  done('final', { horizon: 5 })
  assert.equal(summarize(turn).waiting, true)
  assert.equal(summarize(turn).handled.has('fail'), true)
  assert.equal(summarize(turn).marker.stage, '已送审')
})

test('silent deliveries are visible without exposing private contents or mixing trial and forecast times', () => {
  const { turn, call, done } = turnFixture()
  const check = (id, result) => {
    call('world_simulate', id, {})
    done(id, result)
    return summarize(turn).steps.at(-1).detail
  }
  const m = { at: 14, actor: '林澈', note: 'secret receipt' }
  assert.equal(check('trial', { timeline: [], until: 14, arrivals: [m] }), '试演至 T14 · 1 条消息送达')
  assert.equal(
    check('forecast', { until: 30, at: 14, events: [], deliveries: [m], arrivals: [m] }),
    '下一次变化在 T14 · 1 条消息送达'
  )
  assert.equal(check('quiet', { until: 13, at: null, events: [], deliveries: [] }), '截至 T13 · 没有新变化')
  assert.equal(
    check('many', { until: 30, timeline: [{}], remainingEvents: 4, arrivals: [m], remainingArrivals: 2 }),
    '试演至 T30 · 5 个事件 · 3 条消息送达'
  )
  call('world_edit', 'written')
  done('written', {
    status: 'validated',
    changes: { from: 10, to: 12, totalMail: 1, mail: [{ ...m, state: '在途' }] }
  })
  assert.deepEqual(summarize(turn).marker.mail, [{ at: 14, actor: '林澈', state: '在途' }])
  assert.doesNotMatch(JSON.stringify(summarize(turn)), /secret receipt/)
})
