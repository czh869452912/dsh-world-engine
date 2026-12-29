import assert from 'node:assert/strict'
import { ServerResponse } from 'node:http'
import test from 'node:test'
import { canvasTransport } from '../dist/dsh/go/transport.js'

const root = '/dsh-go/v1/canvas/@czh869452912/dsh-world-engine/world-atlas/'

async function headers(url, method = 'GET', status = 200, cache = 'no-store') {
  const request = { method, url }
  const response = new ServerResponse(request)
  let calls = 0
  await canvasTransport(request, response, async () => {
    calls++
    response.setHeader('cache-control', cache)
    response.writeHead(status)
  })
  assert.equal(calls, 1)
  return response.getHeader('cache-control')
}

test('Go canvas protects only successful asset responses without discarding host cache policy', async () => {
  for (const id of ['atlas', 'desk']) {
    const path = root.replace('world-atlas', 'world-' + id)
    for (const file of ['index.html', id + '.js', id + '.css']) {
      assert.equal(await headers(path + file + '?v=3'), 'no-store, no-transform')
      assert.equal(
        await headers(path.replace('@', '%40') + file, 'HEAD', 200, 'private'),
        'private, no-transform'
      )
    }
  }
  assert.equal(await headers(root + 'atlas.js', 'GET', 200, 'private, no-transform'), 'private, no-transform')
})

test('Go canvas leaves other routes, malformed requests and admission failures alone', async () => {
  for (const url of [
    root + 'desk.css',
    root.replace('world-atlas', 'world-desk') + 'atlas.js',
    root + '_manifest',
    root + '%',
    root + 'atlas.js/extra',
    root.replace('world-atlas', 'other') + 'atlas.js',
    root.replace('dsh-world-engine', 'other') + 'atlas.js',
    '/dsh-go/v1/invoke',
    undefined
  ]) {
    assert.equal(await headers(url), 'no-store')
  }
  assert.equal(await headers(root + 'index.html', 'POST'), 'no-store')
  for (const status of [304, 401, 403, 404, 500]) {
    assert.equal(await headers(root + 'index.html', 'GET', status), 'no-store')
  }
})
