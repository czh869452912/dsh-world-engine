export function theatre(misled = true) {
    return {
        world: '剧团',
        branch: misled ? '误传' : '对照',
        domains: {
            首演: ['照常', '取消'],
            戏服: ['衣柜', '甲', '乙'],
            替补位置: ['宿舍', '后台'],
            登台: [true, false]
        },
        actions: [
            {
                id: '准备',
                at: 0,
                sets: { 首演: '照常', 戏服: '衣柜', 替补位置: '宿舍', 登台: false },
                messages: [{ to: '替补', via: '排班表', believes: { 首演: '照常' } }]
            },
            ...(misled
                ? [{ id: '误传', at: 1, messages: [{ to: '替补', via: '口信', believes: { 首演: '取消' } }] }]
                : []),
            { id: '更正', at: 1, messages: [{ to: '替补', via: '电报', delay: 4, believes: { 首演: '照常' } }] },
            ...['甲', '乙'].map((actor) => ({
                id: '领衣-' + actor,
                at: 2,
                actor,
                goal: '赶上首演',
                priority: actor === '甲' ? 1 : 0,
                needs: { 戏服: '衣柜' },
                sets: { 戏服: actor }
            })),
            {
                id: '赶往剧场',
                at: 2,
                until: 3,
                actor: '替补',
                goal: '准时到场',
                expects: { 首演: '照常' },
                needs: { 替补位置: '宿舍' },
                sets: { 替补位置: '后台' }
            },
            {
                id: '替补登台',
                at: 4,
                until: 4,
                actor: '替补',
                goal: '参加谢幕',
                expects: { 首演: '照常' },
                needs: { 替补位置: '后台', 首演: '照常' },
                sets: { 登台: true }
            }
        ]
    };
}
