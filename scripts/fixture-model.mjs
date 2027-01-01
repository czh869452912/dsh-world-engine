import { createServer } from 'node:http'
import { analysisResponse } from './check-analysis.mjs'
import { inventoryFixture } from './fixture-inventory.mjs'
import { filmFixture, shotFixture } from './fixture-film.mjs'
import { productionFixture } from './fixture-production.mjs'
import { progressionResponse } from './fixture-progression.mjs'
import { followFixture } from './fixture-follow.mjs'
import { letterFixture } from './fixture-history.mjs'
import { scriptedScene } from './fixture-scene.mjs'
export const model = createServer(async (req, res) => {
  const chunks = []
  for await (const c of req) chunks.push(c)
  const r = JSON.parse(Buffer.concat(chunks).toString())
  if (process.argv.includes('--analysis')) return analysisResponse(r,res)
  if (['--progression', '--backfill', '--offstage'].some((flag) => process.argv.includes(flag)) && progressionResponse(r, res)) return
  const messages = r.messages || []
  // The host also delivers context updates as user-role blocks between tool calls.
  const pinned = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('核对星图选中对象')
  )
  const campus = messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('保留纸条误会'))
  const userText=messages.filter((m) => m.role==='user')
    .flatMap((m) => typeof m.content==='string' ? [m.content] : m.content.map((c) => c.text ?? ''))
  function referenceData(text) {
    const rows=[]
    for (const line of text.split('\n')) {
      try {
        const data=JSON.parse(line.replace(/^\s*(?:>\s*)?/, ''))
        if (data?.line && Number.isInteger(data.base)) rows.push(data)
      } catch { /* free-form user direction */ }
    }
    return rows
  }
  const refs=userText.flatMap(referenceData)
  const resume=refs.findLast((r)=>r.draft)
  const focus=refs.findLast((r)=>r.focus)?.focus
  const plan=refs.findLast((r)=>r.sketch)
  const results = messages
    .slice(
      messages.findLastIndex(
        (m) =>
          m.role === 'user' &&
          /新建故事《末班车》|补充人物和车站|细写发现车票|删除误建的周临|编排车站的明暗线|让沈澄在灯塔修灯|沿用前文|请推演世界线草图|保留纸条误会|核对星图选中对象|继续修订指定草稿|自动推进故事，共写|"续写"|核对本场道具|试写关印剧本|推进渡口取件的剧情|写成手稿 · |补手稿对照 · |演练渡口取信|修订取信的木响|演绎取信两版|只调整周叔动机|只改第三镜的机位|旗讯.*12 ?秒|修订草稿 · |推演草图 · /.test(
            JSON.stringify(m.content)
          )
      ) + 1
    )
    .filter((m) => m.role === 'tool')
  // Keep the fixture's scripted indices stable across the additional review read.
  const checks = new Map()
  const tools = results.filter((m) => {
    try {
      const value = JSON.parse(m.content)
      if (value.preflightReport) {
        checks.set(value.draft, value.preflightReport)
        return false
      }
    } catch { /* tool error rather than a review */ }
    return true
  })
  const enabled =
    r.tools
      ?.map((t) => t.function?.name)
      .filter((n) => n?.startsWith('world_'))
      .sort()
      .join(',') === 'world_edit,world_query,world_read,world_simulate,world_submit'
  const read = (i) => {
    try {
      return JSON.parse(tools[i].content)
    } catch {
      return {}
    }
  }
  const base = read(0).base ?? 1
  const text = '灯芯轻轻一跳，远处的铁索又响了。'
  const page = { op: 'work.write', unit: 'draft-' + base, chapter: '夜汛', paragraphs:[text] }
  const prior =
    base === 2
      ? [
          ['world_read', { draft: read(0).drafts?.[0]?.draft }],
          ['world_read', { since: 1 }]
        ]
      : []
  const signal = read(1).signals?.[0]
  const grounded = {
    op: 'event.put',
    item: {
      id: 'borrow',
      actor: signal?.actor,
      after: [signal?.last?.event],
      at: 5,
      expects: { 邀约对象: '小满' },
      response: { ...signal?.basis, reason: '她想拿回纸条，又不愿承认自己看错了。' },
      fragment: { title: '借橡皮', track: '纸条', detail: '小满借着拿橡皮，试着取回纸条。' }
    }
  }
  const sketch=plan && referenceData(String(tools[1]?.content ?? '')).find((r)=>r.goals)
  const beats = sketch?.goals.map((g) => ({
    op: 'event.put',
    item: {
      id: g.id,
      actor: g.actor,
      at: g.at,
      after: g.after ? [g.after] : undefined,
      fragment: { title: g.title, detail: '演算结果', track: '文化祭' }
    }
  }))
  if (sketch)
    beats.splice(1, 0, {
      op: 'event.put',
      item: {
        id: 'bell-live',
        at: 7,
        fragment: { title: '礼堂钟响', track: '文化祭', detail: '门外响起钟声。' }
      }
    })
  const openWriting = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('继续写下一章')
  )
  const firstStory = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('新建故事《末班车》')
  )
  const setting = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('补充人物和车站')
  )
  const revision = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('细写发现车票')
  )
  const correction = messages.some(
    (m) => m.role === 'user' && JSON.stringify(m.content).includes('删除误建的周临')
  )
  const firstSteps = revision
    ? [
        [
          'world_edit',
          {
            objective: '改写发现车票的过程',
            changes: [
              {
                op: 'passage.write',
                id: 'ticket-2',
                text:
                  '两束光从车窗外扫过。' + '周宁用手背擦过结雾的车窗。'.repeat(34) + '车票印的是明天的日期。'
              }
            ]
          }
        ],
        ['world_submit', { draft: read(0).draft }]
      ]
    : setting && resume
      ? [
          ['world_read', { draft:resume.draft }],
          [
            'world_edit',
            {
              draft: read(0).draft,
              changes: [
                {
                  op: 'entity.put',
                  item: { kind: 'location', id: 'station', name: '青桥站', summary: '仍在运营的夜班车站' }
                }
              ]
            }
          ],
          ['world_submit', { draft: read(1).draft }]
        ]
      : setting
        ? [
            [
              'world_edit',
              {
                objective: '末班车上的人和地点',
                changes: [
                  {
                    op: 'entity.put',
                    item: { kind: 'character', id: 'zhou', name: '周宁', summary: '从未误过点的夜班司机' }
                  },
                  {
                    op: 'entity.put',
                    item: { kind: 'location', id: 'station', name: '青桥站', summary: '已经停用三年的老车站' }
                  },
                  {
                    op: 'entity.put',
                    item: { kind: 'character', id: 'extra', name: '周临' }
                  },
                  {
                    op: 'relation.put',
                    item: { id: 'partner', from: 'character:extra', to: 'character:zhou', label: '搭班' }
                  }
                ]
              }
            ],
            ['world_submit', { draft: read(0).draft }]
          ]
        : firstStory
          ? [
              ['world_read', {}],
              [
                'world_edit',
                {
                  title: '末班车',
                  objective: '让车票的来历保持悬念',
                  changes: [
                    ...scriptedScene({
                      actor: 'zhou',
                      id: 'ticket',
                      chapter: '第一章 雨夜',
                      at: 1,
                      paragraphs: [
                        '周宁关了车灯。最后一名乘客已经在三站前下车了。',
                        '后排的座椅上躺着一张车票，日期是明天。'
                      ]
                    })
                  ]
                }
              ],
              ['world_submit', { draft: read(1).draft }]
            ]
          : null
  const dossier = messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('补全港口档案'))
  const latestMode = [...JSON.stringify(messages).matchAll(/当前创作倾向「([^」]+)」/g)].at(-1)?.[1]
  const auto = messages.filter((m) => m.role === 'user')
    .flatMap((m) => typeof m.content === 'string' ? [m.content] : m.content.map((c) => c.text ?? ''))
    .find((t) => t.includes('自动推进故事，共写'))
  const discuss = !auto && messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('只讨论潮汐'))
  const spontaneous = auto && messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('"续写"'))
  const scene = (i) => {
    const ops = scriptedScene({
      actor: 'p0', at: read(0).horizon + i, id: (spontaneous ? 'dock-' : 'ride-') + i,
      scene: ['候船', '逆流', '灯塔'][i - 1], paragraphs: ['渡船航行的第 ' + i + ' 场。', '灯光闪过。']
    })
    if (spontaneous) {
      const b = ops[0]
      b.history = {
        format: 1, kind: 'scene', act: 'river', order: i, heading: '外景 · 船头 · 夜',
        present: ['p0'], silent: true, start: '渡船迎着上游的水。',
        steps: [{
          kind: 'action', id: 'turn', actor: 'p0', text: '他推过舵柄，渡船调转了方向。',
          facets: [{ id: 'seen', scope: 'external', text: '灯光闪过。' }]
        }],
        end: '渡船越过水面的亮处。'
      }
      b.scene.view = 'external'
      b.scene.picks = [{ beat: b.id, step: 'turn', facet: 'seen' }]
    }
    return ops
  }
  const inventory = messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('核对本场道具'))
  const kit = inventory ? inventoryFixture(read, base) : null
  const film = messages.some((m) => m.role === 'user' && /旗讯.*12 ?秒/.test(JSON.stringify(m.content)))
  const camera = userText.some((s) => s.includes('只改第三镜的机位'))
  const letter = followFixture(read, base, userText, refs.at(-1)) ?? letterFixture(read, base, userText, resume)
  const production = letter ?? (camera ? shotFixture(read,refs.findLast((r) => r.shot)) : film ? filmFixture(read,base) : messages.some((m) => m.role === 'user' && JSON.stringify(m.content).includes('试写关印剧本'))
    ? productionFixture(read, base, messages)
    : null)
  const history = userText.some((s) => s.includes('编排车站的明暗线'))
  const steps = history ? [
    ['world_read',{}],
    ['world_read',{script:true}],
    ['world_edit',{base,objective:'编排明暗线剧本',changes:[
      {op:'entity.put',kind:'thread',id:'ledger',name:'值班簿',profile:{阶段:'发端'}},
      {op:'beat.put',id:'compare',title:'核对日期',threads:['正文','ledger'],
        history:{format:1,kind:'scene',act:'station',heading:'内景 · 车站值班室 · 夜',present:['zhou'],
          start:'车票摊在值班簿旁。', silent:true,steps:[
            {id:'press',kind:'action',actor:'zhou',text:'周宁把车票压在值班簿上。'},
            {id:'date',kind:'action',actor:'zhou',text:'他对齐两行日期，发现值班簿也比今天快了一天。'}
          ],end:'车票盖住了值班员的签名。'},intent:'找出错印的车票',
        choice:'核对值班簿',stakes:'错过交车时间',attempt:{id:'check',at:2,actor:'zhou'}},
      {op:'beat.put',id:'erase',title:'未寄出的信',threads:['ledger'],
        story:'值班员取走了夹在封底的信。',intent:'保守秘密',choice:'取信',stakes:'留下痕迹',
        attempt:{id:'take-letter',at:3,actor:'clerk'}},
      {op:'advance',to:2}
    ]}],
    ['world_read',{script:true,thread:'ledger',draft:read(2).draft}],
    ['world_submit',{draft:read(2).draft}]
  ] : production ? production.steps : inventory ? kit.steps : discuss ? [] : auto ? [
    ['world_read', {}],
    ['world_edit', {
      base, line: read(0).line, objective: '逆水行舟',
      ...(spontaneous && { milestones: ['渡船逆流驶近灯塔'] }),
      checks: spontaneous ? undefined : JSON.parse(auto.replaceAll('\\','').match(/checks:(\[\{.+?\}\])/)?.[1] ?? '[]'), changes: scene(1)
    }],
    ['world_edit', { draft: read(1).draft, changes: [...scene(2), ...scene(3)],
      ...(spontaneous && {
        reached: [{ index: 1, beat: 'dock-3', step: 'turn', change: '渡船转向灯塔', wait: '岸上尚无人看见渡船' }]
      })
    }],
    ['world_submit', { draft: read(2).draft, pause: '聚焦渡船' }]
  ] : dossier ? [
    ['world_read', {}],
    ['world_edit', {
      objective: '灯塔夜航与港务处的联络',
      changes: [
        { op: 'entity.patch', ref: 'character:沈澄', profile: { 身份: '夜航引水员', 呼号: '浮标' } },
        { op: 'entity.put', item: { kind: 'character', id: '岑遥', name: '岑遥', profile: { 性别: '女', 身份: '译电员' } } },
        { op: 'entity.put', item: { kind: 'thread', id: '密电', name: '北岸密电', profile: { 核心问题: '谁发出信号', 阶段: '初现' } } },
        { op: 'relation.put', item: { id: 'a1', from: 'character:岑遥', to: 'faction:港务处', label: '驻站译电' } },
        { op: 'relation.put', item: { id: 'a2', from: 'character:罗岚', to: 'faction:港务处', label: '执掌' } }
      ]
    }],
    ['world_edit', { draft: read(1).draft, changes: [
      ...scriptedScene({ id: 'lantern', at: 10, actor: '沈澄', chapter: '北岸微光',
        detail: '陆七交还密信，沈澄决定带他一同出港。', relation: ['沈澄', '陆七', '同行'],
        paragraphs: ['灯还亮着。沈澄把缆绳递给陆七，指了指北岸。'] }).slice(0,2),
      { op: 'beat.put', id:'intercept', title:'截获密电', history:{format:1,kind:'note',text:'出现第三组不明呼号。'}, threads:['密电'], intent:'查清信号',choice:'岑遥尝试译电',stakes:'暴露行动',
        attempt:{id: 'code', actor:'岑遥', at:10, fragment:{title:'截获密电', detail:'出现第三组不明呼号。',
        offstage:true, origin:'scene-lantern',track:'密电',relation:['岑遥','沈澄','通报']}} },
      { op: 'relation.put', item: { id: 'a3', from: 'character:罗岚', to: 'character:沈澄', label: '委托', ended: true, event: 'scene-lantern' } },
      { op:'work.write', unit:'lantern', chapter:'北岸微光', paragraphs:['灯还亮着。沈澄把缆绳递给陆七，指了指北岸。'] }
    ] }],
    ['world_submit', { draft: read(2).draft }]
  ] :
    (correction
      ? [
          ['world_query', { type: 'character', query: '周临' }],
          ['world_read', { removal: read(0).results?.[0]?.ref }],
          ['world_edit', { base: read(1).base, changes: [read(1).operation] }],
          ['world_submit', { draft: read(2).draft }]
        ]
      : firstSteps) ??
    (openWriting && read(0).world === '纸条的背面'
      ? [
          ['world_read', {}],
          ['world_simulate', { until: 4, assumptions: [] }],
          [
            'world_edit',
            {
              base,
              changes: [
                ...scriptedScene({
                  actor: '小满',
                  id: 'face',
                  chapter: '正面',
                  at: 4,
                  paragraphs: [
                    '小满忍着没点开语音，直到夏禾冲她指了指耳机。',
                    '“你翻个面。”',
                    '小满抬手把手机翻了个面，惹得夏禾一阵笑。'
                  ]
                })
              ]
            }
          ],
          ['world_submit', { draft: read(2).draft }]
        ]
      : resume
        ? [
            ['world_read', { draft:resume.draft }],
            [
              'world_edit',
              {
                draft: read(0).draft,
                changes: [
                  { op: 'promise.defer', id: 'knot' },
                  { op: 'passage.write', id: 'answer-2', text: '陆七看了眼蓝绳结，摇了摇头。' }
                ]
              }
            ],
            ['world_submit', { draft: read(1).draft }]
          ]
        : openWriting
          ? [
              ['world_read', {}],
              ['world_simulate', { until: 12, assumptions: [] }],
              [
                'world_edit',
                {
                  base,
                  changes: [
                    ...scriptedScene({
                      actor: '陆七',
                      id: 'answer',
                      chapter: '第二章',
                      at: 12,
                      paragraphs: [
                        '塔楼下响了两声。',
                        '陆七承认，信角的蓝绳结是他打的。',
                        '她攥着信，直到窗外最后一盏灯也熄了。'
                      ]
                    }),
                    { op: 'promise.payoff', id: 'knot', quote: '蓝绳结是他打的' }
                  ]
                }
              ],
              ['world_submit', { draft: read(2).draft }]
            ]
          : plan
            ? [
                ['world_read', {}],
                ['world_read', {sketch:plan.sketch}],
                [
                  'world_simulate',
                  {
                    base: sketch?.base,
                    draft: sketch?.draft,
                    until: sketch?.until,
                    paths: [
                      { id: '坦白', changes: beats },
                      { id: '犹豫', changes: beats?.slice(0, 2) }
                    ]
                  }
                ]
              ]
            : pinned
              ? [['world_read', { focus }]]
              : campus
                ? [
                    ['world_read', {}],
                    ['world_simulate', { base, until: 6 }],
                    [
                      'world_edit',
                      {
                        base,
                        objective: '试演语音送达',
                        changes: [
                          { op: 'advance', to: 4 },
                          {
                            op: 'anchor.put',
                            item: {
                              id: 'knows',
                              title: '小满知道了邀约对象',
                              condition: {
                                kind: 'belief',
                                actor: '小满',
                                key: '邀约对象',
                                equals: '小满',
                                at: 5
                              }
                            }
                          },
                          ...['borrow', 'ask'].map((event, i) => ({
                            op: 'anchor.put',
                            item: {
                              id: event,
                              title: i ? '直接开口' : '借橡皮试探',
                              strength: 'exploratory',
                              condition: { kind: 'event', event, before: 6 }
                            }
                          }))
                        ]
                      }
                    ],
                    ['world_read', { draft: read(2).draft, actor: '小满', at: 4 }],
                    [
                      'world_edit',
                      {
                        draft: read(2).draft,
                        changes: [
                          grounded,
                          { op: 'advance', to: 5 },
                          {
                            op:'beat.put',id:'reply',threads:['正文'],intent:'取回纸条',choice:'借橡皮',stakes:'可能被发现',
                            sources:['event:borrow'], scene:{show:['借橡皮'],goal:'呈现误会',stop:'橡皮交给小满'}
                          },
                          {
                            op: 'work.write',unit:'reply',
                            paragraphs:['“借块橡皮。”小满把手伸向纸条。夏禾看了看她掌心的两块橡皮，把第三块放了上去。']
                          }
                        ]
                      }
                    ],
                    ['world_read', { draft: read(4).draft, actor: '林澈', at: 5 }],
                    ['world_query', { draft: read(4).draft, type: 'signal', state: 'answered' }],
                    [
                      'world_simulate',
                      {
                        draft: read(2).draft,
                        until: 5,
                        shared: ['knows'],
                        paths: [
                          { id: '试探', anchors: ['borrow'], changes: [grounded] },
                          {
                            id: '直说',
                            anchors: ['ask'],
                            changes: [
                              {
                                op: 'event.put',
                                item: {
                                  ...grounded.item,
                                  id: 'ask',
                                  response: { ...grounded.item.response, reason: '决定向同桌说清楚' },
                                  fragment: {
                                    title: '直接要回纸条',
                                    track: '纸条',
                                    detail: '小满说出了自己的误会。'
                                  }
                                }
                              }
                            ]
                          }
                        ]
                      }
                    ],
                    ['world_submit', { draft: read(4).draft }]
                  ]
                : [
                    ['world_read', {}],
                    ['world_simulate', { base, until: 16 }],
                    ['world_query', { query: '罗岚', type: 'character' }],
                    [
                      'world_query',
                      { from: read(2).results?.[0]?.ref ?? 'character:罗岚', depth: 2, type: 'event' }
                    ],
                    [
                      'world_edit',
                      {
                        base,
                        objective: '推进暗线并写出铁索声',
                        checks: [{ kind: 'passage', id: page.unit+'-1', contains: '铁索' }],
                        changes: scriptedScene({id:page.unit,chapter:page.chapter,actor:'沈澄',at:read(1).at??9,paragraphs:['灯芯微动。']})
                      }
                    ],
                    ['world_edit', { draft: read(4).draft, changes: [page] }],
                    ['world_submit', { draft: read(5).draft }],
                    ...prior
                  ])
  let [name, args] = steps[tools.length] ?? []
  if (name === 'world_submit' && tools.some((_, i) => read(i).draft === args.draft && read(i).preflight)) {
    const check = checks.get(args.draft)
    if (!check) {
      name = 'world_read'
      args = { draft: args.draft, preflight: true }
    } else {
      const reasons = {
        offstage: '场外人物暂未获得新的行动机会。',
        relations: '当事人仍然按照原先的约定行动。',
        effects: '短暂的接触没有改变事实或送达新的消息。'
      }
      args = { ...args, preflight: check.preflight }
      for (const key of check.required) args[key] = reasons[key]
    }
  }
  const call = enabled && !!name
  if (call && dossier && !checks.size && [2, 3].includes(tools.length) && model.listenerCount('savedStep'))
    await new Promise((resolve) => model.emit('savedStep', tools.length - 1, resolve))
  const firstResult =
    setting && resume && !revision
      ? read(0).feedback === '车站还在运营' && read(2).status === 'pending'
      : revision || setting
        ? read(1).status === 'pending'
        : firstStory
          ? read(0).base === 0 && read(2).status === 'pending'
          : null
  const ok = history ? read(1).total===1 && read(3).total===2 && read(4).status==='pending' &&
    JSON.stringify(messages).includes('世界剧本是世界历史的正文') &&
    userText.join('\n').match(/当前创作倾向「通用」/g)?.length===1
    : production ? production.ok : inventory ? kit.ok :
    discuss ? latestMode === '自动推进' && JSON.stringify(messages).includes('只讨论时不建稿') :
    spontaneous ? latestMode === '自动推进' && JSON.stringify(messages).includes('创作倾向仅补足未说明的偏好') &&
      read(0).currentChapter?.paragraphs === 7 && read(1).validation?.journey?.done === 0 && read(1).status === 'blocked' &&
      read(2).status === 'validated' && read(3).status === 'pending' :
    auto ? latestMode === '设定优先' && read(1).status === 'blocked' && read(2).status === 'validated' &&
    read(3).status === 'pending' && auto.includes('接续末章') && userText.some((s) => s.includes('沿河而上')) :
    dossier ? read(3).status === 'pending' :
    (correction
      ? read(1).relations === 1 && read(2).changes?.removed?.total === 2 && read(3).status === 'pending'
      : firstResult) ??
    (openWriting && read(0).world === '纸条的背面'
      ? read(1).arrivals?.[0].beliefs.邀约对象 === '小满' && read(3).status === 'pending'
      : resume
        ? read(0).feedback?.includes('未回收') && read(1).step === 2 && read(2).status === 'pending'
        : openWriting
          ? read(1).timeline?.some((e) => e.changes.港簿) && read(3).status === 'pending'
          : sketch
            ? read(0).line === sketch.line && read(2).shared?.length === 2
            : pinned
              ? read(0).selection?.ref === 'character:沈澄' && read(0).horizon === 9
              : campus
                ? signal?.last?.event === 'pass' &&
                  read(3).mind?.beliefs?.邀约对象 === '小满' &&
                  read(5).mind?.beliefs?.邀约对象 === '小满' &&
                  !JSON.stringify(read(5)).includes('暗恋') &&
                  read(6).results?.length === 1 &&
                  read(7).shared?.[0]?.allMet &&
                  read(8).status === 'pending'
                : read(4).status === 'blocked' &&
                  read(5).status === 'validated' &&
                  read(5).validation?.ok &&
                  read(6).status === 'pending' &&
                  read(3).results?.length > 0 &&
                  (base === 1 || (read(7).committed === 2 && read(8).to === 2)))
  const delta = call
    ? {
        role: 'assistant',
        tool_calls: [
          {
            index: 0,
            id: 'call_' + crypto.randomUUID(),
            type: 'function',
            function: { name, arguments: JSON.stringify(args) }
          }
        ]
      }
    : {
        role: 'assistant',
        content: enabled
          ? ok
            ? letter ? letter.message : camera ? '已送审第三镜的低机位版本，其余三镜保留。' : film ? '《旗讯》剧本和分镜已合并送审。四镜共 12 秒，24 帧每秒。' : production ? '剧本与两份作品已送审。' : inventory ? '草稿中有二十件，试演卸下一件后余十九件。' : discuss ? '本轮只讨论，不改稿。' : spontaneous ? '已接续末章。' : sketch
              ? '两条候选已试演。'
              : pinned
                ? '已核对沈澄在 T9 的关联。'
                : history ? '明暗线剧本已送审。' : correction
                  ? '人物和关系移除稿已送审。'
                  : revision
                    ? '改写稿已送审。'
                    : setting
                      ? '人物和车站设定已送审。'
                      : '本轮正文已送审。'
            : '任务验收失败。'
          : firstStory
            ? '末班车'
            : '灯塔来信'
      }
  const chunk = (delta, end = null) => ({
    id: 'test',
    object: 'chat.completion.chunk',
    created: 1,
    model: 'world-fixture',
    choices: [{ index: 0, delta, finish_reason: end }]
  })
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  for (const part of [chunk(delta), chunk({}, call ? 'tool_calls' : 'stop')])
    res.write('data: ' + JSON.stringify(part) + '\n\n')
  res.end('data: [DONE]\n\n')
})
