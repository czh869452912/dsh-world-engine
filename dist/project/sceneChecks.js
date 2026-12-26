import { stepsOf } from './history.js';
// A conservative lint for performance cues in ambient rows. A name in a
// setting ("林岚的房间") or a sound attributed to someone is not an action.
const quotedSpeech = /(?:^|[，。？！、：:；\s])[“「『"][^”」』"\n]+[”」』"](?:[。！？!?，]|$)|(?:说|问|答|喊|叫道|低语|道|回复)\s*[：:]\s*\S/;
// Look immediately after a likely subject. A breeze can push a window
// open, so verbs alone would make a poor gate.
const modifier = /^(?:(?:却|又|仍|正在|正|开始|随后|接着|也|都|立即|突然|慢慢|缓缓|悄悄|轻轻|一边|随即|转而|只是|没有|不再|还在|才|已经|已|再|低声|大声|小声|默默|静静|急忙)地?|从[^，。；]{1,8}|向[^，。；]{1,6}){0,3}/;
const performance = [
    /^(?:翻了?个?身|低下|低头|点头|摇头|转身|回头|转过身|走[进出到上向来过开]|跑[向到过来]|退后|推开|举起|弯腰|坐在|站在|立在|跪在|起身|站起|坐下|俯身|弯下)/,
    /^(?:抬[起头手眼]|伸[出手]|放下|接[过住走]|按住|抓[住起]|拉住|递[给出来过]|拔出|踢开|松开|拿[起着走]|捧[着起]|握[住着紧]|掏出|塞给|把.{1,12}[放递藏收扔推交拿拉插塞])/,
    /^(?:看向|望向|看了|盯着|瞥了|闭上|睁开|沉默|摇了摇|点了点|笑了|哭了|叹了|发抖|颤抖|发颤|行礼|拒绝|答应)/,
    /^(?:打断|说(?:话|道|了|完|着|出|[“「『"]|[，。！？：:])|问(?:道|了|起|她|他|[，。！？：:])|回答|开口|喊[道了出]|交谈(?!声)|商量|[：:]\s*[“「『"])/
];
function performs(rest) {
    const clause = rest.replace(modifier, '');
    return performance.some((pattern) => pattern.test(clause));
}
const participant = /(?:她们|他们|众人|二人|两人|有人|[我他她你]|[\u4e00-\u9fff]{1,6}(?:者|员|卫|兵|客|童|人)|[\u4e00-\u9fff]{1,5}[一二三四五六七八九十几]+人)(?:的(?:双手|手|膝盖?|肩膀?|双腿?|指尖|嘴唇|身体))?/gu;
const body = /(?:眼睛|双眼|双手|指尖|双腿|膝盖?|嘴唇|肩膀?)(?:开始|微微|突然)?(?:发颤|颤抖|抖了|一抖|闭上|睁开|抬起|握紧)/;
const exchange = /(?:交谈|交头接耳|低声商量|互相点头|交换了?眼神|异口同声|没有说话|开口(?:问|说)|反问道|问道|答道|说道)(?!声|的声音)/;
function acting(text, names) {
    if (body.test(text) || exchange.test(text))
        return true;
    for (const m of text.matchAll(participant))
        if (performs(text.slice(m.index + m[0].length)))
            return true;
    for (const word of names) {
        let index = text.indexOf(word);
        while (index !== -1) {
            if (performs(text.slice(index + word.length)))
                return true;
            index = text.indexOf(word, index + word.length);
        }
    }
    return false;
}
function namesFor(beat, people) {
    const names = new Set();
    if (beat.history?.kind === 'scene')
        for (const id of beat.history.present ?? []) {
            const person = people.get(id);
            if (!person)
                continue;
            for (const name of [person.name, ...(person.aliases ?? []), ...person.name.split(/[·•\s]/)])
                if (name.length >= 2)
                    names.add(name);
        }
    for (const part of beat.cast ?? [])
        if (part.ref.startsWith('character:') && part.role.length >= 2)
            names.add(part.role);
    return names;
}
function cueProblem(step, names) {
    if (step.kind !== 'environment' && step.kind !== 'sound')
        return;
    const label = step.kind === 'sound' ? '声音' : '环境';
    const hint = '。' +
        label +
        '只写' +
        (step.kind === 'sound' ? '听到的非语言声响' : '光线、天气、布景等外部状态') +
        '。把人物行为拆为 action、台词原话拆为 dialogue，分别写 actor 并保留同场顺序。';
    if (step.actor)
        return label + '步骤不应指定表演者' + hint;
    if (quotedSpeech.test(step.text))
        return label + '步骤疑似夹有对白' + hint;
    if (acting(step.text, names))
        return label + '步骤夹有人物动作或交流' + hint;
}
// Compare the cue itself, not just the scene version. Old works and accepted
// scenes must remain readable and editable without a forced conversion.
export function sceneCueIssues(before, after) {
    const issues = [];
    const old = new Map(before.beats?.map((b) => [b.id, b]));
    const people = new Map(after.entities?.filter((e) => e.kind === 'character').map((e) => [e.id, e]));
    for (const beat of after.beats ?? []) {
        if (beat.history?.kind !== 'scene' || beat.history.stage)
            continue;
        const prior = old.get(beat.id);
        if (prior && prior.version === beat.version)
            continue;
        const previous = new Map(prior && !prior.history?.stage ? stepsOf(prior).map((s) => [s.id, s]) : []);
        const names = namesFor(beat, people);
        for (const step of stepsOf(beat)) {
            const was = previous.get(step.id);
            if (was?.kind === step.kind && was.text === step.text && was.actor === step.actor)
                continue;
            const problem = cueProblem(step, names);
            if (problem)
                issues.push({ beat: beat.id, reason: '步骤 ' + step.id + ' · ' + problem });
        }
    }
    return issues;
}
