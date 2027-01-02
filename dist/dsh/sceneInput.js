import { digest } from '../project/digest.js';
const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const key = (value) => (typeof value === 'string' ? value.trim() : undefined);
// Expansion runs before registry validation, including in read-only trials.
// Point back to the caller's actual spelling and scope.
function invalid(at, reason, operation = 'beat.put') {
    return Error(at +
        ' ' +
        reason +
        '\n' +
        JSON.stringify({
            code: 'invalid_input',
            path: at.replace(/\[(\d+)\]/g, '.$1'),
            saved: false,
            retry: 'after-correction',
            read: { capabilities: [operation] }
        }));
}
// Generated local ids apply only to new scenes. Never renumber old steps:
// their identities can already be cited by a work or retired on another edit.
function localIds(list, prefix, path) {
    const ids = new Set(list.map((r) => record(r) && key(r.id)).filter(Boolean));
    return list.map((value, i) => {
        if (!record(value))
            throw invalid(path + '[' + i + ']', '需要对象');
        if (value.id !== undefined)
            return value;
        const id = prefix + i;
        if (ids.has(id))
            throw invalid(path + '[' + i + ']', '默认编号 ' + id + ' 已占用，请显式指定 id');
        return { ...value, id };
    });
}
function sceneSteps(raw, path) {
    if (!Array.isArray(raw) || !raw.length || raw.length > 256)
        throw invalid(path, '需要 1–256 条动作、对白、环境或声音');
    const cast = new Set();
    const steps = localIds(raw, 's', path).map((item, i) => {
        const step = { ...item };
        const location = path + '[' + i + ']';
        const names = ['action', 'say', 'sound', 'environment'].filter((k) => Object.hasOwn(step, k));
        if (names.length) {
            if (names.length > 1 || 'kind' in step || 'text' in step)
                throw invalid(location, '请只选 action、say、sound、environment 之一，或用 kind 和 text');
            const [name] = names;
            step.kind = name === 'say' ? 'dialogue' : name;
            step.text = step[name];
            delete step[name];
        }
        if (typeof step.actor === 'string')
            cast.add(step.actor.trim());
        if (Array.isArray(step.facets)) {
            if (step.facets.length > 16)
                throw invalid(location + '.facets', '每步最多 16 个感知片段');
            const facets = localIds(step.facets, 'f', location + '.facets');
            for (const f of facets)
                if (typeof f.viewer === 'string')
                    cast.add(f.viewer.trim());
            step.facets = facets;
        }
        return dialogue(step, location);
    });
    return { steps, cast: [...cast] };
}
// A quotation may be typeset in the novel but unquoted in the script.
// Keep the step authoritative. Never infer a grant, take a substring of a
// longer line, or rewrite a quotation in the manuscript.
const pairs = ['“”', '「」', '『』', '‘’', '""'];
function dialogue(step, path, operation = 'beat.put') {
    if (step.kind !== 'dialogue' || typeof step.text !== 'string' || !Array.isArray(step.facets))
        return step;
    const line = step.text;
    const facets = step.facets.map((f, i) => {
        if (!record(f) || f.verbatim !== true || typeof f.text !== 'string' || f.text === line)
            return f;
        const heard = f.text;
        if (line.trim() &&
            heard.trim() &&
            pairs.some(([open, close]) => heard === open + line + close || line === open + heard + close))
            return { ...f, text: line };
        throw invalid(path + '.facets[' + i + '].text', '逐字片段须使用整句台词原话。请逐字复制本步对白，含标点。只听见一部分或转述时省略 verbatim。', operation);
    });
    return { ...step, facets };
}
function dialogueInput(change, path) {
    if ((change.op === 'beat.put' || !('op' in change)) &&
        record(change.history) &&
        Array.isArray(change.history.steps)) {
        const history = change.history;
        const steps = change.history.steps.map((s, i) => record(s) ? dialogue(s, path + '.history.steps[' + i + ']') : s);
        return { ...change, history: { ...history, steps } };
    }
    if (change.op === 'beat.step' && record(change.replace))
        return { ...change, replace: dialogue(change.replace, path + '.replace', change.op) };
    if (change.op === 'beat.step' && record(change.step))
        return { ...change, step: dialogue(change.step, path + '.step', change.op) };
    return change;
}
// Expand shorthand before normal operation validation and before recording
// the draft. No facts, motives, perceptions or approvals are inferred.
export function expandScenes(changes, project, scope = 'changes') {
    const full = (c, i) => dialogueInput(c, scope + '[' + i + ']');
    if (!changes.some((c) => c.op === 'beat.put' && 'steps' in c))
        return changes.map(full);
    const beats = new Set(project.beats?.map((b) => b.id));
    const actions = new Set(project.actions.map((a) => a.id));
    for (const c of changes) {
        if (c.op === 'event.put') {
            const id = key(record(c.item) ? c.item.id : c.id);
            if (id)
                actions.add(id);
        }
        if (c.op === 'beat.put') {
            if (!('steps' in c) && typeof c.id === 'string')
                beats.add(c.id.trim());
            const id = record(c.attempt) && key(c.attempt.id);
            if (id)
                actions.add(id);
        }
    }
    return changes.map((change, index) => {
        if (change.op !== 'beat.put' || !('steps' in change))
            return full(change, index);
        const path = scope + '[' + index + ']';
        if ('history' in change)
            throw invalid(path, '请只给 steps 或完整的 history');
        const { steps: raw, at, actor, act, order, heading, present, start, end, silent, stage, ...rest } = change;
        const id = key(rest.id === undefined ? rest.title : rest.id);
        if (!id)
            throw invalid(path, '请给新场标题 title 或 id');
        if (beats.has(id))
            throw invalid(path, '已有节点 ' + id + '，请另给 id 或用 beat.step、beat.patch 局部修改');
        beats.add(id);
        if (at !== undefined || actor !== undefined) {
            if ('attempt' in rest || 'sources' in rest)
                throw invalid(path, '顶层 at、actor 是新行动的简写。给 attempt 时请把它们放在 attempt 内，已有事件只填 sources');
            rest.attempt = { at, ...(actor !== undefined && { actor }) };
        }
        if (record(rest.attempt) && rest.attempt.id === undefined) {
            const event = 'e-' + (id.length <= 198 ? id : digest(id));
            if (actions.has(event))
                throw invalid(path, '行动编号 ' + event + ' 已占用，请显式指定 attempt.id 或引用 sources');
            rest.attempt = { ...rest.attempt, id: event };
            actions.add(event);
        }
        const { steps, cast } = sceneSteps(raw, path + '.steps');
        return {
            threads: ['正文'],
            ...rest,
            id,
            history: {
                format: 1,
                kind: 'scene',
                act: act === undefined ? id : act,
                ...(order !== undefined && { order }),
                ...(stage !== undefined && { stage }),
                heading: heading === undefined ? rest.title : heading,
                present: present === undefined ? cast : present,
                start,
                silent: silent === undefined ? !steps.some((s) => s.kind === 'dialogue') : silent,
                steps,
                end
            }
        };
    });
}
