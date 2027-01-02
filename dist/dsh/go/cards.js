// Count only live native subscriptions. An ordinary Web session keeps its
// original model-facing receipt, even if the bridge is installed on the host.
const feeds = new WeakMap();
export function watchSession(db, session) {
    const sessions = feeds.get(db) ?? new Map();
    feeds.set(db, sessions);
    sessions.set(session, (sessions.get(session) ?? 0) + 1);
    return () => {
        const count = sessions.get(session) ?? 0;
        if (count <= 1)
            sessions.delete(session);
        else
            sessions.set(session, count - 1);
    };
}
export function linkedReceipt(db, session, value) {
    if (!session || !feeds.get(db)?.has(session) || process.env.DSH_WORLD_VIEWER)
        return value;
    const receipt = JSON.parse(value);
    if (receipt.status !== 'pending' || !/^[0-9a-f-]{36}$/i.test(receipt.request))
        return value;
    receipt.next = [
        receipt.next,
        '请在答复末尾另起一段，原样附上这张审阅卡。',
        '\x60\x60\x60world-review',
        receipt.request,
        '\x60\x60\x60'
    ]
        .filter(Boolean)
        .join('\n');
    return JSON.stringify(receipt);
}
// presentationMeta is persistent and may be shown outside this session.
// Use only fixed labels and bounded counts. Never copy arguments or prose.
export function toolCard(title) {
    return (_, value) => {
        try {
            const r = JSON.parse(value);
            if (!r || typeof r !== 'object' || Array.isArray(r))
                return null;
            const status = r.status === 'pending'
                ? '已送审，等待作者决定'
                : r.status === 'blocked'
                    ? '需要修订'
                    : r.status === 'validated'
                        ? r.acceptance?.checked === 0
                            ? '仅结构通过，尚无验收条件'
                            : '保存时校验通过'
                        : r.status === 'accepted'
                            ? '已采纳'
                            : r.status === 'rejected'
                                ? '已退回'
                                : '';
            const count = (n) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
            const detail = [
                count(r.base) && (r.base ? '基线 v' + r.base : '首稿'),
                count(r.step) && '第 ' + r.step + ' 步',
                Array.isArray(r.results) && '本页 ' + r.results.length + ' 项',
                status
            ]
                .filter(Boolean)
                .join(' · ');
            return {
                'dsh-go/view': {
                    v: 2,
                    type: 'stack',
                    ...(detail && { title }),
                    children: [{ type: 'text', text: detail || title }]
                }
            };
        }
        catch {
            return null;
        }
    };
}
