import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyBatch, command, validate } from '../dist/application/operations.js'
import { blank, evaluate } from '../dist/project/schema.js'
import { graph } from '../dist/knowledge/graph.js'
import { network } from '../dist/knowledge/network.js'
import { query } from '../dist/knowledge/query.js'
import { removalPreview } from '../dist/project/removal.js'
import { defaults } from '../dist/plugins/index.js'
import { settingChanges } from '../dist/project/settingChanges.js'
import { deliveryChanges } from '../dist/project/deliveries.js'
import { frame, networkDiff } from '../src/client/network.js'

const remove = (type, id) => ({ op: 'remove', type, id })
const drop = (ref) => remove('entity', ref)
const edit = (p, ...changes) => applyBatch(p, command.array().parse(changes), 'rev')
const entity = (id, kind = 'character', name = id) => ({ kind, id, name })
const wrong = 'character:bad:1'
const right = 'character:b'
const group = 'faction:bad:1'
const relation = (id, from, to, event, ended) => ({
  id,
  from,
  to,
  ...(event && { event }),
  ...(ended && { ended }),
  label: '同门'
})
function story() {
  return {
    ...blank('白露'),
    horizon: 1,
    entities: [
      { ...entity('bad:1', 'character', '林舟'), aliases: ['小舟'] },
      entity('b', 'character', '林舟'),
      entity('bad:1', 'faction', '南渡'),
      { ...entity('c'), summary: '小舟的朋友。' }
    ],
    actions: [
      { id: 'now', at: 1 },
      { id: 'future', at: 2 }
    ],
    relations: [
      relation('initial', wrong, right),
      relation('end', wrong, right, 'now', true),
      relation('reverse', group, wrong, 'future'),
      relation('stay', right, group)
    ]
  }
}

test('removing a qualified entity prunes all incident records and mentions, without name or kind collisions', () => {
  const p = story()
  const before = evaluate(p)
  const preview = removalPreview(p, wrong, defaults)
  assert.deepEqual(preview.operation, drop(wrong))
  assert.equal(preview.blockers, 0)
  assert.equal(preview.relations, 3)
  const result = edit(p, preview.operation)
  assert.deepEqual(p, story())
  assert.deepEqual(
    result.project.relations.map((r) => r.id),
    ['stay']
  )
  const g = graph(result)
  for (const ref of [wrong, 'relation:initial', 'relation:end', 'relation:reverse']) {
    assert.equal(g.nodes.has(ref), false)
    assert.equal(g.links.has(ref), false)
  }
  assert.equal(g.nodes.get(right).title, '林舟')
  assert.equal(g.nodes.get(group).title, '南渡')
  assert.equal(query(result, { type: 'character', query: '林舟' }).results.length, 1)
  const net = network(result)
  assert.ok(net.records.every((r) => r.from !== wrong && r.to !== wrong))
  const delta = networkDiff(frame(net, 1), frame(network(before), 1))
  assert.deepEqual(
    delta.missing.map((n) => n.ref),
    [wrong]
  )
  assert.equal(delta.removed.length, 1)
  assert.deepEqual(
    settingChanges(p, result.project).map((r) => [r.change, r.id]),
    [wrong, 'relation:initial', 'relation:end', 'relation:reverse'].map((ref) => ['移除', ref])
  )
  assert.deepEqual(network(evaluate(JSON.parse(JSON.stringify(result.project)))), net)
  assert.throws(() => edit(p, drop('林舟')), /完整引用/)
  assert.throws(() => edit(p, drop('character:林舟')), /没有登记/)
  assert.throws(() => edit(p, drop(wrong), drop(wrong)), /没有登记/)
  assert.throws(() => edit(p, { ...drop(wrong), force: true }))
})

test('every entity kind can be corrected, including max length IDs and independent society definitions', () => {
  const id = '甲'.repeat(200)
  const kinds = ['character', 'location', 'object', 'faction', 'thread', 'lore']
  const p = { ...blank('资料'), entities: kinds.map((kind) => entity(id, kind)) }
  assert.deepEqual(edit(p, ...kinds.map((kind) => drop(kind + ':' + id))).project.entities, [])
  assert.throws(() => edit(story(), remove('faction', 'bad:1')), /不存在/)
  const v = edit(story(), {
    op: 'faction.put',
    item: {
      id: 'bad:1',
      purpose: '渡河',
      members: [
        { actor: 'bad:1', role: '船主' },
        { actor: 'b', role: '船工' }
      ]
    }
  })
  assert.throws(() => edit(v.project, drop(group)), /faction.put/)
  assert.throws(() => edit(v.project, drop(wrong)), /members.actor/)
  const after = edit(v.project, remove('faction', 'bad:1'), drop(group))
  assert.ok(!graph(after).nodes.has(group))
  assert.ok(graph(after).nodes.has(wrong))
})

test('a single erroneous relation is removable even before its event, without affecting its parties', () => {
  const p = story()
  const before = evaluate(p)
  assert.equal(graph(before).nodes.get('relation:reverse').state, 'inactive')
  assert.ok(!graph(before).links.has('relation:reverse'))
  assert.ok(!graph(before, 0).nodes.has('relation:reverse'))
  const result = edit(p, remove('relation', 'reverse'), remove('relation', 'end'))
  assert.equal(network(result).nodes.length, network(before).nodes.length)
  assert.ok(frame(network(result), 1, false).edges.size > frame(network(before), 1, false).edges.size)
  assert.equal(graph(edit(result.project, { op: 'advance', to: 2 })).nodes.has('relation:reverse'), false)
  assert.throws(() => edit(p, remove('relation', 'fake')), /不存在/)
})

test('a scene can be repaired atomically without deleting prose or resurrecting the actor from a shorthand edge', () => {
  const p = edit(story(), {
    op: 'chapter.append',
    id: 'c',
    chapter: '渡口',
    at: 3,
    actor: 'bad:1',
    relation: ['b', 'bad:1', '同行'],
    paragraphs: ['小舟已经离岸。'],
    detail: '天亮了。'
  }).project
  const preview = removalPreview(p, wrong, defaults)
  assert.equal(preview.blockers, 2)
  assert.throws(() => edit(p, drop(wrong)), /action:scene-c.*fragment.relation/)
  const patch = { op: 'event.patch', event: 'scene-c', actor: 'b', relation: null }
  const fixed = edit(p, drop(wrong), patch)
  assert.deepEqual(fixed.project.passages, p.passages)
  assert.equal(fixed.events.at(-1).fragment.detail, '天亮了。')
  assert.equal(fixed.events.at(-1).actor, 'b')
  assert.ok(!graph(fixed).nodes.has(wrong))
  assert.ok(!network(fixed).nodes.some((n) => n.ref === wrong))
  assert.deepEqual(edit(p, patch, drop(wrong)).project, fixed.project)
  assert.throws(
    () => edit(p, patch, drop(wrong), { op: 'event.put', item: { id: 'late', at: 99, actor: 'bad:1' } }),
    /action:late/
  )
  const implicit = edit(p, { op: 'event.patch', event: 'scene-c', actor: '未登记' })
  assert.equal(removalPreview(implicit.project, 'character:未登记', defaults).registered, false)
  assert.throws(() => edit(implicit.project, drop('character:未登记')), /派生节点/)
  const cleared = edit(implicit.project, { op: 'event.patch', event: 'scene-c', actor: null })
  assert.ok(!graph(cleared).nodes.has('character:未登记'))
})

test('message removal checks identity, reports the right recipient, preserves later evidence and protects an actual reply', () => {
  const item = {
    id: 'mail',
    at: 0,
    messages: [
      { to: 'bad:1', via: '信', memory: { note: '甲' } },
      { to: 'b', via: '信', memory: { note: '乙' } }
    ]
  }
  const reply = {
    id: 'reply',
    at: 1,
    actor: 'b',
    response: {
      source: 'mail',
      index: 1,
      via: '信',
      delivered: 0,
      reason: '回信'
    }
  }
  const before = edit(story(), { op: 'event.put', item }, { op: 'event.put', item: reply })
  const p = before.project
  const op = { op: 'message.remove', event: 'mail', index: 0, to: 'bad:1', via: '信' }
  assert.throws(() => edit(p, drop(wrong)), /messages\[0\].to/)
  assert.throws(() => edit(p, { ...op, via: '口述' }), /渠道/)
  assert.throws(() => edit(p, { ...op, index: 1, to: 'b' }), /action:reply/)
  const after = edit(p, op, drop(wrong))
  assert.deepEqual(
    deliveryChanges(before, after).map((m) => [m.state, m.actor, m.note]),
    [['移除', 'bad:1', '甲']]
  )
  assert.equal(after.events.find((e) => e.id === 'reply').response.index, 0)
  assert.equal(after.events.find((e) => e.id === 'reply').status, 'success')
  assert.equal(p.actions.find((a) => a.id === 'reply').response.index, 1)
})

test('removal scans dormant definitions, delayed memory, plans, plugins and author links before committing', () => {
  const p = edit(
    story(),
    { op: 'domain.set', key: '灯', values: [true, false] },
    {
      op: 'event.put',
      item: {
        id: 'mail',
        at: 1,
        messages: [
          {
            to: 'b',
            via: '信',
            delay: 5,
            memory: {
              note: '证词',
              trust: { person: 'bad:1', delta: 1 },
              attitude: { person: 'bad:1', aspects: { 评价: '好' } }
            }
          }
        ],
        onFailure: { messages: [{ to: 'bad:1', via: '铃' }] }
      }
    },
    { op: 'goal.put', item: { id: 'g', at: 8, until: 10, actor: 'bad:1', target: { 灯: true } } },
    {
      op: 'rule.put',
      item: { id: 'r', actor: 'b', trust: { person: 'bad:1', min: 0 }, needs: {}, sets: { 灯: true } }
    },
    { op: 'routine.put', item: { id: 'watch', at: 3, every: 2, actor: 'bad:1' } },
    {
      op: 'anchor.put',
      item: { id: 'a', title: '相遇', condition: { kind: 'event', before: 10, actor: 'bad:1' } }
    },
    { op: 'profile.put', item: { id: 'bad:1', values: {}, fears: {}, limits: [] } },
    { op: 'stock.put', item: { id: '灯芯', owner: 'bad:1' } },
    {
      op: 'asset.put',
      item: {
        mediaId: 'pic',
        name: '图',
        kind: 'image',
        target: '封面',
        uri: 'a',
        credit: '',
        links: [{ kind: 'person', id: 'bad:1' }]
      }
    }
  ).project
  const plan = removalPreview(p, wrong, defaults)
  assert.deepEqual(
    new Set(plan.references.filter((r) => r.field).map((r) => r.source)),
    new Set([
      'action:mail',
      'goal:g',
      'rule:r',
      'routine:watch',
      'anchor:a',
      'profile:bad:1',
      'stock:灯芯',
      'asset:pic@1'
    ])
  )
  assert.equal(plan.blockers, 10)
  assert.throws(() => edit(p, drop(wrong)), /仍有引用/)
  assert.throws(() => edit(p, remove('domain', '灯')), /Invalid value/)
  assert.throws(() => edit(p, remove('domain', 'toString')), /没有定义/)
})

test('position and domain correction removes the generated origin, and journeys protect actors and places', () => {
  const p = edit(
    { ...blank('行程'), entities: [entity('林'), entity('岸', 'location')] },
    { op: 'position.put', actor: '林', location: '岸' },
    { op: 'journey.put', item: { id: 'out', actor: '林', from: '岸', to: '岛', depart: 2, duration: 2 } },
    { op: 'domain.set', key: '天气', values: ['晴'] }
  ).project
  assert.throws(() => edit(p, drop('location:岸')), /journey:out/)
  assert.throws(() => edit(p, remove('position', '林')), /行程/)
  const v = edit(
    p,
    remove('journey', 'out'),
    remove('position', '林'),
    drop('location:岸'),
    drop('character:林'),
    remove('domain', '天气')
  )
  assert.deepEqual(v.project.domains, {})
  assert.deepEqual(v.events, [])
  assert.equal(graph(v).nodes.size, 0)
})

test('asset version and legacy promise removals preserve the identity of adjacent anonymous entries', () => {
  const v = edit(blank('卷'), { op: 'passage.write', id: 'p', chapter: '一', text: '雨。' })
  const q = {
    question: '谁？',
    seed: { passage: 'p', quote: '雨', version: 'rev' },
    evidence: [],
    earliest: 2,
    due: 4
  }
  const a = { name: '图', kind: 'image', uri: 'a', target: '封面', credit: '' }
  const p = {
    ...v.project,
    promises: [q, { ...q, question: '何时？' }],
    assets: [a, { ...a, name: '保留' }, { ...a, mediaId: 'x@2' }, { ...a, mediaId: 'x@2', revision: 2 }]
  }
  const after = edit(p, remove('asset', 'x@2@1'), remove('asset', '@0@1'), remove('promise', '@0'))
  assert.equal(after.project.assets.length, 2)
  assert.equal(graph(after).nodes.get('asset:@1@1').title, '保留')
  assert.equal(graph(after).nodes.get('promise:@1').title, '何时？')
  assert.equal(graph(after).nodes.get('asset:x@2@2').data.revision, 2)
  assert.throws(() => edit(p, remove('asset', 'x')), /素材版本/)
})

test('an actor with a profile stays searchable and can be unlinked without deleting a shared group or image', () => {
  const before = edit(
    story(),
    { op: 'profile.put', item: { id: 'bad:1', values: {}, fears: {}, limits: [] } },
    {
      op: 'faction.put',
      item: {
        id: 'bad:1',
        purpose: '渡河',
        members: [
          { actor: 'bad:1', role: '船主' },
          { actor: 'b', role: '水手' }
        ]
      }
    },
    {
      op: 'asset.put',
      item: {
        mediaId: 'stamp',
        name: '船印',
        kind: 'image',
        target: '合影',
        uri: 'pic',
        credit: '画师',
        links: [
          { kind: 'person', id: 'bad:1' },
          { kind: 'person', id: 'b' }
        ]
      }
    }
  )
  const found = query(before, { type: 'character', query: '小舟' }).results
  assert.equal(found[0].ref, wrong)
  assert.equal(found[0].matchedAlias, '小舟')
  assert.equal(found[1].ref, 'character:c')
  assert.equal(graph(before).nodes.get(wrong).title, '林舟')
  const preview = removalPreview(before.project, wrong, defaults)
  assert.equal(validate(before, [preview.check]).ok, false)
  const fixed = edit(
    before.project,
    { op: 'member.remove', actor: 'bad:1', faction: 'bad:1' },
    { op: 'asset.unlink', id: 'stamp@1', ref: wrong },
    remove('profile', 'bad:1'),
    preview.operation
  )
  assert.equal(validate(fixed, [preview.check]).ok, true)
  assert.deepEqual(fixed.project.assets[0].links, [{ kind: 'person', id: 'b' }])
  assert.equal(network(fixed).records.filter((e) => e.layer === '任职').length, 1)
  assert.ok(
    settingChanges(before.project, fixed.project).some((r) => r.type === '任职' && r.change === '移除')
  )
  assert.throws(() => edit(fixed.project, { op: 'member.remove', actor: 'b', faction: 'bad:1' }), /清空/)
  const future = edit(fixed.project, { op: 'event.put', item: { id: 'future2', actor: 'bad:1', at: 999 } })
  assert.equal(validate(future, [preview.check]).results[0].source, 'action:future2')
})

test('an unambiguous old thread alias, an origin and the event itself can be corrected independently', () => {
  const p = edit(
    story(),
    { op: 'entity.put', item: { ...entity('t', 'thread', '船队'), aliases: ['旧船队'] } },
    { op: 'thread.step', id: 'off', thread: '旧船队', origin: 'now', title: '离岸', detail: '灯亮了。' }
  ).project
  assert.throws(() => edit(p, drop('thread:t')), /action:off/)
  assert.throws(() => edit(p, { op: 'thread.detach', event: 'off', origin: 'future' }), /已变化/)
  const v = edit(
    p,
    { op: 'thread.detach', event: 'off', origin: 'now' },
    { op: 'event.patch', event: 'off', track: '归航' },
    drop('thread:t')
  )
  const action = v.project.actions.find((a) => a.id === 'off')
  assert.equal(action.fragment.origin, undefined)
  assert.equal(action.fragment.track, '归航')
  assert.equal(action.fragment.offstage, true)
  assert.equal(action.at, 1)
  assert.ok(!graph(v).nodes.has('thread:旧船队'))
  assert.ok(settingChanges(p, v.project).some((r) => r.type === '场景关联'))
})

test('removal preview paginates and a single blocked deletion rolls back every other change', () => {
  const p = story()
  for (let i = 0; i < 24; i++) p.actions.push({ id: 'future-' + i, at: i + 1, actor: 'bad:1' })
  const first = removalPreview(p, wrong, defaults)
  const second = removalPreview(p, wrong, defaults, first.nextOffset)
  assert.equal(first.nextOffset, 16)
  assert.equal(second.nextOffset, null)
  assert.equal(new Set([...first.references, ...second.references].map((r) => r.source)).size, 27)
  assert.throws(() => removalPreview(p, wrong, defaults, -1))
  assert.throws(() => edit(p, remove('relation', 'stay'), drop(right), drop(wrong)), /仍有引用/)
  assert.equal(p.relations.length, 4)
  assert.equal(p.entities.length, 4)
})

test('removing a future action is visible before it can have an outcome, and anchors protect domain definitions', () => {
  const p = story()
  const after = edit(p, remove('relation', 'reverse'), remove('event', 'future'))
  assert.ok(settingChanges(p, after.project).some((r) => r.id === 'action:future' && r.change === '移除'))
  const v = edit(
    p,
    { op: 'domain.set', key: '潮', values: ['涨'] },
    {
      op: 'anchor.put',
      item: { id: 'tide', title: '潮水', condition: { kind: 'fact', key: '潮', equals: '涨', at: 6 } }
    }
  )
  assert.throws(() => edit(v.project, remove('domain', '潮')), /anchor:tide/)
})
