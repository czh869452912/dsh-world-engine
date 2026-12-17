import test from 'node:test'
import assert from 'node:assert/strict'
import { neighborhood } from '../dist/knowledge/neighborhood.js'
import { campus } from '../dist/sample/campus.js'
import { tide } from '../dist/sample/tide.js'
import { evaluate } from '../dist/project/schema.js'
import { openWorld } from '@czh869452912/dsh-world-engine/services'
import { observe } from '@czh869452912/dsh-world-engine/engine'

const project = (v) =>
  v.events.map((event) => ({
    event,
    name: event.id,
    at: event.at,
    track: event.fragment?.track,
    relation: event.fragment?.relation
  }))
test('the observer traces sources and people without treating adjacent events as causes', () => {
  const p = campus('纸条')
  const entries = project(evaluate(p))
  const index = neighborhood(entries)
  const pass = entries.find((v) => v.name === 'pass')
  const sources = index.explore({ kind: 'event', entry: pass })
  assert.ok(sources.some((l) => l.caption === '消息来源' && l.target.entry.name === 'fold'))
  assert.ok(index.explore({ kind: 'person', name: '小满' }).some((l) => l.target.name === '夏禾'))
  assert.equal(index.sites.size, 0)
  const early = neighborhood(entries.filter((v) => v.at < 3))
  assert.ok(!early.explore({ kind: 'person', name: '小满' }).some((l) => l.target.entry?.name === 'pass'))
})
test('journey occupants depend on successful departures and arrivals at the selected time', async () => {
  const app = await openWorld(':memory:')
  try {
    const p = tide('渡口', app.db.registry)
    const entries = project(evaluate({ ...p, horizon: 6 }, app.db.registry))
    const at = (t) => neighborhood(entries.filter((v) => v.at <= t))
    assert.equal(at(0).here.get('叶舟'), '南渡口')
    assert.equal(at(3).here.get('叶舟'), '在途')
    assert.ok(!at(3).sites.has('雾灯塔'))
    assert.equal(at(5).here.get('叶舟'), '雾灯塔')
    assert.ok(
      at(5)
        .explore({ kind: 'place', name: '雾灯塔' })
        .some((l) => l.target.name === '叶舟')
    )
    assert.ok(
      !at(5)
        .explore({ kind: 'place', name: '南渡口' })
        .some((l) => l.target.name === '叶舟')
    )
  } finally {
    await app.close()
  }
})
test('a viewer only gets the people and locations in received fragments', () => {
  const v = evaluate(campus('文化祭'))
  const obs = observe(v, '林澈', 3).map((o) => ({
    name: o.via,
    relation: o.fragment?.relation,
    positions: o.beliefs
  }))
  const index = neighborhood(obs)
  assert.equal(index.people.has('夏禾'), false)
  assert.equal(index.sites.size, 0)
  assert.ok(index.explore({ kind: 'event', entry: obs[0] }).every((l) => !l.target.entry?.event))
})
test('conflicting simultaneous reports leave a character location uncertain', () => {
  const index = neighborhood(
    ['港口', '山顶'].map((name) => ({ at: 1, name, positions: { '位置/甲': name } }))
  )
  assert.equal(index.here.has('甲'), false)
  for (const name of index.sites.keys())
    assert.equal(
      index.explore({ kind: 'place', name }).some((l) => l.caption === '当前在场'),
      false
    )
})
