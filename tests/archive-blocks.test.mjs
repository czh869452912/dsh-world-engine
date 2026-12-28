import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib'
import { openArchive, packArchive } from '../dist/project/archive.js'
import { ArchiveReader } from '../dist/project/archiveBlocks.js'
import { Library } from '../dist/project/store.js'

const info = { title: '异地测试', root: 'home', active: 'home', start: '移机', branches: [] }
const row = (step, note) => ({
  type: 'step',
  book: 'home',
  task: 'one',
  base: 0,
  step,
  own: true,
  proposal: null,
  data: { note }
})
function repack(data) {
  const compressed = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 1 } })
  return Buffer.concat([
    Buffer.from('DSHWORLD/2\n'),
    createHash('sha256').update(compressed).digest(),
    compressed
  ])
}

test('small archives remain readable as v1; v2 reuses literal chunks without changing JSON or multibyte text', () => {
  const small = packArchive(info, [row(1, '初稿')])
  assert.equal(small.subarray(0, 11).toString(), 'DSHWORLD/1\n')
  assert.deepEqual([...openArchive(small).rows()], [row(1, '初稿')])
  const note = '蝉𠮷云🌊'.repeat(40000)
  function* history() {
    for (let i = 1; i <= 80; i++) yield row(i, note + i)
  }
  const file = packArchive(info, history())
  assert.equal(file.subarray(0, 11).toString(), 'DSHWORLD/2\n')
  const { rows, info: meta } = openArchive(file)
  assert.equal(meta.records, 80)
  let n = 0
  for (const record of rows()) {
    n++
    assert.equal(record.data.note, note + n)
  }
  assert.equal(n, 80)
  const bytes = brotliDecompressSync(file.subarray(43))
  assert.ok(bytes.length < 36 * 1024 * 1024)
  const marker = bytes.indexOf('\n+')
  assert.ok(marker > 0)
  bytes[marker + 2] ^= 1
  const bad = repack(bytes)
  assert.throws(() => {
    for (const _ of openArchive(bad).rows()) {
    }
  }, /数据块/)
})

test('block references are local, backward only, bounded and authenticated before materialization', () => {
  const block = Buffer.from('+{}')
  const ref = (parts) =>
    Buffer.from('=' + JSON.stringify({ hash: createHash('sha256').update('{}').digest('hex'), parts }))
  const a = new ArchiveReader()
  assert.throws(() => a.record(ref([0])), /数据块/)
  a.record(block)
  assert.throws(() => a.finish(), /数据块/)
  assert.throws(() => a.record(ref([1])), /数据块/)
  assert.deepEqual(a.record(ref([0])), Buffer.from('{}'))
  assert.deepEqual(a.record(ref([0])), Buffer.from('{}'))
  assert.throws(() => a.record(ref([0, 0])), /数据块/)
  assert.throws(() => new ArchiveReader().record(Buffer.alloc(32770, 43)), /数据块/)
  const large = new ArchiveReader()
  large.record(Buffer.alloc(32769, 43))
  assert.throws(() => large.record(ref(Array(2049).fill(0))), /数据块/)
  const unused = new ArchiveReader()
  unused.record(block)
  unused.record(block)
  assert.throws(() => unused.record(ref([1])), /数据块/)
})

test('a late missing dictionary block in a valid envelope rolls back the whole import', (t) => {
  const db = new Library(':memory:')
  t.after(() => db.close())
  const bytes = Buffer.from(
    JSON.stringify({ ...info, exportedAt: new Date().toISOString(), records: 1 }) +
      '\n={"hash":"' +
      '0'.repeat(64) +
      '","parts":[0]}\n'
  )
  assert.throws(() => db.importProject('test', repack(bytes), '不可用工程'), /数据块/)
  // SQLite total_changes includes cancelled writes. Inspect committed data.
  assert.equal(db.db.prepare('SELECT count(*) n FROM world_starts').get().n, 0)
  assert.equal(db.bound('test'), undefined)
  assert.deepEqual(db.list(), [])
})
