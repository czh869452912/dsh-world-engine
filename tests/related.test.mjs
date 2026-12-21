import test from 'node:test'
import assert from 'node:assert/strict'
import { blank } from '../dist/project/schema.js'
import { Library } from '../dist/project/store.js'
import { registerCompact } from '../dist/dsh/compact.js'
import { relatedLimit } from '../dist/knowledge/related.js'
import { describeCall, outcome } from '../src/client/progress.js'

const hero = 'character:lin',
  guild = 'faction:port',
  lamp = 'object:lamp',
  north = 'location:n',
  south = 'location:s'
const track = 'thread:search'
const entity = (ref, name) => ({ kind: ref.split(':')[0], id: ref.split(':')[1], name })
const base = () => ({
  ...blank('航海'),
  entities: [
    entity(hero, '林岚'),
    entity(guild, '灯塔局'),
    entity(lamp, '雾灯'),
    entity(north, '北岸'),
    entity(south, '南岸'),
    entity(track, '找人')
  ]
})
function kit(count = 20) {
  const p = base()
  p.relations = []
  for (let i = 0; i < count; i++) {
    p.entities.push({
      kind: 'object',
      id: 'item' + i,
      name: '器具' + i,
      profile: {
        类别: '装备',
        用途: '用途' + i,
        使用限制: i === 19 ? '仅涨潮可用' : '每天一次',
        耐久: i,
        损坏: false
      }
    })
    p.relations.push({ id: 'r' + i, from: hero, to: 'object:item' + i, label: '携带' })
  }
  p.actions = [
    { id: 'offload', actor: 'lin', at: 1, fragment: { track: '正文', title: '卸货', detail: '卸下一件行李' } }
  ]
  p.horizon = 1
  p.relations.push({
    id: 'r-end',
    from: hero,
    to: 'object:item0',
    label: '携带',
    ended: true,
    event: 'offload'
  })
  return p
}
function bind(t, project) {
  const db = new Library(':memory:')
  t.after(() => db.close())
  db.createBound('s', project)
  const book = db.bound('s')
  const tools = new Map()
  registerCompact({ tools: { register: (tool) => tools.set(tool.name, tool) } }, db, () => book, true)
  const invoke = async (name, args = {}) =>
    JSON.parse(await tools.get(name).execute(args, { name, agent: { session: { id: 's' } }, callId: name }))
  return { db, book, invoke, read: (args) => invoke('world_read', args) }
}
test('one compact author read returns all 20 items, their limitations, and the current list after unloading', async (t) => {
  const { read, invoke } = bind(t, kit())
  const opts = {
    related: [hero],
    direction: 'out',
    kind: 'object',
    fields: ['用途', '使用限制', '损坏', '耐久'],
    labels: ['携带']
  }
  const all = await read({ ...opts, at: 0 })
  assert.equal(all.total, 20)
  assert.equal(describeCall('world_read', opts), '核对生效关系')
  assert.equal(outcome('world_read', {}, all).detail, 'T0 · 20 条生效关系')
  assert.equal(all.nextOffset, null)
  assert.equal(all.entities.length, 20)
  assert.equal(all.relations[19].id, 'r19')
  assert.deepEqual(all.entities.at(-1).profile, {
    用途: '用途19',
    使用限制: '仅涨潮可用',
    耐久: 19,
    损坏: false
  })
  assert.equal(all.entities[0].profile.耐久, 0)
  const now = await read(opts)
  assert.equal(now.total, 19)
  assert.ok(!now.entities.some((e) => e.ref === 'object:item0'))
  assert.equal((await read({ ...opts, direction: 'in' })).total, 0)
  assert.equal((await read({ ...opts, query: '涨潮' })).total, 1)
  assert.equal(
    (await invoke('world_query', { from: hero, type: 'object', depth: 2, limit: 20 })).results.length,
    20,
    'history is still searchable'
  )
  assert.equal((await read({ related: ['object:item0'], at: 0, kind: 'character' })).entities[0].ref, hero)
})
test('batch multiple anchors, deduplicate shared cards, distinguish clues, and avoid leaking author data into actor reads', async (t) => {
  const p = base()
  p.entities.push({ kind: 'lore', id: 'rain', name: '风雨律', summary: '北岸可以借阅雾灯说明。' })
  p.relations = [
    { id: 'shared1', from: hero, to: lamp, label: '借用' },
    { id: 'shared2', from: guild, to: lamp, label: '制作' }
  ]
  const { read } = bind(t, p)
  const common = await read({ related: [hero, guild], kind: 'object' })
  assert.equal(common.entities.length, 1)
  assert.equal(common.relations.length, 2)
  assert.equal((await read({ related: [lamp], kind: 'lore' })).total, 0)
  const hints = await read({ related: [lamp], mentions: true })
  assert.equal(hints.total, 1)
  assert.equal(outcome('world_read', {}, hints).detail, 'T0 · 1 对待核实提及')
  assert.match(hints.warning, /未确认/)
  assert.equal(hints.relations[0].layer, '提及')
  assert.match(hints.relations[0].excerpt, /北岸/)
  const loose = await read({ unlinked: true })
  assert.equal(loose.total, 4)
  assert.equal(loose.withMentions, 2)
  assert.deepEqual(
    (await read({ unlinked: true, kind: 'location' })).entities.map((e) => e.mentions),
    [1, 0]
  )
  assert.doesNotMatch(JSON.stringify(await read({ actor: 'lin', at: 0 })), /风雨律|雾灯|借用/)
  for (const extra of [
    { actor: 'lin' },
    { selected: true },
    { mode: 'reader', request: 'x', cut: 0, at: 0 },
    { refs: [hero] },
    { removal: hero },
    { threads: true }
  ]) {
    await assert.rejects(read({ related: [lamp], ...extra }), /仅供作者/)
  }
  await assert.rejects(read({ related: ['object:missing'] }), /没有对象/)
  await assert.rejects(read({ related: [lamp], at: 1 }), /超出/)
})
test('a draft can change a link without altering the accepted view and stale base requests fail', async (t) => {
  const { read, invoke } = bind(t, base())
  const { draft } = await invoke('world_edit', {
    base: 1,
    changes: [{ op: 'relation.put', item: { from: hero, to: lamp, id: 'borrow', label: '借用' } }]
  })
  const direct = { related: [hero], kind: 'object' }
  assert.equal((await read(direct)).total, 0)
  const result = await read({ ...direct, draft })
  assert.equal(result.draft, draft)
  assert.equal(result.relations[0].id, 'borrow')
  await assert.rejects(read({ ...direct, base: 2 }), /正史已更新/)
  await assert.rejects(read({ ...direct, draft: 'foreign@1' }), /本线没有/)
})
test('bounded entity pages keep whole references with no missing or repeated relationships', async (t) => {
  const p = kit(116)
  for (const e of p.entities)
    if (e.kind === 'object' && e.profile) {
      e.profile.用途 = '潮🌧'.repeat(200)
      e.profile.限制 = '时限'.repeat(120)
    }
  const { read } = bind(t, p)
  const seen = []
  let offset = 0
  do {
    const page = await read({ related: [hero], kind: 'object', limit: 40, offset })
    assert.ok(JSON.stringify(page).length <= relatedLimit)
    assert.ok(page.relations.length > 0)
    assert.ok(page.entities.every((e) => e.shortened.includes('用途') && e.profile.用途.isWellFormed()))
    seen.push(...page.relations.map((r) => r.id))
    assert.equal(page.nextOffset, seen.length < 115 ? seen.length : null)
    offset = page.nextOffset
  } while (offset !== null)
  assert.equal(seen.length, 115)
  assert.equal(new Set(seen).size, 115)
})
