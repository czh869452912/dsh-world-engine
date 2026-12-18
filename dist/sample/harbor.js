import { advance, disclose, readWork, received } from '../engine/index.js';
export const days = ['潮退', '夜汛', '追船', '回声'];
export const hero = '沈澄';
const courier = '陆七';
const seal = {
    track: '寻父',
    title: '拾到铜印',
    detail: '沈澄从石缝里摸出一枚铜印。右下角缺了一小块，那是父亲随身带的东西。',
    relation: [hero, '沈舟', '父女']
};
const order = {
    track: '港务',
    title: '风暴将至',
    detail: '港务长罗岚托沈澄点亮西灯塔，入夜前要决定是否封港。',
    relation: ['罗岚', hero, '委托']
};
const light = {
    track: '寻父',
    title: '灯塔复明',
    detail: '沈澄点着灯芯。海面浮出一条小艇，船尾挂着父亲常用的蓝布。'
};
const letter = {
    track: '寻父',
    title: '发现信封',
    detail: '傍晚换油时，一封信从箱盖夹层滑了下来。火漆的右下角恰好空了一块。'
};
const match = {
    track: '寻父',
    title: '印痕吻合',
    detail: '沈澄把铜印贴在火漆上。缺口严丝合缝。信纸上有父亲的笔迹，落款是三天前。'
};
const wake = { track: '寻父', title: '只剩尾浪', detail: '沈澄跑到堤岸尽头。海上只剩一道泛白的尾浪。' };
const ask = {
    track: '寻父',
    title: '追问去向',
    detail: '罗岚递来出港簿。沈澄用指甲划过最后一个名字，陆七。',
    relation: [hero, courier, '追查']
};
const seen = (fragment) => ({ to: hero, via: '亲历', fragment: { ...fragment } });
export function harbor(closed, options = {}) {
    const access = closed ? '封港' : '开放';
    const port = {
        track: '港务',
        title: closed ? '落索封港' : '保留航道',
        detail: closed ? '罗岚命人绞起铁索，港内的船只一律靠岸。' : '罗岚给最后一批船留出了航道。'
    };
    return {
        world: '潮汐来信',
        branch: [
            access,
            options.returned ? '还船' : '留船',
            options.informed === false ? '未知' : '已知',
            options.away ? '离开' : '留守'
        ].join('/'),
        domains: {
            航道: ['封港', '开放'],
            快艇: ['船主', courier],
            信件: [courier, '外海', '灯塔', hero],
            沈澄位置: ['灯塔', '镇上'],
            铜印: [hero]
        },
        actions: [
            {
                id: 'initial',
                at: 0,
                sets: { 快艇: '船主', 航道: '开放' },
                messages: [{ to: courier, via: '昨日通告', believes: { 航道: '开放' } }]
            },
            { id: 'seal', at: 1, actor: hero, sets: { 铜印: hero }, fragment: seal, messages: [seen(seal)] },
            { id: 'order', at: 1, fragment: order, messages: [seen(order)] },
            {
                id: 'parcel',
                at: 1,
                sets: { 信件: courier },
                fragment: {
                    track: '密信',
                    title: '托付密信',
                    detail: '沈舟躲在盐仓里，把信交给陆七，嘱咐他赶在涨潮前送去外海。',
                    relation: ['沈舟', courier, '托信']
                }
            },
            {
                id: 'light',
                at: 3,
                after: ['order'],
                actor: hero,
                sets: { 沈澄位置: '灯塔' },
                fragment: light,
                messages: [seen(light)]
            },
            {
                id: 'port',
                at: 3,
                after: ['order'],
                sets: { 航道: access },
                fragment: port,
                messages: [
                    seen(port),
                    {
                        to: courier,
                        via: '港务通告',
                        delay: options.informed === false ? 4 : 1,
                        believes: { 航道: access }
                    }
                ]
            },
            {
                id: 'boat',
                at: 3,
                after: ['parcel'],
                actor: courier,
                needs: { 快艇: '船主' },
                sets: { 快艇: courier },
                fragment: { track: '密信', title: '借到快艇', detail: '陆七借到一艘快艇，把信塞进袖口，解开缆绳。' }
            },
            ...(options.returned
                ? [{ id: 'return', at: 4, actor: courier, needs: { 快艇: courier }, sets: { 快艇: '船主' } }]
                : []),
            ...(options.away ? [{ id: 'leave', at: 4, actor: hero, sets: { 沈澄位置: '镇上' } }] : []),
            {
                id: 'sail',
                at: 5,
                actor: courier,
                goal: '出港递信',
                choice: '送信',
                priority: 1,
                expects: { 航道: '开放' },
                needs: { 快艇: courier, 航道: '开放', 信件: courier },
                uses: ['快艇'],
                sets: { 信件: '外海' },
                fragment: { track: '密信', title: '快艇出海', detail: '航道尚通，陆七把信带出了港口。' },
                onFailure: {
                    messages: [
                        {
                            to: courier,
                            via: '亲历',
                            fragment: { track: '密信', title: '未能出海', detail: '陆七没能如期出港。' }
                        }
                    ]
                }
            },
            {
                id: 'hide',
                at: 5,
                actor: courier,
                goal: '暂时保全信件',
                choice: '送信',
                expects: { 航道: '封港' },
                needs: { 信件: courier },
                sets: { 信件: '灯塔' },
                fragment: { track: '密信', title: '转藏灯塔', detail: '陆七改走旱路，把信藏进灯塔的油箱。' }
            },
            {
                id: 'letter',
                at: 6,
                actor: hero,
                needs: { 沈澄位置: '灯塔', 信件: '灯塔' },
                sets: { 信件: hero },
                messages: [{ ...seen(letter), believes: { 信件: hero } }],
                fragment: letter
            },
            {
                id: 'wake',
                at: 6,
                after: ['sail'],
                actor: hero,
                needs: { 沈澄位置: '灯塔' },
                fragment: wake,
                messages: [seen(wake)]
            },
            {
                id: 'match',
                at: 7,
                actor: hero,
                expects: { 信件: hero },
                needs: { 铜印: hero, 信件: hero },
                fragment: match,
                messages: [seen(match)]
            },
            {
                id: 'offshore',
                at: 7,
                after: ['sail'],
                fragment: { track: '密信', title: '外海交接', detail: '陆七把密信交给接应人。' }
            },
            { id: 'ask', at: 7, after: ['wake'], actor: hero, fragment: ask, messages: [seen(ask)] }
        ]
    };
}
export function edition(scenario, found) {
    const page = (event, text) => ({ id: event, event, version: '1', text, reveals: [event] });
    const anchor = (passage, quote) => ({ passage, quote, version: '1' });
    return {
        id: '寻父',
        world: scenario.world,
        branch: scenario.branch,
        passages: [
            page('seal', seal.detail),
            page('light', light.detail),
            ...(found
                ? [page('letter', letter.detail), page('match', match.detail)]
                : [page('wake', wake.detail), page('ask', ask.detail)])
        ],
        promises: [
            {
                question: '缺角的铜印',
                seed: anchor('seal', '右下角缺了一小块'),
                earliest: 3,
                due: 4,
                evidence: found ? [anchor('letter', '火漆的右下角')] : [null],
                ...(found && { payoff: anchor('match', '缺口严丝合缝') })
            }
        ]
    };
}
export function preview(day, closed, author, options = {}) {
    if (!Number.isInteger(day) || day < 1 || day > 4)
        throw Error('Invalid day');
    const scenario = harbor(closed, options);
    const run = advance(scenario, day * 2);
    const reports = received(run.events, hero, run.through);
    const fragments = new Map(reports.map((r) => [r.source, r.message.fragment]));
    const events = run.events.flatMap((e) => {
        const f = author ? e.fragment : fragments.get(e.id);
        if (!f)
            return [];
        return [
            {
                id: e.id,
                at: Math.ceil(e.at / 2),
                ...disclose(f),
                causes: e.causes.filter((id) => author ? run.events.some((p) => p.id === id && p.fragment) : fragments.get(id)),
                informedBy: author
                    ? e.informedBy.filter((id) => run.events.some((p) => p.id === id && p.fragment))
                    : []
            }
        ];
    });
    const found = events.some((e) => e.id === 'letter');
    const work = edition(scenario, found);
    const clues = readWork(work, run, day).promises;
    const sail = run.events.find((e) => e.id === 'sail');
    const reasons = sail?.issues.map((i) => i.key + '需要「' + i.expected + '」，实际为「' + i.actual + '」');
    const result = !author || day < 3
        ? undefined
        : sail?.status === 'failed'
            ? '陆七尝试出海失败。' + reasons?.join('。') + '。'
            : sail?.status === 'success'
                ? '陆七带信离港。'
                : '陆七得知封港，改藏密信。';
    return {
        day,
        events,
        clues,
        ...(result && { result: result + (options.away ? '沈澄已经离开灯塔。' : '') })
    };
}
/** Extend new authoring projects only. Existing manuscripts and the offline
 * comparison fixture keep their original timelines. */
export function livingHarbor() {
    const s = harbor(true);
    const actor = '罗岚';
    s.domains.港簿 = ['调取', '封存'];
    s.domains.接应 = ['撤离'];
    s.actions
        .find((a) => a.id === 'order')
        .messages.push({
        to: actor,
        via: '旧事',
        memory: { note: '上次风暴，值夜人冒险送回了失踪船员的名单。', trust: { person: '值夜人', delta: 40 } }
    });
    s.actions.find((a) => a.id === 'hide').messages = [
        {
            to: actor,
            via: '巡夜密报',
            delay: 4,
            memory: { note: '值夜人交来的油箱拓印与封条吻合。', trust: { person: '值夜人', delta: 15 } }
        }
    ];
    s.goals = [
        { id: '封存港簿', actor, at: 6, until: 12, target: { 港簿: '封存' }, trigger: { via: '巡夜密报' } },
        {
            id: '撤走接应人',
            actor: courier,
            at: 8,
            until: 14,
            target: { 接应: '撤离' },
            trigger: { via: '账房口信', believes: { 港簿: '封存' } }
        }
    ];
    s.rules = [
        {
            id: '查档',
            trust: { person: '值夜人', min: 30 },
            actor,
            needs: {},
            sets: { 港簿: '调取' },
            fragment: { title: '夜调港簿', track: '港务', detail: '罗岚让值夜人取出当天的出入港簿。' }
        },
        {
            id: '独自核查',
            actor,
            needs: {},
            sets: { 港簿: '调取' },
            cost: 3,
            fragment: { title: '独查港簿', track: '港务', detail: '罗岚支开值夜人，亲自去库房翻查当晚的港簿。' }
        },
        {
            id: '锁入铁柜',
            actor,
            needs: { 港簿: '调取' },
            sets: { 港簿: '封存' },
            messages: [{ to: courier, via: '账房口信', delay: 2, believes: { 港簿: '封存' } }],
            fragment: { title: '封存港簿', track: '港务', detail: '罗岚给铁柜上了两道锁。账房趁换班托人传话。' }
        },
        {
            id: '发出撤离信号',
            actor: courier,
            needs: { 港簿: '封存' },
            sets: { 接应: '撤离' },
            fragment: { title: '熄灭岸灯', track: '密信', detail: '陆七吹熄岸边的两盏灯，接应的小艇掉头驶入雾中。' }
        }
    ];
    return s;
}
