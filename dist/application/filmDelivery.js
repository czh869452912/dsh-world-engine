// Explicit checks and the user's chosen scope take priority. Catch a narrow
// class of unambiguous film deliverables if a model only named the output in
// the task objective. Do not infer a duration from a scene cue or free prose.
export function requestedFilm(objective) {
    if (/大纲|梗概|节点|编排|计划|试写|试稿|阶段稿|草稿|暂不|不要|无需|不写|不做|不含|标题|文风|润色|校对|讨论|局部|只改|仅改|改第|修第/.test(objective))
        return [];
    const result = [];
    const normalized = objective.normalize('NFKC').replace(/\s+/g, '');
    const formal = /交付|写成|写出|改编[成为]|改写[成为]|完整|成稿|正式|制作|完成|排练|试排|拍摄|可演|可拍|编写|创作|^请?写|剧本(?:和|与|及|、)(?:\d+秒)?分镜/.test(normalized);
    const needsBoard = /分镜/.test(normalized) &&
        !/分镜(?:稿)?(?:改编|改写|转|改|写)[成为]|(?:按|根据)(?:原|已有)?分镜/.test(normalized);
    const needsScript = /(?:影视|电影|动画|舞台|无对白|可拍摄的?)剧本|演员排练|剧本(?:和|与|及|、)(?:\d+秒)?分镜/.test(normalized) && !/剧本(?:改编|改写|转|拆|改|写)[成为]|(?:按|根据)(?:原|已有)?剧本/.test(normalized);
    if (formal && needsScript)
        result.push({
            kind: 'work.delivery',
            module: 'screenplay',
            ...(/无对白(?:的)?(?:影视|电影|动画)?剧本/.test(normalized) && { speech: 'silent' })
        });
    const seconds = [...normalized.matchAll(/(\d+(?:\.\d+)?)秒/g)];
    const fixed = seconds.length === 1 &&
        !/约|左右|上下|以内|不少于|不超过|至少|最多|每镜|单镜|每场|每个镜头|前\d+秒|第\d+秒|[-—~至到]\d+秒/.test(normalized);
    const duration = fixed ? Number(seconds[0][1]) : 0;
    if (needsBoard && (formal || duration))
        result.push({
            kind: 'work.delivery',
            module: 'storyboard',
            ...(duration > 0 && duration <= 1800000000 && { seconds: duration })
        });
    return result;
}
// A module-only requirement stays unsatisfied until this task actually
// touches a matching work. Once resolved, it stays pinned for all revisions.
export function bindDeliveries(checks, operations, project, registry, objective) {
    if (!registry.domains.some((d) => d.checks?.['work.delivery']))
        return;
    if (objective) {
        const specified = checks.filter((c) => c.kind === 'work.delivery');
        const medium = (c) => c.module ?? project.works?.find((w) => w.id === c.work)?.module;
        // A delivery for one medium must not mask a second requested output.
        // Leave ambiguous IDs, partial edits and separate versions to the author.
        if (specified.every((c) => medium(c) && c.stage !== 'draft')) {
            for (const implied of requestedFilm(objective)) {
                if (!registry.currentWorkModules.some((m) => m.id === implied.module))
                    continue;
                const same = specified.filter((c) => medium(c) === implied.module);
                if (!same.length)
                    checks.push(implied);
                else if (same.length === 1 && !same[0].units) {
                    if (implied.seconds !== undefined)
                        same[0].seconds ??= implied.seconds;
                    if (implied.speech !== undefined)
                        same[0].speech ??= implied.speech;
                }
            }
        }
    }
    const touched = new Set(operations.flatMap((op) => {
        if (op.op.startsWith('work.'))
            return [op.work ?? 'main'];
        if (op.op === 'beat.put' && op.scene)
            return [op.scene.work ?? 'main'];
        return [];
    }));
    for (const check of checks) {
        if (check.kind !== 'work.delivery' || check.work)
            continue;
        const work = project.works?.find((w) => w.module === check.module && touched.has(w.id));
        if (work)
            check.work = work.id;
    }
    for (const op of operations) {
        if (op.op !== 'work.write' || (!op.output && !op.paragraphs))
            continue;
        const work = project.works?.find((w) => w.id === op.work);
        if (!work ||
            !(work.module === 'screenplay' || (work.module === 'storyboard' && work.moduleVersion === '2')))
            continue;
        const declared = checks.filter((c) => c.kind === 'work.delivery' && c.work === work.id);
        // A local shot correction inherits the original stage. Never infer a
        // whole-work final delivery from a partial edit of an accepted draft.
        if (!declared.length && op.replaceShot && work.units.find((u) => u.id === op.unit)?.result?.draft)
            continue;
        if (!declared.length)
            checks.push({ kind: 'work.delivery', work: work.id, module: work.module });
        else if (!declared.some((c) => !Array.isArray(c.units) || c.units.includes(op.unit)))
            throw Error('写入场次超出本稿交付范围，请核对 units');
    }
}
