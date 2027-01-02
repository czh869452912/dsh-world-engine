import { threadNames } from '../project/threads.js';
import { expandScenes } from './sceneInput.js';
const object = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
// A large scene sometimes arrives split between two adjacent objects.
// Join only complementary fields of the same operation. Never infer an
// event, a recipient, a disclosure, a version or a relationship.
export function scriptChanges(raw, project) {
    raw = expandScenes(raw, project);
    const threads = new Map(project.entities?.filter((e) => e.kind === 'thread').map((e) => [e.id, e]));
    for (const change of raw) {
        const v = object(change.item) ? change.item : change;
        if (change.op === 'entity.put' &&
            v.kind === 'thread' &&
            (v.id === undefined || typeof v.id === 'string') &&
            typeof v.name === 'string') {
            const item = { kind: 'thread', id: (v.id ?? v.name).trim(), name: v.name.trim() };
            if (Array.isArray(v.aliases))
                item.aliases = v.aliases.filter((s) => typeof s === 'string').map((s) => s.trim());
            threads.set(item.id, item);
        }
    }
    const { resolve, declarations } = threadNames({ ...project, entities: [...threads.values()] });
    const beats = new Map(project.beats?.map((b) => [b.id, b]));
    const result = [];
    // Group diagnostics from independent records so a single retry can
    // correct the entire original batch. No partial writes on any issue.
    const problems = [];
    const issue = (text) => {
        if (problems.length < 4)
            problems.push(text.slice(0, 360));
    };
    for (let i = 0; i < raw.length; i++) {
        let c = raw[i];
        const at = 'changes[' + i + '] ';
        if (!('op' in c) && object(c.history) && typeof c.id === 'string' && Array.isArray(c.threads)) {
            const tail = raw[i + 1];
            if (tail?.op === 'beat.put' && !('id' in tail) && Object.keys(tail).every((k) => !(k in c))) {
                c = { ...c, ...tail };
                i++;
            }
            else if ('attempt' in c || 'sources' in c)
                c = { ...c, op: 'beat.put' };
            else
                issue(at + '现场缺少 op:"beat.put" 和事件依据。新行动给 attempt，已有行动给 sources，勿拆成两项。');
        }
        if (c.op === 'beat.put') {
            if (Array.isArray(c.threads)) {
                const threads = c.threads.map((t) => {
                    if (typeof t !== 'string' || t === '正文')
                        return t;
                    const id = resolve(t.trim());
                    if (id)
                        return id;
                    const options = declarations
                        .slice(0, 10)
                        .map((b) => b.name + '=' + b.id)
                        .join('、');
                    issue(at +
                        'threads 中的 ' +
                        t +
                        ' 无法唯一定位。明线用“正文”。' +
                        (options ? '已登记线 ' + options + '。' : '') +
                        '新线须先用 entity.put 登记 thread。可用 world_read({threads:true}) 核对。');
                    return t;
                });
                c = { ...c, threads };
            }
            const steps = object(c.history) && Array.isArray(c.history.steps) ? c.history.steps : [];
            const verbatim = steps.findIndex((s) => object(s) && 'verbatim' in s);
            const hints = [];
            if (object(c.history) && 'type' in c.history)
                hints.push('history 不接受 type。整场用 history:{format:1,kind:"scene",heading,start,steps,end}。');
            if ('facets' in c || (object(c.history) && 'facets' in c.history))
                hints.push('facets 属于各自的 history.steps[i]，请将每个感知片段放回它的动作或对白。');
            if (object(c.history) && 'tid' in c.history) {
                const { tid, ...history } = c.history;
                if (typeof tid === 'string' && tid === c.id)
                    c = { ...c, history };
                else
                    hints.push('history 不接受 tid。节点编号只填外层 id，不同编号请核对后合成同一项。');
            }
            if (typeof c.place === 'string' && !c.place.startsWith('location:'))
                hints.push('place 须用完整引用 location:地点ID。未登记先用 entity.put 建立地点。');
            if ('sources' in c && 'attempt' in c)
                hints.push('已有事件只用 sources，新行动只用 attempt，不能同时提交。');
            if (verbatim >= 0)
                hints.push('history.steps[' +
                    verbatim +
                    '] 的 verbatim 只能放在逐字引用原话的 facets 项内，转述省略。检查其余步骤。');
            if ('advance' in c)
                hints.push('把 advance 移到 changes 的下一项，形如 {op:"advance",to:1}。');
            if ('check' in c || 'checks' in c)
                hints.push('验收条件放在首次调用顶层 checks，修订省略。');
            if (!('attempt' in c || 'sources' in c))
                hints.push('新行动用 attempt:{id:"行动ID",at:时刻,actor:"人物ID"}，已有行动用 sources:["event:行动ID"]，二选一。与 history 同级。整场替换保留原 sources。');
            if (hints.length)
                issue(at + 'beat.put · ' + hints.join(''));
        }
        if (c.op === 'beat.step') {
            const { step } = c;
            if (object(step) && typeof step.id === 'string' && !('replace' in c || 'changes' in c || 'remove' in c)) {
                c = { ...c, step: step.id, replace: step };
            }
            if (object(c.replace) && typeof c.step === 'string' && c.step === c.replace.id) {
                const { kind: duplicate, ...clean } = c;
                if (duplicate !== undefined && duplicate === c.replace.kind)
                    c = clean;
                // A step id is not a beat id. Only a unique matching version
                // and step can recover this particular spelling.
                if (typeof c.id === 'string' && !beats.has(c.id) && c.id === c.step) {
                    const options = [...beats.values()].filter((b) => b.version === c.version &&
                        b.history?.kind === 'scene' &&
                        b.history.steps?.some((s) => s.id === c.step));
                    if (options.length === 1)
                        c = { ...c, id: options[0].id };
                    else
                        issue(at +
                            'beat.step 的 id 须为剧本节点 ID，step 为步骤 ID。请用 world_read({script:true,beat,draft}) 核对原节点 version。');
                }
            }
        }
        if (c.op === 'check')
            issue(at +
                'check 不是操作。请把 {kind:"history.delivery",beats:[节点ID]} 放入首步顶层 checks，后续步骤省略。');
        if (c.op === 'entity.put' && (c.kind === 'relation' || (object(c.item) && c.item.kind === 'relation')))
            issue(at +
                '关系用 {op:"relation.put",id,from,to,label,event}。事件引起的新变化用 event 绑定已发生的事件 ID，不能用 at 代替。静态关系省略 event。');
        const item = object(c.item) ? c.item : c;
        if (c.op === 'relation.put') {
            if ('at' in item)
                issue(at +
                    'relation.put 不接收 at。变化用 event 绑定本稿实际成功的事件 ID。静态设定省略 event，不要用静态关系代替本场变化。');
            if (item.membership === true &&
                (typeof item.to !== 'string' ||
                    !item.to.startsWith('faction:') ||
                    typeof item.from !== 'string' ||
                    !/^(character|faction):/.test(item.from)))
                issue(at +
                    '隶属关系须从人物或下属势力指向所属势力。核对 from 与 to。仅为一般联系时用 membership:false 并保留实际方向。');
        }
        if ((c.op === 'entity.put' || c.op === 'entity.patch') && object(item.profile)) {
            const invalid = Object.keys(item.profile).filter((k) => object(item.profile[k]) || Array.isArray(item.profile[k]));
            if (invalid.length)
                issue(at +
                    'profile.' +
                    invalid.slice(0, 4).join('、') +
                    ' 不接受数组或嵌套对象。每个字段请用一段文字、布尔值或数字，按含义拆成不同字段。名称、别名、简介分别用 name、aliases、summary。');
        }
        result.push(c);
    }
    if (problems.length)
        throw Error(problems.join(' / ') + ' 本批未保存。请保留未改操作，一次修正后重试。新建省略 draft，修订沿用原 draft。');
    return result;
}
