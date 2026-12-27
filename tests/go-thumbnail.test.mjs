import test from 'node:test'
import assert from 'node:assert/strict'
import { PhotonImage } from '@cf-wasm/photon/node'
import { imageSize } from 'image-size'
import { readFileSync } from 'node:fs'
import { thumbnail } from '../dist/dsh/go/thumbnail.js'
import { fixture } from './go-fixture.mjs'

test('Go generates a bounded fresh thumbnail from local PNG, JPEG and WebP with no original metadata', async (t) => {
  const { db } = fixture(t)
  const source = PhotonImage.new_from_byteslice(readFileSync('docs/overview/images/icon.png'))
  t.after(() => source.free())
  for (const raw of [source.get_bytes(), source.get_bytes_jpeg(92), source.get_bytes_webp()]) {
    const sample = await thumbnail(db, raw)
    assert.equal(sample.aspect, 1)
    assert.match(sample.src, /^data:image\/(jpeg|webp);base64,/)
    assert.ok(sample.src.length < 24576)
    const { width, height } = imageSize(Buffer.from(sample.src.split(',')[1], 'base64'))
    assert.deepEqual([width, height], [256, 256])
  }
})
test('Go scales noisy input to the view budget and releases the worker after invalid or busy previews', async (t) => {
  const { db } = fixture(t)
  const w = 940,
    h = 470,
    raw = new Uint8Array(w * h * 4)
  for (let i = 0; i < raw.length; i++) raw[i] = i % 4 === 3 ? 255 : (i * 17 + (i >> 6) * 5) & 255
  const source = new PhotonImage(raw, w, h)
  t.after(() => source.free())
  const large = source.get_bytes()
  assert.ok(large.length > 32768)
  const preview = thumbnail(db, large)
  assert.equal(await thumbnail(db, large), undefined)
  const sample = await preview
  const bytes = Buffer.from(sample.src.split(',')[1], 'base64')
  const { width, height } = imageSize(bytes)
  assert.equal(sample.aspect, 2)
  assert.ok(0 < width && width <= 400 && width === height * 2 && bytes.length <= 18000)
  assert.equal(await thumbnail(db, large.slice(0, 26)), undefined)
  const huge = Buffer.from(large)
  huge.writeUInt32BE(30000, 16)
  assert.equal(await thumbnail(db, huge), undefined)
  assert.equal(await thumbnail(db, new Uint8Array(8 * 1024 * 1024 + 1)), undefined)
  assert.ok(await thumbnail(db, large))
})
