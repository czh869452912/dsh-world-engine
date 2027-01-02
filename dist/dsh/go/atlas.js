import { randomUUID } from 'node:crypto';
import { graph } from '../../knowledge/graph.js';
import { reviewMoments } from '../../knowledge/reviewMap.js';
import { network } from '../../knowledge/network.js';
import { visibleEntries } from '../../knowledge/selection.js';
import { neighborhood, nodeFor, nodeRef } from '../../knowledge/neighborhood.js';
import { frame as relationshipFrame, networkDiff, networkLayer, pairKey } from '../../knowledge/frame.js';
import { isEntityKind, templates } from '../../project/dossier.js';
import { readingSnapshot, reference } from './reader.js';
import { sessionStep } from './journal.js';
import { button, shortcuts, caption, clip, field, form, frame, heading, integer, note, pages, prose, row, disclosure, routes } from './ui.js';
import { desk } from './desk.js';
import { lineageData, rulerSize } from './lineage.js';
const layers = { relations: '关系', groups: '势力', events: '事件', all: '全部' };
const subsets = ['all', 'linked', 'groups', 'members', 'kind:member', 'kind:contact', 'settings', 'hints'];
const availableSubsets = (layer) => layer === 'groups'
    ? subsets
    : [...subsets, 'people', 'kind:state', 'kind:thread', 'kind:lore', 'kind:object', 'kind:location'];
const kind = (type) => isEntityKind(type)
    ? templates[type].title
    : {
        event: '事件',
        memory: '记忆',
        trust: '信任',
        profile: '偏好',
        drive: '动机',
        motive: '长期动机',
        domain: '属性',
        attitude: '感受',
        opportunity: '暗线',
        routine: '日程',
        gap: '认知差异',
        occupation: '占用',
        asset: '素材',
        dispatch: '内报',
        chapter: '章节',
        beat: '剧本',
        passage: '正文',
        fact: '事实',
        promise: '伏笔',
        signal: '消息',
        journey: '旅程',
        goal: '目标',
        deal: '交易',
        surety: '担保',
        practice: '惯例',
        verification: '核对消息',
        holding: '持有',
        relation: '联系',
        work: '作品',
        rule: '规则',
        action: '行动',
        anchor: '锚点',
        unit: '场次'
    }[type] || type;
const labels = {
    cause: '因果',
    parallel: '同期',
    observation: '观察',
    writes: '改变',
    occupied: '占用',
    start: '开始',
    blocks: '阻碍',
    acted: '行动',
    causes: '因果',
    after: '前置',
    informs: '传递消息',
    scene: '来源',
    shows: '呈现',
    introduces: '引入',
    reveals: '揭示',
    mentions: '提及',
    involves: '涉及',
    thread: '所属线',
    sets: '改变',
    believes: '认知',
    uses: '取材',
    origin: '来源',
    related: '关联',
    requires: '需要',
    values: '偏好',
    pursues: '追求',
    trust: '信任',
    motivates: '驱动',
    strategy: '策略',
    trigger: '触发',
    attempt: '尝试',
    evidence: '证据',
    asset: '素材',
    from: '起点',
    to: '指向',
    changes: '变更',
    participant: '参与',
    delivered: '送达',
    remembers: '记得',
    can: '可行动',
    owns: '持有',
    transfer: '转移',
    negotiates: '协商',
    terms: '交换条件',
    premium: '加码',
    round: '协商回合',
    travels: '出行',
    destination: '目的地',
    outcome: '结果',
    contains: '包含',
    anchor: '锚点',
    turn: '转折',
    used: '写入正文',
    feels: '感受',
    toward: '对象',
    impression: '印象',
    reality: '实情',
    recipient: '收信人',
    response: '回应',
    assigned: '安排',
    occurrence: '发生',
    place: '地点',
    storyline: '故事线',
    actor: '行动者',
    adaptation: '改编',
    written: '落笔',
    member: '成员',
    dispatch: '内报',
    sender: '发信人',
    opinion: '看法',
    about: '关于',
    motivated: '动机',
    stage: '阶段',
    precedes: '先于',
    milestone: '里程碑'
};
function edgeLabel({ from, to, kind }) {
    // Character relationships and cast roles use the author's own wording.
    if (from.startsWith('character:') && to.startsWith('character:'))
        return kind;
    if (from.startsWith('beat:') && !['place', 'storyline', 'adaptation', 'written'].includes(kind))
        return kind;
    return Object.hasOwn(labels, kind) ? labels[kind] : kind;
}
function project(s, view, filter, before, pinnedAt) {
    const at = Math.min(filter.at ?? view.through, view.through);
    const layer = filter.layer ?? 'relations';
    const query = filter.query?.toLowerCase();
    const marks = new Map();
    const links = new Map();
    // A missing time means each version's own endpoint. A manually chosen
    // time compares both versions at the same tick, capped by their horizons.
    const earlier = before && (pinnedAt ?? (filter.at === undefined ? before.through : Math.min(at, before.through)));
    let removed = 0;
    let nextAt = view.through;
    let nodes, edges;
    if (layer === 'relations' || layer === 'groups') {
        const subset = filter.subset ?? 'all';
        const mentions = subset === 'hints' || (subset !== 'linked' && !!filter.mentions);
        const info = network(view, mentions);
        nextAt = info.times.find((time) => time > at) ?? view.through;
        const now = relationshipFrame(info, at, mentions);
        const previous = before && earlier !== undefined ? relationshipFrame(network(before, false), earlier, false) : undefined;
        const delta = networkDiff(previous && mentions ? relationshipFrame(info, at, false) : now, previous);
        const visible = networkLayer(now, delta, '', subset);
        if (previous) {
            // A dotted textual mention is evidence to check, never a change of fact.
            for (const ref of delta.added)
                marks.set(ref, '新增');
            for (const ref of delta.touched)
                if (!marks.has(ref))
                    marks.set(ref, delta.edited.has(ref) ? '变更' : '联系变动');
            for (const [key, mark] of delta.changed)
                links.set(key, mark);
            removed = (subset === 'all' ? delta.missing.length : 0) + visible.removed.length;
        }
        const active = visible.edges
            .flatMap((pair) => pair.current)
            .filter((r) => layer === 'relations' ||
            r.membership ||
            r.layer === '任职' ||
            r.from.startsWith('faction:') ||
            r.to.startsWith('faction:'));
        const parties = new Set(active.flatMap((r) => [r.from, r.to]));
        // On a small screen keep the endpoints of the chosen connections.
        // Unfiltered pages still include every independent dossier.
        nodes = visible.nodes
            .filter((n) => subset === 'all' || parties.has(n.ref))
            .filter((n) => n.at <= at && (layer === 'relations' || n.ref.startsWith('faction:') || parties.has(n.ref)))
            .map((n) => ({
            ref: n.ref,
            type: n.ref.split(':')[0],
            title: n.name,
            aliases: n.aliases,
            detail: n.summary || n.aliases?.join('、') || '',
            at: n.at
        }));
        edges = active.map((r) => ({
            from: r.from,
            to: r.to,
            layer: r.layer,
            membership: r.membership || undefined,
            label: (r.label || r.layer) + (r.verify ? ' · 待核对' : ''),
            at: r.at,
            event: r.event,
            detail: r.detail || r.layer
        }));
    }
    else {
        for (const event of view.events)
            if (event.at > at && event.at < nextAt)
                nextAt = event.at;
        if (layer === 'events' && before && earlier !== undefined) {
            for (const moment of reviewMoments(before, view)) {
                const old = moment.before && moment.before.at <= earlier;
                if (moment.after && moment.after.at <= at) {
                    marks.set('event:' + moment.id, !old ? '新增' : moment.event ? '变更' : '正文');
                }
                else if (old)
                    removed++;
            }
        }
        const g = graph(view, at, s.db.registry);
        const eventNames = new Map(view.events
            .filter((e) => e.at <= at && !e.fragment?.title)
            .map((e) => {
            const holding = Object.keys(e.sets).find((key) => key.startsWith('持有/'));
            return ['event:' + e.id, e.decision?.rule || (holding ? '持有 · ' + holding.slice(3) : undefined)];
        }));
        const all = new Set([...g.links.values()].flat());
        edges = [...all]
            .filter((e) => layer === 'all' || e.from.startsWith('event:') || e.to.startsWith('event:'))
            .map((e) => ({ from: e.from, to: e.to, label: edgeLabel(e), layer: e.kind }));
        const linked = new Set(edges.flatMap((e) => [e.to, e.from]));
        nodes = [...g.nodes.values()]
            .filter((n) => layer === 'all' || n.type === 'event' || (linked.has(n.ref) && isEntityKind(n.type)))
            .map((n) => ({
            ref: n.ref,
            title: eventNames.get(n.ref) ?? n.title,
            type: n.type,
            at: n.at,
            detail: n.summary ||
                (n.state &&
                    {
                        success: '成功',
                        expired: '已过期',
                        failed: '受阻',
                        busy: '占用中',
                        open: '未解决'
                    }[n.state]) ||
                n.state ||
                ''
        }));
    }
    const index = new Map(nodes.map((n) => [n.ref, n]));
    const degree = new Map();
    edges = edges.filter((e) => index.has(e.from) && index.has(e.to) && e.from !== e.to);
    for (const e of edges)
        for (const id of [e.from, e.to])
            degree.set(id, (degree.get(id) ?? 0) + 1);
    const rank = (n) => degree.get(n.ref) ?? 0;
    const selected = filter.ref && index.get(filter.ref);
    const matches = (n) => !query ||
        [n.title, n.ref, n.detail, kind(n.type), ...(n.aliases ?? [])].some((t) => t.toLowerCase().includes(query));
    const rows = nodes
        .filter(matches)
        .sort((a, b) => layer === 'events'
        ? Number(b.type === 'event') - Number(a.type === 'event') || (b.at ?? 0) - (a.at ?? 0)
        : rank(b) - rank(a));
    const contacts = (ref) => edges.filter((e) => e.from === ref || e.to === ref).reverse();
    return { at, nextAt, layer, rows, index, edges, rank, contacts, selected, marks, links, removed };
}
// The workbench distinguishes causes from disclosures and merely adjacent
// records. Share its projection, but emit only captions and local indices.
function localLinks(view, at, indices) {
    const entries = visibleEntries(view, at, '');
    const map = neighborhood(entries);
    const events = new Map(entries.map((entry) => ['event:' + entry.event.id, entry]));
    const cards = new Map();
    for (const [ref, own] of indices) {
        const entry = events.get(ref);
        const target = entry ? { kind: 'event', entry } : nodeFor(ref);
        const nearby = [];
        const seen = new Set([own]);
        for (const link of map.explore(target)) {
            const t = link.target;
            const id = t.kind === 'event' ? 'event:' + t.entry.event.id : nodeRef(t.kind, t.name);
            const i = indices.get(id);
            if (i === undefined || seen.has(i))
                continue;
            seen.add(i);
            nearby.push([i, clip(link.caption, 14), link.side]);
            if (nearby.length === 8)
                break;
        }
        cards.set(ref, { track: entry && clip(entry.track, 16), nearby });
    }
    return cards;
}
export function atlasSnapshot(s, origin) {
    if (!s.book)
        return;
    if (!origin) {
        const view = s.db.head(s.book);
        if (view)
            return { view, book: view.book, base: view.base + 1, title: '正史 v' + (view.base + 1) };
        return;
    }
    if ('version' in origin) {
        const view = s.db.ancestor(s.book, origin.version);
        return { view, book: view.book, base: view.base + 1, title: view.project.branch + ' v' + (view.base + 1) };
    }
    const { source, archive } = origin;
    const view = readingSnapshot(s, source, archive);
    if (!view)
        return;
    const row = 'request' in source
        ? s.db.sessionEntries(s.book, s.session, !archive, source.request)[0]
        : sessionStep(s, source);
    if (!row)
        return;
    const title = 'task' in row
        ? (archive ? '历史草稿' : '在写草稿') + ' · 第 ' + row.step + ' 步'
        : (archive ? '历史送审稿' : '待审稿') + ' · ' + clip(row.label, 22);
    return {
        view,
        book: s.book,
        base: row.base,
        title: title + (row.base ? ' · 基于 v' + row.base : ' · 首稿')
    };
}
export function atlasView(s, page) {
    const current = atlasSnapshot(s, page.origin);
    if (!current)
        return frame(s, '世界图谱', note(page.origin ? '稿件状态已变化，请返回重新选择。' : '采纳首稿后可查看正史图谱。'));
    const { view } = current;
    const { at, layer, rows, contacts, index, rank, selected: n } = project(s, view, page);
    const info = current.title + '　T' + at + ' / ' + view.through + '　作者视角' + (page.origin ? ' · 只读' : '');
    const canvas = s.features.includes('canvas') &&
        shortcuts(s, button(s.atlasOpen ? '在图谱中定位' : '打开交互图谱', s.action({ op: 'atlas', step: 'canvas' }), 'diagram'));
    if (n) {
        const latest = at === view.through;
        const related = contacts(n.ref);
        const quote = !page.origin &&
            shortcuts(s, button('引用到对话', reference(s, { refs: [n.ref], at }, '请先用 world_read 按指定时刻核对这个对象。'), 'quote'));
        const relatedTools = !page.origin &&
            (n.type === 'event' || (latest && isEntityKind(n.type))) &&
            routes(s, 'node', '相关资料', n.type === 'event' &&
                button('定位此事件', s.goto({
                    kind: 'lens',
                    step: 'selection',
                    focus: { kind: 'event', key: n.ref.slice(6), viewer: '', time: at, base: s.base }
                })), latest &&
                (isEntityKind(n.type)
                    ? button('打开档案', s.goto({ kind: 'people', ref: n.ref }))
                    : n.type === 'event' && button('查看事件', s.goto({ kind: 'events', event: n.ref.slice(6) }))));
        return frame(s, n.title, caption(kind(n.type) + ' · ' + info), ...prose(s, page, n.detail || '尚无简介'), relatedTools, quote && canvas ? disclosure(s, '引用与图谱定位', quote, canvas) : quote || canvas, heading('联系 · ' + related.length), ...pages(s, page, related, (e) => {
            const out = e.from === n.ref;
            const other = index.get(out ? e.to : e.from);
            return row((out ? '→ ' : '← ') + other.title, [e.label, e.detail, e.at != null && 'T' + e.at].filter(Boolean).join(' · '), s.goto({ ...page, ref: other.ref, offset: 0, part: 0 }), 'fork');
        }, '这一层暂时没有其他联系。', 5));
    }
    const change = (target, label) => (!s.bindRoutes || layer !== target) &&
        button(label, s.goto({ kind: 'atlas', at, layer: target, origin: page.origin }));
    return frame(s, '世界图谱', caption(info), canvas, routes(s, 'layer', '从「' + layers[layer] + '」切换到', change('relations', '人物关系'), change('groups', s.bindRoutes ? '势力任职' : '势力与任职'), change('events', s.bindRoutes ? '事件因果' : '事件与因果'), change('all', '全部资料')), disclosure(s, '搜索与时刻筛选', form(s.action({ op: 'atlas', step: 'filter', layer, through: view.through, origin: page.origin }), '按时刻查找', field(s.path('query'), '名称、类别或关键词', 60, false, '全部对象', page.query), field(s.path('at'), '截至时刻', 7, false, String(view.through), page.at !== undefined ? String(at) : undefined))), (!!page.query || at !== view.through) &&
        shortcuts(s, button('清除筛选', s.goto({ kind: 'atlas', layer, origin: page.origin }), 'clear')), heading(layers[layer] + ' · ' + rows.length + ' 项' + (page.query ? '　' + page.query : '')), ...pages(s, page, rows, (n) => row(n.title, kind(n.type) + ' · ' + (n.detail || '暂无简介'), s.goto({ ...page, ref: n.ref, offset: 0 }), 'bookmark', rank(n) + ' 条联系'), '暂无匹配对象，可尝试切换图层。'), routes(s, 'inspect', '核对与回看', button('关系核对', s.goto({ kind: 'connections', origin: page.origin, at: page.at })), button('关系变化', s.goto({ kind: 'connections', origin: page.origin, at: page.at, mode: 'changes' })), ((!!page.origin && 'source' in page.origin) ||
        current.base > 1 ||
        !!s.db.startingPoint(current.book)) &&
        button('剧情演进', s.goto({ kind: 'movement', origin: page.origin }))));
}
export function atlasAction(f, cmd) {
    if (cmd.step === 'canvas')
        return { open: 'canvas:world-atlas' };
    return f.go({
        kind: 'atlas',
        origin: cmd.origin,
        layer: cmd.layer,
        query: f.read('query', 60),
        at: integer(f.read('at', 7), 0, cmd.through, cmd.through)
    });
}
function selectedOrigin(s, { source, origin }) {
    if (source === 'follow') {
        // Invalid edits and rejected steps are not live snapshots.
        if (s.draft?.passed && !s.draft.proposal)
            return { source: { task: s.draft.task, step: s.draft.step } };
        source = 'pending';
    }
    if (source === 'pending') {
        const p = s.pending.find((p) => p.base === s.base);
        if (p)
            return { source: { request: p.request } };
    }
    else if (source === 'draft') {
        if (s.draft && !s.draft.proposal)
            return { source: { task: s.draft.task, step: s.draft.step } };
    }
    else if (source === 'picked')
        return origin;
}
const limit = 22;
export function atlasData(s, filter = {}) {
    const source = filter.source ?? 'canon';
    if (filter.lineage)
        return lineageData(s, randomUUID(), limit, filter, source === 'picked' && filter.origin && 'version' in filter.origin ? filter.origin.version : undefined);
    const origin = selectedOrigin(s, filter);
    const current = origin || source === 'canon' || source === 'follow' ? atlasSnapshot(s, origin) : undefined;
    const ticket = randomUUID();
    const sources = [];
    if (s.base)
        sources.push('canon');
    if (s.pending.some((p) => p.base === s.base))
        sources.push('pending');
    if (s.draft && !s.draft.proposal)
        sources.push('draft');
    if (filter.origin)
        sources.push('picked');
    if (s.book)
        sources.push('follow');
    if (!current)
        return {
            data: { ticket, sources, source, empty: '当前版本不可用，请选择其他稿件。' },
            refs: []
        };
    const { view } = current;
    const base = origin && 'source' in origin ? current.base : current.base - 1;
    const pin = filter.layer !== 'events' && filter.layer !== 'all' ? filter.pin : undefined;
    const fixed = pin && atlasSnapshot(s, pin.origin);
    const before = pin
        ? fixed?.view
        : filter.layer !== 'all' && (base > 0 || (base === 0 && s.db.startingPoint(current.book)))
            ? s.db.baseline({ book: current.book, base })
            : undefined;
    const { at, nextAt, layer, rows, index, edges, rank, contacts, selected, marks, links: changed, removed } = project(s, view, filter, before, fixed && pin?.at);
    const focus = selected || undefined;
    const only = !!(before && filter.changes && !focus);
    const near = focus
        ? new Set(contacts(focus.ref)
            .flatMap((e) => [e.from, e.to])
            .filter((ref) => ref !== focus.ref))
        : null;
    const candidates = near
        ? Array.from(near, (ref) => index.get(ref))
        : only
            ? rows.filter((n) => marks.has(n.ref))
            : rows;
    const offset = Math.max(0, Math.min(filter.offset ?? 0, Math.floor(Math.max(0, candidates.length - 1) / limit) * limit));
    const slice = candidates.slice(offset, offset + limit);
    // Only aggregate intervals cross a page boundary. No off-page object
    // keys, names or unfiltered counts are exposed in this directory.
    const ranges = [];
    if (layer === 'events' && candidates.length > limit) {
        const lo = Math.max(0, Math.floor(offset / limit) - 12);
        for (let page = lo; page < lo + 25 && page * limit < candidates.length; page++) {
            const times = candidates
                .slice(page * limit, (page + 1) * limit)
                .flatMap((n) => (n.type === 'event' && n.at !== undefined ? [n.at] : []));
            if (times.length)
                ranges.push({ page, from: Math.min(...times), to: Math.max(...times) });
        }
    }
    const shown = new Set(focus ? [focus, ...slice] : slice);
    // Keep neighbours beside the matching names when filtering or paging.
    for (const n of slice) {
        if (only || focus)
            break;
        if (shown.size >= limit + 6)
            break;
        for (const e of contacts(n.ref)) {
            if (shown.size >= limit + 6)
                break;
            shown.add(index.get(n.ref === e.from ? e.to : e.from));
        }
    }
    const refs = Array.from(shown, (n) => n.ref);
    const indices = new Map(refs.map((r, i) => [r, i]));
    const context = layer === 'events' && refs.length ? localLinks(view, at, indices) : undefined;
    const nodes = Array.from(shown, (n) => ({
        name: clip(n.title, 42),
        kind: isEntityKind(n.type) || n.type === 'event' ? n.type : 'record',
        mark: marks.get(n.ref),
        type: clip(kind(n.type), 10),
        detail: clip(n.detail, 86),
        track: context?.get(n.ref)?.track,
        nearby: context?.get(n.ref)?.nearby,
        at: n.at,
        degree: rank(n)
    }));
    const links = edges
        .filter((e) => indices.has(e.from) &&
        indices.has(e.to) &&
        (!focus || e.from === focus.ref || e.to === focus.ref) &&
        (!only || layer === 'events' || changed.has(pairKey(e.from, e.to))))
        .reverse();
    // Prefer confirmed connections when a page has more than 70 records.
    if (filter.mentions)
        links.sort((a, b) => Number(a.layer === '提及') - Number(b.layer === '提及'));
    const paths = [];
    const recorded = new Set();
    for (const e of links) {
        const a = indices.get(e.from), b = indices.get(e.to);
        const key = JSON.stringify([a, b, e.layer, e.label, e.membership, e.at]);
        if (recorded.has(key))
            continue;
        recorded.add(key);
        paths.push({
            a,
            b,
            label: clip(e.label, 24),
            layer: clip(e.layer, 20),
            membership: e.membership,
            at: e.at,
            mark: e.layer === '提及' ? undefined : changed.get(pairKey(e.from, e.to))
        });
        if (paths.length > 70)
            break;
    }
    const data = {
        ticket,
        title: clip(s.title, 32),
        branch: clip(view.project.branch, 18),
        base: current.base,
        sourceTitle: clip(current.title, 50),
        readOnly: !!origin,
        source,
        sources,
        layer,
        ...(layer === 'relations' || layer === 'groups'
            ? { subsets: availableSubsets(layer), subset: filter.subset }
            : {}),
        mentions: filter.subset === 'hints' || (filter.subset !== 'linked' && !!filter.mentions),
        at,
        nextAt,
        pinned: filter.at !== undefined,
        through: view.through,
        ...(pin && !fixed && { expiredPin: true }),
        comparison: before
            ? {
                base: fixed?.base ?? base,
                ...(fixed && pin && { pin: { title: clip(fixed.title, 36), at: pin.at } }),
                only,
                removed,
                count: rows.filter((n) => marks.has(n.ref)).length
            }
            : undefined,
        query: clip(filter.query || '', 60),
        offset,
        total: candidates.length,
        ...(ranges.length && { ranges }),
        limit,
        focus: !!focus,
        nodes,
        edges: paths,
        hasMore: paths.length > 70
    };
    if (data.hasMore)
        paths.pop();
    // Bound the actual serialized model even if names contain escaped control characters.
    if (Buffer.byteLength(JSON.stringify(data)) > 29500)
        for (const n of nodes)
            n.detail = '';
    if (Buffer.byteLength(JSON.stringify(data)) > 29500)
        for (const n of nodes)
            n.nearby = n.nearby?.slice(0, 2);
    if (Buffer.byteLength(JSON.stringify(data)) > 29500)
        for (const n of nodes)
            n.nearby = undefined;
    while (paths.length && Buffer.byteLength(JSON.stringify(data)) > 29500) {
        paths.pop();
        data.hasMore = true;
    }
    return { data, refs };
}
// Each subscriber owns only a bounded slice. Never accept an object key,
// request ID, draft or book from the offline document.
export class AtlasFeed {
    emit;
    id;
    book;
    stamp = '';
    tick = '';
    ticket = '';
    refs = [];
    pairs = [];
    keys = [];
    serial = 0;
    options = {};
    through = 0;
    nextAt = 0;
    playing = false;
    due = 0;
    comparable = false;
    ruler;
    turns = [];
    pages = 0;
    constructor(emit) {
        this.emit = emit;
    }
    clear() {
        this.id = undefined;
        this.book = undefined;
        this.stamp = this.tick = this.ticket = '';
        this.refs = [];
        this.pairs = [];
        this.ruler = undefined;
        this.turns = [];
        this.pages = 0;
        this.keys = [];
        this.options = {};
        this.playing = false;
        this.emit({ empty: '请在「世界创作」主会话中打开图谱。' });
    }
    version(s) {
        return JSON.stringify([s.book, s.base, s.title, s.branch, s.pending.map((x) => x.request), s.draft]);
    }
    render(s, replay = false) {
        const { data, refs } = atlasData(s, this.options);
        this.ticket = data.ticket;
        if ('expiredPin' in data && data.expiredPin) {
            delete this.options.pin;
            delete this.options.changes;
        }
        if ('layer' in data && data.layer === 'lines')
            this.options.offset = data.offset;
        this.ruler = 'ruler' in data ? data.ruler : undefined;
        this.turns = 'turns' in data ? data.turns : [];
        this.pages = 'total' in data ? Math.ceil(data.total / limit) : 0;
        this.comparable = 'comparison' in data && !!data.comparison;
        this.pairs =
            'edges' in data && data.edges && (data.layer === 'relations' || data.layer === 'groups')
                ? data.edges.map(({ a, b }) => pairKey(refs[a], refs[b]))
                : [];
        // Only adjacent frames of this subscription share visual identity.
        // Duplicate display names must not move selection to the wrong person.
        const previous = new Map(this.refs.map((ref, i) => [ref, this.keys[i]]));
        this.keys = refs.map((ref) => previous.get(ref) ?? ++this.serial);
        this.refs = refs;
        this.through = 'through' in data ? (data.through ?? 0) : 0;
        const at = 'at' in data ? data.at : undefined;
        this.nextAt = at !== undefined && at < this.through && 'nextAt' in data ? (data.nextAt ?? 0) : 0;
        this.playing = replay && at !== undefined && this.nextAt > at;
        if (this.playing)
            this.due = Date.now() + 700;
        this.emit({ ...data, keys: this.keys, ...(this.playing && { playing: true }) });
    }
    start(page) {
        const { origin, layer, at, query, ref, mentions, lineage } = page;
        return { source: origin ? 'picked' : 'canon', origin, layer, at, query, ref, mentions, lineage };
    }
    enter(s, page) {
        if (this.id !== s.session)
            return false;
        if (this.book !== s.book)
            this.refs = [];
        this.book = s.book;
        this.stamp = this.version(s);
        this.options = this.start(page);
        this.render(s);
        return true;
    }
    update(id, db, start) {
        const tick = id ? id + ':' + db.changeToken() : 'inactive';
        // Only a direct gesture can start playback. Progress on the existing
        // authorized read subscription, never by invoking Go from a JS timer.
        const advance = this.playing && Date.now() >= this.due;
        if (this.tick === tick && !advance)
            return;
        if (!id) {
            this.clear();
            this.tick = tick;
            return;
        }
        const s = desk(db, id);
        const stamp = this.version(s);
        // A sibling branch can advance without changing the current head.
        if (id !== this.id || stamp !== this.stamp || this.options.lineage) {
            const page = this.id !== id ? start?.(s) : undefined;
            const continuing = id === this.id && this.book === s.book;
            if (!continuing)
                this.refs = [];
            const keep = continuing &&
                (this.options.lineage ||
                    this.options.source === 'follow' ||
                    this.options.source === 'canon' ||
                    this.options.source === 'picked');
            this.id = id;
            this.book = s.book;
            this.stamp = stamp;
            if (!keep)
                this.options = page
                    ? this.start(page)
                    : { source: s.base ? 'canon' : 'follow', pin: continuing ? this.options.pin : undefined };
            this.render(s);
        }
        else if (advance) {
            this.options.at = this.nextAt;
            this.render(s, true);
        }
        this.tick = tick;
    }
    handle(s, value) {
        if (!this.ticket ||
            value.ticket !== this.ticket ||
            this.id !== s.session ||
            this.stamp !== this.version(s))
            return;
        const reset = () => {
            this.options.offset = 0;
            delete this.options.ref;
            delete this.options.trace;
            delete this.options.rulerOffset;
        };
        const { op, index, layer, query, at, source } = value;
        const relations = !this.options.layer || ['relations', 'groups'].includes(this.options.layer);
        if (op === 'pause' && !this.options.lineage) {
            this.playing = false;
            return [];
        }
        if (op === 'play' && !this.options.lineage && this.through > 0) {
            reset();
            this.options.at = this.nextAt;
            this.render(s, true);
            return [];
        }
        this.playing = false;
        if (op === 'page') {
            if (typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0 || index >= this.pages)
                return;
            delete this.options.trace;
            delete this.options.rulerOffset;
            this.options.offset = index * limit;
        }
        else if (this.options.lineage && op === 'turn') {
            const m = value.member;
            if (typeof index !== 'number' ||
                !Number.isSafeInteger(index) ||
                typeof m !== 'number' ||
                !Number.isSafeInteger(m))
                return;
            const stop = this.turns[index]?.stops[m];
            if (!stop || !this.refs[stop[0]])
                return;
            this.options = {
                source: 'picked',
                origin: { version: this.refs[stop[0]] },
                layer: 'events',
                at: stop[1],
                pin: this.options.pin
            };
        }
        else if (op === 'layer' && layer === 'lines') {
            this.options = {
                source: this.options.source,
                origin: this.options.origin,
                lineage: true,
                pin: this.options.pin
            };
        }
        else if (op === 'layer' && typeof layer === 'string' && Object.hasOwn(layers, layer)) {
            reset();
            delete this.options.lineage;
            this.options.layer = layer;
            delete this.options.query;
            delete this.options.changes;
            delete this.options.mentions;
            delete this.options.subset;
        }
        else if (this.options.lineage && (op === 'trace' || op === 'earlierTicks' || op === 'laterTicks')) {
            if (typeof index !== 'number' || !Number.isSafeInteger(index) || !this.refs[index])
                return;
            if (op === 'trace') {
                delete this.options.rulerOffset;
            }
            else {
                const ruler = this.ruler;
                if (!ruler || ruler.index !== index)
                    return;
                const next = ruler.offset + (op === 'earlierTicks' ? -rulerSize : rulerSize);
                if (next < 0 || next >= ruler.total)
                    return;
                this.options.rulerOffset = next;
            }
            this.options.trace = this.refs[index];
        }
        else if (this.options.lineage && (op === 'open' || op === 'snapshot')) {
            if (typeof index !== 'number' || !Number.isSafeInteger(index) || !this.refs[index])
                return;
            const version = this.refs[index];
            if (op === 'open')
                return { kind: 'version', source: version };
            const { moment } = value;
            let at;
            if (moment !== undefined) {
                if (this.ruler?.index !== index || typeof moment !== 'number' || !Number.isSafeInteger(moment))
                    return;
                at = this.ruler.ticks[moment]?.at;
                if (at === undefined)
                    return;
            }
            this.options = { source: 'picked', origin: { version }, layer: 'relations', at, pin: this.options.pin };
        }
        else if (this.options.lineage &&
            (typeof op !== 'string' || !['search', 'next', 'prev', 'overview'].includes(op))) {
            return;
        }
        else if (op === 'pin' && relations) {
            // Freeze exactly the displayed frame. The document cannot choose a
            // request, a task or a timestamp. Recheck visibility on each replay.
            if (this.options.pin)
                delete this.options.pin;
            else {
                if (!this.refs.length)
                    return;
                const origin = selectedOrigin(s, this.options);
                const version = !origin && s.book && s.db.head(s.book)?.request;
                const start = origin ?? (version ? { version } : undefined);
                if (!start)
                    return;
                this.options.pin = { origin: start, at: Math.min(this.options.at ?? this.through, this.through) };
            }
            delete this.options.changes;
            this.options.offset = 0;
        }
        else if (op === 'subset' &&
            relations &&
            typeof value.subset === 'string' &&
            availableSubsets(this.options.layer).includes(value.subset)) {
            reset();
            delete this.options.changes;
            this.options.subset = value.subset === 'all' ? undefined : value.subset;
        }
        else if (op === 'mentions' && relations) {
            reset();
            delete this.options.changes;
            if (this.options.subset === 'hints' || this.options.subset === 'linked') {
                this.options.mentions = this.options.subset === 'hints';
                delete this.options.subset;
            }
            this.options.mentions = !this.options.mentions;
        }
        else if (op === 'wire' &&
            typeof index === 'number' &&
            Number.isSafeInteger(index) &&
            this.pairs[index]) {
            // Only an edge in this ticket can open its history. Never accept ids,
            // a manuscript, or arbitrary endpoints from the canvas.
            return {
                kind: 'connections',
                origin: selectedOrigin(s, this.options),
                at: this.options.at,
                mode: this.comparable ? 'changes' : 'active',
                ...(this.options.pin && { pin: this.options.pin }),
                pair: this.pairs[index]
            };
        }
        else if (op === 'directory' &&
            relations &&
            this.refs.length &&
            (value.mode === 'overview' ||
                value.mode === 'matrix' ||
                value.mode === 'independent' ||
                value.mode === 'hints')) {
            return {
                kind: 'connections',
                origin: selectedOrigin(s, this.options),
                at: this.options.at,
                mode: value.mode
            };
        }
        else if (op === 'changes' && this.comparable) {
            reset();
            this.options.changes = !this.options.changes;
        }
        else if (op === 'compare' && this.comparable) {
            const origin = selectedOrigin(s, this.options);
            if (this.options.layer === 'events')
                return { kind: 'movement', origin };
            return {
                kind: 'connections',
                mode: 'changes',
                origin,
                at: this.options.at,
                ...(this.options.pin && { pin: this.options.pin })
            };
        }
        else if (op === 'time' &&
            typeof at === 'number' &&
            Number.isSafeInteger(at) &&
            at >= 0 &&
            at <= this.through) {
            reset();
            this.options.at = at;
        }
        else if (op === 'latest') {
            reset();
            delete this.options.at;
        }
        else if (op === 'source' &&
            (source === 'canon' ||
                source === 'follow' ||
                source === 'pending' ||
                source === 'draft' ||
                (source === 'picked' && !!this.options.origin))) {
            this.options = { source, origin: this.options.origin, pin: this.options.pin };
        }
        else if (op === 'search' && typeof query === 'string' && query.length <= 120) {
            reset();
            this.options.query = clip(query.trim(), 60);
        }
        else if (op === 'next' || op === 'prev') {
            delete this.options.trace;
            delete this.options.rulerOffset;
            this.options.offset = Math.max(0, (this.options.offset ?? 0) + (op === 'next' ? limit : -limit));
        }
        else if (op === 'overview') {
            reset();
            if (this.options.lineage)
                delete this.options.offset;
            delete this.options.subset;
            delete this.options.query;
            delete this.options.changes;
        }
        else if ((op === 'open' || op === 'focus') &&
            typeof index === 'number' &&
            Number.isSafeInteger(index) &&
            this.refs[index]) {
            const ref = this.refs[index];
            if (op === 'open') {
                const origin = selectedOrigin(s, this.options);
                if (!origin && this.options.source !== 'canon' && this.options.source !== 'follow')
                    return { toast: '稿件已更新，请重新打开' };
                return {
                    kind: 'atlas',
                    layer: this.options.layer,
                    ref,
                    mentions: this.options.mentions,
                    at: this.options.at,
                    origin
                };
            }
            reset();
            delete this.options.changes;
            this.options.ref = ref;
        }
        else
            return { toast: '请重新选择图中对象' };
        this.render(s);
        // The data stream carries the new frame. An empty object would be
        // interpreted as a malformed effect by the Go bridge.
        return [];
    }
}
