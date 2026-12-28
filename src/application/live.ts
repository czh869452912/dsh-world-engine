import { setTimeout as pause } from 'node:timers/promises'
import { exploreRounds } from './worldlines.js'
import { evidenceResolver } from './evidenceReview.js'
import type { Library } from '../project/store.js'
import type { View } from '../knowledge/graph.js'
import type { Check } from '../services/registry.js'

type Frame = ReturnType<typeof exploreRounds> extends Generator<infer T, unknown> ? T : never
type LivePath = Frame['paths'][number] & { totalEvents: number }

export async function streamSketch(
  db: Library,
  scope: { session: string; book: string; source: string; task: string; base: number; signal: AbortSignal },
  view: View,
  until: number,
  paths: unknown,
  shared: unknown,
  checks?: Check[]
) {
  const { session, book, source, task, base, signal } = scope
  const sink = db.startStream(session, book, source, task)
  const lanes: LivePath[] = []
  // Keep the snapshots that were actually published. Never derive an early
  // state from the final outcome or return the history in the model context.
  const replay: { at: number; firstDifference: number | null; paths: LivePath[] }[] = []
  let samples = 0,
    stride = 1
  try {
    const rounds = exploreRounds(view, db.registry, until, paths, shared, checks, (v) =>
      evidenceResolver(db, book, v)
    )
    let count = 0,
      last = 0
    while (true) {
      signal.throwIfAborted()
      const next = rounds.next()
      if (next.done) {
        const report = next.value
        const usable = report.paths.filter((p) => p.valid)
        const retry =
          usable.length < 2 ||
          report.firstDifference === null ||
          !usable.some((p) =>
            p.anchors.some((a) => a.state === 'met' && report.shared.some((s) => s.id === a.id))
          )
        const result = JSON.stringify({
          attempt: sink.attempt,
          base,
          draft: task + '@1',
          source,
          book,
          ...(retry && {
            repair:
              '有效分歧或锚点证据不足。先核对 blockers、responses 和未满足的锚点。若可修复，用相同 draft、base、until 重传完整 paths；有意留白可说明原因。'
          }),
          ...report
        })
        sink.finish(result, { frames: replay, samples })
        return result
      }
      const frame = next.value
      frame.paths.forEach((p, i) => {
        const lane = (lanes[i] ??= { id: p.id, events: [], anchors: [], totalEvents: 0 })
        lane.totalEvents += p.events.length
        lane.events = lane.events.concat(p.events).slice(-24)
        if (p.anchors) lane.anchors = p.anchors
      })
      count++
      // Give the local canvas a paint interval on short runs. Amortize I/O
      // on long runs, preserving totals, checkpoints and the first divergence.
      if (
        count <= 4 ||
        frame.at === until ||
        frame.firstDifference === frame.at ||
        Date.now() - last >= 80 ||
        count % 64 === 0
      ) {
        if (samples++ % stride === 0 || frame.at === until || frame.at === frame.firstDifference) {
          // Arrays are replaced on update. Snapshot lane objects so a
          // later tick cannot change earlier outcomes or reveal the future.
          replay.push({
            at: frame.at,
            firstDifference: frame.firstDifference,
            paths: lanes.map((p) => ({ ...p }))
          })
          if (replay.length > 24) {
            const kept = replay.filter(
              (snapshot, index) =>
                index % 2 === 0 || snapshot.at === snapshot.firstDifference || index === replay.length - 1
            )
            replay.splice(0, replay.length, ...kept)
            stride *= 2
          }
        }
        sink.publish({
          at: frame.at,
          until,
          from: view.through,
          firstDifference: frame.firstDifference,
          paths: lanes
        })
        await pause(count <= 4 ? 340 : 0, undefined, { signal })
        last = Date.now()
      }
    }
  } catch (error) {
    sink.fail(signal.aborted ? '推演已取消' : String(error).slice(0, 300))
    throw error
  }
}
