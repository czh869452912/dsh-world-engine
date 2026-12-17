import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { serve } from '../dist/project/http.js'
import { blank } from '../dist/project/schema.js'
test('loopback workbench stages proposals and rejects cross-origin decisions', async () => {
  const server = serve(':memory:').listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const url = 'http://127.0.0.1:' + server.address().port
    const post = (body, headers = {}) =>
      fetch(url + '/world', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify(body)
      })
    const p = await (
      await post({ op: 'propose', book: 'a', request: 'r', label: 'hello', base: 0, project: blank('空白') })
    ).json()
    assert.equal(p.status, 'pending')
    const decision = { op: 'decide', request: 'r', approve: true }
    assert.equal((await post(decision, { origin: 'https://example.org' })).status, 403)
    assert.equal((await (await post(decision)).json()).status, 'accepted')
    assert.equal((await (await post({ op: 'list' })).json())[0].world, '空白')
  } finally {
    server.close()
  }
})
