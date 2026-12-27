export const kinds = {
  member: ['明确隶属', 'gold'],
  contact: ['人物与势力往来', 'blue'],
  people: ['人物间', 'mark'],
  groups: ['势力间', 'org'],
  state: ['实际持有与位置', 'state-ink'],
  thread: ['故事线联系', 'accent'],
  lore: ['世界观联系', 'rose'],
  object: ['物品联系', 'item-ink'],
  location: ['地点联系', 'site-ink'],
  other: ['其他联系', 'mute'],
  hint: ['待核实', 'mute']
}
export const ink = (tone) => 'var(--' + tone + ')'
export const toneOf = (kind) => ink(kinds[kind][1])
export const titleOf = (w) =>
  w.edge.current
    .map((r) => {
      const [a, b] = r.from === w.a.ref ? [w.a, w.b] : [w.b, w.a]
      return a.name + (w.edge.hint ? ' · ' : ' → ') + b.name + ' · ' + r.label
    })
    .join(' ／ ')

export const areaLabels = {
  member: '明确成员',
  held: '实际持有',
  related: '其他联系',
  character: '关联人物',
  location: '关联地点',
  object: '关联物品',
  lore: '关联世界观',
  thread: '关联故事线'
}
