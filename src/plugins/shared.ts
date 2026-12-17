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
