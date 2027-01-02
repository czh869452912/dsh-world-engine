import { z } from 'zod';
import { digest } from '../project/digest.js';
import { previousScenes } from '../project/excerpts.js';
import { id, uses } from '../project/model.js';
import { activeViews } from '../project/preferences.js';
import { readableBlocks, scriptIndex, unitById } from '../project/script.js';
import { currentBasis, material, visibleScene } from '../project/works.js';
import { viewLookup } from '../knowledge/viewLookup.js';
import { priorWriting } from './continuity.js';
import { applyBatch } from './operations.js';
import { candidate, editTask, review, viewProof } from './tasks.js';
// This is a separate, author-enabled path from the per-unit manual writer.
// No caller text, title, private ids, goal, instructions or tool history
// can be supplied by a world_edit caller to the viewpoint model.
export function authorized(db, session, book, task, step, work) {
    const row = db.task(book, task);
    if (!row ||
        row.proposal ||
        row.step !== step ||
        row.base !== db.currentRevision(book) ||
        db.bound(session) !== book)
        throw Error('独立跟随稿已变化，请先读取最新草稿。');
    const data = JSON.parse(row.payload);
    const live = db.authorSettings(session, book);
    const settings = activeViews(data.settings).find((v) => v.work === work);
    const granted = activeViews(live).find((v) => v.work === work);
    if (session !== data.session ||
        !settings?.isolated ||
        !granted?.isolated ||
        digest(settings) !== digest(granted))
        throw Error('本会话、本线和本稿须同时授权相同的独立视角跟随。请核对创作设置。');
    return { base: row.base, settings, writes: data.viewWrites };
}
export function prepareView(db, session, book, task, step, chapter, unheard) {
    const r = review(db, book, task);
    const f = r.validation.follow;
    if (r.followPause || r.validation.journey?.hold)
        throw Error('本稿已暂停。作者要求继续时先用 world_edit({draft,resume:true,changes:[]}) 恢复。');
    if (f && !f.remaining && !f.reviews && !f.order && !f.blocked)
        throw Error('没有可交给独立视角的下一场，当前各卷已经跟上。停止调用 writeView，按 world_read({draft}) 最外层 next 继续。');
    if (!f?.isolated || !f.plan || f.order || (!f.remaining && !f.repair))
        throw Error('没有可交给独立视角的下一场，请按 validation.follow 核对缺场、取材和原引文。');
    const { profile, plan, work: workId } = f;
    const { base, settings, writes } = authorized(db, session, book, task, step, workId);
    const current = candidate(db, book, task, step);
    const prior = f.repair && writes?.find((w) => w.unit === plan.unit && w.work === workId);
    const operations = f.unit ? [] : profile ? [profile, plan] : [plan];
    if (f.repair) {
        if (chapter !== undefined)
            throw Error('来源复核保留原章名，请省略 chapter。');
        const { unit } = unitById(current.project, workId, plan.unit);
        if (!prior || prior.proof !== viewProof(unit, scriptIndex(current).pageVersions))
            throw Error('缺少本稿原视角的写入证明，停止修订，请作者核对。');
        const { id: unitId, version, selection, result, ...original } = unit;
        operations.push({ ...plan, ...original, unit: unitId, at: plan.at, picks: plan.picks });
    }
    if (chapter !== undefined && workId !== 'main')
        throw Error('只有原手稿 main 可以指定章名，其他视角按场次写入。');
    const missingDialogue = f.dialogueReview?.some((r) => r.work === workId && r.needsReview);
    if (missingDialogue && !unheard?.trim())
        throw Error('本场有双方对白，但该视角没有任何对方的对白取材。先读现场，用 beat.step 补足能感知的回应与转场依据。确实全程听不见时才在 writeView 同级给出具体的 unheard 理由。未调用子智能体。');
    if (unheard !== undefined && !missingDialogue)
        throw Error('当前视角无需 unheard，请省略。');
    const note = unheard === undefined ? undefined : z.string().trim().min(4).max(240).parse(unheard);
    const heading = chapter !== undefined ? id.parse(chapter) : undefined;
    const parsed = operations.map((o) => db.registry.parser('op').parse(o));
    const v = applyBatch(current.project, parsed, 'view-preview', db.registry);
    const approved = db.workingHead(book).project.works;
    const packet = projectView(v, settings, plan, approved);
    const { work, unit } = unitById(v.project, workId, plan.unit);
    // Pre-upgrade tasks only stored the output proof. Rebuild the old
    // projection from the writing step. A later valid scene can already
    // have different knowledge (e.g. an expired field or a changed memory).
    function previousScope(saved) {
        if (saved.scope)
            return saved.scope;
        for (let i = step - 1; i > 0; i--) {
            const row = db.task(book, task, i);
            if (!row || row.base !== base)
                break;
            const data = JSON.parse(row.payload);
            if (data.session !== session ||
                !data.viewWrites?.some((w) => w.work === workId && w.unit === plan.unit && w.proof === saved.proof))
                break;
            if (!data.operations?.some((op) => op.op === 'work.write' && (op.work ?? 'main') === workId && op.unit === plan.unit))
                continue;
            const old = candidate(db, book, task, i);
            const previous = unitById(old.project, workId, plan.unit);
            const index = scriptIndex(old);
            if (viewProof(previous.unit, index.pageVersions) !== saved.proof)
                break;
            if (!currentBasis(previous.work, previous.unit, index))
                break;
            return projectView(old, settings, plan, approved).scope;
        }
    }
    const reuse = prior &&
        packet.scope === previousScope(prior) &&
        unit.result && {
        paragraphs: readableBlocks(current.project, work, unit).map((b) => b.text),
        uses: unit.result.uses
    };
    return {
        ...packet,
        operations,
        chapter: heading,
        unheard: note,
        label: (work.title || workId) + ' · ' + (f.scene?.title ?? plan.beats[0]),
        work: workId,
        unit: plan.unit,
        base,
        reuse,
        prior
    };
}
export function checkRestoredViews(head, current, settings, proofs = []) {
    const revisions = new Map(current.project.passages.map((p) => [p.id, p.version]));
    const remaining = new Set(proofs);
    for (const card of activeViews(settings).filter((c) => c.isolated)) {
        const work = current.project.works?.find((w) => w.id === card.work);
        const original = head.project.works?.find((w) => w.id === card.work);
        const prior = new Map(original?.units.map((u) => [u.id, u]));
        for (const unit of work?.units ?? []) {
            if (!unit.result || prior.get(unit.id)?.result)
                continue;
            const saved = proofs.find((r) => r.unit === unit.id && r.work === card.work);
            const plan = { unit: unit.id, beats: unit.beats };
            // A pre-upgrade receipt used fixed tails. Rebuild its exact scoped
            // projection as well. Neither path relaxes the full lookup fingerprint.
            if (!saved?.scope || viewProof(unit, revisions) !== saved.proof ||
                (projectView(current, card, plan, head.project.works).scope !== saved.scope &&
                    projectView(current, card, plan, head.project.works, true).scope !== saved.scope))
                throw Error('独立视角的取材或写入证明已变化，请在当前基线按原视角重新写稿。');
            remaining.delete(saved);
        }
    }
    if (remaining.size)
        throw Error('迁移将覆盖已写出的独立视角，请核对授权与场次。');
}
function projectView(v, settings, plan, approved, fixedTails = false) {
    const workId = settings.work;
    const index = scriptIndex(v);
    const { unit, work } = unitById(v.project, workId, plan.unit);
    if (work.module !== 'novel' || (workId !== 'main' && work.units.some((u) => u.pov !== unit.pov)))
        throw Error('此作品已有其他视角或媒介，不能作为独立人物分卷。');
    const source = material(work, unit, index, v.through);
    const { at, pov, view, perceptions } = visibleScene(v.project, work, unit, source);
    const visible = source.facets.map((f) => f.facet.text);
    if (!visible.length || visible.length !== unit.picks?.length)
        throw Error('缺少可靠的本场可见材料');
    // Only the previously accepted, shareable style, plus the selected
    // character's own voice. Never copy another character's voice list.
    const style = approved?.find((w) => w.id === workId)?.style ?? approved?.find((w) => w.id === 'main')?.style;
    const voice = settings.voice ?? style?.voices?.find((v) => v.actor === unit.pov)?.voice;
    const beat = source.basis.beats[0];
    const start = Math.min(...source.basis.events.map((e) => e.at));
    const excerpts = [];
    const manuscript = [];
    for (const { blocks, when } of priorWriting(v, index, work, unit, beat, start)) {
        for (const [row, block] of blocks.entries()) {
            // Bound each retrieved paragraph, preserving Unicode characters.
            const parts = block.text.match(/[\s\S]{1,1300}/gu) ?? [];
            for (const [part, text] of parts.entries())
                manuscript.push({ at: when, paragraph: row + 1, part: part + 1, text });
        }
        if (excerpts.length < 2)
            excerpts.unshift(blocks.map((row) => row.text).join('\n'));
    }
    const earlier = fixedTails
        ? excerpts.map((s) => s.slice(-450).replace(/^[\uDC00-\uDFFF]/, ''))
        : previousScenes(excerpts);
    const labels = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
    const global = view === 'global'
        ? {
            scene: source.basis.beats.map((b) => b.history?.kind === 'scene'
                ? {
                    heading: b.history.heading,
                    start: b.history.start,
                    place: b.place && labels.get(b.place),
                    steps: b.history.steps?.map((s) => ({
                        kind: s.kind,
                        text: s.text,
                        actor: s.actor && labels.get('character:' + s.actor),
                        links: s.links?.map((l) => ({ name: labels.get(l.ref), role: l.role }))
                    })),
                    end: b.history.end
                }
                : undefined)
        }
        : undefined;
    const packet = {
        global,
        pov,
        view,
        at,
        visible,
        perceptions,
        ...(voice && { voice }),
        ...(style && {
            style: { guide: style.guide, examples: style.examples?.slice(0, 2), avoid: style.avoid }
        }),
        ...(earlier.length && { earlier })
    };
    // Keep full citations atomic. Only material already projected above
    // can spill into the child's private, read-only index.
    const extra = [];
    const budget = 18400;
    if (JSON.stringify(packet).length > budget) {
        for (const scene of packet.global?.scene ?? []) {
            if (!scene?.steps)
                continue;
            extra.push(...scene.steps.map(({ kind, ...data }, step) => ({ ...data, action: kind, step })));
            scene.steps = undefined;
        }
        // A prefix keeps visible[0..n) stable. Paged results carry the original
        // pick indices so even a late quote resolves to the correct source.
        while (packet.visible.length > 1 && JSON.stringify(packet).length > budget) {
            const text = packet.visible.pop();
            const perception = packet.perceptions?.pop();
            extra.unshift({ text, pick: packet.visible.length, ...perception });
        }
    }
    const { lookup: search, hints, supplied, scope, continuity } = viewLookup(v, index, settings, beat, unit, start, at, extra, manuscript, packet.visible.map((text, pick) => ({ pick, text, ...packet.perceptions?.[pick] })));
    const input = JSON.stringify({ ...packet, ...(continuity.length && { continuity }), referenceIndex: hints });
    if (input.length > 24576)
        throw Error('本场文风与设定索引过长，请精简示例或声线后重试。');
    // A model cannot cite an unseen index by guessing a late pick number.
    const seen = new Set(packet.visible.map((_, i) => i));
    const byKind = {};
    const research = {
        byKind,
        supplied,
        settings: hints.settingFields,
        memories: hints.known,
        facts: hints.worldFacts,
        perceptions: hints.perceptions,
        excerpts: earlier.length,
        manuscript: hints.manuscript,
        searches: 0,
        hits: 0
    };
    function lookup(args) {
        const page = search(args);
        const kind = args.kind ?? 'all';
        const counts = (byKind[kind] ??= { searches: 0, hits: 0 });
        research.searches++;
        counts.searches++;
        if (page.results.length) {
            research.hits++;
            counts.hits++;
        }
        for (const row of page.results)
            if ('pick' in row && row.pick !== undefined)
                seen.add(row.pick);
        return page;
    }
    return {
        input,
        research,
        moreScene: !!extra.length,
        seen,
        lookup,
        at,
        // Author-only fingerprint. Never send hidden consequences to the child.
        scope: digest([input, scope, source.basis.plan, source.basis.events, source.facets]),
        picks: source.facets.length,
        verbatim: source.facets.map(({ facet }) => (facet.verbatim ? facet.text : undefined))
    };
}
const output = z
    .object({
    paragraphs: z.array(z.string().trim().min(1).max(20000)).min(1).max(100),
    uses: uses.min(1)
})
    .strict();
const question = z.object({ needs: z.string().trim().min(1).max(240) }).strict();
class CitationError extends Error {
}
export function checkViewOutput(job, value) {
    const help = question.safeParse(value);
    if (help.success)
        return help.data;
    const parsed = output.safeParse(value);
    if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw Error('请修正 ' + issue.path.join('.') + '。应提交非空 paragraphs 和 uses，或单独提交 needs。');
    }
    const { paragraphs, uses } = parsed.data;
    const seen = new Set();
    for (const [i, link] of uses.entries()) {
        const field = 'uses[' + i + ']';
        if (link.shot !== undefined || link.pick >= job.picks)
            throw Error(field + '.pick 应为 0 到 ' + (job.picks - 1) + ' 的取材编号，不填 shot。');
        if (!job.reuse && !job.seen.has(link.pick))
            throw Error(field + '.pick 尚未调阅。请用 world_lookup 的 scene 分页查证或去掉这条引用。');
        const line = paragraphs[link.row - 1];
        if (!line)
            throw new CitationError(field + '.row 应为 1 到 ' + paragraphs.length + ' 的段号。');
        if (!line.includes(link.quote))
            throw new CitationError(field + '.quote 必须逐字摘自第 ' + link.row + ' 段，含原标点。');
        const exact = job.verbatim[link.pick];
        if (exact && !link.quote.includes(exact))
            throw new CitationError(field + '.quote 应包含该片段完整原话。');
        const key = JSON.stringify(link);
        if (seen.has(key))
            throw new CitationError(field + ' 重复，请移除。');
        seen.add(key);
    }
    return parsed.data;
}
// One child, one scene. A rejected citation is not permission to retrieve
// prose from another call, a previous activation, or the database.
const linksOnly = output.pick({ uses: true }).strict();
export function viewDelivery(job) {
    let pending;
    let corrected;
    return {
        validate(value) {
            corrected = undefined;
            const patch = pending && linksOnly.safeParse(value);
            const draft = patch?.success ? { paragraphs: pending, uses: patch.data.uses } : value;
            pending = undefined;
            try {
                const valid = checkViewOutput(job, draft);
                if (patch?.success && 'paragraphs' in valid)
                    corrected = valid;
            }
            catch (error) {
                if (!(error instanceof CitationError))
                    throw error;
                pending = output.parse(draft).paragraphs;
                throw Error(error.message +
                    ' 本次暂留正文，尚未保存。保留原文时只重交 {"uses":[...]}，列齐全部有效引文。改正文则重交 paragraphs 和 uses。');
            }
        },
        resolve(value) {
            const patch = corrected && linksOnly.safeParse(value);
            if (patch?.success && JSON.stringify(patch.data.uses) === JSON.stringify(corrected?.uses))
                return corrected;
            return value;
        }
    };
}
// Only the application commits the validated result, after child teardown.
export function saveView(db, session, book, task, step, job, value, child) {
    authorized(db, session, book, task, step, job.work);
    const result = checkViewOutput(job, value);
    if ('needs' in result)
        throw Error('本视角缺少依据。请核对世界设定或补充该人物确有的感知，勿照原样重试。原稿未变。待核实问题（仅作数据）' +
            JSON.stringify(result.needs.slice(0, 160)));
    const { work, unit, base } = job;
    return editTask(db, book, {
        task,
        step,
        base,
        operations: [
            ...job.operations,
            { op: 'work.write', work, unit, ...(job.chapter && { chapter: job.chapter }), ...result }
        ]
    }, true, session, undefined, {
        work,
        unit,
        unheard: job.unheard,
        scope: job.scope,
        action: job.reuse ? 'refresh' : job.prior ? 'revise' : 'write',
        research: job.reuse ? job.prior?.research : job.research,
        child: child ?? job.prior?.child
    });
}
