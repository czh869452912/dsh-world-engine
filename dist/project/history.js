import { sourceId } from './evidence.js';
import { assignmentEndpoint } from './state.js';
import { placeholder, summaryOnly } from './delivery.js';
export const senses = { sight: '所见', hearing: '所闻', touch: '触感', smell: '气味', taste: '味道' };
export const speechLabels = { pov: '本人说', other: '别人说' };
export function quoteLabel(f, relative = true) {
    if (f.verbatim)
        return relative && f.spokenBy ? '逐字 · ' + speechLabels[f.spokenBy] : '逐字';
}
export const stepsOf = (b) => (b.history?.kind === 'scene' ? (b.history.steps ?? []) : []);
// Count only steps that were intentionally projected into the character's
// selection. A missing reply is a cue to check access, not permission to hear.
export function dialogueCoverage(beat, pov, picks) {
    const dialogue = stepsOf(beat).filter((s) => s.kind === 'dialogue');
    const others = dialogue.filter((s) => s.actor !== pov);
    if (!others.length)
        return;
    const picked = new Set(picks?.filter((p) => p.beat === beat.id).map((p) => p.step));
    const selected = others.filter((s) => picked.has(s.id)).length;
    if (selected === others.length)
        return;
    return { other: others.length, selected, needsReview: !selected && dialogue.some((s) => s.actor === pov) };
}
// Author-only index. A prop mentioned during an exchange does not change
// hands, nor does being in the room grant knowledge of every line.
export function sceneParticipants(b, event) {
    const roles = [...(b.cast ?? [])];
    const seen = new Set(roles.map((r) => r.ref));
    for (const step of stepsOf(b)) {
        if (event && stepSource(b, step) !== 'event:' + event)
            continue;
        for (const link of step.links ?? []) {
            if (!seen.has(link.ref))
                roles.push(link);
            seen.add(link.ref);
        }
    }
    if (b.history?.kind === 'scene' && (!event || b.sources.length === 1)) {
        for (const id of b.history.present ?? []) {
            const ref = 'character:' + id;
            if (!seen.has(ref))
                roles.push({ ref, role: '在场' });
        }
    }
    return roles;
}
const cues = { action: '动作', dialogue: '对白', sound: '声音', environment: '环境' };
export function storyText(b, label) {
    const h = b.history;
    if (!h)
        return b.story ?? b.choice;
    if (h.kind === 'note')
        return h.text ?? '';
    const steps = stepsOf(b).map((s) => {
        const actor = s.actor && (label?.('character:' + s.actor) ?? s.actor);
        return (actor ? actor + ' · ' : '') + cues[s.kind] + '　' + s.text;
    });
    return [h.heading, h.start, ...steps, h.end].filter(Boolean).join('\n');
}
// Match the same author-visible text and reference labels in the UI and DSH.
export function matchesScene(b, key, label) {
    if (!key)
        return true;
    const match = (value) => !!value?.toLowerCase().includes(key);
    const linked = (ref) => match(ref) || match(label(ref));
    return ([b.id, b.title, storyText(b, label), b.choice, b.intent, b.stakes].some(match) ||
        b.threads.some((id) => (id === '正文' ? match('正文') || match('明线') : linked('thread:' + id))) ||
        (!!b.place && linked(b.place)) ||
        sceneParticipants(b).some((c) => linked(c.ref) || match(c.role)) ||
        stepsOf(b).some((s) => s.links?.some((c) => match(c.role))));
}
export const pickKey = (p) => JSON.stringify([p.beat, p.step, p.facet]);
export const stepSource = (b, s) => s.source ?? (b.sources.length === 1 ? b.sources[0] : undefined);
function unique(ids, label) {
    if (new Set(ids).size !== ids.length)
        throw Error(label + ' 编号重复');
}
// Reject impossible references even in a partial draft. Fields which can be
// completed on a later edit are reported separately by historyGaps.
export function checkHistory(p, requireRef) {
    const beats = new Map(p.beats?.map((b) => [b.id, b]));
    const order = new Set();
    const bindingOwners = new Map(p.stateBindings?.map((b) => [b.key, b.ref]));
    for (const b of beats.values()) {
        const h = b.history;
        if (!h)
            continue;
        if (h.act && h.order !== undefined) {
            const pos = JSON.stringify([h.act, h.order]);
            if (order.has(pos))
                throw Error('同幕 order 重复 · ' + b.id);
            order.add(pos);
        }
        if (h.kind === 'note')
            continue;
        const present = h.present ?? [];
        unique(present, b.id + ' 在场者');
        for (const person of present)
            requireRef('character:' + person);
        const person = (id, step) => {
            requireRef('character:' + id);
            if (h.present && !present.includes(id))
                throw Error(b.id + ' / ' + step + ' · 人物未在 present 登记 ' + id);
        };
        const steps = stepsOf(b);
        unique(steps.map((s) => s.id), b.id + ' 步骤');
        for (const s of steps) {
            const label = b.id + ' / ' + s.id;
            if (s.actor)
                person(s.actor, s.id);
            if (s.links) {
                unique(s.links.map((l) => l.ref), label + ' 关联实体');
                for (const link of s.links) {
                    requireRef(link.ref);
                    for (const key of link.keys ?? []) {
                        if (!Object.hasOwn(p.domains, key))
                            throw Error(label + ' · 请先定义事实 ' + key);
                        const owner = bindingOwners.get(key);
                        // A scene can ask about either party to a transfer. The
                        // outcome, not mere domain membership, must show their part.
                        if (owner &&
                            owner !== link.ref &&
                            !p.domains[key].some((v) => assignmentEndpoint(key, v) === link.ref))
                            throw Error(label + ' · ' + key + ' 绑定的是 ' + owner + '，请核对 links.ref');
                    }
                }
            }
            if (s.source && !b.sources.includes(s.source))
                throw Error(label + ' · 步骤来源须属于本节点 sources');
            unique((s.facets ?? []).map((f) => f.id), label + ' 片段');
            for (const f of s.facets ?? []) {
                if (f.viewer)
                    person(f.viewer, s.id);
                if (f.verbatim && (s.kind !== 'dialogue' || f.text !== s.text))
                    throw Error(label + ' · 逐字片段须使用整句台词原话');
                if (f.spokenBy) {
                    if (!s.actor || !f.viewer || f.via !== 'hearing' || !f.verbatim)
                        throw Error(label + ' · spokenBy 仅用于有 actor 的对白，片段须给 viewer、via:"hearing" 和 verbatim:true');
                    if ((f.spokenBy === 'pov') !== (s.actor === f.viewer))
                        throw Error(label + ' · spokenBy 与发话者不符。本人说用 pov，别人说用 other，未授权区分时省略');
                }
            }
        }
    }
    for (const w of p.works ?? [])
        for (const u of w.units) {
            if (u.pov && u.view)
                throw Error('人物视角 pov 和叙述范围 view 只能选一个');
            if (u.tellingAt !== undefined && (!u.pov || u.at === undefined || u.tellingAt < u.at))
                throw Error('回忆需指定 pov、当时的 at 与不早于当时的 tellingAt');
            if (u.picks)
                unique(u.picks.map(pickKey), '取材');
            for (const item of u.picks ?? []) {
                if (!u.beats.includes(item.beat))
                    throw Error('取材须属于本场节点 ' + item.beat);
                const beat = beats.get(item.beat);
                const step = beat && stepsOf(beat).find((s) => s.id === item.step);
                if (!step?.facets?.some((f) => f.id === item.facet))
                    throw Error('找不到取材步骤或片段 ' + [item.beat, item.step, item.facet].join(' / '));
            }
        }
}
export function historyGaps(b, index) {
    const h = b.history;
    if (!h)
        return ['旧节点尚无现场正文'];
    const gaps = [];
    const add = (s) => {
        if (gaps.length < 10)
            gaps.push(s);
    };
    const missing = (s) => !s || placeholder(s);
    for (const source of b.sources) {
        const id = sourceId(source);
        if (!index.events.has(id))
            add('来源待决或未裁决 ' + source);
    }
    if (h.kind === 'note') {
        if (missing(h.text))
            add('简记缺少经过');
        return gaps;
    }
    if (!h.act)
        add('缺少幕标识 act');
    if (missing(h.heading))
        add('缺少场头 heading');
    if (!h.present)
        add('缺少在场者 present，空景可填 []');
    if (missing(h.start))
        add('缺少初态 start');
    const steps = stepsOf(b);
    const spoken = steps.some((s) => s.kind === 'dialogue');
    if (h.silent === undefined || h.silent === spoken)
        add('请核对台词与无对白声明 silent');
    if (missing(h.end))
        add('缺少收场 end');
    if (!steps.some((s) => s.kind !== 'dialogue' && !placeholder(s.text) && !summaryOnly(s.text)))
        add('缺少可观察的动作、声响或环境步骤');
    let previous = -1;
    for (const step of steps) {
        const problem = (reason) => add('步骤 ' + step.id + ' · ' + reason);
        if (missing(step.text))
            problem('不能使用占位内容');
        if ((step.kind === 'action' || step.kind === 'dialogue') && !step.actor)
            problem(step.kind === 'dialogue' ? '请指定说话者 actor' : '请指定行动者 actor');
        const ref = stepSource(b, step);
        if (!ref) {
            problem('多来源请指定 source');
            continue;
        }
        const event = index.events.get(sourceId(ref));
        if (!event)
            continue;
        if (event.at < previous)
            problem('步骤次序早于上一来源，请按实际时刻排列');
        previous = event.at;
        if (step.outcome && event.status !== step.outcome)
            problem('要求 ' + step.outcome + '，实际结果 ' + event.status);
        for (const change of step.changes ?? []) {
            const actual = index.evidence
                .get(event.id)
                ?.changes.find((d) => d.kind === 'fact' && d.key === change.key);
            if (!actual ||
                actual.after !== change.to ||
                (change.from !== undefined && actual.before !== change.from)) {
                problem('未发生指定变化 ' +
                    change.key +
                    ' → ' +
                    change.to +
                    (change.from === undefined ? '' : '（原值应为' + change.from + '）') +
                    ' · ' +
                    ref +
                    ' T' +
                    event.at +
                    (actual ? ' 实际 ' + (actual.before ?? '未知') + ' → ' + actual.after : ' 本事件没有该变化') +
                    '，核对来源效果或修订步骤声明');
            }
        }
        for (const fact of step.facts ?? []) {
            const actual = index.factAt(fact.key, event.at);
            if (actual !== fact.equals)
                problem('该时刻的结果不符 ' +
                    fact.key +
                    ' · T' +
                    event.at +
                    ' 预期 ' +
                    fact.equals +
                    ' 实际 ' +
                    (actual ?? '未知') +
                    '，核对生效时刻和事实来源');
        }
    }
    return gaps;
}
export function historyState(b, index) {
    if (!b.history)
        return undefined;
    const gaps = historyGaps(b, index);
    return {
        kind: b.history.kind,
        act: b.history.act,
        order: b.history.order,
        state: b.history.stage === 'draft'
            ? '阶段稿'
            : gaps.length
                ? '待核对'
                : b.history.kind === 'note'
                    ? '简记'
                    : '结构齐备',
        gaps
    };
}
// Only a self-contained facet may leave the author view. Narrative rights do not
// give a character a memory, and a sound never conveys the action behind it.
export function selectedFacets(u, beats, index, at) {
    const hasHistory = beats.some((b) => b.history);
    if (hasHistory && !u.pov && !u.view)
        throw Error('请指定人物视角 pov 或明确的叙述范围 view');
    if (beats.some((b) => b.history?.kind === 'scene') && !u.picks?.length && !u.reports?.length)
        throw Error('使用现场须选取允许的片段 picks 或已送达消息 reports，不能只写 show');
    for (const b of beats) {
        if (!b.history)
            continue;
        if (b.history.stage === 'draft')
            throw Error('阶段稿不可取材 ' + b.id);
        const issue = historyGaps(b, index)[0];
        if (issue)
            throw Error('历史待核对 ' + b.id + ' · ' + issue);
    }
    return (u.picks ?? []).map((pick) => {
        const beat = index.beats.get(pick.beat);
        const step = stepsOf(beat).find((s) => s.id === pick.step);
        const facet = step.facets.find((f) => f.id === pick.facet);
        const source = stepSource(beat, step);
        const when = index.events.get(sourceId(source)).at;
        if (when > at ||
            !(u.pov ? facet.viewer === u.pov : !!u.view && (u.view === 'global' || facet.scope === u.view)))
            throw Error('片段不属于本场视角或时刻 ' + pick.facet);
        return { source, at: when, facet };
    });
}
export function historyLens(index, viewer, at) {
    // Filter *before* grouping/ordering. Hidden rows cannot shift public positions.
    const rows = [];
    for (const b of index.beats.values()) {
        if (!b.history || b.history.stage || historyGaps(b, index).length)
            continue;
        for (const s of stepsOf(b)) {
            const when = index.events.get(sourceId(stepSource(b, s))).at;
            if (when > at)
                continue;
            for (const f of s.facets ?? [])
                if (f.viewer === viewer)
                    rows.push({ at: when, via: f.via, text: f.text, ...(f.spokenBy && { spokenBy: f.spokenBy }) });
        }
    }
    return rows.sort((a, b) => a.at - b.at);
}
