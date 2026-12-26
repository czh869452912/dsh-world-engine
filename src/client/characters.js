// Keep stable IDs in navigation and references, including homonyms.
export const perception = { sight: '看到', hearing: '听到', touch: '触到', taste: '尝到', smell: '闻到' }

export function cast(project) {
  const people = (project.entities ?? []).filter((e) => e.kind === 'character')
  const repeats = new Map()
  for (const { name } of people) repeats.set(name, (repeats.get(name) ?? 0) + 1)
  const names = new Map(people.map(({ id, name }) => [id, repeats.get(name) > 1 ? name + ' · ' + id : name]))
  return (id) => names.get(id) ?? id
}

export { participants } from '../project/overview.ts'
