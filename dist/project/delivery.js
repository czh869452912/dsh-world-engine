import { duration } from './film.js';
export function placeholder(text) {
    return (!!text &&
        /^(?:略|同上|待(?:写|填写?|补(?:充|全)?|定|完善)|占位(?:符)?|此处省略|TODO|TBD|[.。…]+)[。.!！?？\s]*$/iu.test(text.trim()));
}
// Catch a bare emotional summary. Dramatic intent, eyelines and continuity
// still need a person to read the scene. No minimum character or shot count.
export function summaryOnly(text) {
    if (/^(?:[\p{L}·]{0,8})?(?:权衡再三|思来想去|犹豫再三)[，, ]*(?:终于|最终)?(?:做出|作出|下定)(?:了)?(?:决定|决心)[。！.!]?$/u.test(text.trim()))
        return true;
    const phrases = text
        .split(/[，。；、,;！!？?\n]+/u)
        .map((s) => s.trim())
        .filter(Boolean);
    return (phrases.length > 0 &&
        phrases.every((s) => /^(?:[\p{L}·]{0,8}(?:觉得|感到|很|十分|非常|有些|显得|内心|心里|心中)|他|她|我|两人|众人)?(?:很|十分|非常|有些)?(?:紧张|难过|悲伤|愤怒|害怕|高兴|激动|焦虑|不安|犹豫|矛盾|伤心|开心|恐惧)[.]*$/u.test(s)));
}
function aligned(seconds, fps) {
    const frames = seconds * fps;
    return Math.round(frames) > 0 && Math.abs(frames - Math.round(frames)) < 1e-6;
}
export function sceneGaps(work, u, target = {}) {
    if (!u.result)
        return ['待写'];
    const rows = u.result.blocks ?? [];
    const spec = u.spec;
    const issues = new Set();
    const add = (reason) => {
        if (issues.size < 8)
            issues.add(reason);
    };
    if (work.module === 'storyboard' && spec?.seconds) {
        const seconds = rows.reduce((n, b) => n + (b.seconds ?? 0), 0);
        if (Math.abs(seconds - spec.seconds) > 1e-6)
            add('本场 ' + duration(seconds) + ' 秒，要求 ' + spec.seconds + ' 秒');
    }
    if (u.result.draft)
        add('阶段稿，待正式核对');
    if (rows.some((r) => placeholder(r.text) || placeholder(r.caption)))
        add('正文或声音仍有占位内容');
    const cues = spec?.cues ?? [];
    const seen = new Set(rows.flatMap((b) => b.covers ?? []));
    const order = [...seen];
    if (order.some((n, i) => i > 0 && n < order[i - 1]))
        add('指定动作首次出现的顺序与要求不符');
    for (const index of seen)
        if (!cues[index])
            add('动作序号超出本场要求');
    if (cues.some(placeholder))
        add('动作要求仍有占位内容');
    const missing = cues.flatMap((_, i) => (seen.has(i) ? [] : [i + 1]));
    if (missing.length)
        add('未覆盖第 ' + missing.join('、') + ' 项指定动作');
    let spoken = false;
    if (work.module === 'screenplay') {
        const head = rows[0]?.part;
        if (head?.type !== 'heading' || rows.at(-1)?.part?.type !== 'end')
            add('缺少场头或收尾');
        const cast = new Set(head?.type === 'heading' ? head.cast : []);
        if (head?.type === 'heading' && (placeholder(head.time) || head.cast.some(placeholder)))
            add('场头仍有占位内容');
        if (!rows.some((b) => b.part?.type === 'action' && !placeholder(b.text) && !summaryOnly(b.text)))
            add('缺少可表演的动作，请写出人物或画面的具体变化');
        for (const { part } of rows) {
            if (part?.type !== 'dialogue')
                continue;
            spoken = true;
            if (!cast.has(part.speaker))
                add('说话人未列入出场人物（含画外音）');
            if (placeholder(part.cue))
                add('表演提示仍有占位内容');
        }
        if (head?.type === 'heading' && head.silent === spoken)
            add(spoken ? '标为无对白却有台词' : '缺少台词，无对白场请明确标注');
    }
    if (work.module === 'storyboard') {
        const fps = spec?.fps ?? target.fps;
        if (target.fps && spec?.fps !== target.fps)
            add('请在本场编排中注明交付帧率 ' + target.fps + ' fps');
        for (const [i, b] of rows.entries()) {
            const shot = b.shot;
            const label = '第 ' + (i + 1) + ' 镜';
            const time = b.seconds ?? 0;
            if (!shot)
                add(work.moduleVersion === '1' ? '旧版镜头，需另建新版分镜核对' : '缺少镜号、景别、机位、调度或衔接');
            if (!b.caption)
                add(label + '缺少声音，静音也请注明');
            if (!time || (fps && !aligned(time, fps)))
                add(label + '时长须落在整帧上');
            if (summaryOnly(b.text))
                add(label + '请把心理概括改成镜内动作');
            if (!shot)
                continue;
            if ([shot.framing, shot.camera, shot.blocking, shot.cut].some(placeholder))
                add(label + '仍有占位内容');
            if (shot.dialogue?.length)
                spoken = true;
            if (shot.dialogue?.some((d) => [d.speaker, d.line, d.cue].some(placeholder)))
                add(label + '对白仍有占位内容');
            const poses = shot.poses ?? [];
            if ((spec?.keyPoses || target.keyPoses) &&
                (poses[0]?.frame !== 0 || (time * (fps ?? 1) > 1 && poses.length < 2)))
                add(label + '需从第 0 帧起标出关键姿势与变化');
            if (poses.length && !spec?.fps)
                add('关键姿势需在本场注明帧率');
            if (poses.some(({ frame, pose }, j) => placeholder(pose) ||
                (fps && frame >= Math.round(time * fps)) ||
                (j > 0 && frame <= poses[j - 1].frame)))
                add(label + '关键姿势须按镜内帧递增且不越界');
        }
    }
    else if (spec?.seconds || spec?.fps || spec?.keyPoses) {
        add('逐镜计时与关键姿势请编排到分镜作品');
    }
    for (const speech of [spec?.speech, target.speech]) {
        if (speech === 'silent' && spoken)
            add('要求无对白，实际有台词');
        if (speech === 'dialogue' && !spoken)
            add('要求有对白，实际没有台词');
    }
    return [...issues];
}
// One assessment feeds the task receipt, author review, shelf and export.
// Unchanged scenes count too. An explicit unit scope narrows a single delivery.
export function assessDelivery(work, target = {}, external = []) {
    const issues = [];
    const byUnit = new Map();
    const scope = target.units && new Set(target.units);
    const selected = (u) => !scope || scope.has(u.id);
    const units = work.units.filter(selected);
    function gap(reason, unit) {
        if (issues.length < 12)
            issues.push({ unit, reason });
        if (unit) {
            const list = byUnit.get(unit) ?? [];
            if (list.length < 8 && !list.includes(reason))
                list.push(reason);
            byUnit.set(unit, list);
        }
    }
    if (!units.length)
        gap('缺少编排场次');
    for (const issue of external)
        if (!issue.unit || !scope || scope.has(issue.unit))
            gap(issue.reason, issue.unit);
    if (scope && units.length !== scope.size)
        gap('指定场次未全部编排');
    if (target.module && work.module !== target.module)
        gap('作品媒介与要求不符');
    if (target.count && target.count !== units.length)
        gap('已编排 ' + units.length + ' 场，要求 ' + target.count + ' 场');
    const numbers = new Map();
    let seconds = 0;
    for (const u of work.units) {
        const included = selected(u);
        if (included)
            for (const reason of sceneGaps(work, u, target))
                gap(reason, u.id);
        for (const row of u.result?.blocks ?? []) {
            if (included)
                seconds += row.seconds ?? 0;
            const number = row.part?.type === 'heading' ? row.part.scene : row.shot?.id;
            if (!number)
                continue;
            const earlier = numbers.get(number);
            if (earlier) {
                const reason = (row.shot ? '镜号' : '场号') + '重复 ' + number;
                if (included)
                    gap(reason, u.id);
                if (!scope || scope.has(earlier))
                    gap(reason, earlier);
            }
            else
                numbers.set(number, u.id);
        }
    }
    if (work.module !== 'storyboard' && (target.seconds || target.fps || target.keyPoses))
        gap('计时要求只适用于分镜');
    if (target.seconds && Math.abs(seconds - target.seconds) > 1e-6) {
        const reason = '合计 ' + duration(seconds) + ' 秒，要求 ' + target.seconds + ' 秒';
        // Keep the total visible even when the compact receipt truncates per-shot issues.
        issues.splice(Math.min(1, issues.length), 0, { reason });
        if (issues.length > 12)
            issues.pop();
    }
    const written = units.filter((u) => u.result).length;
    // A draft waives final structure checks, not the identity of the deliverable.
    const draftReady = written > 0 &&
        (!scope || written === scope.size) &&
        (!target.count || (target.count === units.length && written === target.count)) &&
        (!target.module || work.module === target.module);
    const remaining = units.filter((u) => byUnit.has(u.id));
    return {
        total: units.length,
        written,
        ready: units.length - remaining.length,
        seconds: duration(seconds),
        remaining,
        byUnit,
        issues,
        draftReady,
        complete: !issues.length
    };
}
