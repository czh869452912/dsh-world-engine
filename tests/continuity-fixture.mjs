// The caller supplies 林岚. A real transfer can coexist with staged
// injuries. Keep more than a page of cues on both Web and Go.
export function rehearsal() {
  return [
    { op: 'entity.put', kind: 'character', name: '小周' },
    { op: 'entity.put', kind: 'object', name: '佩剑' },
    { op: 'domain.set', key: '持有/佩剑', values: ['林岚', '小周'] },
    { op: 'event.put', id: '准备', at: 3, sets: { '持有/佩剑': '林岚' } },
    {
      op: 'beat.put',
      id: '演练',
      threads: ['正文'],
      intent: '排练交接',
      choice: '逐招试演',
      stakes: '误伤',
      attempt: { id: '交剑', at: 4, actor: '林岚', sets: { '持有/佩剑': '小周' } },
      history: {
        format: 1,
        kind: 'scene',
        act: '序',
        order: 2,
        heading: '日 · 练武场',
        present: ['林岚', '小周'],
        silent: true,
        start: '林岚拿起佩剑。',
        end: '小周把佩剑收入鞘中。',
        steps: Array.from({ length: 22 }, (_, i) => ({
          id: '试招' + (i + 1),
          kind: 'action',
          actor: '林岚',
          text: '第' + (i + 1) + '招，林岚挥剑，小周捂住手臂。',
          links: [{ ref: 'character:小周', role: '伤者' }]
        }))
      }
    },
    { op: 'advance', to: 4 }
  ]
}
