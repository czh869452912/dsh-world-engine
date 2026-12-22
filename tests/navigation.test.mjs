import test from 'node:test'
import assert from 'node:assert/strict'
import {
  destinations,
  findDestinations,
  landingPage,
  parentTab,
  routeTitle,
  sectionOf,
  sections,
  tabs
} from '../src/client/navigation.js'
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
      { id: 'compare', placement: 'attention', rows: [{}] },
      { id: 'empty', placement: 'catalog', rows: [] },
      { id: 'atlas', placement: 'catalog', rows: [{}] }
    ]
  )
  assert.ok(ids.includes('threads') && ids.includes('context'))
  assert.ok(!ids.includes('empty'))
  assert.ok(!ids.includes('compare'))
  assert.equal(ids.filter((i) => i === 'atlas').length, 1)
  assert.equal(sectionOf('context', 'diagnostics'), 'review')
  assert.equal(sectionOf('threads', 'timeline'), 'atlas')
})
test('workbench sections, secondary pages and return labels use the same hierarchy', () => {
  for (const [section] of sections) {
    assert.equal(landingPage(section, 1), section)
    assert.equal(landingPage(section, 0), section === 'atlas' ? 'network' : section)
    for (const [tab] of tabs[section]) assert.equal(parentTab(tab), tab)
  }
  assert.equal(parentTab('people'), 'catalog')
  assert.equal(parentTab('context', 'diagnostics'), 'history')
  assert.equal(parentTab('notices', 'attention'), 'timeline')
  assert.equal(parentTab('routines', 'timeline'), 'timeline')
  assert.equal(parentTab('props', 'catalog'), 'catalog')
  assert.equal(routeTitle(null, []), '')
  assert.equal(routeTitle({ id: 'catalog', object: 'character:a', memory: { title: '林禾' } }, []), '林禾')
  assert.equal(routeTitle({ id: 'review', object: 'request' }, []), '稿件详情')
  assert.equal(routeTitle({ id: 'network', memory: { wide: true } }, []), '关系沙盘')
  assert.equal(routeTitle({ id: 'topic' }, [{ id: 'topic', title: '踪迹' }]), '踪迹')
})
test('the index opens explicit titles and aliases before matches in descriptions or group names', () => {
  const groups = destinations({
    lines: [{ versions: [{}] }],
    panels: [
      { id: 'secrets', title: '暗线', placement: 'attention', rows: [{}] },
      { id: 'context', title: 'Agent 状态', placement: 'diagnostics', rows: [{}] }
    ]
  })
  const first = (term) => findDestinations(groups, term)[0]?.[1][0][0]
  assert.equal(first(' 暗线 '), 'threads')
  assert.equal(first('人物视角'), 'people')
  assert.equal(first('故事轨迹'), 'timeline')
  assert.equal(first('类型框图'), 'network')
  assert.equal(first('关系沙盘'), 'network')
  assert.equal(first('实体档案'), 'catalog')
  assert.equal(first('版本记录'), 'history')
  assert.equal(first('世界线'), 'desk')
  assert.equal(first('agent'), 'context')
  assert.equal(first('跨线相遇'), undefined)
  assert.deepEqual(findDestinations(groups, '不存在'), [])
  assert.equal(findDestinations(groups, '   '), groups)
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
