import test from 'node:test'
import assert from 'node:assert/strict'
import { insertReference, reference, passageReference, productionReference } from '../src/client/composer.js'

function setup(overrides = {}) {
  const events = []
  const input = {
    send() {
      assert.fail('Only the author may send')
    },
    setDraft() {
      assert.fail('Do not replace the draft')
    },
    insertQuote(text, display) {
      events.push({ text, display })
      return true
    },
    focus() {
      events.push('focus')
    }
  }
  const book = 'line-1',
    base = 2
  const host = {
    input,
    book,
    base,
    summary: async () => ({ book, version: base, world: '末班渡船' }),
    sidebar: {
      isFullscreen: () => true,
      exitFullscreen: () => events.push('exit'),
      toggleExpanded: () => events.push('collapse')
    },
    ...overrides
  }
  return { events, host }
}

test('a composer reference uses the selected shot, not private planning or actor facts, and never sends', async () => {
  const { events, host } = setup()
  const unit = { id: 'signal', goal: '不可转述的目标', reports: [{ source: '不得公开' }] }
  const item = productionReference(
    { id: 'board', title: '旗讯分镜', units: [unit] },
    unit,
    undefined,
    'S01-030'
  )
  await insertReference(host, item)
  const [q, ...actions] = events
  assert.deepEqual(actions, ['exit', 'collapse', 'focus'])
  assert.deepEqual(JSON.parse(q.text.split('\n')[1]), {
    line: 'line-1',
    base: 2,
    scene: { work: 'board', unit: 'signal' },
    shot: 'S01-030'
  })
  assert.match(q.text, /^镜头 · S01-030 · 旗讯分镜 · 第 1 场/)
  assert.doesNotMatch(JSON.stringify(q), /不可转述|不得公开/)
  assert.doesNotMatch(q.display.body, /line-1|world_read/)
})

test('a linked quote opens the same row in the author manuscript and identifies its source step', async () => {
  const { events, host } = setup()
  const unit = { id: 'window', goal: '不可转述' }
  const link = {
    link: { row: 3, quote: '收进衣袋' },
    reference: { beat: 'hand', step: 'receive', facet: 'pocket' },
    located: true
  }
  const item = productionReference(
    { id: 'main', title: '渡口', prose: true, units: [unit] },
    unit,
    undefined,
    undefined,
    '林岚',
    link
  )
  await insertReference(host, item)
  assert.deepEqual(JSON.parse(events[0].text.split('\n')[1]), {
    line: 'line-1',
    base: 2,
    scene: { work: 'main', unit: 'window' },
    manuscript: true,
    offset: 2
  })
  assert.match(events[0].text, /第 3 段.*收进衣袋/)
  assert.match(events[0].text, /hand.*receive.*pocket/)
  assert.doesNotMatch(JSON.stringify(events), /不可转述/)
})

test('passage selection survives Unicode and quotes contain no unselected passage text', async () => {
  const { events, host } = setup({ sidebar: null })
  const page = { id: 'P1', text: '幕后🚢旗讯尾声' }
  await insertReference(host, passageReference(page, 2, 6))
  assert.equal(events[0].display.body, '🚢旗讯')
  assert.doesNotMatch(JSON.stringify(events), /幕后|尾声/)
  assert.deepEqual(events.slice(1), ['focus'])
})

test('stale books or versions, unavailable and locked editors do not focus, send or switch a sidebar', async () => {
  for (const overrides of [
    { summary: async () => ({ book: 'other', version: 2 }) },
    { summary: async () => ({ book: 'line-1', version: 3 }) },
    { input: null },
    { input: { insertQuote: () => false } }
  ]) {
    const { events, host } = setup(overrides)
    await assert.rejects(insertReference(host, reference('引用', '示例', {})), /就绪|改变|无法插入/)
    assert.deepEqual(events, [])
  }
})
