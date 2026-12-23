import { SessionDataService } from '@deepseek-ai/dsh-session-data'
import SessionProjection from '@deepseek-ai/dsh-session-projection'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import Tools from '@deepseek-ai/dsh-tools'
import * as Native from '@deepseek-ai/dsh-tool-registry-native'
import * as plugin from '../dist/dsh/index.js'
import { Library } from '../dist/project/store.js'
import { blank } from '../dist/project/schema.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

test('DSH writes only pending proposals, actor configuration cannot see hidden prose', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-')),
    database = join(dir, 'data.db')
  const library = new Library(database)
  const ctx = new Context()
  const p = blank('幕后')
  p.actions.push({
    id: 'secret',
    at: 0,
    messages: [
      {
        to: '甲',
        via: '转告',
        believes: { 天气: '雨' },
        memory: { note: '预报准确', trust: { person: '丙', delta: 20 } }
      },
      { to: '乙', via: '密信', memory: { note: '不得外传' } },
      { to: '甲', via: '预警', delay: 11, believes: { 天气: '雨' } }
    ]
  })
  p.domains = { 天气: ['雨'] }
  library.decide(library.propose('one', 0, '初稿', p).request, true)
  try {
    await ctx.plugin(SessionDataService)
    await ctx.plugin(SessionProjection)
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(Tools)
    await ctx.plugin(Native)
    const invoke = async (name, args = {}) => {
      const batch = await ctx.tools.execute({
        calls: [{ type: 'tool-call', name, id: 'call', arguments: JSON.stringify(args) }],
        signal: new AbortController().signal
      })
      const { result } = batch.results[0]
      assert.equal(result.isError, false, JSON.stringify(result))
      return JSON.parse(result.value)
    }
    const binding = { database, book: 'one', legacyTools: true }
    const fiber = await ctx.plugin(plugin, { ...binding, disabledDomains: ['assets'] })
    const help = await invoke('world_help')
    assert.ok(!help.plugins.includes('assets'))
    assert.ok(help.nodeTypes.includes('journey'))
    assert.ok(help.operations.some((s) => s.includes('journey.put')))
    assert.ok(!(await invoke('world_status')).context.trace.some((t) => t.source === 'assets'))
    assert.equal((await invoke('world_status')).base, 1)
    assert.equal((await invoke('world_search', { query: 'secret' })).results[0].ref, 'event:secret')
    assert.ok(
      (await invoke('world_query', { filter: { from: 'event:secret', type: 'character' } })).results.length
    )
    assert.equal((await invoke('world_read', { refs: ['character:甲'] })).results[0].title, '甲')
    const implicit = await invoke('world_read', { removal: 'character:甲' })
    assert.equal(implicit.registered, false)
    assert.equal(implicit.references[0].source, 'action:secret')
    assert.match(
      help.operations.find((o) => o.startsWith('remove(')),
      /character:/
    )
    const t = {
      task: '改稿',
      step: 0,
      base: 1,
      objective: '写雨',
      checks: [{ kind: 'passage', id: 'novel', contains: '雨' }],
      operations: [{ op: 'passage.write', id: 'novel', text: '风声', chapter: '秋' }]
    }
    assert.equal((await invoke('world_edit', t)).status, 'blocked')
    assert.equal((await invoke('world_submit', { task: t.task, step: 1 })).request, null)
    assert.equal(
      (
        await invoke('world_edit', {
          task: t.task,
          step: 1,
          base: 1,
          operations: [{ ...t.operations[0], text: '风雨' }]
        })
      ).status,
      'validated'
    )
    assert.ok((await invoke('world_validate', { task: t.task })).validation.ok)
    assert.equal(
      (await invoke('world_read', { task: t.task, step: 2, refs: ['passage:novel'] })).results[0].data.text,
      '风雨'
    )
    const req = await invoke('world_submit', { task: t.task, step: 2 })
    library.decide(req.request, false)
    assert.equal((await invoke('world_review', { task: t.task })).status, 'rejected')
    const { project, base } = await invoke('world_context')
    project.passages.push({ id: 'p', version: '1', event: 'secret', text: '秘密', reveals: [] })
    const args = { project: JSON.stringify(project), base, label: '初稿', request: 'test' }
    assert.equal((await invoke('world_preview', { project: args.project })).events.length, 1)
    const saved = await invoke('world_propose', args)
    assert.equal(saved.status, 'pending')
    assert.equal(library.head('one').project.passages.length, 0)
    library.decide(saved.request, true)
    assert.equal((await invoke('world_context')).base, 2)
    assert.equal((await invoke('world_changes', { since: 1 })).to, 2)
    const scene = await invoke('world_scene')
    assert.equal((await invoke('world_next', { base: scene.base, until: 8 })).at, null)
    await assert.rejects(invoke('world_next', { base: scene.base - 1, until: 8 }))
    const draft = await invoke('world_draft', {
      request: 'append',
      base: scene.base,
      chapter: '第二章',
      text: '风雨如晦。',
      advance: 2
    })
    assert.equal(library.head('one').through, 0)
    library.decide(draft.request, true)
    const diff = await invoke('world_diff', { request: draft.request })
    assert.equal(diff.status, 'accepted')
    assert.deepEqual([diff.from, diff.to], [0, 2])
    assert.equal(diff.events[0].after.fragment.title, '第二章')
    assert.equal(diff.passages[0].after.text, '风雨如晦。')
    const previous = await invoke('world_diff', { request: saved.request })
    assert.equal(previous.passages[0].after.text, '秘密')
    const continued = await invoke('world_scene')
    assert.equal(continued.horizon, 2)
    library.setFocus('one', { passage: 'p', base: continued.base, start: 0, end: 1 })
    assert.equal((await invoke('world_scene', { selected: true })).selection.quote, '秘')
    library.setFocus('one', { passage: 'p', base: continued.base, start: 0, end: 1, actor: '甲' })
    assert.doesNotMatch(JSON.stringify(await invoke('world_scene', { selected: true })), /secret|秘/)
    await assert.rejects(invoke('world_scene', { selected: true, passage: 'p' }))
    library.setFocus('one', null)
    await assert.rejects(invoke('world_scene', { selected: true }))
    const earlier = await invoke('world_scene', { passage: 'p', base: continued.base })
    assert.equal(earlier.horizon, 0)
    assert.equal(earlier.cut, 1)
    assert.doesNotMatch(JSON.stringify(earlier), /风雨如晦|第二章/)
    const witness = await invoke('world_scene', { passage: 'p', actor: '甲' })
    assert.equal(witness.mind.trust[0].score, 20)
    assert.doesNotMatch(JSON.stringify(witness), /不得外传/)
    assert.equal(witness.observations[0].beliefs.天气, '雨')
    assert.doesNotMatch(JSON.stringify(witness), /secret|秘密|风雨如晦/)
    await assert.rejects(invoke('world_scene', { passage: 'missing' }))
    await assert.rejects(invoke('world_scene', { passage: 'p', base: 1 }))
    const revision = await invoke('world_draft', {
      request: 'revise',
      base: continued.base,
      passage: continued.passages[1].id,
      chapter: '第二章',
      text: '风起。'
    })
    library.decide(revision.request, false)
    assert.equal((await invoke('world_scene')).passages[1].text, '风雨如晦。')
    await fiber.dispose()
    // Check compatibility for installations without the optional script domain.
    const compact = await ctx.plugin(plugin, { database, book: 'one', disabledDomains: ['script'] })
    for (const tool of [
      'world_status',
      'world_context',
      'world_search',
      'world_review',
      'world_validate',
      'world_draft',
      'world_scene',
      'world_propose'
    ])
      assert.equal(ctx.tools.get(tool), undefined)
    const current = await invoke('world_read')
    assert.equal(current.base, continued.base)
    const discover = await invoke('world_read', { capabilities: [] })
    assert.ok(discover.find((d) => d.id === 'simulation').active)
    assert.equal(discover.find((d) => d.id === 'diplomacy').active, false)
    const docs = await invoke('world_read', { capabilities: ['diplomacy'] })
    assert.equal(docs.length, 1)
    assert.ok(docs[0].operations.some((op) => op.includes('deal.put')))
    await assert.rejects(invoke('world_read', { actor: '甲', refs: ['event:secret'] }))
    assert.doesNotMatch(JSON.stringify(await invoke('world_read', { actor: '甲' })), /不得外传/)
    const forecast = await invoke('world_simulate', { until: 11 })
    assert.deepEqual(forecast.arrivals, [{ at: 11, actor: '甲', beliefs: { 天气: '雨' } }])
    assert.doesNotMatch(JSON.stringify(forecast.arrivals), /不得外传/)
    const silent = await invoke('world_simulate', { until: 11, assumptions: [] })
    assert.equal(silent.arrivals.find((r) => r.actor === '甲').beliefs.天气, '雨')
    const trial = await invoke('world_simulate', {
      until: 10,
      assumptions: [{ op: 'event.put', item: { id: 'future', at: 9 } }]
    })
    assert.ok(trial.events.some((e) => e.id === 'future'))
    assert.deepEqual(
      trial.timeline.map((e) => e.id),
      ['future']
    )
    const baseline = await invoke('world_simulate', { until: 10, assumptions: [] })
    assert.deepEqual(baseline.timeline, [])
    assert.equal(baseline.changed, 0)
    assert.equal(baseline.arrivals, undefined)
    const empty = await invoke('world_query', { type: 'misspelt' })
    assert.equal(empty.results.length, 0)
    assert.ok(empty.types.includes('event'))
    assert.match((await invoke('world_read', { refs: ['not-found'] })).hint, /world_query/)
    const many = await invoke('world_simulate', {
      until: 24,
      assumptions: Array.from({ length: 22 }, (_, i) => ({
        op: 'event.put',
        item: { id: 'beat' + i, at: i + 3 }
      }))
    })
    assert.equal(many.timeline.length, 20)
    assert.equal(many.remainingEvents, 2)
    const parallel = await invoke('world_simulate', {
      until: 10,
      paths: [
        { id: '静候' },
        { id: '出发', changes: [{ op: 'event.put', item: { id: 'leave-early', at: 9 } }] }
      ]
    })
    assert.equal(parallel.firstDifference, 9)
    assert.equal(
      parallel.paths[1].events.some((e) => e.id === 'leave-early'),
      true
    )
    const whatIf = await invoke('world_simulate', {
      until: 10,
      assumptions: [
        {
          op: 'event.put',
          item: { id: 'detour', actor: '甲', at: 9, expects: { 天气: '雨' }, needs: { 天气: '雨' } }
        }
      ]
    })
    assert.equal(whatIf.attempts[0].status, 'unresolved')
    assert.equal(whatIf.attempts[0].issues[0].kind, 'unknown')
    assert.equal((await invoke('world_query', { query: 'detour' })).results.length, 0)
    await assert.rejects(invoke('world_edit', { base: 1, changes: [{ op: 'advance', to: 10 }] }))
    const write = { op: 'passage.write', text: '铁索响了。' }
    const checks = [{ kind: 'passage', contains: '铁索' }]
    await assert.rejects(
      invoke('world_edit', { changes: [write], checks: [{ type: 'passage.contains', value: '铁索' }] }),
      /kind.*contains/
    )
    await assert.rejects(invoke('world_edit', { changes: [write, write], checks }), /passage.write.id/)
    const append = { op: 'chapter.append', id: 'night', chapter: '夜', at: 9, paragraphs: ['铁索响了。'] }
    await assert.rejects(invoke('world_edit', { draft: '写作一', changes: [append] }), /省略 draft/)
    await assert.rejects(
      invoke('world_edit', { changes: [{ ...append, paragraphs: [] }] }),
      /changes\.0\.paragraphs/
    )
    await assert.rejects(
      invoke('world_edit', { changes: [{ ...append, sets: { 未定义: '下雨' } }] }),
      /domain.set/
    )
    const onePage = await invoke('world_edit', { changes: [append], checks })
    assert.ok(onePage.preserveHistory)
    assert.match(onePage.next, /world_submit/)
    await assert.rejects(
      invoke('world_edit', { draft: onePage.draft, objective: '换一个目标', changes: [write] }),
      /不可更换/
    )
    const retry = await invoke('world_edit', {
      draft: onePage.draft,
      objective: onePage.objective,
      changes: [{ ...write, id: 'night-1' }]
    })
    assert.equal(retry.step, 2)
    assert.deepEqual(retry.validation.results, onePage.validation.results)
    assert.equal(onePage.writing.ending.text, '铁索响了。')
    assert.equal(
      (await invoke('world_read', { draft: onePage.draft, passage: 'night-1' })).passage.text,
      '铁索响了。'
    )
    await assert.rejects(invoke('world_read', { draft: onePage.draft, passage: 'night-1', actor: '甲' }))
    await assert.rejects(invoke('world_read', { passage: 'night-1' }))
    assert.equal(onePage.validation.results[0].check.id, 'night-1')
    await assert.rejects(
      invoke('world_edit', {
        draft: retry.draft,
        changes: [{ op: 'event.put', item: { id: 'past', at: 1 } }]
      }),
      /已有时段/
    )
    const checked = await invoke('world_edit', { changes: [write], checks })
    assert.equal(checked.status, 'validated')
    await assert.rejects(invoke('world_edit', { draft: checked.draft, changes: [write], checks }), /不可更换/)
    assert.equal(checked.validation.results[0].check.id, checked.changes.passages[0])
    const removed = await invoke('world_edit', {
      draft: checked.draft,
      changes: [{ ...write, id: checked.changes.passages[0], text: '静了。' }]
    })
    assert.equal(removed.status, 'blocked')
    assert.equal((await invoke('world_read', { draft: checked.draft })).latestDraft, removed.draft)
    assert.match(removed.next, /world_edit/)
    const draftOne = await invoke('world_edit', { changes: [{ op: 'passage.write', text: '明月。' }] })
    assert.equal(draftOne.status, 'validated')
    assert.equal(draftOne.historyChange.count, 1)
    const onward = await invoke('world_edit', { changes: [{ op: 'advance', to: 9 }, write] })
    assert.equal(onward.historyChange, undefined)
    const pov = await invoke('world_read', { draft: draftOne.draft, actor: '甲', at: 0 })
    assert.equal(pov.horizon, 0)
    assert.doesNotMatch(JSON.stringify(pov), /明月|secret|秘密/)
    await assert.rejects(invoke('world_read', { draft: draftOne.draft, actor: '甲', at: 1000 }))
    await assert.rejects(invoke('world_read', { draft: draftOne.draft, actor: '甲', refs: ['event:secret'] }))
    assert.equal((await invoke('world_query', { draft: draftOne.draft, query: '明月' })).results.length, 1)
    assert.equal((await invoke('world_query', { query: '明月' })).results.length, 0)
    const second = await invoke('world_edit', { draft: draftOne.draft, changes: [{ op: 'advance', to: 10 }] })
    await assert.rejects(invoke('world_submit', { draft: draftOne.draft }))
    const ticket = await invoke('world_submit', { draft: second.draft })
    assert.equal(ticket.status, 'pending')
    assert.equal((await invoke('world_read')).base, continued.base)
    library.decide(ticket.request, false, '再议')
    assert.equal((await invoke('world_read', { draft: second.draft })).feedback, '再议')
    library.bind('lines', 'one')
    const source = library.head('one')
    const [child] = library.publishLines('lines', 'one', [
      { name: '乙线', origin: { kind: 'fork', parents: [source.request] }, project: source.project }
    ])
    const family = await invoke('world_read', { lines: true })
    assert.equal(family.line, 'one')
    assert.equal(family.lines[1].book, child)
    const request = family.lines[1].versions[0].request
    assert.equal((await invoke('world_read', { request, at: 0, cut: 0, mode: 'reader' })).passages.length, 0)
    assert.deepEqual((await invoke('world_read', { request, compareTo: source.request })).events, [])
    const edit = { base: current.base, changes: [{ op: 'passage.write', text: '不串线。' }] }
    await assert.rejects(invoke('world_edit', edit), /line/)
    await assert.rejects(invoke('world_edit', { ...edit, line: child }), /line/)
    assert.equal((await invoke('world_edit', { ...edit, line: current.line })).status, 'validated')
    await compact.dispose()
    await ctx.plugin(plugin, { ...binding, viewer: '甲' })
    assert.equal(ctx.tools.get('world_propose'), undefined)
    assert.equal(ctx.tools.get('world_draft'), undefined)
    assert.equal(ctx.tools.get('world_scene'), undefined)
    assert.equal(ctx.tools.get('world_diff'), undefined)
    assert.equal(ctx.tools.get('world_next'), undefined)
    for (const name of [
      'world_search',
      'world_read',
      'world_query',
      'world_status',
      'world_edit',
      'world_submit',
      'world_review',
      'world_validate',
      'world_changes'
    ])
      assert.equal(ctx.tools.get(name), undefined)
    const view = await invoke('world_context')
    assert.equal(view[0].beliefs.天气, '雨')
    assert.doesNotMatch(JSON.stringify(view), /secret|秘密/)
  } finally {
    await ctx.fiber.dispose()
    library.close()
    rmSync(dir, { recursive: true })
  }
})
