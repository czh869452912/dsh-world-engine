// Keep stable IDs in navigation and references, including homonyms.
export const perception = { sight: '看到', hearing: '听到', touch: '触到', taste: '尝到', smell: '闻到' }

export function cast(project) {
  const people = (project.entities ?? []).filter((e) => e.kind === 'character')
  const repeats = new Map()
  for (const { name } of people) repeats.set(name, (repeats.get(name) ?? 0) + 1)
  const names = new Map(people.map(({ id, name }) => [id, repeats.get(name) > 1 ? name + ' · ' + id : name]))
  return (id) => names.get(id) ?? id
}

export function participants(view) {
  const all = new Set()
  for (let i = view.events.length - 1; i >= 0; i--) {
    const e = view.events[i]
    if (e.actor) all.add(e.actor)
    for (const name of e.fragment?.relation?.slice(0, 2) ?? []) all.add(name)
    for (const m of e.messages) if (e.at + (m.delay ?? 0) <= view.through) all.add(m.to)
  }
  for (const e of view.project.entities ?? []) if (e.kind === 'character') all.add(e.id)
  return [...all]
}
