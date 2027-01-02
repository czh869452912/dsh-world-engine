import { blank } from '../project/model.js';
import { applyBatch } from '../application/operations.js';
export function tide(name, registry) {
    const actor = '沈澄', window = { at: 1, until: 12 };
    const goal = (id, stage, thread) => ({
        op: 'goal.put',
        item: { id, actor, ...window, target: { [id]: true }, motive: { id: '保住渡口', stage, thread } }
    });
    const rule = (id, key, trust) => ({
        op: 'rule.put',
        item: {
            id,
            actor,
            needs: {},
            sets: { [key]: true },
            cost: trust ? 1 : 3,
            ...(trust && { trust: { person: '罗岚', min: trust } })
        }
    });
    const supply = (id, needs, sets, cost = 1, trust = false) => ({
        op: 'rule.put',
        item: { id, actor: '陆七', needs, sets, cost, ...(trust && { trust: { person: '周掌柜', min: 0 } }) }
    });
    const first = goal('清点船只', 1, '渡口');
    return applyBatch(blank(name), [
        { op: 'domain.set', key: '潮位', values: ['涨', '落'] },
        { op: 'domain.set', key: '清点船只', values: [true] },
        { op: 'domain.set', key: '安排引航', values: [true] },
        {
            op: 'faction.put',
            item: {
                id: '渡船会',
                purpose: '守住雾中的航路',
                members: [
                    { actor: '罗岚', role: '瞭望' },
                    { actor, role: '领航' },
                    { actor: '陆七', role: '账房' }
                ]
            }
        },
        {
            op: 'event.put',
            item: {
                id: 'tide',
                at: 0,
                fragment: { title: '浮标没入水中', track: '潮汐', detail: '罗岚读到旧浮标的水位。' },
                messages: [{ to: '罗岚', via: '浮标', believes: { 潮位: '涨' } }]
            }
        },
        {
            op: 'dispatch.put',
            item: {
                id: '水情',
                actor: '罗岚',
                faction: '渡船会',
                role: '领航',
                key: '潮位',
                via: '浮标',
                channel: '三声哨',
                delay: 2,
                ...window
            }
        },
        {
            op: 'event.put',
            item: {
                id: 'gauge',
                at: 5,
                fragment: { title: '新水尺露出刻痕', track: '潮汐', detail: '沈澄走到堤旁核对。' },
                messages: [{ to: actor, via: '水尺', believes: { 潮位: '落' } }]
            }
        },
        {
            op: 'verify.put',
            item: { id: '复测', actor, report: '水情', via: '水尺', reward: 30, penalty: 30, ...window }
        },
        { ...first, item: { ...first.item, trigger: { via: '三声哨' } } },
        { op: 'goal.put', item: { ...goal('安排引航', 2, '引航').item, at: 7 } },
        { op: 'domain.set', key: '急单', values: [true, false] },
        {
            op: 'event.put',
            item: {
                id: 'order',
                at: 0,
                fragment: { title: '岛上来信求药', track: '送药', detail: '岛上急需一箱药，陆七接了急单。' },
                messages: [{ to: '陆七', via: '药铺', believes: { 急单: true } }]
            }
        },
        // The inspection on one thread can invalidate another actor's preferred route.
        {
            op: 'rule.put',
            item: {
                ...rule('核查名册', '清点船只').item,
                fragment: { title: '核查名册', track: '渡口', detail: '沈澄在名册上找到了周掌柜涂改的船号。' },
                messages: [
                    {
                        to: '陆七',
                        via: '查验回单',
                        memory: { note: '周掌柜涂改了船号。', trust: { person: '周掌柜', delta: -30 } }
                    }
                ]
            }
        },
        ...['备灯', '点货', '装船', '药到'].map((key) => ({ op: 'domain.set', key, values: [true] })),
        { op: 'profile.put', item: { id: '陆七', values: { 救急: 60 }, fears: {}, limits: [] } },
        {
            op: 'drive.put',
            item: {
                id: '送药上岛',
                actor: '陆七',
                ...window,
                when: { 急单: true },
                target: { 药到: true },
                benefits: ['救急'],
                risks: [],
                commitment: { thread: '送药', milestones: [{ 备灯: true }], withdrawVia: '药铺撤单' }
            }
        },
        supply('点亮船灯', {}, { 备灯: true }),
        supply('清点药箱', { 备灯: true }, { 点货: true }),
        supply('药箱装船', { 点货: true }, { 装船: true }),
        supply('托周掌柜送药', { 装船: true }, { 药到: true }, 1, true),
        supply('亲自绕行北汊', { 装船: true }, { 药到: true }, 3),
        rule('委托罗岚', '安排引航', 20),
        rule('亲自引航', '安排引航'),
        { op: 'domain.set', key: '灯油', values: [0, 1, 2, 3] },
        { op: 'event.put', item: { id: 'oil', at: 0, sets: { 灯油: 3 } } },
        { op: 'position.put', actor: '叶舟', location: '南渡口' },
        {
            op: 'journey.put',
            item: {
                id: '补给',
                actor: '叶舟',
                from: '南渡口',
                to: '雾灯塔',
                depart: 2,
                duration: 3,
                uses: ['白鹭号'],
                consume: { 灯油: 2 }
            }
        },
        {
            op: 'event.put',
            item: {
                id: '借船',
                at: 3,
                actor: '周掌柜',
                uses: ['白鹭号'],
                fragment: { title: '试借白鹭号', track: '渡口', detail: '周掌柜想借船离港。' }
            }
        },
        { op: 'domain.set', key: '风暴', values: [false, true] },
        { op: 'domain.set', key: '桐油', values: [0, 1, 2, 3, 4] },
        { op: 'domain.set', key: '油籽', values: [0, 1, 2, 3, 4] },
        { op: 'event.put', item: { id: 'mill', at: 0, sets: { 风暴: false, 油籽: 3, 桐油: 0 } } },
        {
            op: 'routine.put',
            item: {
                id: '山口起风',
                at: 2,
                every: 12,
                sets: { 风暴: true },
                fragment: { title: '山口起风', track: '气象', detail: '山风吹开了油坊的顶窗。' }
            }
        },
        {
            op: 'routine.put',
            item: {
                id: '风势平息',
                at: 5,
                every: 12,
                sets: { 风暴: false },
                fragment: { title: '风势平息', track: '气象', detail: '风停后，油坊重新开门。' }
            }
        },
        {
            op: 'routine.put',
            item: {
                id: '油坊早班',
                actor: '阿茶',
                at: 1,
                every: 7,
                duration: 3,
                consume: { 油籽: 1 },
                produce: { 桐油: 1 },
                uses: ['石磨'],
                interruptWhen: { 风暴: true },
                fragment: { title: '压榨桐油', track: '油坊', detail: '阿茶守着石磨，替渡船会榨油。' }
            }
        },
        { op: 'advance', to: 4 }
    ], 'tide', registry).project;
}
