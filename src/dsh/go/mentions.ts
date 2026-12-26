import { templates } from '../../project/dossier.js'
import type { Library } from '../../project/store.js'
import { clip } from './ui.js'

export type Mention = { label: string; detail: string; insertText: string; icon: string }
const unsafe = /[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u
const unsafeLabel = new RegExp(unsafe, 'gu')
const clean = (text: string) => text.replace(unsafeLabel, ' ').trim()

// The keyboard may call this on every keystroke. Only inspect the catalogue
// fields of the accepted snapshot, without building the full knowledge graph.
export function mentions(db: Library, session: string, query: string): Mention[] {
  const book = db.bound(session)
  if (!book) return []
  const h = db.head(book)
  if (!h) return []
  const base = h.base + 1
  const q = query.trim().toLowerCase()
  const buckets: Mention[][] = [[], [], []]
  function add(type: string, kind: string, id: string, title: string, aliases: string[] = []) {
    const ref = type + ':' + id
    if (unsafe.test(ref)) return
    const names = [id, ref, title, ...aliases].map((x) => x.toLowerCase())
    const rank =
      !q || names.includes(q)
        ? 0
        : names.some((x) => x.startsWith(q))
          ? 1
          : names.some((x) => x.includes(q))
            ? 2
            : -1
    if (rank < 0 || buckets[rank].length >= 8) return
    const insertText = 'world_read(' + JSON.stringify({ line: book, base, refs: [ref] }) + ')'
    if (Array.from(insertText).length > 256) return
    buckets[rank].push({
      label: clip(clean(title) || id, 40),
      detail: clip(kind + ' · ' + ref, 60),
      insertText,
      icon: type === 'beat' ? 'document' : type === 'event' ? 'history' : 'book'
    })
  }
  for (const e of h.project.entities ?? []) add(e.kind, templates[e.kind].title, e.id, e.name, e.aliases)
  for (const b of h.project.beats ?? []) add('beat', '剧本', b.id, b.title ?? b.id)
  for (const e of h.events)
    if (e.at <= h.through)
      add('event', '事件 · T' + e.at, e.id, e.fragment?.title ?? e.decision?.rule ?? e.id)
  return buckets.flat().slice(0, 8)
}
