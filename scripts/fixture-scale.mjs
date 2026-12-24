// Synthetic manuscript shared by the in-memory and official Web measurements.
import { blank } from '../dist/project/schema.js'
import { applyBatch } from '../dist/application/operations.js'

export function project(n) {
  const ids = Array.from({ length: n }, (_, i) => i + 1)
  const beats = ids.map((i) => ({
    op: 'beat.put',
    id: 'b' + i,
    title: '第' + i + '盏灯',
    threads: ['正文'],
    intent: '观察船只',
    choice: '亮灯',
    stakes: '会被发现',
    attempt: { id: 'e' + i, actor: 'lan', at: i },
    history: {
      kind: 'scene',
      format: 1,
      act: 'harbor',
      order: i,
      heading: '夜 · 海边',
      present: ['lan'],
      start: '岸边一片漆黑。',
      silent: true,
      steps: [
        {
          id: 'light',
          kind: 'action',
          actor: 'lan',
          text: '林岚伸手按亮第' + i + '盏灯，光线落到水面。',
          facets: [
            {
              id: 'eye',
              viewer: 'lan',
              via: 'sight',
              text: '我看见第' + i + '盏灯亮起来。岸边湿漉漉的沙子被照得雪白，两只螃蟹躲进石头缝里。'
            }
          ]
        }
      ],
      end: '远处有一艘船。'
    }
  }))
  const plans = ids.map((i) => ({
    op: 'work.plan',
    unit: 'u' + i,
    beats: ['b' + i],
    pov: 'lan',
    at: i,
    picks: [{ beat: 'b' + i, step: 'light', facet: 'eye' }],
    goal: '我看见灯光。',
    stop: '灯亮了。'
  }))
  const writes = ids.map((i) => ({
    op: 'work.write',
    unit: 'u' + i,
    chapter: '第' + Math.ceil(i / 10) + '章',
    paragraphs: ['第' + i + '盏灯亮了。岸边的沙子被照得雪白。'],
    uses: [{ pick: 0, row: 1, quote: '灯亮了' }]
  }))
  return applyBatch(
    blank('审查·长篇'),
    [
      { op: 'entity.put', item: { kind: 'character', id: 'lan', name: '林岚' } },
      ...beats,
      { op: 'advance', to: n },
      ...plans,
      ...writes
    ],
    'init'
  )
}
