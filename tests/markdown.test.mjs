import test from 'node:test'
import assert from 'node:assert/strict'
import { manuscriptMarkdown, manuscriptFilename } from '../dist/project/markdown.js'

test('export contiguous chapters once and keep author metadata out of the text', () => {
  const pages = [
    { text: '起初。', event: 'secret' },
    { chapter: '夜', text: '风起。', id: 'private' },
    { chapter: '夜', text: '星光。' },
    { text: '清晨。' }
  ]
  assert.equal(
    manuscriptMarkdown(pages),
    '## 正文\n\n起初。\n\n## 夜\n\n风起。\n\n星光。\n\n## 正文\n\n清晨。'
  )
  assert.equal(manuscriptMarkdown([]), '')
  assert.equal(manuscriptFilename('演示:雨', 'A/B', 31), '演示-雨-A-B-v31.md')
  assert.ok(manuscriptFilename('🌧'.repeat(100), '夜', 1).isWellFormed())
})
