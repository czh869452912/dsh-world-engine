import { checked } from './preflight-fixture.mjs'
import { scriptedScene } from '../scripts/fixture-scene.mjs'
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
    { refs: [hero], actor: 'lin' },
    { removal: hero },
    { threads: true }
  ]) {
    await assert.rejects(read({ related: [lamp], ...extra }), /仅供作者/)
  }
  await assert.rejects(read({ related: ['object:missing'] }), /没有对象/)
  await assert.rejects(read({ related: [lamp], at: 1 }), /超出/)
})
test('read records, effective relations and typed graph neighbors on one author snapshot', async (t) => {
  const { read, invoke } = bind(t, kit(4))
  const refs = [hero]
  const pair = await read({ refs, related: [hero], limit: 1 })
  assert.equal(pair.results[0].data.name, '林岚')
  assert.equal(pair.total, 3)
  assert.equal(pair.nextOffset, 1)
  assert.equal(pair.connections, undefined)
  const opts = { refs, include: ['related', 'event'], limit: 1 }
  const joined = await read(opts)
  assert.deepEqual(joined.relations, pair.relations)
  assert.deepEqual(joined.results[0].neighbors.results.map((n) => n.ref), ['event:offload'])
  assert.equal(joined.results[0].neighbors.total, 1)
  const before = await read({ ...opts, at: 0, revision: 1 })
  assert.equal(before.revision, 1)
  assert.equal(before.total, 4)
  assert.equal(before.results[0].neighbors.total, 0)
  const next = await read({ ...opts, offset: joined.nextOffset })
  assert.notEqual(next.relations[0].id, joined.relations[0].id)
  const { draft } = await invoke('world_edit', {
    changes: [
      { op: 'entity.patch', ref: hero, name: '林星' },
      { op: 'relation.put', from: hero, to: lamp, label: '修复' }
    ]
  })
  const changed = await read({ ...opts, draft, labels: ['修复'] })
  assert.equal(changed.results[0].data.name, '林星')
  assert.equal(changed.entities[0].ref, lamp)
  assert.equal(changed.draft, draft)
  assert.equal((await read({ ...opts, labels: ['修复'] })).total, 0)
  for (const extra of [
    { actor: 'lin' }, { request: 'r' }, { mode: 'reader' }, { unlinked: true },
    { revision: 1, draft }, { base: 2 }, { line: 'elsewhere' }
  ]) await assert.rejects(read({ ...opts, ...extra }))
  await assert.rejects(read({ refs, actor: 'lin', include: ['event'] }))
  await assert.rejects(read({ include: ['event'] }))
  await assert.rejects(read({ refs, include: [] }))
  await assert.rejects(read({ refs, include: ['related'], related: [lamp] }))
  await assert.rejects(read({ refs, related: [hero], edgeOffset: -1 }))
})
test('a single profile field selects from both the dossier and its current contacts', async (t) => {
  const project = kit(3)
  const profile = { 性别: '待定', 身份: '领航员', 用途: '照明', 损坏: false, 耐久: 0, '项目.状态': '有效' }
  project.entities.find((e) => e.id === 'lin').profile = profile
  const { read } = bind(t, project)
  for (const prefix of ['', 'profile.']) {
    const fields = ['用途', '损坏', '耐久'].map((k) => prefix + k)
    const result = await read({ refs: [hero], include: ['related'], fields, kind: 'object' })
    assert.deepEqual(result.results[0].data, {
      [fields[0]]: '照明',
      [fields[1]]: false,
      [fields[2]]: 0
    })
    assert.equal(result.entities.length, 2)
    assert.ok(result.entities.every((e) => e.profile.损坏 === false && e.profile.用途.startsWith('用途')))
  }
  const direct = await read({ refs: [hero], fields: ['name', 'profile.项目.状态', '项目.状态', 'toString'] })
  assert.deepEqual(direct.results[0].data, { name: '林岚', 'profile.项目.状态': '有效', '项目.状态': '有效' })
})

test('suggested retries retain the original perspective, snapshot and single spelling of related', async (t) => {
  const { read, book, invoke } = bind(t, kit(4))
  const { draft } = await invoke('world_edit', {
    changes: [{ op: 'relation.put', from: hero, to: lamp, label: '秘密借用' }]
  })
  const recover = async (params) => {
    let next
    await assert.rejects(read(params), (e) => {
      const info = JSON.parse(e.message.split('\n').at(-1))
      assert.equal(info.code, 'incompatible_read')
      next = info.read
      return true
    })
    return { next, result: await read(next) }
  }
  const scoped = { line: book, base: 1, draft, at: 0 }
  const combined = { ...scoped, refs: [hero], include: ['related', 'event'] }
  const retry = await recover({ ...combined, selected: true })
  assert.deepEqual(retry.next, combined)
  assert.deepEqual(retry.result, await read(combined))
  for (const params of [
    combined,
    { ...combined, include: ['event'] },
    { ...scoped, related: [hero] },
    { ...scoped, script: true }
  ]) {
    const { next, result } = await recover({ ...params, actor: 'lin' })
    assert.deepEqual(next, { ...scoped, actor: 'lin' })
    assert.doesNotMatch(JSON.stringify(result), /秘密借用|器具/)
  }
  const reader = await recover({ ...combined, mode: 'reader', request: 'older', cut: 1 })
  assert.deepEqual(reader.next, { capabilities: ['world_read'] })
  assert.equal(reader.result[0].id, 'world_read')
})

test('typed neighbors use the same ordering and continuation guards as a query', async (t) => {
  const project = kit(9)
  project.actions.push(...Array.from({ length: 7 }, (_, i) => ({ id: 'act' + i, actor: 'lin', at: i + 2 })))
  project.horizon = 8
  const { read, invoke, book } = bind(t, project)
  const { draft } = await invoke('world_edit', {
    changes: [{ op: 'entity.patch', ref: hero, name: '林星' }]
  })
  for (const scope of [{ draft }, { revision: 1 }]) {
    const { results } = await read({ ...scope, refs: [hero], include: ['event'] })
    const { neighbors } = results[0]
    const { nextQuery } = neighbors
    assert.equal(nextQuery.line, book)
    assert.equal(nextQuery.base, 1)
    assert.equal(nextQuery.draft, scope.draft)
    assert.equal(nextQuery.revision, scope.revision)
    assert.equal(nextQuery.offset, 4)
    const rest = await invoke('world_query', { ...nextQuery, limit: 20 })
    const all = await invoke('world_query', { ...nextQuery, limit: 20, offset: 0 })
    assert.deepEqual([...neighbors.results, ...rest.results], all.results)
  }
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

test('recent scene context contains a bounded count index while evidence requests do not block drafts', async (t) => {
  const { read, invoke } = bind(t, kit())
  const brief = await read()
  const near = brief.connections.find((r) => r.ref === hero)
  assert.equal(near.counts.object, 19)
  assert.equal(near.sample.length, 2)
  assert.ok(near.sample.every((r) => r.ref !== 'object:item0' && r.label === '携带'))
  const save = await invoke('world_edit', {
    changes: [
      { op: 'entity.patch', ref: lamp, summary: '这盏灯从北岸运来。' },
      { op: 'entity.put', item: entity('lore:weather', '雾期') }
    ]
  })
  assert.equal(save.status, 'validated')
  assert.equal(save.changes.unlinked.total, 1)
  assert.deepEqual(save.changes.unlinked.refs, [lamp])
  const evidence = await read({ draft: save.draft, related: [lamp], mentions: true })
  assert.equal(evidence.relations[0].to, north)
  assert.equal((await read({ draft: save.draft, related: [lamp] })).total, 0)
  assert.equal((await invoke('world_submit', { draft: save.draft })).status, 'pending')
  assert.equal((await read({ related: [lamp], mentions: true })).total, 0)
})
test('direct dossier and passage reads carry small time-bound previews only on the author path', async (t) => {
  const p = kit()
  p.relations.pop()
  p.actions = []
  p.horizon = 0
  const { read, invoke, db, book } = bind(t, p)
  const findHero = (payload) => payload.connections.find((c) => c.ref === hero)
  assert.equal(findHero(await read()).counts.object, 20, 'setup can use recently authored links')
  const all = await read({ refs: [hero, hero, 'object:item0', 'object:item1'] })
  assert.equal(all.connections.length, 3)
  assert.equal(findHero(all).counts.object, 20)
  assert.equal(findHero(all).sample.length, 1)
  assert.ok(JSON.stringify(all.connections).length <= 640)
  assert.equal((await read({ refs: [hero], fields: ['profile'] })).connections, undefined)
  assert.equal((await read({ refs: [hero], offset: 1 })).connections, undefined)
  const scene = (id, at) =>
    scriptedScene({
      id,
      at,
      actor: 'lin',
      paragraphs: [at === 1 ? '船离岸了。' : '他把工具交给水手。']
    })
  const { draft } = await invoke('world_edit', {
    changes: [
      ...scene('dawn', 1),
      ...scene('late', 2).slice(0, 2),
      {
        op: 'relation.put',
        item: {
          from: hero,
          to: 'object:item0',
          label: '携带',
          ended: true,
          event: 'scene-late',
          id: 'give'
        }
      },
      scene('late', 2).at(-1)
    ]
  })
  assert.equal(findHero(await read({ draft, passage: 'dawn-1' })).counts.object, 20)
  assert.equal(findHero(await read({ draft, passage: 'late-1' })).counts.object, 19)
  assert.equal(findHero(await read({ draft, refs: [hero], at: 1 })).counts.object, 20)
  assert.equal(findHero(await read({ draft, refs: [hero] })).counts.object, 19)
  const result = await invoke('world_submit', await checked(invoke, draft))
  assert.equal(result.status, 'pending', JSON.stringify(result))
  db.decide(result.request, true)
  assert.equal(db.head(book).through, 2)
  assert.equal(findHero(await read({ passage: 'dawn-1' })).counts.object, 20)
  assert.equal(findHero(await read({ passage: 'late-1' })).counts.object, 19)
  const actor = await read({ passage: 'dawn-1', actor: 'lin' })
  assert.doesNotMatch(JSON.stringify(actor), /connections|携带|object:item/)
})
test('a read-only simulation returns effective hypothetical holdings and a failed handoff cannot move stock', async (t) => {
  const p = base()
  const key = '持有/lamp'
  p.domains = { [key]: ['lin', guild], 许可: [true, false] }
  p.actions = [{ id: 'start', at: 0, sets: { [key]: 'lin', 许可: false } }]
  const { db, book, invoke, read } = bind(t, p)
  const original = db.head(book).request
  const projection = async (allow) =>
    invoke('world_simulate', {
      until: 1,
      related: [hero, guild],
      kind: 'object',
      assumptions: [
        { op: 'event.put', item: { id: 'transfer', at: 1, needs: { 许可: allow }, sets: { [key]: guild } } }
      ]
    })
  const failure = await projection(true),
    success = await projection(false)
  assert.equal(failure.projection.relations[0].from, hero)
  assert.equal(success.projection.relations[0].from, guild)
  assert.equal(success.projection.relations[0].event, 'transfer')
  assert.equal(success.projection.hypothetical, true)
  assert.equal(success.projection.at, 1)
  assert.equal((await read({ related: [hero] })).relations[0].from, hero)
  assert.equal(db.head(book).request, original)
  assert.equal(db.tasks(book).length, 0)
  await assert.rejects(invoke('world_simulate', { until: 1, related: [hero], paths: [] }), /分开试演/)
})
test('a manual holding that conflicts with a transfer remains auditable with the current owner and evidence', async (t) => {
  const p = base()
  const key = '持有/lamp'
  p.relations = [{ id: 'old', from: hero, to: lamp, label: '持有' }]
  p.domains = { [key]: ['lin', guild, 'lost'] }
  p.actions = [
    { id: 'start', at: 0, sets: { [key]: 'lin' } },
    { id: 'move', at: 1, sets: { [key]: guild } },
    { id: 'drop', at: 2, sets: { [key]: 'lost' } }
  ]
  p.horizon = 2
  const { read } = bind(t, p)
  const original = await read({ related: [lamp], at: 0 })
  assert.equal(original.focus[0].holder, 'lin')
  assert.equal(original.warning, undefined)
  assert.equal(original.entities.length, 1)
  const transfer = await read({ related: [lamp], at: 1 })
  assert.equal(transfer.focus[0].holder, guild)
  assert.equal(transfer.mismatches, 1)
  assert.match(transfer.warning, /verify/)
  assert.deepEqual(transfer.relations.find((r) => r.id === 'old').verify, {
    fact: key,
    value: guild,
    at: 1,
    event: 'move'
  })
  assert.equal(transfer.relations.find((r) => r.layer === '持有').verify, undefined)
  const pack = await read({ related: [hero], kind: 'object', direction: 'out', labels: ['持有'] })
  assert.equal(pack.relations[0].verify.value, 'lost')
  assert.equal((await read({ related: [lamp] })).focus[0].holder, 'lost')
  assert.equal((await read({ related: [lamp], at: 0 })).warning, undefined)
})
test('a recorded location is flagged during travel without changing an earlier snapshot or other labels', async (t) => {
  const p = base()
  p.relations = [
    { id: 'site', from: hero, to: north, label: '位于' },
    { id: 'work', from: hero, to: south, label: '工作' }
  ]
  const { read, invoke } = bind(t, p)
  const { draft } = await invoke('world_edit', {
    changes: [
      { op: 'position.put', actor: 'lin', location: 'n' },
      { op: 'journey.put', item: { id: 'leg', actor: 'lin', from: 'n', to: 's', depart: 1, duration: 2 } },
      { op: 'advance', to: 3 }
    ]
  })
  const opts = { related: [hero], draft, kind: 'location' }
  const check = async (at) => (await read({ ...opts, at })).relations.filter((r) => r.verify)
  assert.deepEqual(await check(0), [])
  const moving = await check(2)
  assert.equal(moving.length, 1)
  assert.equal(moving[0].verify.value, '在途')
  assert.equal((await check(3))[0].verify.value, 's')
  assert.equal((await read({ related: [hero] })).mismatches, undefined)
})
test('when a registered character is in transit the previous location is absent from current contacts', async (t) => {
  const { read, invoke } = bind(t, base())
  const { draft } = await invoke('world_edit', {
    changes: [
      { op: 'position.put', actor: 'lin', location: 'n' },
      { op: 'journey.put', item: { id: 'leg', actor: 'lin', from: 'n', to: 's', depart: 1, duration: 2 } },
      { op: 'advance', to: 3 }
    ]
  })
  const now = await read({ draft, at: 2, related: [hero], kind: 'location' })
  assert.equal(now.focus[0].position, '在途')
  assert.equal(now.total, 0)
  const next = await read({ draft, at: 3, related: [hero], kind: 'location' })
  assert.equal(next.relations[0].to, south)
})

test('a batch creates, changes and ends 20 independent links atomically while retaining history and drafts', async (t) => {
  const p = kit()
  p.relations = []
  const { read, invoke, db, book } = bind(t, p)
  const to = p.entities.filter((e) => e.id.startsWith('item')).map((e) => 'object:' + e.id)
  const pack = { op: 'relation.batch', id: 'bag', from: hero, to, label: '携带' }
  const saved = await invoke('world_edit', { changes: [pack] })
  const readPack = (draft, at = 1) => read({ ...(draft && { draft }), at, related: [hero], kind: 'object' })
  const full = await readPack(saved.draft)
  assert.equal(full.total, 20)
  assert.equal(full.relations.at(-1).id, 'bag#20')
  assert.equal((await readPack(undefined)).total, 0)
  const save = (...changes) => invoke('world_edit', { draft: saved.draft, changes })
  await assert.rejects(save(pack), /编号已用/)
  await assert.rejects(save({ ...pack, id: 'double', to: [lamp, lamp] }), /目标不可重复/)
  await assert.rejects(save({ ...pack, id: 'bad', to: [lamp, to[0]] }), /与当时的关系不符/)
  await assert.rejects(save({ ...pack, id: 'bad', to: [...to, 'object:unknown'] }), /已有实体/)
  await assert.rejects(
    save({ ...pack, id: 'bad', event: 'offload', ended: true, label: '收存' }),
    /当时的关系不符/
  )
  assert.equal(db.tasks(book)[0].step, 1)
  const changed = await save(
    { ...pack, id: 'store', to: to.slice(0, 10), label: '收存', event: 'offload', replaces: '携带' },
    { ...pack, id: 'hand', to: to.slice(10), event: 'offload', ended: true }
  )
  assert.equal((await readPack(changed.draft, 0)).total, 20)
  const now = await readPack(changed.draft)
  assert.equal(now.total, 10)
  assert.ok(now.relations.every((r) => r.label === '收存' && r.event === 'offload'))
  assert.equal((await readPack(saved.draft)).total, 20)
  assert.equal((await read({ draft: changed.draft, removal: to[0] })).relations, 2)
})
test('failed and future events cannot silently establish grouped relations', async (t) => {
  const p = base()
  p.domains = { 许可: [true, false] }
  p.actions = [
    { id: 'failed', actor: 'lin', at: 1, needs: { 许可: true } },
    { id: 'later', actor: 'lin', at: 2 }
  ]
  p.horizon = 1
  const { db, invoke, book } = bind(t, p)
  for (const event of ['failed', 'later']) {
    const change = { op: 'relation.batch', from: hero, to: [lamp], label: '获赠', event, id: 'test' }
    await assert.rejects(invoke('world_edit', { changes: [change] }), /批量关系未生效/)
    await assert.rejects(invoke('world_simulate', { until: 1, assumptions: [change] }), /批量关系未生效/)
  }
  assert.equal(db.tasks(book).length, 0)
})

test('a single author preview covers a group of deletions and counts shared and ended relations exactly once', async (t) => {
  const p = kit()
  const { read, invoke, db, book } = bind(t, p)
  const gear = Array.from({ length: 20 }, (_, i) => 'object:item' + i)
  const removals = [hero, ...gear, 'object:missing']
  const first = await read({ removals })
  assert.equal(first.scope, 'author')
  assert.equal(first.blockers, 1)
  assert.equal(first.relations, 21)
  assert.equal(first.nextOffset, 16)
  assert.equal(first.references[0].ref, hero)
  assert.equal(first.references[0].source, 'action:offload')
  assert.deepEqual(first.targets[0], { ref: hero, registered: true, blockers: 1, relations: 21 })
  assert.deepEqual(first.targets[1], { ref: gear[0], registered: true, blockers: 0, relations: 2 })
  assert.equal(first.targets.at(-1).registered, false)
  const last = await read({ removals, offset: first.nextOffset })
  assert.equal(last.nextOffset, null)
  assert.equal(last.references.at(-1).ended, true)
  assert.equal(new Set([...first.references, ...last.references].map((r) => r.source)).size, 22)
  const remove = (id) => ({ op: 'remove', type: 'entity', id })
  const changes = gear.map(remove)
  await assert.rejects(invoke('world_edit', { changes: [...changes, remove(hero)] }), /引用|offload/)
  assert.equal(db.tasks(book).length, 0)
  const safe = await read({ removals: gear })
  assert.equal(safe.blockers, 0)
  const { draft } = await invoke('world_edit', { changes })
  const after = await read({ draft, removals: gear })
  assert.equal(after.draft, draft)
  assert.equal(after.relations, 0)
  assert.ok(after.targets.every((item) => !item.registered))
  assert.equal((await read({ removals: gear })).relations, 21)
  await assert.rejects(read({ removals, actor: 'lin' }), /仅供作者/)
  await assert.rejects(read({ removals, removal: hero }), /仅供作者/)
  await assert.rejects(read({ removals: [hero, hero] }), /不可重复/)
  for (const list of [[], ['lin'], Array(41).fill(hero)])
    await assert.rejects(read({ removals: list }), /完整实体引用/)
})

test('20 carried items and a shared rule fit one request, without inferring possession of a rule', async (t) => {
  const p = kit()
  const law = 'lore:tide'
  p.entities.push({
    ...entity(law, '潮汐律'),
    profile: { 范围: '随身器具', 内容: '潮高三尺才可使用', 例外: '雨天' }
  })
  for (let i = 0; i < 20; i++) {
    const ref = 'object:item' + i
    p.relations.push({
      id: 'rule' + i,
      from: i % 2 ? ref : law,
      to: i % 2 ? law : ref,
      label: i % 2 ? '遵守' : '约束'
    })
  }
  p.relations.push({ id: 'distant', from: law, to: south, label: '覆盖' })
  const { read, invoke, db, book } = bind(t, p)
  const gear = {
    related: [hero],
    kind: 'object',
    direction: 'out',
    labels: ['携带'],
    followKinds: ['lore', 'location'],
    fields: ['用途', '使用限制', '内容', '例外']
  }
  const all = await read({ ...gear, at: 0 })
  assert.equal(all.directTotal, 20)
  assert.equal(all.followTotal, 20)
  assert.equal(all.total, 40)
  assert.equal(all.nextOffset, null)
  assert.equal(all.entities.length, 21)
  assert.deepEqual(all.entities.at(-1).profile, { 内容: '潮高三尺才可使用', 例外: '雨天' })
  assert.ok(
    all.relations
      .slice(20)
      .every((r) => r.hop === 2 && r.via.startsWith('object:') && ![r.from, r.to].includes(hero))
  )
  assert.equal(all.relations[20].from, law)
  assert.equal(all.relations[21].to, law)
  assert.ok(!JSON.stringify(all).includes(south))
  assert.ok(JSON.stringify(all).length <= relatedLimit)
  const subset = await read({ ...gear, query: '涨潮', at: 0 })
  assert.equal(subset.total, 2)
  assert.equal(subset.relations[1].via, 'object:item19')
  const now = await read(gear)
  assert.equal(now.total, 38)
  assert.ok(!now.entities.some((e) => e.ref === 'object:item0'))
  const trial = await invoke('world_simulate', { ...gear, until: 2, assumptions: [] })
  assert.equal(trial.projection.total, 38)
  assert.equal(trial.projection.hypothetical, true)
  assert.equal(db.tasks(book).length, 0)
  await assert.rejects(read({ ...gear, mentions: true }), /已确认/)
  await assert.rejects(read({ unlinked: true, followKinds: ['object'] }), /已确认/)
  await assert.rejects(read({ ...gear, actor: 'lin' }), /仅供作者/)
})
test('follow pages cover connections among neighbors once and ignore failed, ended, hinted and third-hop contacts', async (t) => {
  const p = kit(4)
  const a = 'object:item1',
    b = 'object:item2',
    c = 'object:item3'
  p.entities.find((e) => e.id === 'item1').summary = '南岸出品。'
  p.relations.push(
    { id: 'together', from: a, to: b, label: '配套' },
    { id: 'gone', from: a, to: south, label: '产地' },
    { id: 'gone-end', from: a, to: south, label: '产地', event: 'offload', ended: true },
    { id: 'track', from: north, to: c, label: '收藏' },
    { id: 'late', from: c, to: guild, label: '来源', event: 'failed' },
    { id: 'third', from: north, to: guild, label: '管理' }
  )
  p.domains = { 许可: [true, false] }
  p.actions.push({ id: 'failed', actor: 'lin', at: 1, needs: { 许可: true } })
  const { read } = bind(t, p)
  const params = {
    related: [hero],
    kind: 'object',
    followKinds: ['location', 'object', 'faction', 'character'],
    limit: 1,
    fields: []
  }
  const ids = []
  let offset = 0
  do {
    const result = await read({ ...params, offset })
    assert.equal(result.directTotal, 3)
    assert.equal(result.followTotal, 2)
    const row = result.relations[0]
    if (row.hop === 2)
      assert.deepEqual(new Set(result.entities.map((e) => e.ref)), new Set([row.from, row.to]))
    ids.push(row.id)
    offset = result.nextOffset
  } while (offset != null)
  assert.deepEqual(ids, ['r1', 'r2', 'r3', 'together', 'track'])
})

test('new prose offers verifiable same-sentence clues only, scoped to its successful scene and latest edit', async (t) => {
  const p = base()
  p.entities.push({ ...entity('lore:r', '禁航令'), aliases: ['禁令'] })
  const { read, invoke } = bind(t, p)
  const changes = scriptedScene({
    id: 'fog',
    at: 1,
    actor: 'lin',
    detail: '灯光渐暗',
    paragraphs: ['南岸。雾灯。', '北岸墙上写着禁令。北岸明日将实施禁令。']
  })
  const first = await invoke('world_edit', { changes })
  const draft = first.draft
  assert.equal(first.status, 'validated')
  assert.deepEqual(new Set(first.changes.unlinked.refs), new Set([north, 'lore:r']))
  const query = { draft, related: [north], mentions: true }
  const clue = await read(query)
  assert.equal(clue.total, 1)
  const hit = clue.relations[0]
  assert.equal(hit.passage, 'fog-2')
  assert.equal(hit.source, '正文 · 第 2 段')
  assert.equal(hit.event, 'scene-fog')
  assert.equal(hit.label, '同句出现')
  assert.match(hit.excerpt, /禁令/)
  assert.equal((await read({ ...query, at: 0 })).total, 0)
  assert.equal((await read({ ...query, mentions: false })).total, 0)
  assert.equal((await read({ draft, related: [hero, lamp, south], mentions: true })).total, 0)
  assert.equal((await read({ related: [north], mentions: true })).total, 0)
  assert.doesNotMatch(JSON.stringify(await read({ draft, actor: 'lin' })), /禁令|禁航令/)
  const next = await invoke('world_edit', {
    draft,
    changes: [{ op: 'passage.write', id: 'fog-2', text: '雾灯从南岸运来。' }]
  })
  assert.deepEqual(new Set(next.changes.unlinked.refs), new Set([lamp, south]))
  assert.equal((await read({ ...query, draft: next.draft })).total, 0)
  assert.equal((await read(query)).total, 1)
  const explicit = await invoke('world_edit', {
    draft: next.draft,
    changes: [
      {
        op: 'relation.put',
        item: {
          id: 'built',
          from: lamp,
          to: south,
          label: '来自',
          event: 'scene-fog'
        }
      }
    ]
  })
  assert.equal(explicit.changes.unlinked, undefined)
  assert.equal((await read({ related: [lamp], mentions: true, draft: explicit.draft })).total, 0)
  assert.equal((await read({ related: [lamp], draft: explicit.draft })).relations[0].label, '来自')
})
