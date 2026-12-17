import test from 'node:test'
import assert from 'node:assert/strict'
import { redline } from '../dist/project/redline.js'
test('redlines preserve both revisions, line breaks, graphemes and long rewrites', () => {
  for (const [old, next] of [
    ['一盏灯。', '一盏红灯！'],
    ['', '灯'],
    ['灯', ''],
    ['甲\n乙', '甲 乙'],
    ['👩‍💻', '👩‍🎨'],
    ['甲'.repeat(2000), '乙'.repeat(2000)]
  ]) {
    const diff = redline(old, next)
    const version = (skip) =>
      diff
        .filter((p) => p.kind !== skip)
        .map((p) => p.text)
        .join('')
    assert.equal(version('add'), old)
    assert.equal(version('remove'), next)
  }
  assert.deepEqual(redline('我回来了', '我回去啦'), [
    { kind: 'same', text: '我回' },
    { kind: 'remove', text: '来了' },
    { kind: 'add', text: '去啦' }
  ])
  assert.equal(redline('👩‍💻', '👩‍🎨').length, 2)
})
