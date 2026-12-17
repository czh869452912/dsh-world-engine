import { stops } from '../dist/studio/playback.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { projector, constellation } from '../dist/studio/orbits.js'
import { neighborhood } from '../dist/knowledge/neighborhood.js'

test('camera rotates in three dimensions and applies perspective with a finite depth', () => {
  const near = { x: 0.5, y: 0, z: 1 },
    far = { ...near, z: -1 }
  const project = projector(0, 0, 300)
  assert.ok(project(near).x > project(far).x)
  assert.ok(projector(Math.PI / 2, 0, 300)(near).x < 0)
  assert.ok(projector(0, 0.4, 300)(near).y > 0)
})
test('replay preserves existing positions and separates reported information from author-only edges', () => {
  const e = {
    name: '到达',
    track: '渡口',
    at: 1,
    event: {
      id: 'arrive',
      causes: [],
      informedBy: [],
      actor: '小满',
      status: 'success',
      sets: { '位置/小满': '堤岸' }
    }
  }
  const a = {
    name: '赴约',
    track: '渡口',
    at: 4,
    event: {
      id: 'date',
      actor: '小满',
      causes: ['arrive'],
      informedBy: ['arrive'],
      status: 'success',
      sets: {}
    }
  }
  const make = (rows) => constellation(rows, neighborhood(rows), { kind: 'event', entry: rows[0] })
  const first = make([e]),
    later = make([e, a])
  assert.deepEqual(first.active.point, later.active.point)
  assert.deepEqual(
    new Set(later.arcs.map((edge) => edge.kind)),
    new Set(['cause', 'message', 'person', 'place'])
  )
  const viewer = make([{ name: '到岸通知', at: 2, track: '消息' }])
  assert.equal(viewer.total, 1)
  assert.equal(viewer.arcs.length, 0)
})
test('a long history keeps its selected node visible with a bounded number of points and edges', () => {
  const rows = Array.from({ length: 10000 }, (_, i) => ({
    name: '事件' + i,
    track: '线' + (i % 24),
    at: i,
    relation: ['A', 'B', '同事']
  }))
  const model = constellation(rows, neighborhood(rows), { kind: 'event', entry: rows[0] })
  assert.ok(model.stars.includes(model.active))
  assert.ok(model.stars.length <= 96 && model.arcs.length <= 192)
  assert.equal(model.total, 10002)
})
test('replay skips idle periods and groups simultaneous changes inside the horizon', () => {
  assert.deepEqual(stops([7, 4, 7, 9, 5000], 10), [0, 4, 7, 9, 10])
  assert.deepEqual(stops([], 0), [0])
})
