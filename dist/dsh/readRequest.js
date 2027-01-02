// The official host exposes one flat tool schema. Resolve one read mode before
// loading data, including on an empty book. Never let a more general branch
// silently swallow a cursor, a version guard or a different requested scope.
export function checkReadRequest(args, line) {
    const keys = Object.keys(args);
    const any = (...fields) => fields.some((k) => Object.hasOwn(args, k));
    const related = any('related') || (Array.isArray(args.include) && args.include.includes('related'));
    const only = (mode, allowed, hint) => {
        const extra = keys.filter((k) => !allowed.includes(k));
        if (extra.length) {
            // A suggested retry is itself a read. Never widen a limited viewpoint or
            // silently drop a version/time guard. Keep only the original spelling.
            const actor = any('actor') && !any('request', 'mode', 'cut', 'passage', 'scene');
            const keep = actor ? ['actor', 'base', 'draft', 'revision', 'at'] : allowed;
            const example = Object.fromEntries(keep.filter((k) => any(k)).map((k) => [k, args[k]]));
            if (line !== undefined)
                example.line = line;
            const lost = ['actor', 'request', 'mode', 'cut', 'base', 'draft', 'revision', 'at', 'since'].some((k) => any(k) && !Object.hasOwn(example, k));
            const read = lost || JSON.stringify(example).length > 460 ? { capabilities: ['world_read'] } : example;
            throw Error(hint +
                '。不能同时使用 ' +
                extra.join('、') +
                '。请拆开读取。\n' +
                JSON.stringify({
                    code: 'incompatible_read',
                    mode,
                    extra,
                    read
                }));
        }
        return mode;
    };
    if (args.draft !== undefined && !args.draft)
        throw Error('读取草稿须提供有效的 draft');
    if (args.base !== undefined && (!Number.isSafeInteger(args.base) || Number(args.base) < 0))
        throw Error('base 须为非负整数');
    for (const key of [
        'selected',
        'lines',
        'threads',
        'offstage',
        'script',
        'preflight',
        'consequences',
        'reviewed',
        'resume',
        'tasks'
    ]) {
        if (any(key) && args[key] !== true)
            throw Error(key + ' 须为 true，或省略此参数');
    }
    if (any('offset', 'limit'))
        readWindow(args.offset, args.limit);
    for (const key of ['actor', 'passage', 'request', 'compareTo', 'beat', 'event', 'thread', 'step', 'shot']) {
        if (any(key) && !String(args[key]).trim())
            throw Error(key + ' 不能为空');
    }
    if (any('tasks'))
        return only('tasks', ['tasks', 'query', 'offset', 'limit', 'base'], '任务检索仅限当前会话');
    if (any('resume', 'task'))
        return only('resume', ['resume', 'task', 'base'], '按任务恢复只需 task 或 resume:true');
    if (any('check')) {
        if (!!args.request === !!args.draft || !Number.isSafeInteger(args.check) || Number(args.check) < 0)
            throw Error('用 draft 和从 0 开始的 check 查看验收条件。提案用 request 代替 draft。');
        if (args.request)
            return only('check', ['request', 'base', 'check', 'limit', 'offset'], '提案验收清单请单独读取');
        return only('check', ['draft', 'base', 'check', 'limit', 'offset'], '验收清单请单独读取');
    }
    if (any('reviewed') && !any('consequences'))
        throw Error('查看已核对项请传 draft 和 consequences:true');
    if (any('offstage'))
        return only('offstage', ['offstage', 'draft', 'base', 'offset', 'limit'], '场外推演仅供作者单独核对');
    if (any('consequences')) {
        if (!args.draft)
            throw Error('核对剧情后果需要 draft。查看某时刻档案用 refs 和 at。');
        if (Array.isArray(args.refs)) {
            const event = args.refs.find((r) => typeof r === 'string' && r.startsWith('event:'));
            if (event)
                throw Error('核对剧情后果的 refs 只填实体。请将事件单独写为 event:' + JSON.stringify(event.slice(6, 126)));
        }
        return only('consequences', ['draft', 'base', 'consequences', 'reviewed', 'beat', 'event', 'refs', 'offset', 'limit'], '剧情后果仅供作者核对，可按场次、事件或实体筛选');
    }
    if (any('preflight')) {
        if (!args.draft)
            throw Error('复核需要最新 draft');
        return only('preflight', ['draft', 'base', 'preflight'], '复核仅供作者查看，请单独读取');
    }
    const version = ['base', 'draft'];
    const page = [...version, 'offset'];
    if (any('include') && !any('refs'))
        throw Error('include 需要指定 refs，不能用来挑选首页栏目。查实体及关系用 refs:["character:人物ID"],include:["related"]。只查关系用 related:["character:人物ID"]。保留原视角和版本。');
    if (any('revision') && !any('refs', 'actor', 'related'))
        throw Error('revision 仅支持 refs、related 或 actor，也可用 world_query');
    if (any('revision') && (any('draft') || !Number.isSafeInteger(args.revision) || Number(args.revision) < 1))
        throw Error('revision 必须是已采纳的版本号，不能同时读取草稿');
    if (any('edgeOffset') && !any('refs'))
        throw Error('edgeOffset 仅用于 refs 关联分页');
    // One snapshot for both opening pages. The two cursors and filters
    // have different meanings, so all drill-downs still use separate reads.
    if (args.script && args.threads)
        return only('script', [...version, 'script', 'threads'], '剧本与故事线合读仅供作者查看首页');
    if (any('script', 'thread', 'beat', 'event', 'coverage', 'step')) {
        if (any('beat', 'event', 'coverage', 'step') && any('thread', 'query'))
            throw Error('精读请单独指定 beat、event 或 coverage');
        if (any('step') && !any('beat'))
            throw Error('step 只与 beat 搭配');
        if (['beat', 'event', 'coverage'].filter((k) => any(k)).length > 1)
            throw Error('请选 beat、event 或 coverage 之一');
        return only('script', [...page, 'script', 'thread', 'query', 'beat', 'event', 'coverage', 'step', 'limit'], '剧本仅供作者查看');
    }
    if (any('focus'))
        return only('focus', ['focus'], '请单独读取星图引用');
    if (any('sketch'))
        return only('sketch', ['sketch'], '请在原会话单独读取草图引用');
    if (any('kind') && !related && !any('unlinked', 'mentions', 'labels', 'direction', 'followKinds'))
        return only('search', [...page, 'query', 'limit', 'kind'], '档案分类可用 kind 或 world_query 的 type');
    if (related || any('unlinked', 'mentions', 'kind', 'labels', 'direction', 'followKinds'))
        return only('related', [
            ...page,
            'related',
            ...(related ? ['refs', 'include', 'edgeOffset', 'revision'] : []),
            'followKinds',
            'unlinked',
            'mentions',
            'kind',
            'direction',
            'labels',
            'query',
            'fields',
            'limit',
            'at'
        ], '关联摘要仅供作者查看');
    if (any('threads'))
        return only('threads', [...page, 'threads', 'query'], '故事线进度只供作者查看');
    if (any('scene') && any('removal'))
        return only('scene', [...version, 'scene', 'removal'], '场次移除影响仅供作者查看');
    if (any('removal', 'removals'))
        return only('removal', [...page, any('removal') ? 'removal' : 'removals'], '删除影响仅供作者查看');
    if (any('query') && any('actor', 'mode', 'cut', 'at') && !any('request'))
        throw Error('回看需同时传 request、at、cut、mode。人物视角用 mode:"character" 并传 actor。');
    if (any('lines'))
        return only('lines', ['lines'], '请单独读取世界线');
    if (any('compareTo'))
        return only('compare', ['request', 'compareTo', 'offset', 'limit'], '版本比较需要 request 和 compareTo');
    if (any('since'))
        return only('since', ['since', 'base', 'offset', 'limit'], 'since 比较已采纳版本');
    if (args.scene &&
        typeof args.scene === 'object' &&
        !('unit' in args.scene) &&
        args.mode === 'author' &&
        any('draft') &&
        !any('request', 'actor', 'cut', 'at'))
        return only('scene', [...page, 'scene', 'mode'], '作者草稿不能混入回看参数');
    if (any('request') && any('refs'))
        return only('requestRefs', ['request', 'refs', 'base', 'fields', 'offset', 'edgeOffset'], '请按指定稿件读取陈述');
    if (any('request', 'mode', 'cut')) {
        only('observation', ['request', 'mode', 'cut', 'at', 'scene', 'actor', 'query', 'offset', 'limit'], '回看 scene 仅可指定作品，不接受其他读取范围');
        if (!args.request || !args.mode || !any('cut') || !any('at'))
            throw Error('回看需同时传 request、at、cut、mode');
        if (any('actor') && args.mode !== 'character')
            throw Error('人物回看须使用 mode:"character"');
        if (any('scene') && args.mode === 'author')
            throw Error('回看 scene 仅支持读者或人物视角');
        return 'observation';
    }
    if (any('scene', 'manuscript', 'shot')) {
        return only('scene', [...page, 'scene', ...(args.manuscript ? ['manuscript', 'shot'] : [])], '请只用 scene 和可选的 draft、base 读取本场写稿材料');
    }
    if (any('selected'))
        return only('selected', ['selected'], '请单独读取工作台选择');
    if (any('capabilities'))
        return only('capabilities', [...version, 'capabilities'], '请单独读取操作说明');
    if (any('actor')) {
        if (any('refs'))
            return only('refs', [...page, 'actor', 'refs', 'at', 'fields', 'revision'], '人物视角仅支持本人所知的引用');
        if (any('passage'))
            return only('passage', ['passage', 'actor', 'base', 'offset', 'limit'], '人物段落仅支持已采纳版本，请单独选择时刻或段落');
        return only('actor', [...page, 'actor', 'at', 'limit', 'revision'], '人物视角仅支持场景和段落');
    }
    if (any('passage'))
        return only('passage', [...version, 'passage'], '请仅传 draft 和 passage 读取草稿原段');
    if (any('refs'))
        return only('refs', [...page, 'refs', 'fields', 'at', 'edgeOffset', 'revision', 'include'], '按 refs 读取对象');
    if (any('query', 'limit') && !any('fields', 'at'))
        return only('search', [...page, 'query', 'limit'], '按关键词搜索');
    return only('home', version, '对象字段、时刻和分页需要 refs、actor 或 query');
}
export function readWindow(offset = 0, limit = 20) {
    if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1)
        throw Error('offset 须为非负整数，limit 须为正整数');
    return { offset, limit: Math.min(20, limit) };
}
