import { historyExample } from '../dist/dsh/authoring.js'
import { preparation, handover } from './fixture-history.mjs'

// The prompt only requests the next events. The model fixture reads its
// drafting authorization and plan from DSH exactly as a live turn would.
export function followFixture(read, base, userText, selected) {
  if (!userText.some((s) => s.includes('推进渡口取件的剧情'))) return
  if (selected?.script && selected.beat === 'window') {
    const { adaptation, manuscript } = historyExample
    return {
      steps: [
        ['world_read', selected],
        [
          'world_edit',
          { base: selected.base, objective: '改编已采纳的关窗现场', changes: [{ ...adaptation, at: 1 }] }
        ],
        ['world_read', { draft: read(1).draft, scene: { unit: 'hear' } }],
        ['world_edit', { draft: read(1).draft, changes: [{ ...manuscript, chapter: '回想关窗' }] }],
        ['world_submit', { draft: read(3).draft }]
      ],
      ok:
        userText.some((s) => s.includes('写成手稿 · ') && s.includes('将本场写成主手稿')) &&
        selected.base === 2 &&
        read(1).status === 'validated' &&
        read(2).scene?.at === 1 &&
        read(2).scene?.visible?.[0] === '窗里咚的一声。' &&
        read(3).status === 'validated' &&
        !read(3).preflight &&
        read(4).status === 'pending',
      message: '已按引用补写原场，等待审阅。'
    }
  }
  const cue = read(1).validation?.follow
  const first = read(1).draft
  const second = read(2).draft
  const plan = cue?.plan
  return {
    steps: [
      ['world_read', {}],
      [
        'world_edit',
        {
          base,
          objective: '推进渡口取件的剧情',
          changes: [
            { op: 'domain.set', key: '持有/letter', values: ['zhou', 'lan'] },
            { op: 'domain.set', key: '持有/original', values: ['zhou', 'lan'] },
            preparation,
            {
              ...handover,
              history: {
                ...handover.history,
                steps: handover.history.steps.map((s) =>
                  s.id === 'thread' ? { ...s, links: [{ ref: 'object:letter', role: '推出' }] } : s
                )
              }
            },
            { op: 'advance', to: 8 }
          ]
        }
      ],
      ['world_edit', { draft: first, changes: [plan] }],
      ['world_read', { draft: second, scene: { unit: plan?.unit } }],
      [
        'world_edit',
        {
          draft: second,
          changes: [
            {
              op: 'work.write',
              unit: plan?.unit,
              chapter: '取件窗',
              paragraphs: [
                '窗里咚的一声。林岚的手还压在取件条上。',
                '白信封停在木槽中央，蓝线尾挂住了右沿的缺口。'
              ],
              uses: [
                { pick: 0, row: 1, quote: '咚的一声' },
                { pick: 1, row: 2, quote: '蓝线尾' }
              ]
            }
          ]
        }
      ],
      ['world_submit', { draft: read(4).draft }]
    ],
    ok:
      userText.some((s) => s.includes('作者已开启手稿自动跟随')) &&
      read(1).status === 'blocked' &&
      cue?.total === 1 &&
      plan?.pov === 'lan' &&
      plan?.beats.length === 1 &&
      !JSON.stringify(read(3)).includes('名单') &&
      read(4).validation?.follow?.remaining === 0 &&
      read(5).status === 'pending',
    message: '已复核本轮变化并附上手稿。'
  }
}
