function turns(v, at = v.through) {
    const visible = v.events.filter((e) => e.at <= at);
    const success = new Set(visible.filter((e) => e.status === 'success').map((e) => e.id));
    const written = new Map();
    for (const p of v.project.passages)
        if (success.has(p.event))
            for (const ref of [p.event, ...p.reveals])
                written.set(ref, p.id);
    return visible
        .flatMap((e) => {
        if (!e.decision?.assessment || e.status === 'expired')
            return [];
        const passage = written.get(e.id);
        const title = e.status === 'failed' ? e.actor + '的行动受阻' : (e.fragment?.title ?? e.decision.rule);
        const pursuit = e.decision.pursuit;
        const reason = e.status === 'failed'
            ? e.issues.map((i) => i.key + ' · ' + (i.kind === 'busy' ? '资源被占用' : '条件不符')).join('，')
            : pursuit?.changedFrom
                ? pursuit.changedFrom + ' → ' + e.decision.rule
                : pursuit
                    ? '阶段 ' + pursuit.stage + '/' + pursuit.total
                    : e.decision.assessment.sources.length
                        ? '新消息改变了行动选择'
                        : '人物或势力主动采取行动';
        return [
            {
                title,
                detail: reason +
                    ' · ' +
                    (e.goal?.startsWith('agency:') ? e.goal.slice(7) : (e.fragment?.track ?? e.actor)),
                passage,
                event: e.id,
                at: e.at,
                state: passage ? 'used' : 'open',
                priority: pursuit?.changedFrom
                    ? 4
                    : e.status === 'failed'
                        ? 3
                        : e.id.includes(':break-') || e.id.endsWith(':counter')
                            ? 2
                            : 1
            }
        ];
    })
        .sort((a, b) => b.priority - a.priority || b.at - a.at);
}
export const opportunities = {
    id: 'opportunities',
    appliesTo: (v, at) => v.events.some((e) => e.at <= at && e.decision?.assessment),
    nodes: ['opportunity'],
    graph(v, at, { add, edge }) {
        for (const t of turns(v, at)) {
            const ref = add('opportunity', t.event, t.title, t, t.detail, t.at, t.state);
            edge('event:' + t.event, ref, 'turn', t.event);
            if (t.passage)
                edge(ref, 'passage:' + t.passage, 'used');
        }
    },
    context: ({ view }) => {
        const count = turns(view).filter((t) => t.state === 'open').length;
        return count
            ? [
                {
                    priority: 88,
                    text: '未写入正文的行动转折 ' +
                        count +
                        ' 个。可用 world_query 查询 opportunity，state=open，写入前核对视角。'
                }
            ]
            : [];
    },
    panels: [
        {
            id: 'opportunities',
            placement: 'attention',
            order: 15,
            title: '暗线',
            rows: (v) => turns(v)
                .filter((t) => !t.passage)
                .map((t) => ({ title: 'T' + t.at + ' · ' + t.title, detail: t.detail, event: t.event }))
        }
    ]
};
