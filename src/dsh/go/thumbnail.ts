import type { Desk } from './ui.js'

type Picture = { src: string; aspect: number }
const busy = new WeakSet<Desk['db']>()
// Keep optional decoders off the DSH event loop. A disposable worker
// releases its WASM heap even on a decode failure or a timeout.
export async function thumbnail(db: Desk['db'], bytes: Uint8Array) {
  if (busy.has(db) || !bytes.length || bytes.length > 8 * 1024 * 1024) return
  busy.add(db)
  try {
    const { Worker } = await import('node:worker_threads')
    return await new Promise<Picture | undefined>((resolve) => {
      const w = new Worker(new URL('./thumbnailWorker.js', import.meta.url), {
        workerData: bytes,
        execArgv: [],
        env: {},
        stdout: true,
        stderr: true,
        resourceLimits: { maxOldGenerationSizeMb: 64 }
      })
      const finish = (image?: Picture) => {
        clearTimeout(timer)
        resolve(image)
        void w.terminate().catch(() => {})
      }
      const timer = setTimeout(() => finish(), 1800)
      w.once('message', finish)
      w.once('error', () => finish())
      w.once('exit', () => {
        clearTimeout(timer)
        resolve(undefined)
      })
    })
  } catch {
    return
  } finally {
    busy.delete(db)
  }
}
