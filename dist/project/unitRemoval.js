export const removalModes = ['plan', 'unbind', 'result'];
export const removalTitle = { plan: '取消未写编排', unbind: '解绑并保留正文', result: '移除成稿' };
// One preflight for the local author, agent preview and command handler.
// A sample is a versioned author record, never part of the editable project.
export function unitRemoval(p, w, u, mode, events) {
    const pages = new Set(u.result?.pages);
    const requiredBy = w.units.filter((v) => v.requires?.some((r) => r.unit === u.id)).map((v) => v.id);
    const promises = p.promises
        .filter((q) => [q.seed, ...q.evidence, q.payoff].some((a) => a && pages.has(a.passage)))
        .map((q) => q.question);
    const assets = p.assets
        .filter((a) => a.links?.some((l) => l.kind === 'passage' && pages.has(l.id)))
        .map((a) => a.name);
    function blocker() {
        if (requiredBy.length)
            return '后场依赖本场披露，请先调整前置要求 · ' + requiredBy[0];
        if (mode === 'plan')
            return u.result ? '已有成稿，请先处理成稿或解绑旧段' : undefined;
        if (!u.result)
            return '本场尚无成稿';
        if (mode === 'result') {
            if (promises.length || assets.length)
                return '正文仍被伏笔或素材引用，请先处理引用';
            return;
        }
        if (w.id !== 'main' || !pages.size)
            return '只有主手稿可以解绑旧段';
        if (u.result.draft)
            return '阶段稿不能解绑为读者正文';
        if (p.passages.some((t) => pages.has(t.id) && t.outcome))
            return '特殊结果仍需剧本依据，不能解绑';
        const time = u.tellingAt ?? u.at;
        if (time !== undefined &&
            p.passages.some((t) => pages.has(t.id) && time > (events.get(t.event)?.at ?? -1)))
            return '本场解绑会改变披露时间，请先核对讲述时刻';
    }
    return {
        work: w.id,
        unit: u.id,
        mode,
        title: removalTitle[mode],
        pages: pages.size,
        blocks: u.result?.blocks?.length ?? 0,
        uses: u.result?.uses?.length ?? 0,
        disclosed: u.result?.disclosed?.length ?? 0,
        requiredBy,
        promises,
        assets,
        blocked: blocker()
    };
}
