// Both legacy servers and small responses use plain JSON. The prefix
// cannot collide with JSON, including a quoted user-provided string.
export function responseEncoding() {
  return typeof DecompressionStream === 'function' &&
    typeof globalThis.Blob?.prototype.stream === 'function' &&
    typeof Response === 'function' &&
    typeof atob === 'function'
    ? 'gzip'
    : undefined
}

export async function decodeResponse(raw) {
  if (!raw.startsWith('gzip:')) return JSON.parse(raw)
  const encoded = raw.slice(5)
  let bytes
  if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(encoded)
  else {
    const binary = atob(encoded)
    bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return JSON.parse(await new Response(stream).text())
}
