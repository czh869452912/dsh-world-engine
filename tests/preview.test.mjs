import {SessionDataService} from '@deepseek-ai/dsh-session-data'
import SessionProjection from '@deepseek-ai/dsh-session-projection'
import { preview } from '../dist/sample/harbor.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import Tools from '@deepseek-ai/dsh-tools'
import * as Native from '@deepseek-ai/dsh-tool-registry-native'
import * as plugin from '../dist/dsh/index.js'
import { harbor } from '../dist/sample/baseline.js'
import { simulate } from '../dist/engine/world.js'

test('the port changes a hidden action, discovery and payoff', () => {
  assert.deepEqual(preview(1, true, true), preview(1, false, true))
  assert.deepEqual([1,2,3,4].map(day => preview(day,true,true).clues[0].state),
    ['已埋设','已埋设','可回收','已回收'])
  assert.equal(preview(4,false,true).clues[0].state,'待跟进')
  assert.deepEqual(preview(3,true,true).events.find(e => e.id === 'letter').causes,['light','hide'])
  assert.equal(preview(4,false,true).events.some(e => e.id === 'hide'),false)
})

test('stable replay, causality and no secret references across all 16 projections', () => {
  for (const closed of [true,false]) for (const author of [true,false]) for (const day of [1,2,3,4]) {
    const state = preview(day,closed,author)
    assert.deepEqual(state,preview(day,closed,author))
    const seen = new Set()
    for (const e of state.events) {
      assert.ok(e.at <= day && !seen.has(e.id))
      assert.ok(e.causes.every(c => seen.has(c)))
      seen.add(e.id)
    }
    if (!author) assert.doesNotMatch(JSON.stringify(state), /密信|托信|parcel|hide|offshore|sail/)
  }
})

test('no progress without prerequisites and no duplicate or dangling ids', () => {
  const s = harbor(true)
  s.actions.find(a => a.id === 'boat').when = 'never'
  assert.ok(!simulate(s,4).some(a => a.id === 'match'))
  s.actions.push(s.actions[0])
  assert.throws(() => simulate(s,4), /identity/)
  s.actions.pop()
  s.actions[0].requires.push('missing')
  assert.throws(() => simulate(s,4), /reference/)
})

test('official DSH native executor invokes a read-only tool and disposes it', async () => {
  const ctx = new Context()
  try {
    await ctx.plugin(SessionDataService)
    await ctx.plugin(SessionProjection)
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(Tools)
    await ctx.plugin(Native)
    const fiber = await ctx.plugin(plugin)
    const name = 'world_harbor_preview'
    const invoke = async (day) => {
      const batch = await ctx.tools.execute({
        calls: [{ type: 'tool-call', name, id:'test', arguments:JSON.stringify({day,closed:true}) }],
        signal:new AbortController().signal
      })
      return batch.results[0].result
    }
    const result = await invoke(3)
    assert.equal(result.isError,false,JSON.stringify(result))
    assert.deepEqual(JSON.parse(result.value),JSON.parse(JSON.stringify(preview(3,true,false))))
    assert.equal((await invoke(7)).isError,true)
    await fiber.dispose()
    assert.equal(ctx.tools.get(name),undefined)
  } finally { await ctx.fiber.dispose() }
})
