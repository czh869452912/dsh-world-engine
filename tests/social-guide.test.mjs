import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { authorTools } from './world-tools-fixture.mjs'
import { blank } from '../dist/project/schema.js'

test('both guide examples are complete world_edit calls in an empty book', async (t) => {
  const guide = readFileSync(new URL('../docs/reference/social-evolution.md', import.meta.url), 'utf8')
  const examples = [...guide.matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)].map(([, text]) => JSON.parse(text))
  assert.equal(examples.length, 2)
  for (const sample of examples) {
    const a = authorTools(t, blank('故事'))
    const result = await a.invoke('world_edit', sample)
    assert.equal(result.status, 'validated', JSON.stringify(result))
    assert.equal(result.validation.results.length, sample.checks.length)
    assert.ok(result.validation.results.every((r) => r.ok))
    assert.equal(a.db.head(a.book).through, 0)
    if (sample.checks[0].kind === 'surety') {
      const q = await a.query({
        draft: result.draft,
        type: 'surety',
        where: { changedDecision: true },
        fields: ['decisions', 'reversals']
      })
      assert.equal(q.results.length, 1)
      assert.equal(q.results[0].data.reversals[0].before.contract, '初借')
      assert.equal(q.results[0].data.decisions.at(-1).actor, '管事')
    } else {
      const q = await a.query({ draft: result.draft, type: 'practice', fields: ['spent', 'transmissions'] })
      assert.equal(q.results[0].data.transmissions[1].teacherSource, q.results[0].data.transmissions[0].event)
      assert.deepEqual(q.results[0].data.spent, { 灯油: 1 })
    }
  }
})
