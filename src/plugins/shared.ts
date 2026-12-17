import type { Project } from '../project/model.js'

export function put<T>(items: T[], item: T, key: (v: T) => string) {
  const i = items.findIndex((v) => key(v) === key(item))
  if (i < 0) items.push(item)
  else items[i] = item
}
export const byId = (v: { id?: string }) => v.id ?? ''
export function removeById(list: { id?: string }[], id: string) {
  const i = list.findIndex((x) => x.id === id)
  if (i === -1) throw Error('删除对象不存在 ' + id)
  list.splice(i, 1)
}

export function removeDomain(p: Project, key: string) {
  if (!Object.hasOwn(p.domains, key)) throw Error('没有定义属性 ' + key)
  const anchor = p.storyAnchors?.find(({ condition: c }) =>
    c.kind === 'event' ? Object.hasOwn(c.sets ?? {}, key) : c.key === key
  )
  if (anchor) throw Error('属性仍被故事锚点引用，请先核对 anchor:' + anchor.id)
  delete p.domains[key]
}
