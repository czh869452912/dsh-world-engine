export const workbench = {
    id: 'workbench',
    panels: [
        { id: 'activity', title: '动态', order: 10 },
        { id: 'atlas', title: '图谱', order: 30 },
        { id: 'review', title: '审阅', order: 80 },
        { id: 'history', title: '记录', order: 90 },
        {
            id: 'context',
            placement: 'diagnostics',
            title: '上下文',
            order: 100,
            rows: (_, context) => [
                { title: '本轮世界摘要 · ' + context.used + ' / ' + context.budget + ' 字符', detail: context.text },
                ...context.failed.map((source) => ({ title: source + ' · 摘要生成失败', detail: '已跳过该来源。' })),
                ...context.trace.map((t) => ({
                    title: t.source + ' · ' + { included: '已纳入', duplicate: '重复', budget: '超出预算' }[t.result],
                    detail: '优先级 ' + t.priority + ' · ' + t.size + ' 字符'
                }))
            ]
        }
    ]
};
