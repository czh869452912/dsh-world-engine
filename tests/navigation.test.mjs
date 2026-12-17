import test from 'node:test'
import assert from 'node:assert/strict'
import { destinations, sectionOf, sections, tabs } from '../src/client/navigation.js'
import { neighborhoods, groupLayout, connection } from '../src/client/clusters.js'

const items = (lines, panels = []) =>
  destinations({ lines, panels }).flatMap(([, rows]) => rows.map(([id]) => id))
test('workbench destinations are unique, grouped and enabled by available history', () => {
  const empty = items([])
  for (const [parent] of sections) {
    assert.ok(empty.includes(parent))
    for (const [tab] of tabs[parent]) {
      assert.ok(empty.includes(tab))
      assert.equal(sectionOf(tab), parent)
    }
  }
  assert.ok(!empty.includes('desk'))
  const v1 = { versions: [{}] }
  const one = items([v1])
  for (const action of ['desk', 'fork', 'sketch']) assert.ok(one.includes(action))
  assert.ok(!one.includes('compare'))
  const many = items([{ versions: [{}, {}] }])
  assert.ok(many.includes('compare'))
  assert.ok(!many.includes('meeting'))
  const all = items([v1, v1])
  for (const action of ['parallel', 'meeting', 'compare']) assert.ok(all.includes(action))
  assert.equal(new Set(all).size, all.length)
})
test('domain panels only add populated, unassigned destinations', () => {
  const ids = items(
    [],
    [
      { id: 'threads', title: '暗线', placement: 'timeline', rows: [{}] },
      { id: 'context', placement: 'diagnostics', rows: [{}] },
      { id: 'empty', placement: 'catalog', rows: [] },
      { id: 'atlas', placement: 'catalog', rows: [{}] }
    ]
  )
  assert.ok(ids.includes('threads') && ids.includes('context'))
  assert.ok(!ids.includes('empty'))
  assert.equal(ids.filter((i) => i === 'atlas').length, 1)
  assert.equal(sectionOf('context', 'diagnostics'), 'review')
  assert.equal(sectionOf('threads', 'timeline'), 'atlas')
})
test('sector layouts keep shared and unconnected people separate and avoid crossing a third label', () => {
  const groups = ['faction:a', 'faction:b', 'faction:c']
  const people = Array.from({ length: 22 }, (_, i) => 'character:' + i)
  const nodes = [...groups, ...people].map((ref) => ({ ref }))
  const edges = people.slice(0, 19).map((from, i) => ({ from, to: groups[i % 3] }))
  edges.push({ from: groups[1], to: people[0], hint: true })
  const sectors = neighborhoods(nodes, edges)
  assert.equal(sectors.regions.length, 3)
  assert.deepEqual(
    sectors.other.map((n) => n.ref),
    [people[0], ...people.slice(-3)]
  )
  for (const compact of [true, false]) {
    const field = groupLayout(sectors, compact)
    assert.equal(field.nodes.size, nodes.length)
    for (const a of field.nodes.values()) {
      assert.ok(a.x >= 48 && a.x <= field.w - 48 && a.y >= 16 && a.y <= field.h - 16)
      for (const b of field.nodes.values())
        if (a !== b) assert.ok(Math.abs(a.x - b.x) >= 96 || Math.abs(a.y - b.y) >= 32)
    }
    const [first, , last] = sectors.other.map((n) => field.nodes.get(n.ref))
    assert.notEqual(connection(field, first, last).y, first.y)
  }
  assert.equal(neighborhoods(nodes, []), null)
})
