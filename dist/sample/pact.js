import { applyBatch } from '../application/operations.js';
import { blank } from '../project/model.js';
export function pact(name, registry) {
    const profile = (id, values, fears = {}) => ({
        op: 'profile.put',
        item: { id, values, fears, limits: [] }
    });
    const faction = (id, actor, purpose) => ({
        op: 'faction.put',
        item: { id, purpose, members: [{ actor, role: '代表' }] }
    });
    const stock = (id, owner) => ({ op: 'stock.put', item: { id, owner: 'faction:' + owner } });
    return applyBatch(blank(name), [
        faction('渡船会', '沈澄', '运送灾民'),
        faction('观潮局', '罗岚', '守住水道'),
        profile('沈澄', { 救人: 80, 背约: 15 }, { 风浪: 20, 背约: 5 }),
        profile('faction:渡船会', { 海图: 50 }),
        profile('罗岚', { 灯油: 20 }),
        profile('faction:观潮局', { 快艇: 30 }),
        stock('快艇', '渡船会'),
        stock('灯油', '渡船会'),
        stock('海图', '观潮局'),
        {
            op: 'deal.put',
            item: {
                id: '雾港同盟',
                from: { actor: '沈澄', faction: '渡船会', give: '快艇' },
                to: { actor: '罗岚', faction: '观潮局', give: '海图' },
                extra: '灯油',
                at: 1,
                until: 12,
                delay: 2,
                minimum: 0,
                breakWhen: { 封航: true }
            }
        },
        ...['受困', '获救', '封航'].map((key) => ({ op: 'domain.set', key, values: [true, false] })),
        {
            op: 'event.put',
            item: {
                id: 'alarm',
                at: 4,
                sets: { 受困: true },
                messages: [
                    {
                        to: '沈澄',
                        via: '岸哨',
                        delay: 1,
                        believes: { 受困: true },
                        memory: { note: '岸哨认出了逆潮的求救旗。', trust: { person: '岸哨', delta: 15 } }
                    }
                ],
                fragment: { title: '滩头升起求救旗', track: '救援', detail: '一队人被困在沙洲。' }
            }
        },
        {
            op: 'drive.put',
            item: {
                id: '先救滩头',
                actor: '沈澄',
                faction: '渡船会',
                at: 1,
                until: 12,
                when: { 受困: true },
                target: { 获救: true },
                benefits: ['救人'],
                risks: ['风浪']
            }
        },
        {
            op: 'rule.put',
            item: {
                id: '放下救生筏',
                actor: '沈澄',
                needs: { 受困: true },
                sets: { 获救: true },
                fragment: { title: '沈澄放下救生筏', track: '救援', detail: '先把沙洲上的人接回来。' }
            }
        },
        {
            op: 'event.put',
            item: {
                id: 'closure',
                at: 7,
                sets: { 封航: true },
                messages: [{ to: '沈澄', via: '急报', believes: { 封航: true } }],
                fragment: { title: '封航令到港', track: '港务', detail: '航路即将关闭。' }
            }
        },
        {
            op: 'passage.write',
            id: 'flag',
            event: 'alarm',
            chapter: '逆潮',
            text: '潮水往西退。沙洲上的白旗却朝东倒，旗角缝着半枚铜钱。'
        },
        {
            op: 'passage.write',
            id: 'coin',
            event: 'alarm',
            chapter: '逆潮',
            text: '岸哨取出半枚铜钱，缺口正对着旗上的那一半。'
        },
        {
            op: 'promise.put',
            item: {
                id: 'token',
                question: '谁在沙洲上等岸哨？',
                seed: { passage: 'flag', version: 'pact', quote: '旗角缝着半枚铜钱' },
                evidence: [{ passage: 'coin', version: 'pact', quote: '缺口正对着旗上的那一半' }],
                earliest: 3,
                due: 5
            }
        },
        { op: 'advance', to: 5 }
    ], 'pact', registry).project;
}
