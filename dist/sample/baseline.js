import { project } from '../engine/world.js';
export const days = ['潮退', '夜汛', '追船', '回声'];
export const hero = '沈澄';
export function harbor(closed) {
    return {
        days: days.length, conditions: [closed ? 'closed' : 'open'],
        clues: [{ title: '缺角的铜印', seed: 'seal', evidence: 'letter', payoff: 'match', due: 4 }],
        actions: [
            { id: 'seal', track: '寻父', day: 1, title: '拾到铜印', witnesses: [hero],
                detail: '潮水从旧码头撤去。沈澄在石缝里摸到一枚铜印，右下角缺了一小块。那是父亲随身带的东西。',
                requires: [], relation: [hero, '沈舟', '父女'] },
            { id: 'order', track: '港务', day: 1, title: '风暴将至', witnesses: [hero],
                detail: '港务长罗岚托沈澄去点亮西灯塔。入夜前，她必须决定是否落下拦船索。',
                requires: [], relation: ['罗岚', hero, '委托'] },
            { id: 'parcel', track: '密信', day: 1, title: '托付密信', witnesses: ['陆七', '沈舟'],
                detail: '沈舟躲在盐仓里，把封好的信交给陆七，嘱咐他赶在涨潮前送去外海。',
                requires: [], relation: ['沈舟', '陆七', '托信'] },
            { id: 'light', track: '寻父', day: 2, title: '灯塔复明', witnesses: [hero], requires: ['order'],
                detail: '沈澄点着灯芯。海面浮出一条小艇，船尾挂着父亲常用的蓝布。' },
            { id: 'port', track: '港务', day: 2, title: closed ? '落索封港' : '保留航道', witnesses: [hero],
                requires: ['order'], detail: closed ? '罗岚命人绞起铁索，港内的船只一律靠岸。' : '罗岚给最后一批船留出了航道。' },
            { id: 'boat', track: '密信', day: 2, title: '借到快艇', witnesses: ['陆七'], requires: ['parcel'],
                detail: '陆七在码头借到一艘快艇，把信塞进袖口，解开缆绳。' },
            { id: 'sail', track: '密信', day: 3, when: 'open', title: '快艇出海', witnesses: ['陆七'], requires: ['boat', 'port'],
                detail: '航道尚通，陆七把信带出了港口。' },
            { id: 'hide', track: '密信', day: 3, when: 'closed', title: '转藏灯塔', witnesses: ['陆七'], requires: ['boat', 'port'],
                detail: '铁索拦住快艇。陆七改走旱路，把信藏进灯塔的油箱。' },
            { id: 'letter', track: '寻父', day: 3, phase: 1, title: '发现信封', witnesses: [hero], requires: ['light', 'hide'],
                detail: '傍晚换油时，一封信从箱盖夹层里滑了下来。火漆的右下角恰好空了一块。' },
            { id: 'wake', track: '寻父', day: 3, phase: 1, title: '只剩尾浪', witnesses: [hero], requires: ['light', 'sail'],
                detail: '沈澄跑到堤岸尽头。海上只剩一道泛白的尾浪。' },
            { id: 'match', track: '寻父', day: 4, title: '印痕吻合', witnesses: [hero], requires: ['seal', 'letter'],
                detail: '沈澄把铜印轻轻贴在火漆上。缺口严丝合缝。信纸上有父亲的笔迹，落款是三天前。' },
            { id: 'offshore', track: '密信', day: 4, title: '外海交接', witnesses: ['陆七'], requires: ['sail'],
                detail: '陆七把密信交给接应人。下一次交接将在月末。' },
            { id: 'ask', track: '寻父', day: 4, title: '追问去向', witnesses: [hero], requires: ['wake'],
                detail: '罗岚递来昨夜的出港簿。沈澄用指甲划过最后一个名字，陆七。', relation: [hero, '陆七', '追查'] }
        ]
    };
}
export const preview = (day, closed, author) => project(harbor(closed), day, author ? null : hero);
