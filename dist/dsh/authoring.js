import { itemFields } from './inputGuide.js';
import { normalizeTitles } from './displayTitles.js';
import { scriptChanges } from './editInput.js';
import { expandScenes } from './sceneInput.js';
import { pinCitations } from './sources.js';
import { isEntityKind, profileFor, stockGuide, templates } from '../project/dossier.js';
import { modeGuide, pointOfView, activeViews } from '../project/preferences.js';
import { threadNames } from '../project/threads.js';
import { digest } from '../project/digest.js';
export { historyExample } from './inputGuide.js';
// DSH appends a complete runtime snapshot whenever its text changes, even
// between two tool calls. Draft state and the head revision belong in reads
// and receipts. Only author-controlled changes should replace this snapshot.
export function sessionContext(db, session) {
    const mode = modeGuide(db.writingMode(session));
    const book = db.bound(session);
    const mandate = db.access.terms(book ?? '', session);
    const settings = book && db.authorSettings(session, book);
    const focus = book && (db.nodeFocus(book, session) ?? db.focus(book, session));
    return [
        mode,
        mandate && '作者委托（依会话与稿件中较严格的权限执行）' + JSON.stringify(mandate),
        '压缩后用 world_read({resume:true}) 核对目标、基线与验收。多稿待选、已暂停或授权不明时先询问作者。validated 只说明已登记的程序检查通过，按 acceptance 核对未决项和送审权限。',
        (db.writingMode(session) === 'auto' || (settings && settings.complete)) &&
            '本轮新增剧本包括场外线都要完整 scene。不得用 note 或阶段稿。新事件的 beat.put、advance 分成 changes 里两项，checks 在顶层。一步标记目标时，parallel 必须是另一场已发生的场外节点 ID，暂缓原因只填 wait。blocked 时先修 next，未达到 validated 不预检、不送审。',
        settings &&
            settings.complete &&
            '作者设定新增剧本必须交付完整现场。按 historyExample 补齐动作、对白和反应。',
        settings &&
            settings.follow &&
            '作者已开启手稿自动跟随。各份视角为 ' +
                JSON.stringify(activeViews(settings).map((v) => ({
                    work: v.work,
                    ...pointOfView(v),
                    ...(v.isolated && { isolated: true }),
                    ...(v.includeSide && { 支线: true })
                }))) +
                '。动笔前先查人物与场地档案、规则和历史正文，核对所知。分别给足可感知的 facets，写清各自确知的称呼、可辨认的场地和物件及对方问答，保护各自知情范围。主稿 work=' +
                JSON.stringify(settings.primary ?? 'main') +
                '。按 validation.follow 从早到晚补齐各卷缺场，保留 before 与已有原文。先核对 checkPerceptions、dialogueReview、timeReview 和整场取材，既要有本人的感知，也要有听到的问答、可见的反应和转场时地依据。回执用场名、T 时刻和段落范围，scene-编号仅为内部标识。仅 validation.follow.dispatch=writeView 时用 world_edit({draft,writeView:true,changes:[]}) 调度本场子智能体，可独立查证。dispatch=complete 时已全部写完，不再调度。checkDialogue 时先补足对话感知，确实全程听不见才给 unheard。独立卷没有 plan 时按 next 补感知或暂停，禁止代写。普通卷按回执编排和写稿，每场给准确 uses。',
        book &&
            db.sceneRequired(session, book) &&
            '作者要求本版本新任务交付完整现场。用 world_read({capabilities:["script"]}) 核对 historyExample，写连续步骤和结果依据，简记或阶段稿不能交付。',
        book && db.hasBranches(book) && '当前世界线 ' + book + '。切线后先 world_read() 核对 line、base。',
        focus && '作者曾选中资料，使用前以 world_read({selected:true}) 核对版本和视角。'
    ]
        .filter(Boolean)
        .join('\n');
}
export const scriptGuide = '剧情默认只写世界剧本。手稿自动跟随开启时按 validation.follow 同步各卷。新场简写见 capabilities:["beat.put"] 的 inputs[0].short，完整示例见 capabilities:["script"] 的 historyExample。' +
    'beat.put 用 steps 或 history.kind=scene 交付一场，包含场头、在场者、初态、连续动作、原话与反应、收场。同场多步。环境只写场地或天气，声音只写非语言声响。动作和对白都要写清 actor。' +
    'advance 核对后果。按人物所知、动机和机会推进场外线，交汇列齐 threads，无依据可只写明线。' +
    '用 links 标明受影响对象，按需加 keys 列待核对的事实键。validated 后按回执复核。仅普通大纲用 history.kind=note。自动推进的场外线也要完整现场。普通作品用 work.plan 按视角选 picks，再用 work.write。独立跟随卷仅按 validation.follow 用 writeView。';
const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
// Omitted identifiers are create-only shorthand. An ambiguous name or a
// duplicate in the same batch cannot turn a creation into a replacement.
export function normalizeRecords(changes, p, registry, checks, trialScope) {
    // Normalize once, before resolving new thread names or generating IDs.
    changes = normalizeTitles(changes, trialScope);
    if (trialScope)
        changes = expandScenes(changes, p, trialScope);
    else if (registry.domains.some((d) => d.id === 'script'))
        changes = scriptChanges(changes, p);
    const reserved = new Set(), generated = new Set();
    for (const e of p.entities ?? [])
        for (const name of [e.id, e.name, ...(e.aliases ?? [])])
            reserved.add(e.kind + ':' + name);
    for (const r of p.relations ?? [])
        reserved.add('relation:' + r.id);
    return pinCitations(changes, checks, trialScope).map((change) => {
        const { op, ...fields } = change;
        if (op !== 'entity.put' && op !== 'relation.put') {
            if (typeof op === 'string' && !('item' in change)) {
                const command = registry.domains.find((d) => Object.hasOwn(d.commands ?? {}, op))?.commands?.[op];
                if (command && itemFields(command.schema))
                    return { op, item: fields };
            }
            return normalizeRecord(change, p);
        }
        const item = 'item' in change ? change.item : fields;
        if (!record(item))
            return normalizeRecord(change, p);
        const kind = op === 'entity.put' ? item.kind : 'relation';
        const implicit = item.id === undefined && change.id === undefined;
        const id = implicit
            ? op === 'entity.put'
                ? item.name
                : 'rel-' + digest([item.from, item.to, item.label, item.event]).slice(0, 16)
            : (item.id ?? change.id);
        if (typeof kind !== 'string' || typeof id !== 'string')
            return normalizeRecord(change, p);
        const ref = kind + ':' + id.trim();
        if ((implicit && reserved.has(ref)) || generated.has(ref))
            throw Error('名称或编号已占用 ' + ref + '。同名新建请指定不同 id，修改请用 patch。');
        reserved.add(ref);
        if (op === 'entity.put' && typeof item.name === 'string')
            reserved.add(kind + ':' + item.name.trim());
        if (!implicit)
            return normalizeRecord(change, p);
        generated.add(ref);
        const entry = { ...item, id };
        return normalizeRecord('item' in change ? { ...change, item: entry } : { op, item: entry }, p);
    });
}
// Accept shallow records at the tool boundary. The registry still validates
// every normalized operation, and the entire batch remains atomic.
export function normalizeRecord(change, project) {
    const { op, ...fields } = change;
    if (op !== 'entity.put' && op !== 'relation.put' && op !== 'entity.patch')
        return change;
    if (op === 'entity.patch') {
        // Unwrap only an unambiguous full reference. Never guess a target by name.
        if (record(change.item) &&
            Object.keys(fields).length === 1 &&
            typeof change.item.ref === 'string' &&
            (!('op' in change.item) || change.item.op === op))
            return { ...change.item, op };
        return change;
    }
    // Both documented input shapes describe the same record. Some models
    // echo the identical ID outside item. Never choose between conflicting IDs.
    if (op === 'relation.put' && record(change.item) && typeof change.id === 'string') {
        const { id, item, ...rest } = change;
        if (item.id !== undefined && item.id !== id)
            throw Error('relation.put 的 id 与 item.id 不一致。核对关系编号后只填 item.id，不要同时给两个编号。');
        return { ...rest, item: { ...item, id } };
    }
    const wrapped = 'item' in change ? change : { op, item: fields };
    const item = wrapped.item;
    if (op !== 'entity.put' ||
        !record(item) ||
        !record(item.profile) ||
        typeof item.kind !== 'string' ||
        !isEntityKind(item.kind))
        return wrapped;
    const profile = { ...item.profile };
    if (typeof item.name === 'string' && profile['名称'] === item.name)
        delete profile['名称'];
    if (templates[item.kind].core.every((key) => Object.hasOwn(profile, key)))
        return { ...wrapped, item: { ...item, profile } };
    const old = project.entities?.find((e) => e.kind === item.kind && e.id === item.id);
    if (old)
        throw Error('已有档案 ' + item.kind + ':' + item.id + '。局部更新请用 entity.patch 和 ref，整条替换请写齐基础字段。');
    return { ...wrapped, item: { ...item, profile: { ...profileFor(item.kind), ...profile } } };
}
export function checkScriptInput(changes, project, analysis = false) {
    const pages = new Set(project.passages.map((p) => p.id));
    const actions = new Set(project.actions.map((a) => a.id));
    const { resolve } = threadNames(project);
    const existing = new Set(project.beats?.map((b) => b.id));
    // Combined work drafts may also include choice-only supporting actions
    // that are never adapted, including offstage attempts on another thread.
    const adapting = changes.some((c) => c.op === 'work.plan' || (c.op === 'beat.put' && c.scene));
    const horizon = changes.reduce((at, c) => (c.op === 'advance' && typeof c.to === 'number' ? Math.max(at, c.to) : at), project.horizon);
    // A resolved attempt can also be reused by sibling scenes in this batch.
    const created = new Set();
    for (const change of changes) {
        const item = change.op === 'event.put' ? change.item : change.op === 'beat.put' ? change.attempt : undefined;
        if (record(item) &&
            typeof item.id === 'string' &&
            !actions.has(item.id) &&
            typeof item.at === 'number' &&
            item.at <= horizon)
            created.add('event:' + item.id);
    }
    const sources = new Set(changes.flatMap((op) => (op.op === 'beat.put' && Array.isArray(op.sources) ? op.sources : [])));
    const newThreads = new Set(changes.flatMap((op) => op.op === 'entity.put' && record(op.item) && op.item.kind === 'thread' ? [op.item.id, op.item.name] : []));
    for (const [index, change] of changes.entries()) {
        if (change.op === 'chapter.append' ||
            (change.op === 'passage.write' && (typeof change.id !== 'string' || !pages.has(change.id))))
            throw Error('changes[' +
                index +
                '] 不能跳过剧本新增正文。' +
                scriptGuide +
                '已有剧本用 work.plan 复用节点。passage.write 只改已有段。');
        // New standalone script scenes must declare their form. Keep the old
        // inline adaptation shorthand, planned actions and backfill of pre-script
        // books readable without reclassifying or rewriting accepted material.
        if (change.op === 'beat.put' &&
            typeof change.id === 'string' &&
            !existing.has(change.id) &&
            !change.history &&
            !change.scene &&
            (!adapting || change.story !== undefined || !change.attempt) &&
            ((record(change.attempt) && typeof change.attempt.at === 'number' && change.attempt.at <= horizon) ||
                (Array.isArray(change.sources) && change.sources.some((s) => created.has(s))))) {
            throw Error('changes[' +
                index +
                '] · ' +
                change.id +
                ' 新剧本请用 history 写现场。查 world_read({capabilities:["script"]}) 的 historyExample。' +
                '同一时空的动作、对白与反应按顺序写在 steps，勿拆成多个 story。仅写大纲或背景请明确用 history:{format:1,kind:"note",text:"经过"}。');
        }
        if (change.op === 'thread.step' && !actions.has(String(change.id)))
            throw Error('changes[' +
                index +
                '] 新的场外情节请用 beat.put，threads 填登记线 ID，省略 scene。' +
                '同刻补叙可用 event.put 并在同批用 beat.put 的 sources:["event:行动ID"] 关联。');
        if (!analysis && change.op === 'event.put' && record(change.item) && record(change.item.fragment)) {
            const { id, fragment } = change.item;
            const track = fragment.track;
            if (typeof id === 'string' &&
                !actions.has(id) &&
                typeof track === 'string' &&
                (fragment.offstage ||
                    fragment.origin ||
                    /^(正文|明线|暗线|场外)/.test(track) ||
                    resolve(track) ||
                    newThreads.has(track)) &&
                !sources.has('event:' + id))
                throw Error('changes[' +
                    index +
                    '] 故事线行动需要剧本。将 item 放入 beat.put 的 attempt，或在同批用 beat.put 的 sources:["event:' +
                    id +
                    '"] 关联。');
        }
    }
}
// Advisory only, after an atomic save. Count distinct endpoints for this
// edit, not old canon, and never infer ownership from a label or a mention.
export function relationReview(operations, initial) {
    const recorded = new Set(operations.flatMap((op) => (op.op === 'stock.put' && record(op.item) ? [op.item.id] : [])));
    let custody = false;
    const groups = new Map();
    for (const op of operations) {
        const row = op.op === 'relation.put' ? op.item : op.op === 'relation.batch' ? op : null;
        if (!record(row) || row.event || row.ended || typeof row.from !== 'string')
            continue;
        for (const to of Array.isArray(row.to) ? row.to : [row.to]) {
            if (typeof to !== 'string')
                continue;
            if (initial &&
                /^(持有|保管|代管)$/.test(String(row.label)) &&
                /^(character|faction):/.test(row.from) &&
                to.startsWith('object:')) {
                const id = to.slice('object:'.length);
                if (!recorded.has(id) && !Object.hasOwn(initial.domains, '持有/' + id))
                    custody = true;
            }
            const [org, item] = row.from.startsWith('object:') ? [to, row.from] : [row.from, to];
            if (!item.startsWith('object:') || !/^(faction|lore):/.test(org))
                continue;
            if (!groups.has(org))
                groups.set(org, new Set());
            groups.get(org).add(item);
        }
    }
    const largest = [...groups].sort((a, b) => b[1].size - a[1].size)[0];
    if (!largest || largest[1].size < 6)
        return custody ? '可选核对。' + stockGuide + '仅说明一般职责时可保留现状。' : undefined;
    const [ref, objects] = largest;
    const scope = ref.startsWith('faction:')
        ? '库存总览写势力档案' + (initial ? '，需推演交接的唯一物品用 stock.put' : '')
        : '通用适用范围写世界观档案，单独记录特殊限制或例外';
    return ('可选核对。本步 ' +
        ref +
        ' 直接关联了 ' +
        objects.size +
        ' 件物品。' +
        scope +
        '。每条均有独立依据时保留即可，无需重试，不影响送审。');
}
export function draftObjective(operations, prose) {
    const has = (...ops) => operations.some((o) => ops.includes(String(o.op)));
    if (has('remove', 'work.remove', 'message.remove', 'member.remove', 'asset.unlink', 'thread.detach'))
        return '移除与修订';
    if (!prose && has('beat.put', 'beat.step', 'script.defer'))
        return '剧本创作';
    if (!prose && has('thread.step'))
        return '暗线推进';
    if (operations.every((o) => [
        'entity.put',
        'entity.patch',
        'state.bind',
        'state.unbind',
        'relation.put',
        'relation.patch',
        'relation.batch',
        'faction.put',
        'stock.put',
        'position.put'
    ].includes(String(o.op))))
        return '世界设定';
    return '创作草稿';
}
