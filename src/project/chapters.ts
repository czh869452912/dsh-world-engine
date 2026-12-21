import type { Project } from './model.js'
import type { View } from '../knowledge/graph.js'

type Pages = Project['passages']
type Chapter = { title: string; start: number; items: Pages; characters: number }
const titleOf = (p: Pages[number]) => p.chapter || '正文'
const size = (p: Pages[number]) => Array.from(p.text.trim()).length

export const continuationTitle = (pages: Pages) => (pages.length ? titleOf(pages.at(-1)!) : '第一章')

// A scene can contain many paragraphs. Only events that actually occurred
// and carry prose contribute to a writing target.
export function countScenes(view: View, after: number) {
  const written = new Set(view.project.passages.filter((p) => p.text.trim()).map((p) => p.event))
  return view.events.filter(
    (e) => e.at > after && e.status === 'success' && !e.fragment?.offstage && written.has(e.id)
  ).length
}

// Only walk the current chapter when building an agent context for a long book.
export function lastChapter(pages: Pages) {
  if (!pages.length) return
  const title = continuationTitle(pages)
  let start = pages.length,
    characters = 0
  while (start && titleOf(pages[start - 1]) === title) characters += size(pages[--start])
  return { title, characters, paragraphs: pages.length - start }
}

// Adjacent headings form a chapter, matching manuscript export. Equal titles
// separated by another heading are distinct chapters.
export function chaptersOf(pages: Pages) {
  const chapters: Chapter[] = []
  pages.forEach((p, start) => {
    const title = titleOf(p)
    if (chapters.at(-1)?.title !== title) chapters.push({ title, start, items: [], characters: 0 })
    const chapter = chapters.at(-1)!
    chapter.items.push(p)
    chapter.characters += size(p)
  })
  return chapters
}

// Chapter headings are presentation metadata. Keep events, passage IDs and
// quoted versions intact even when the previous chapter had no heading.
export function mergeChapter(project: Project, current: Chapter) {
  const pages = project.passages.slice()
  const previous = pages[current.start - 1]
  if (!previous) throw Error('没有上一章')
  for (let i = current.start; i < current.start + current.items.length; i++) {
    const page = { ...pages[i] }
    if (previous.chapter) page.chapter = previous.chapter
    else delete page.chapter
    pages[i] = page
  }
  return { ...project, passages: pages }
}
