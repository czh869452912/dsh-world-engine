import { relationGuide, stockGuide } from '../project/dossier.js';
import { linkedReceipt, toolCard } from './go/cards.js';
import { viewpointWriter, ViewpointStop } from './viewpoint.js';
import { offstageRole } from './offstage.js';
import { editWithRoles } from '../application/roleEdit.js';
import { trackJourney } from './persistence.js';
import { authorBrief, deliverySummary } from '../application/brief.js';
import { manuscriptContinuity } from '../application/continuity.js';
import { offstagePage, offstageScan } from '../application/offstage.js';
import { recoverTask, taskCheck, taskDirectory, proposalCheck } from '../application/recovery.js';
import { goalRounds, hostGoal } from './goal.js';
import { rebaseDraft, revertRevision } from '../application/revisions.js';
import { checkScriptInput, draftObjective, normalizeRecords, relationReview, scriptGuide } from './authoring.js';
import { capabilityDetails } from './inputGuide.js';
import { editGuide } from './editGuide.js';
import { ToolGuide } from './toolGuide.js';
import { mainPageId, scriptPage, unitById, scriptIndex } from '../project/script.js';
import { removalModes, unitRemoval } from '../project/unitRemoval.js';
import { scriptReading } from '../project/scriptReading.js';
import { digest } from '../project/digest.js';
import { blockers } from '../application/blockers.js';
import { streamSketch } from '../application/live.js';
import { contrast } from '../application/lineage.js';
import { evidenceHandoff, evidenceResolver } from '../application/evidenceReview.js';
import { explorePaths } from '../application/worldlines.js';
import { assessAnchors } from '../project/anchors.js';
import { highlights } from '../plugins/responses.js';
import { randomUUID } from 'node:crypto';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { z } from 'zod';
import { applyBatch } from '../application/operations.js';
import { claimDiagnostics, reviewDelta } from '../project/claims.js';
import { compactChecks, projectResults, trialChecks } from '../project/gates.js';
import { consequencePage } from '../application/consequences.js';
import { reviewGuide } from '../application/preflight.js';
import { historyRepair, taskConsequences, preflightTask, review, editTask, submit, changesSince } from '../application/tasks.js';
import { query, readNodes } from '../knowledge/query.js';
import { contextContacts, readRelated } from '../knowledge/related.js';
import { beliefs, forecast } from '../engine/index.js';
import { continuationTitle, passageTimes } from '../project/chapters.js';
import { writingBrief, authorManuscript } from '../project/works.js';
import { WorkReferenceError } from '../project/workReferences.js';
import { newStory } from './binding.js';
import { blank, evaluate, scenario } from '../project/schema.js';
import { compare, impactSummary } from '../project/changes.js';
import { threadPage } from '../project/threads.js';
import { actorScene, observationPage, readScene } from './scene.js';
import { checkReadRequest, readWindow } from './readRequest.js';
import { readPage } from './readPage.js';
import { describeSelection } from '../knowledge/selection.js';
import { removalPreview, removalsPreview } from '../project/removal.js';
const str = { type: 'string' }, num = { type: 'integer' };
const strings = { type: 'array', items: str };
const queryOptions = z.object({
    include: z.tuple([z.string().trim().pipe(z.literal('edit'))]).optional()
}).passthrough();
const relatedRefs = {
    ...strings,
    description: '一次 1–8 个实体引用，如 character:林岚。查当前关系和位置。事件、事实用 refs。'
};
const objects = { type: 'array', items: { type: 'object', additionalProperties: true } };
const output = {
    schema: { type: 'string' },
    render: (_, value) => [{ type: 'text', text: value }]
};
const encode = (task, step) => task + '@' + step;
function decode(draft) {
    const i = draft.lastIndexOf('@'), step = Number(draft.slice(i + 1));
    if (i <= 0 || !Number.isSafeInteger(step) || step < 1 || draft.slice(i + 1) !== String(step))
        throw Error('草稿引用无效。首次写稿省略 draft，修订照抄上次返回的 draft（包含 @步骤号）。');
    return { task: draft.slice(0, i), step };
}
// Give the model a corrected field path and a compact domain example instead
// of sending the complete Zod error list back through the conversation.
function editError(error, draft, operations, changes, checks, registry) {
    const paths = [];
    let help;
    let reason = error instanceof Error ? error.message : String(error);
    let rejectedRelation = false;
    if (error instanceof WorkReferenceError) {
        help = error.field.startsWith('uses.') ? 'work.write' : 'work.plan';
    }
    else if (error instanceof z.ZodError) {
        const [area, position] = error.issues[0]?.path ?? [];
        const op = area === 'operations' && typeof position === 'number' && operations[position]?.op;
        const kind = area === 'checks' && typeof position === 'number' && checks?.[position]?.kind;
        rejectedRelation = op === 'relation.put' || op === 'relation.batch';
        if (typeof op === 'string' &&
            registry.domains.some((d) => (op === 'remove' ? d.removals : Object.hasOwn(d.commands ?? {}, op))))
            help = op;
        if (typeof kind === 'string' && registry.domains.some((d) => Object.hasOwn(d.checks ?? {}, kind)))
            help = kind;
        reason =
            error.issues
                .slice(0, 4)
                .map((issue) => {
                const fields = issue.path.map((p, i) => (i === 0 && p === 'operations' ? 'changes' : p));
                const index = fields[1];
                if (fields[0] === 'changes' &&
                    typeof index === 'number' &&
                    fields[2] === 'item' &&
                    changes[index] &&
                    !('item' in changes[index]) &&
                    operations[index]?.op === changes[index].op)
                    fields.splice(2, 1);
                if (fields[0] === 'changes' && typeof index === 'number' && changes[index]?.op === 'beat.put') {
                    const raw = changes[index];
                    if (Array.isArray(raw.steps)) {
                        if (fields[2] === 'history')
                            fields.splice(2, 1);
                        if (fields[2] === 'attempt' && !raw.attempt)
                            fields.splice(2, 1);
                        if (fields[2] === 'steps' && typeof fields[3] === 'number' && fields[4] === 'text') {
                            const step = raw.steps[fields[3]];
                            const name = ['say', 'action', 'sound', 'environment'].find((k) => step && Object.hasOwn(step, k));
                            if (name)
                                fields[4] = name;
                        }
                    }
                }
                const path = fields.join('.');
                paths.push(path);
                if (issue.code === 'unrecognized_keys' && fields[0] === 'changes' && typeof index === 'number') {
                    const op = changes[index]?.op;
                    if (op === 'beat.patch' && fields[2] === 'changes' && fields.length === 3 &&
                        issue.keys.some((k) => /^(history\.)?(start|end|act|heading|order|present|silent)$/.test(k)))
                        return path + ' 场头字段放在嵌套的 history 对象里，如 changes:{history:{start:"开场处境",end:"收场处境"}}。仅填要改的字段。';
                    if (op === 'beat.step' && ['changes', 'replace'].includes(String(fields[2])) &&
                        fields.length === 3 && issue.keys.includes('at'))
                        return path + ' 步骤不接收 at。时刻由事件决定。替换时只复制读取结果的 step 对象，保留步骤 id。';
                }
                return path + ' ' + issue.message;
            })
                .join(' / ') +
                (help
                    ? '。用 world_read({capabilities:[' + JSON.stringify(help) + ']}) 查必填字段和示例。'
                    : '。操作格式见 world_read({capabilities:[]}) 及对应领域。');
    }
    const hints = [];
    const stale = reason.includes('找不到对应现场或版本已变');
    const beats = stale
        ? new Set(operations.flatMap((o) => (o.op === 'beat.step' || o.op === 'beat.patch') && typeof o.id === 'string' ? [o.id] : []))
        : undefined;
    if (stale)
        hints.push('。同批改同一节点用同一个 version。分次保存时，沿用最新 draft 重读该节点的 version。');
    if (/\.history\b|\.facets\b|\.picks\b|\.place\b|\.cast\b|\.pov\b|找不到已登记的引用/.test(reason))
        hints.push('用 world_read({capabilities:["script"]}) 的 historyExample 核对字段。place:"location:gate"，cast:[{ref:"character:lan",role:"取件人"}]，pov:"lan"。先核对登记 ID。');
    if (!(error instanceof WorkReferenceError) && /步骤|片段|前置披露|\.uses\b/.test(reason))
        hints.push('。已有稿用 world_read({script:true,beat,step,draft}) 核对原步骤和版本。编排重选用 work.plan，成稿检查 uses 的 pick、row 和 quote。');
    if (/已绑定|绑定对象|state\.bind|动态字段|值域/.test(reason)) {
        help = 'state.bind';
        hints.push('用 world_read({refs,at,draft}) 查 data.state 的 key 和 source。新变化写新事件，漏记才用 event.patch 顶层 sets 补当时行动。');
    }
    if (/找不到档案/.test(reason))
        hints.push('。请用 world_query({query:"名称",draft}) 查 ref。若对象只在已退回稿中，先用 world_read() 找原 draft，读取并修订该稿，不要从正史另建。');
    if (/\.profile\b|档案字段|Unrecognized key.*(性别|年龄|身份|profile|gender|sex)/i.test(reason))
        hints.push('名称用 name，性别、身份等放入 profile。新建可省未知字段。局部改动用 entity.patch。字段表见 world_read({capabilities:["entity.put"]})。');
    if (/Unknown op (?:entity|relation)\.(?:delete|remove)|Unknown op delete|\.type Invalid enum value/.test(reason))
        hints.push('删除误建实体用 {op:"remove",type:"entity",id:"character:人物ID"}，只删误录关系用 {op:"remove",type:"relation",id:"记录ID"}。');
    if (reason.includes('interruptWhen') || reason.startsWith('Interruption requires'))
        hints.push('interruptWhen 需搭配同级 duration 正整数，如 duration:2,interruptWhen:{灯亮:true}。条件值必须在 domain.set 定义。');
    if (rejectedRelation && /Unrecognized key/.test(reason))
        hints.push('关系用 id、from、to、label，可选 membership、event、ended。勿填 note 等额外字段，说明写在相关档案中。');
    else if (/interruptWhen|Interruption requires|item\.kind|Unrecognized key.*note/.test(reason))
        hints.push('描述性规矩请改用 {op:"entity.put",item:{kind:"lore",id:"禁忌",name:"禁忌",profile:{范围:"港内",内容:"禁止鸣笛"}}}。');
    if (reason.includes('.values'))
        hints.push('属性范围示例 {op:"domain.set",key:"灯亮",values:[true,false]}，文字设定可改用 lore。');
    if (reason.includes('.needs') || reason.includes('.response'))
        hints.push('needs 用属性对象。仅基于已收到消息行动时才传 response，否则省略。');
    if (reason.includes('.through'))
        hints.push('through 是截至的世界时刻，不能晚于本稿。');
    if (reason.startsWith('Invalid value for ')) {
        reason +=
            '。sets、needs 和 believes 需使用已定义的值。请用 world_query({type:"domain"}) 核对，新增可用 domain.set(key,values)。';
    }
    return Error((draft ? '修订未完成，请用原 draft 核对状态。' : '新稿未完成。请核对输入后重试，新建时省略 draft。') +
        reason.slice(0, 620) +
        hints.join('') +
        '\n' +
        JSON.stringify({
            code: error instanceof z.ZodError || error instanceof WorkReferenceError ? 'invalid_input' : 'edit_rejected',
            path: error instanceof WorkReferenceError ? error.field : paths[0],
            ...(error instanceof WorkReferenceError && { target: error.target, candidates: error.candidates }),
            saved: false,
            retry: 'after-correction',
            read: beats?.size === 1
                ? { draft, script: true, beat: [...beats][0] }
                : help ? { capabilities: [help] } : draft ? { draft } : { capabilities: [] }
        }));
}
// Delivery diagnostics also serve manual writing. Preserve the cause, but
// never tell a parent to perform a write the selected volume forbids.
function independentIssue(reason) {
    if (!/work\.(write|plan)\b/.test(reason))
        return reason;
    const cause = reason.split(/[。，]/)[0];
    return ((/work\./.test(cause) ? '本场编排或成稿需核对' : cause) +
        '。独立稿按 validation.follow 核对，无法继续时暂停并报告。');
}
function receipt(r, phase = 'read', stopped, policy) {
    const guidance = policy?.blocked;
    const acceptance = guidance
        ? { ...r.acceptance, readOnly: true, submission: 'unavailable', guidance }
        : r.acceptance;
    const { task, step, next: legacyNext, latestStep, preflight, preflightTicket, ...rest } = r;
    const { details: _details, ...summary } = preflight ?? {};
    const clock = r.changes;
    const disclosure = r.offstage?.messageReview
        ? '先核对 offstage.messageReview。若要求保密，修正擅自转述口信的剧本和手稿。'
        : '';
    const limit = r.turn && !r.validation.journey
        ? '本轮已从 T' +
            r.turn.from +
            ' 推进到 T' +
            r.turn.to +
            '。若已达到本轮约定，只补齐或核对本轮交付后停笔，不提前写下一轮。'
        : '';
    const scheduled = clock.totalPlanned &&
        '本稿只推演到 T' +
            clock.to +
            '。另有 ' +
            clock.totalPlanned +
            ' 项未来安排，最晚 T' +
            clock.lastPlanned +
            '，尚未发生。';
    const coverage = r.production?.totalBeats && clock.to > clock.from && !r.evolution?.events.length
        ? '本轮尚无已记录的场外进展。核对已登记故事线与场外人物所知、目标和行动机会；无依据可保留单线，无需凑暗线。'
        : r.evolution?.events.length && r.evolution.threads && clock.to > clock.from
            ? '本轮有成功记录的故事线 ' +
                r.evolution.successfulThreads +
                '/' +
                r.evolution.threads +
                '。有实际变化 ' +
                r.evolution.changedThreads +
                ' 条，出现后续影响 ' +
                r.evolution.usedThreads +
                ' 条。核对动机、知情范围和未来安排。只有记录时想一想，谁接下来多了或失去了什么选择？允许暂缓。'
            : '';
    const next = latestStep
        ? '该步骤已有修订，用 world_read 读取 latestDraft。'
        : ({
            validated: disclosure +
                limit +
                coverage +
                (scheduled
                    ? scheduled +
                        '若本章应包含这些行动，先 world_edit({draft,changes:[{op:"advance",to:' +
                        clock.lastPlanned +
                        '}]}) 推演到作者要求的时刻，确认后再送审。仅预排未来行动时无需推进。'
                    : preflight
                        ? ''
                        : (r.acceptance.checked ? '已登记的条件通过。' : '未登记验收条件，仅完成结构检查。') +
                            '未完成就用最新 draft 继续。目标已达且作者同意送审再用 world_submit({draft})，无需 pause。') +
                (preflight ? legacyNext : ''),
            pending: r.catchUp
                ? '已送审，等待作者决定。世界时刻不变。按 changes.paragraphTimes 说明场名与段落，有 insertion 时说明保留的原文与接点。不要用内部编号表示先后。'
                : '已送审，等作者决定。若要求修改，作者可点“退回并修订”引用原稿。正史未变。' +
                    (scheduled || '草稿世界时刻 T' + clock.to + '。') +
                    '请区分推演结果和未来安排。',
            rejected: '此稿已解锁。按作者要求和 feedback 用 world_edit({draft,changes}) 修订同一草稿，完成后按回执复核，用最新 draft 重新 world_submit。',
            blocked: '按 validation 用 world_edit({draft,changes}) 修订同一草稿。' +
                (r.validation.production?.length
                    ? '用 world_read({script:true,beat,draft}) 查步骤和版本。若仅调整幕后信息，请作者在任务中复核原稿。'
                    : ''),
            stale: '正史已更新。用 world_query({since:旧基线}) 核对后，world_edit({draft,base:当前版本,rebase:true,changes:[]}) 可迁移至新稿。'
        }[r.status] ?? legacyNext);
    // Setting edits need no list of possible offstage events. After successful
    // submission keep the counts, scene evidence and progress projection, but
    // avoid echoing the prose and thread lists. world_read({draft}) stays full.
    if (phase !== 'read' && clock.to === clock.from && !r.evolution?.events.length && !r.evolution?.check)
        delete rest.evolution;
    const sent = phase === 'submit' && r.status === 'pending' && !latestStep;
    const target = r.production?.next;
    const isolated = new Set(r.validation.follow?.volumes.filter((v) => v.isolated).map((v) => v.work));
    const restricted = target && isolated.has(target.work);
    const production = r.validation.production?.map((issue) => 'work' in issue && issue.work && isolated.has(issue.work)
        ? { ...issue, reason: independentIssue(issue.reason) }
        : issue);
    if (isolated.size && rest.production)
        rest.production = {
            ...rest.production,
            units: rest.production.units.map((u) => u.gaps && isolated.has(u.work) ? { ...u, gaps: u.gaps.map(independentIssue) } : u)
        };
    const prepare = target &&
        !restricted &&
        !sent &&
        !latestStep &&
        !r.validation.results.some((v) => v.ok && v.check.kind === 'work.delivery' && v.check.work === target.work) &&
        (r.status === 'blocked' || (r.status === 'validated' && !!r.production?.changedRemaining))
        ? (target.reason ??
            (target.brief ? '按 production.next.brief 的可见材料' : '先 world_read({scene:{work,unit},draft})') +
                '，仅在交付范围内沿用最新 draft 写 work.write。仅要大纲或编排才可停在节点。影视剧本写 screenplay，分镜写 storyboard。')
        : '';
    const journey = r.validation.journey;
    const { records, ...pulse } = journey ?? {};
    const follow = r.validation.follow;
    // The parent schedules a job. Do not repeatedly serialize a child's
    // selection, film directions or plan back into the main conversation.
    const paused = r.followPause || journey?.hold;
    // A valid plan can still be unsafe to dispatch. Never advertise an
    // unconditional write alongside a required dialogue check.
    const dialogue = follow?.isolated &&
        follow.plan &&
        follow.dialogueReview?.some((d) => d.work === follow.work && d.needsReview);
    const finished = follow && !follow.remaining && !follow.reviews && !follow.order && !follow.blocked;
    const checkDialogue = dialogue && follow
        ? '先核对 dialogueReview（' +
            follow.work +
            '）。当前视角没有任何对方对白。用 world_read({draft,script:true,beat:' +
            JSON.stringify(follow.plan.beats[0]) +
            '}) 读原场。对能听见的问答和动作，用 beat.step 一并补足各卷 facets，保留原片段。确实全程未听见才允许带具体 unheard 理由调用 writeView。'
        : '';
    const brief = follow && (paused || stopped || latestStep)
        ? {
            ...follow,
            plan: undefined,
            profile: undefined,
            next: undefined,
            blocked: stopped ?? follow.blocked
        }
        : finished
            ? { ...follow, dispatch: 'complete', next: '本次跟随已完成，停止调度。按最外层 next 继续。' }
            : checkDialogue
                ? { ...follow, plan: undefined, profile: undefined, dispatch: 'checkDialogue', next: checkDialogue }
                : follow?.isolated && follow.plan
                    ? {
                        ...follow,
                        dispatch: 'writeView',
                        profile: undefined,
                        plan: {
                            unit: follow.plan.unit,
                            at: follow.plan.at,
                            beats: follow.plan.beats,
                            before: follow.plan.before,
                            materials: follow.plan.picks.length
                        }
                    }
                    : follow;
    const candidates = journey && !journey.complete && preflight?.details;
    const history = r.status === 'blocked' && r.validation.historyIssue && historyRepair(r.validation.historyIssue);
    const priority = latestStep
        ? next
        : stopped
            ? stopped
            : paused
                ? '已暂停。等待作者要求继续后再用 world_edit({draft,resume:true,changes:[]}) 恢复。'
                : history
                    ? history
                    : checkDialogue && r.status === 'blocked'
                        ? checkDialogue
                        : follow?.blocked && r.status === 'blocked'
                            ? follow.next
                            : r.status === 'blocked' && journey && !journey.complete
                                ? journey.next
                                : '';
    const followNext = !latestStep &&
        r.status === 'blocked' &&
        follow &&
        (follow.remaining || follow.reviews || follow.order) &&
        follow.next;
    const restrictedNext = restricted && target && r.status === 'blocked'
        ? '独立视角 ' +
            target.work +
            ' / ' +
            target.unit +
            ' 暂无可自动处理的编排。停止试写、预检和送审，报告原因并请作者核对原稿。'
        : '';
    if (restricted && rest.production && target)
        rest.production = { ...rest.production, next: { work: target.work, unit: target.unit } };
    return JSON.stringify({
        ...rest,
        acceptance,
        ...(policy?.hold && { automaticHold: policy.hold }),
        ...(guidance && { readOnly: true }),
        validation: {
            ...r.validation,
            results: compactChecks(r.validation.results, { draft: encode(task, step) }),
            production,
            follow: brief,
            journey: !journey || phase === 'read' ? journey : pulse
        },
        ...(candidates && {
            parallelCandidates: {
                threads: candidates.threads.slice(0, 2),
                outside: candidates.outside.slice(0, 3),
                signals: candidates.signals.slice(0, 2),
                goals: candidates.goals.slice(0, 2),
                next: '每次推进前从这些人物的目标、行动机会和已送达消息出发。没有现成线也可建 thread 档案和独立现场，写到下一步影响。有依据再让主角获知。'
            }
        }),
        ...(preflight &&
            !acceptance.readOnly &&
            !latestStep &&
            (r.status === 'validated' || 'reviewError' in r) && {
            preflight: { ...summary, ticket: preflightTicket }
        }),
        ...(sent && rest.production && { production: { ...rest.production, next: undefined, beats: undefined } }),
        ...((sent || isolated.size > 0) && rest.writing && { writing: { ...rest.writing, ending: undefined } }),
        ...(sent && rest.evolution && { evolution: { ...rest.evolution, candidates: undefined } }),
        draft: encode(task, step),
        step,
        ...(latestStep && {
            latestDraft: encode(task, latestStep),
            nextRead: { draft: encode(task, latestStep) }
        }),
        ...(!latestStep &&
            preflight &&
            !acceptance.readOnly &&
            r.status === 'validated' && {
            nextRead: { draft: encode(task, step), preflight: true }
        }),
        next: (acceptance.readOnly && acceptance.guidance) ||
            ('reviewError' in r && r.reviewError) ||
            (r.status === 'validated' &&
                !latestStep &&
                r.acceptance.submission === 'unavailable' &&
                r.acceptance.guidance) ||
            priority ||
            (followNext &&
                (restricted || follow.isolated || r.validation.totalProduction === 1) &&
                '手稿自动跟随已开启。' + followNext) ||
            restrictedNext ||
            prepare ||
            (!preflight && r.evolution?.check && r.status === 'validated' && !latestStep
                ? '尚未送审。检查 evolution.candidates 和场外人物。若有进展，用 world_edit({draft,changes:[{op:"thread.step",id,thread,origin,actor,title,detail}]})，origin 用本场 scene-场景ID，同刻推进，勿提前写入正文。若作者限定只写主线或没有合理变化，用 world_submit({draft,pause:"暂缓理由"})。'
                : clock.earlyQuotes?.length && r.status === 'validated'
                    ? '有段落早于人物收到的消息却出现其中的原句，见 changes.earlyQuotes。核对段落时刻，用 passage.link 将段落关联到正确时刻的事件。若有意倒叙可保留。' +
                        next
                    : clock.scenes?.some((s) => s.check) && r.status === 'validated' && !latestStep
                        ? '正文有改动，changes.scenes 中 check 是摘要未变的首个改写段号。如情节变化，请用 scene.describe 同步场景摘要。' +
                            next
                        : next)
    });
}
export function registerCompact(ctx, db, resolve, sessions = false) {
    const write = sessions ? viewpointWriter(ctx, db) : undefined;
    const choose = sessions ? offstageRole(ctx, db) : undefined;
    const rounds = sessions ? goalRounds(ctx, db) : undefined;
    const track = rounds && typeof ctx.on === 'function' ? trackJourney(ctx, db, rounds) : undefined;
    // Keep a terminal child failure local to the live caller and exact step.
    // A corrected draft or an explicit pause/resume starts a new attempt.
    const stopped = new WeakMap();
    function stopReason(agent, book, draft) {
        const last = agent && stopped.get(agent);
        return last?.book === book && last.draft === draft ? last.reason : undefined;
    }
    const hasStock = db.registry.domains.some((d) => d.commands?.['stock.put']);
    const scriptEnabled = () => db.registry.domains.some((d) => d.id === 'script');
    const visibleCommand = (op) => !scriptEnabled() || !['chapter.append', 'thread.step'].includes(op);
    const unbound = (session) => (sessions && session && !db.bound(session) ? session : undefined);
    const leads = (...args) => {
        if (!db.registry.domains.some((d) => d.id === 'responses'))
            return {};
        const signals = highlights(...args);
        return signals.length ? { signals } : {};
    };
    const current = (book, base) => {
        const h = db.workingHead(book);
        if (!h)
            throw Error('尚未绑定正史');
        if (base !== undefined && h.base + 1 !== base)
            throw Error('正史已更新，请重新读取');
        return h;
    };
    function source(book, draft, base, revision) {
        const h = current(book, base);
        if (revision !== undefined) {
            if (draft || !Number.isSafeInteger(revision) || revision < 1 || revision > h.base + 1)
                throw Error('revision 必须是本线已采纳的版本号，不能同时读取草稿');
            return { view: db.baseline({ book, base: revision }), base: h.base + 1 };
        }
        if (!draft)
            return { view: h, base: h.base + 1 };
        const { task, step } = decode(draft);
        const row = db.task(book, task, step);
        if (!row || row.base !== h.base + 1)
            throw Error('本线没有这份可修订的草稿，请用 world_read() 查看 drafts。新建草稿时省略 draft。');
        const data = JSON.parse(row.payload);
        return { view: evaluate(data.project, db.registry), base: row.base, checks: data.checks, roles: data.roles };
    }
    // Author-only, opt-in hints. Never turn historical snapshots, locked
    // drafts or a read mandate into an actionable change for the current head.
    function annotateEdits(results, view, book, agent, draft, historical) {
        const pin = draft ? decode(draft) : undefined;
        const locked = () => {
            if (historical)
                return '版本对比或历史快照。修改前请重读当前稿。';
            if (pin) {
                const latest = db.taskState(book, pin.task);
                if (!latest || latest.step !== pin.step)
                    return '稿件已有新步骤。请核对最新 draft。';
                if (latest.proposal && db.read(latest.proposal).status !== 'rejected')
                    return '送审稿已锁定。';
            }
            if (agent) {
                const session = agent.session.id;
                if (pin
                    ? !db.access.canRevise(book, session, pin.task)
                    : db.access.limits(book, session).mode === 'read')
                    return '当前会话或稿件只可查阅。';
                return rounds?.inspect(agent, book, pin?.task)?.blocked;
            }
        };
        const note = locked();
        for (const result of results) {
            if (result.missing)
                continue;
            const edit = note
                ? { mode: 'readOnly', note }
                : editGuide(view.project, db.registry, result.ref, result.state);
            Object.assign(result, { edit });
        }
    }
    function search(book, draft, base, args, revision, since, batch, agent) {
        const s = source(book, draft, base, revision);
        if (since !== undefined && (!Number.isSafeInteger(since) || since < 1 || since > (revision ?? s.base)))
            throw Error('since 必须是本线不晚于查询版本的已采纳版本号');
        const prior = since !== undefined ? db.baseline({ book, base: since }) : undefined;
        const run = (raw) => {
            const { include, ...input } = queryOptions.parse(raw);
            if (include && input.actor !== undefined)
                throw Error('人物视角不支持 include 修改提示');
            const { types, ...result } = query(s.view, input, db.registry, true, undefined, prior);
            if (include)
                annotateEdits(result.results, s.view, book, agent, draft, revision !== undefined || since !== undefined || result.at !== s.view.through);
            return {
                ...(include && { line: book }),
                ...result,
                ...(!result.results.length && {
                    types,
                    hint: '本次未匹配，types 是此时有记录的节点类型。可放宽筛选或仅用关键词查询。'
                })
            };
        };
        const scope = { base: s.base, revision, since, draft };
        if (batch === undefined)
            return JSON.stringify({ ...scope, ...run(args) });
        if (!Array.isArray(batch) || !batch.length || batch.length > 6)
            throw Error('batch 需要 1–6 项查询');
        if (Object.values(args).some((value) => value !== undefined))
            throw Error('batch 只共用 line、base、draft、revision、since。actor 等筛选条件请写在各项内。示例 world_query({batch:[{type:"claim"}]})');
        return JSON.stringify({
            ...scope,
            batch: batch.map((row, index) => {
                try {
                    const item = row;
                    if (!item || typeof item !== 'object' || Array.isArray(item))
                        throw Error('每项应为查询对象');
                    if (item.limit !== undefined && (!Number.isInteger(item.limit) || item.limit < 1))
                        throw Error('limit 应为正整数');
                    return { actor: item.actor, ...run({ ...item, limit: Math.min(item.limit ?? 8, 8) }) };
                }
                catch (error) {
                    const issue = error instanceof z.ZodError ? error.issues[0] : undefined;
                    const at = ['batch', index, ...(issue?.path ?? [])].join('.');
                    const message = issue?.message ?? (error instanceof Error ? error.message : String(error));
                    throw Error(at +
                        ' · ' +
                        message +
                        '。版本参数放在 batch 外。\n' +
                        JSON.stringify({
                            code: 'invalid_query',
                            index,
                            path: at,
                            ...(row && typeof row === 'object' && 'actor' in row
                                ? {}
                                : { example: { ...scope, batch: [{ type: 'claim', limit: 2 }] } })
                        }));
                }
            })
        });
    }
    const guide = new ToolGuide();
    const register = (tool) => ctx.tools.register(guide.present(tool));
    register(defineTool({
        name: 'world_read',
        description: '空参查当前版本、委托和草稿。任务、剧本、写稿材料、对象分开查。压缩后用 resume:true，selection=required 时等待作者选稿。回执的 nextRead 可原样调用。tasks:true 分页查任务，task 取最新步。' +
            'draft 查稿件和作者反馈，配 preflight:true 复核，consequences:true 查各对象的剧情后果。引用带 line、base 核对版本。script:true 查剧本，配 beat、event、thread、query 或 coverage。scene:{unit,work?} 预览写稿，配 manuscript:true 查原稿。' +
            'actor 查人物所知，按 at 和版本限制。refs 读对象，related 查生效关系，unlinked:true 查孤立档案，removal 或 removals 查删除影响。threads:true 查故事线。passage、selected:true、focus、sketch 分别读原段、选段、星图或草图。' +
            'lines:true 查世界线，since 查版本变化，request 配 compareTo 比版本，配 at、cut、mode 回看。按 nextOffset 续读，limit 1–20。capabilities:[] 列操作和检查，未激活也可用。传领域或操作名查格式和示例。',
        parameters: {
            removal: str,
            removals: strings,
            line: str,
            lines: { type: 'boolean' },
            threads: { type: 'boolean', description: '可配 script:true 同读两个首页，筛选和翻页须分开。' },
            offstage: {
                type: 'boolean',
                description: '作者核对场外配置。加 draft 查整个推进区间的送达、决策、日程与实际影响，按 offset、limit 翻页。'
            },
            script: { type: 'boolean' },
            consequences: {
                type: 'boolean',
                description: '配 draft 核对各场实际后果、受影响对象、原句和未决项。可按 beat、event、refs 筛选，用 offset、limit 翻页。仅作者。'
            },
            reviewed: { type: 'boolean', description: '配 draft 和 consequences:true，只查证据仍有效的已核对项及理由。' },
            preflight: {
                type: 'boolean',
                description: '只在最新回执 status 为 validated 且要求复核时传 true。blocked 时先修复 next 指出的原因。'
            },
            beat: { ...str, description: '配 script:true 精读现场，或配 consequences:true 按场次 ID 核对。' },
            step: { ...str, description: '与 script:true,beat 搭配，按步骤 ID 核对原文与成稿引用。' },
            event: { ...str, description: '配 script:true 查事件原段、关联线和节点，或配 consequences:true 筛选后果。用事件 ID，不带 event: 前缀。' },
            coverage: {
                ...str,
                description: '与 script:true 搭配。missing 缺节点、unbound 未关联原稿、summaries 待展开、deferred 暂缓等决定。'
            },
            thread: { ...str, description: '只与 script:true 搭配，用登记线 ID 或“正文”筛选。' },
            scene: {
                type: 'object',
                description: '仅 work 时列本卷场次。读原稿再传 unit，外层 manuscript:true。作者连读相邻原文在 scene 内加 continuity:true。草稿用 draft，读者回看才用 mode、request、at、cut。',
                properties: { work: str, unit: str, continuity: { type: 'boolean' } },
                additionalProperties: false
            },
            manuscript: { type: 'boolean' },
            shot: str,
            request: str,
            compareTo: str,
            mode: str,
            cut: num,
            query: str,
            actor: str,
            passage: str,
            selected: { type: 'boolean' },
            focus: {
                type: 'object',
                properties: { kind: str, key: str, viewer: str, time: num, base: num },
                additionalProperties: false
            },
            sketch: str,
            tasks: { type: 'boolean' },
            check: {
                ...num,
                description: '配 draft 或 request。按 validation.results 序号从 0 起读条件。按 nextRead 翻页，scope=page 只代表本页。'
            },
            task: str,
            resume: { type: 'boolean' },
            base: num,
            revision: num,
            edgeOffset: num,
            refs: {
                ...strings,
                description: '一次读 1–8 项。陈述可配 draft 或 request 核对依据。人物引用沿用同一 actor、at 和版本。'
            },
            include: { ...strings, description: '和 refs 同读。edit 返回修改目标与字段，related 查生效关系，其他类型如 event 查关联摘要。' },
            related: relatedRefs,
            followKinds: strings,
            unlinked: { type: 'boolean' },
            mentions: { type: 'boolean' },
            kind: str,
            direction: str,
            labels: strings,
            limit: num,
            fields: strings,
            offset: num,
            at: num,
            draft: {
                ...str,
                description: '照抄本稿最新回执里的任务号@步骤号。查询有哪些草稿用 world_read()，不填 true 或已采纳稿号。'
            },
            since: num,
            capabilities: strings
        },
        output: { ...output, presentationMeta: toolCard('读取世界') },
        async execute({ line, ...args }, exec) {
            const { actor, passage, selected, base, refs, fields, offset, at, draft, since, capabilities } = args;
            const fresh = unbound(exec.agent?.session.id);
            if (line !== undefined) {
                if (fresh || line !== resolve(exec))
                    throw Error('引用来自其他世界线，请切回原线或重新引用。');
                if (base !== undefined)
                    current(line, base);
            }
            if (line !== undefined && (args.focus !== undefined || args.sketch !== undefined))
                delete args.base;
            const include = z.array(z.string().trim().min(1).max(64)).min(1).max(8).optional().parse(args.include);
            if (include)
                args.include = include;
            if (include?.includes('related') && args.related !== undefined)
                throw Error('已给 related，请从 include 中去掉 related。若只查这些实体的关系，仅传 related 和原版本、筛选条件即可。');
            const intent = checkReadRequest(args, line);
            if (include?.includes('related') && refs)
                args.related = refs;
            if (fresh && draft)
                throw Error('此会话尚未绑定世界。');
            if (fresh && intent === 'sketch')
                throw Error('草图已过期，请回到原会话重新引用');
            if (fresh && !['home', 'search', 'capabilities', 'script', 'lines', 'since'].includes(intent))
                throw Error('此会话没有对应资料。' + newStory);
            if (fresh && base !== undefined && base !== 0)
                throw Error('此会话尚未绑定世界。');
            const limit = args.limit;
            if (intent === 'offstage') {
                const book = resolve(exec);
                const h = current(book, base);
                if (draft) {
                    const { task, step } = decode(draft);
                    if (db.taskState(book, task)?.step !== step)
                        throw Error('请用最新草稿步骤核对场外推演');
                }
                const s = draft ? source(book, draft, base) : { base: h.base + 1, view: h };
                const window = readWindow(offset, limit);
                const scan = offstageScan(h, s.view, db.registry, 'roles' in s ? s.roles : undefined);
                const page = offstagePage(scan, window.offset, window.limit, draft);
                return JSON.stringify({
                    base: s.base,
                    draft,
                    ...page,
                    ...(page.nextRead && { nextRead: { ...page.nextRead, base: s.base } })
                });
            }
            if (intent === 'resume' || intent === 'tasks') {
                const session = exec.agent?.session.id;
                if (!session)
                    throw Error('任务恢复需要当前会话');
                const book = resolve(exec);
                const head = current(book, base).base + 1;
                const goal = sessions ? hostGoal(ctx, exec.agent) : undefined;
                const result = db.registry.withResources('review', () => intent === 'tasks'
                    ? taskDirectory(db, book, session, head, args.query, offset, limit, goal?.stamp)
                    : recoverTask(db, book, session, head, args.task, goal?.stamp));
                const policy = rounds?.inspect(exec.agent, book, 'task' in result ? result.task : undefined);
                const guidance = policy?.blocked;
                return JSON.stringify({
                    ...result,
                    hostGoal: goal?.current,
                    goalState: goal?.current.phase ?? 'none',
                    ...(policy?.hold && { automaticHold: policy.hold }),
                    ...(guidance && {
                        readOnly: true,
                        next: guidance,
                        ...('acceptance' in result &&
                            result.acceptance && {
                            acceptance: { ...result.acceptance, readOnly: true, submission: 'unavailable', guidance }
                        })
                    })
                });
            }
            if (!fresh &&
                base !== undefined &&
                line === undefined &&
                (since !== undefined || capabilities || draft))
                current(resolve(exec), base);
            if (intent === 'check' && args.request) {
                const book = resolve(exec);
                current(book, base);
                const page = proposalCheck(db, book, args.request, args.check, readWindow(offset, limit));
                return JSON.stringify({ request: args.request, ...page });
            }
            if (intent === 'check' && draft) {
                const { task, step } = decode(draft);
                const page = taskCheck(db, resolve(exec), task, step, args.check, readWindow(offset, limit));
                return JSON.stringify({ draft, ...page });
            }
            if (intent === 'consequences' && draft) {
                const { task, step } = decode(draft);
                const book = resolve(exec);
                const result = taskConsequences(db, book, task, step, exec.agent?.session.id, base);
                const filter = {
                    refs: z.array(z.string().min(1).max(210)).min(1).max(8).optional().parse(refs),
                    beat: args.beat,
                    event: args.event,
                    reviewed: args.reviewed
                };
                const window = readWindow(offset, limit ?? 8);
                const page = consequencePage(result.rows, filter, window.offset, window.limit, result.readOnly);
                return JSON.stringify({
                    draft,
                    base: result.base,
                    ...page,
                    ...(page.nextOffset !== null && { nextRead: { ...args, offset: page.nextOffset } })
                });
            }
            if (intent === 'preflight' && draft) {
                const { task, step } = decode(draft);
                const hold = rounds?.inspect(exec.agent, resolve(exec), task)?.blocked;
                if (hold)
                    return JSON.stringify({ draft, readOnly: true, automaticHold: hold, next: hold });
                const preflightReport = preflightTask(db, resolve(exec), task, step, exec.agent?.session.id, exec.callId);
                return JSON.stringify({ draft, preflightReport, next: reviewGuide });
            }
            if (since !== undefined) {
                if (fresh)
                    throw Error('首稿尚未采纳，暂无可比较的正史版本');
                return JSON.stringify(changesSince(db, resolve(exec), since, readWindow(offset, limit)));
            }
            if (intent === 'compare') {
                if (fresh || !args.request || !args.compareTo)
                    throw Error('版本比较需要本书的 request 和 compareTo');
                const both = contrast(db, resolve(exec), args.request, args.compareTo);
                const { data, page } = readPage(both, offset, limit);
                return JSON.stringify({ ...data, ...page });
            }
            if (intent === 'actor' && actor !== undefined) {
                const s = source(resolve(exec), draft, base, args.revision);
                return actorScene(s.view, s.base, actor, at ?? s.view.through, offset, limit, args.revision);
            }
            if (intent === 'script') {
                if (!scriptEnabled())
                    throw Error('剧本仅供作者查看，请用 script:true 加 thread、query 或 beat、event、coverage 之一。可带 draft、base、offset。');
                if (fresh) {
                    if (args.beat || args.event || args.coverage || args.step)
                        throw Error('此会话尚未绑定世界。');
                    return JSON.stringify({
                        base: 0,
                        beats: [],
                        total: 0,
                        next: scriptGuide,
                        ...(args.threads && { threads: [], totalThreads: 0 })
                    });
                }
                const s = source(resolve(exec), draft, base);
                if (args.beat !== undefined ||
                    args.event !== undefined ||
                    args.coverage !== undefined ||
                    args.step !== undefined) {
                    return JSON.stringify({ base: s.base, draft, ...scriptReading(s.view, args) });
                }
                const page = scriptPage(s.view, args);
                if (!args.threads)
                    return JSON.stringify({ base: s.base, draft, ...page });
                const tracks = threadPage(s.view);
                const scope = { base: s.base, draft, line };
                return JSON.stringify({
                    ...scope,
                    ...page,
                    threads: tracks.threads,
                    totalThreads: tracks.total,
                    ...(page.nextOffset !== undefined && {
                        nextRead: { ...scope, script: true, offset: page.nextOffset }
                    }),
                    ...(tracks.nextOffset !== undefined && {
                        nextThreads: { ...scope, threads: true, offset: tracks.nextOffset }
                    })
                });
            }
            if (args.focus !== undefined) {
                if (Object.keys(args).length !== 1)
                    throw Error('请单独读取星图引用');
                const focus = z
                    .object({
                    kind: z.enum(['event', 'person', 'place', 'entity']),
                    key: z.string().min(1),
                    viewer: z.string(),
                    time: z.number().int(),
                    base: z.number().int().positive()
                })
                    .strict()
                    .parse(args.focus);
                const head = db.head(resolve(exec));
                if (!head)
                    throw Error('找不到星图对应的版本');
                return JSON.stringify(describeSelection(head, focus));
            }
            if (args.sketch !== undefined) {
                const session = exec.agent?.session.id;
                if (Object.keys(args).length !== 1 || !session)
                    throw Error('请在原会话单独读取草图引用');
                const book = resolve(exec);
                const request = db.head(book)?.request;
                const sketch = request && db.sketch(session, book, request, args.sketch);
                if (!sketch)
                    throw Error('草图已过期，请回到当前版本重新引用');
                return sketch.plan.prompt;
            }
            if ((args.manuscript !== undefined || args.shot !== undefined) && (!args.scene || !args.manuscript))
                throw Error('读取原稿请给 scene 和 manuscript:true');
            if (intent === 'observation') {
                const { scene, offset, limit, ...scope } = args;
                const target = scene === undefined
                    ? {}
                    : z
                        .object({ work: z.string().min(1) })
                        .strict()
                        .parse(scene);
                return JSON.stringify(observationPage(db, resolve(exec), { ...scope, ...target }, offset, limit));
            }
            if (intent === 'scene') {
                const { work, unit, continuity } = z
                    .object({
                    work: z.string().min(1).default('main'),
                    unit: z.string().min(1).optional(),
                    continuity: z.literal(true).optional()
                })
                    .strict()
                    .parse(args.scene);
                const book = resolve(exec);
                const s = source(book, draft, base);
                if (draft) {
                    const { task, step } = decode(draft);
                    if (db.task(book, task)?.step !== step)
                        throw Error('请用最新草稿步骤读取本场');
                }
                if (continuity) {
                    if (!unit || !args.manuscript || args.shot || args.removal || offset !== undefined)
                        throw Error('作者连读请给 scene:{work,unit,continuity:true} 和 manuscript:true，不混用其他读取项。');
                    return JSON.stringify({ base: s.base, draft, ...manuscriptContinuity(s.view, work, unit) });
                }
                if (!unit) {
                    if (!args.scene?.work || args.shot || args.removal || args.manuscript)
                        throw Error('请用 scene:{work,unit} 指定本场。只传 scene:{work} 可查单元目录。');
                    const units = s.view.project.works?.find((w) => w.id === work)?.units ?? [];
                    const start = offset ?? 0;
                    const rows = units
                        .slice(start, start + 12)
                        .map((u) => ({ unit: u.id, beats: u.beats, at: u.at, written: !!u.result }));
                    const nextOffset = start + rows.length;
                    return JSON.stringify({
                        base: s.base,
                        draft,
                        work,
                        total: units.length,
                        units: rows,
                        ...(nextOffset < units.length && { nextOffset }),
                        next: '查原稿用 world_read({draft,scene:{work,unit},manuscript:true})。独立卷只读核对，按 validation.follow 调度。'
                    });
                }
                if (offset !== undefined && !args.manuscript)
                    throw Error('按段落翻页须加 manuscript:true');
                if (args.removal !== undefined) {
                    const { work: w, unit: u } = unitById(s.view.project, work, unit);
                    const impact = unitRemoval(s.view.project, w, u, z.enum(removalModes).parse(args.removal), scriptIndex(s.view).events);
                    const samples = db.sampleCounts(book).find((r) => r.work === work && r.unit === unit)?.count ?? 0;
                    const { requiredBy, promises, assets } = impact;
                    return JSON.stringify({
                        base: s.base,
                        draft,
                        ...impact,
                        samples,
                        requiredBy: requiredBy.slice(0, 8),
                        promises: promises.slice(0, 8),
                        assets: assets.slice(0, 8),
                        ...([requiredBy, promises, assets].some((rows) => rows.length > 8) && {
                            omitted: {
                                requiredBy: Math.max(0, requiredBy.length - 8),
                                promises: Math.max(0, promises.length - 8),
                                assets: Math.max(0, assets.length - 8)
                            }
                        })
                    });
                }
                if (args.manuscript)
                    return JSON.stringify(authorManuscript(s.view.project, work, unit, args.shot, offset));
                return JSON.stringify(writingBrief(s.view, db.registry, work, unit));
            }
            if (intent === 'search') {
                if (fresh)
                    return JSON.stringify({ results: [], hint: newStory });
                return search(resolve(exec), draft, base, {
                    query: args.query,
                    ...(args.kind && { type: args.kind }),
                    offset,
                    ...(limit !== undefined && { limit: Math.min(limit, 20) })
                });
            }
            if (intent === 'removal') {
                const s = source(resolve(exec), draft, base);
                return JSON.stringify({
                    base: s.base,
                    ...(args.removals !== undefined
                        ? { draft, ...removalsPreview(s.view.project, args.removals, db.registry, offset) }
                        : removalPreview(s.view.project, args.removal, db.registry, offset))
                });
            }
            if (intent === 'threads') {
                const s = source(resolve(exec), draft, base);
                if (base !== undefined && base !== s.base)
                    throw Error('正史已更新，请重新读取');
                return JSON.stringify({ base: s.base, ...threadPage(s.view, offset, args.query) });
            }
            if (intent === 'lines') {
                if (fresh)
                    return JSON.stringify({ lines: [] });
                const book = resolve(exec);
                return JSON.stringify({ line: book, lines: db.lines(book) });
            }
            if (fresh && intent === 'home') {
                const mandate = db.access.terms('', fresh);
                return JSON.stringify({
                    base: 0,
                    horizon: 0,
                    passages: [],
                    events: [],
                    drafts: [],
                    mandate,
                    nextRead: { capabilities: [] },
                    next: mandate?.mode === 'read'
                        ? '仅查阅与讨论，不可创建书稿。使用宿主只读工具查看作者指定的材料。'
                        : newStory
                });
            }
            if (passage !== undefined && draft !== undefined) {
                const s = source(resolve(exec), draft, base);
                const page = s.view.project.passages.find((p) => p.id === passage);
                if (!page)
                    throw Error('草稿里找不到该段，用 world_read({draft}) 核对 changes.passages 中的段落 id');
                const scene = s.view.events.find((e) => e.id === page.event && e.status === (page.outcome ?? 'success'));
                const horizon = passageTimes(s.view).get(page.id);
                return JSON.stringify({
                    base: s.base,
                    draft,
                    passage: page,
                    horizon,
                    ...(scene?.actor && contextContacts(db.registry, s.view, ['character:' + scene.actor], horizon)),
                    stale: s.view.review.stale.includes(passage)
                });
            }
            if (capabilities) {
                z.array(z.string()).max(12).parse(capabilities);
                if (draft && (fresh || capabilities.length > 0))
                    throw Error('仅 capabilities:[] 可用 draft 查看当前启用的领域');
                const domains = db.registry.domains;
                if (!capabilities.length) {
                    const view = fresh
                        ? evaluate(blank('新故事'), db.registry)
                        : source(resolve(exec), draft, base).view;
                    const active = new Set(db.registry.forView(view));
                    return JSON.stringify(domains
                        .filter((d) => d.nodes || d.commands || d.checks || d.removals)
                        .map((d) => ({
                        id: d.id,
                        active: active.has(d) || d.id === 'script',
                        commands: Object.keys(d.commands ?? {}).filter(visibleCommand),
                        ...(d.removals && { remove: Object.keys(d.removals) }),
                        checks: Object.keys(d.checks ?? {}),
                        ...((active.has(d) || d.id === 'script') && { nodes: d.nodes })
                    }))
                        .sort((a, b) => Number(b.active) - Number(a.active)));
                }
                const names = [...new Set(capabilities)];
                const tools = names.flatMap((key) => guide.get(key) ?? []);
                const other = names.filter((key) => !guide.get(key));
                return JSON.stringify([...tools, ...capabilityDetails(db.registry, other, scriptGuide, visibleCommand)]);
            }
            const book = resolve(exec);
            if (refs || intent === 'related') {
                const pinned = intent === 'requestRefs' && args.request ? db.read(args.request) : undefined;
                if (pinned && (pinned.book !== book || refs?.some((r) => !r.startsWith('claim:'))))
                    throw Error('仅可查阅本书指定版本的陈述。');
                const s = pinned
                    ? { view: pinned, base: current(book, base).base + 1 }
                    : source(book, draft, base, args.revision);
                if (at !== undefined && (!Number.isSafeInteger(at) || at < 0 || at > s.view.through))
                    throw Error('at 超出此版本的推演范围。请核对时刻、草稿和版本。回看须保留原视角与时刻，不能改查当前状态。');
                const related = () => {
                    if (!db.registry.forView(s.view, at).some((d) => d.id === 'characters'))
                        throw Error('尚未启用档案与关系领域。');
                    const { base: _b, draft: _d, revision, refs: _r, include: _i, edgeOffset: _e, ...options } = args;
                    if (refs && options.fields)
                        options.fields = options.fields.map((key) => key.replace(/^profile\./, ''));
                    return { ...readRelated(s.view, options, { base: s.base, draft }), revision };
                };
                const links = intent === 'related' ? related() : undefined;
                if (!refs)
                    return JSON.stringify(links);
                const detailOffset = links ? 0 : offset;
                const editing = include?.includes('edit');
                const types = include?.filter((type) => type !== 'related' && type !== 'edit');
                const results = readNodes(s.view, refs, at, detailOffset, fields, db.registry, args.edgeOffset, actor, types);
                if (editing)
                    annotateEdits(results, s.view, book, exec.agent, draft, args.revision !== undefined || (at !== undefined && at !== s.view.through));
                for (const result of results) {
                    const next = 'neighbors' in result && result.neighbors?.nextQuery;
                    if (next)
                        Object.assign(next, { line: book, base: s.base, revision: args.revision, draft });
                }
                if (actor !== undefined)
                    return JSON.stringify({ base: s.base, revision: args.revision, actor, at: at ?? s.view.through, results });
                return JSON.stringify({
                    base: s.base,
                    revision: args.revision,
                    ...(editing && { line: book, draft }),
                    ...(s.view.project.stateBindings?.length && { at: at ?? s.view.through, draft }),
                    ...(pinned && { request: pinned.request, status: pinned.status, readOnly: true }),
                    ...(at === undefined &&
                        !fields &&
                        !detailOffset &&
                        !args.edgeOffset && { evidence: evidenceHandoff(db, book, s.view, refs) }),
                    results,
                    ...links,
                    ...(!links && !fields &&
                        !offset &&
                        contextContacts(db.registry, s.view, results.filter((r) => !r.missing).map((r) => r.ref), at)),
                    ...(results.some((r) => r.missing) && {
                        hint: '引用格式为 类型:id。可用 world_query 传 query 搜索名称，复制返回的 ref。'
                    })
                });
            }
            if (draft) {
                const d = decode(draft);
                const result = review(db, book, d.task, d.step, false, exec.agent?.session.id);
                if (base !== undefined && result.base !== base)
                    throw Error('草稿基线不一致，请核对草稿版本');
                return receipt(result, 'read', stopReason(exec.agent, book, draft), rounds?.inspect(exec.agent, book, d.task));
            }
            if (intent === 'selected' || intent === 'passage')
                return readScene(db, book, exec.agent?.session.id, {
                    actor,
                    passage,
                    selected,
                    base,
                    offset,
                    limit
                });
            return authorBrief(db, current(book, base), exec.agent?.session.id, sessions ? hostGoal(ctx, exec.agent)?.stamp : undefined);
        }
    }));
    register(defineTool({
        name: 'world_query',
        description: 'batch:[{actor,at,type},…] 可一次并排查 1–6 组，各组最多 8 条，仅共用版本与草稿。' +
            '可组合 types、refs、起止时刻 start/end、where 字段等值（数组含值）、fields、sort:time|title|ref 与 order:desc。revision 查旧版，since 对比已采纳版本。actor 仅查人物可知的 observation、belief、perception、attitude、trust。' +
            '按名称、正文、节点类型或关系路径查询。路径包括旧记录，当前关系、持有物、地点用 world_read({related:[ref]})。from/to 用 type:id，depth 1..6，draft 可查询草稿。每页 limit 为 1–20，超出上限按 20 条返回，下一页传 offset=nextOffset。返回引用、摘要和路径。type=signal 可找场外线索，state=open 尚无回应，按需读 refs。',
        parameters: {
            line: str,
            batch: objects,
            query: str,
            type: str,
            types: strings,
            refs: strings,
            include: { ...strings, description: '作者查询可加 ["edit"]。每条返回修改方式、目标与字段映射。batch 写在各项内。' },
            fields: strings,
            where: { type: 'object', additionalProperties: true },
            start: num,
            end: num,
            sort: str,
            order: str,
            actor: str,
            revision: num,
            since: num,
            from: str,
            to: str,
            depth: num,
            direction: str,
            state: str,
            edges: strings,
            belief: { type: 'object', additionalProperties: true },
            at: num,
            limit: num,
            offset: num,
            base: num,
            draft: str
        },
        output: { ...output, presentationMeta: toolCard('查找资料') },
        async execute({ line, base, draft, revision, since, batch, ...args }, exec) {
            if (!draft && unbound(exec.agent?.session.id))
                return JSON.stringify({ results: [], hint: newStory });
            const book = resolve(exec);
            if (line !== undefined && line !== book)
                throw Error('引用来自其他世界线，请切回原线或重新引用。');
            return search(book, draft, base, args.limit !== undefined && args.limit > 20 ? { ...args, limit: 20 } : args, revision, since, batch, exec.agent);
        }
    }));
    register(defineTool({
        name: 'world_simulate',
        description: '校订历史可传 rewind（保留至该时刻）和 assumptions 或 paths。用 event.patch 或 history.shift 试改，impact 返回受影响的后文。路径 valid 仅表示世界校验通过，草稿交付另看 taskChecks。' +
            '可传 related:[完整引用] 一次查 1–8 个对象，查看试演截至 until 时的关系与相关档案，可同 world_read 加 kind、labels、direction、fields、followKinds、query、limit、offset。只作为假设，不与 paths 混用。' +
            '只读试演。until 为绝对时刻，默认只找下一次变化。传 assumptions:[] 一次看截至 until 的时间线，不要在试演中用 advance。传 assumptions 操作数组可试演自由行动 event.put（含主观 expects、客观 needs）等假设，与原方案对照。支持草稿。signals 是本次变化涉及的收信人、消息依据和最近行动。多世界线传 paths:[{id,anchors:[锚点ID],changes:[操作]}] 及 shared:[共同锚点ID]。2 至 4 条路径从同一版本独立试演，变化须在分岔后。锚点只验证，不生成行动。blockers 标出受阻的行动与依据。expects 取决于行动时已送达的消息，needs 取决于客观状态。',
        parameters: {
            base: num,
            draft: str,
            until: { ...num, required: true },
            rewind: num,
            assumptions: objects,
            related: relatedRefs,
            followKinds: strings,
            direction: str,
            labels: strings,
            limit: num,
            query: str,
            kind: str,
            fields: strings,
            offset: num,
            paths: objects,
            shared: strings
        },
        output: { ...output, presentationMeta: toolCard('试演世界') },
        async execute({ base, draft, until, rewind, assumptions, paths, shared, related, ...options }, exec) {
            const book = resolve(exec), s = source(book, draft, base), v = s.view;
            const from = rewind === undefined ? v.through : z.number().int().min(0).max(v.through).parse(rewind);
            z.number().int().min(from).max(1000000).parse(until);
            const prefix = rewind === undefined
                ? v
                : {
                    ...v,
                    through: from,
                    events: v.events.filter((e) => e.at <= from)
                };
            if (!related && Object.keys(options).length)
                throw Error('请用 related 指定试演后要核对的对象。');
            if (related && !db.registry.forView(v).some((d) => d.id === 'characters'))
                throw Error('尚未启用档案与关系领域。');
            if (paths !== undefined) {
                if (related)
                    throw Error('paths 与 related 请分开试演');
                if (assumptions !== undefined)
                    throw Error('paths 与 assumptions 请分开试演');
                const candidates = paths.map((path, i) => {
                    if (path.changes === undefined)
                        return path;
                    const changes = z.array(z.record(z.unknown())).max(50).parse(path.changes);
                    const scope = 'paths.' + i + '.changes';
                    return { ...path, changes: normalizeRecords(changes, v.project, db.registry, s.checks, scope) };
                });
                const request = current(book, s.base).request;
                const session = exec.agent?.session.id;
                const sketch = session && draft?.endsWith('@1') ? db.sketch(session, book, request, decode(draft).task) : null;
                if (sketch && rewind !== undefined)
                    throw Error('已绑定的推演草图不能更换分岔时刻，请在普通稿上试演');
                if (sketch && until !== sketch.plan.until)
                    throw Error('草图要求推演至 T' + sketch.plan.until);
                const goals = sketch
                    ? Array.from(new Set([
                        ...sketch.plan.anchors,
                        ...z
                            .array(z.string())
                            .max(16)
                            .parse(shared ?? [])
                    ]))
                    : shared;
                if (sketch && session)
                    return streamSketch(db, { session, book, source: request, task: sketch.task, base: s.base, signal: exec.signal }, v, until, candidates, goals, s.checks);
                const report = explorePaths(prefix, db.registry, until, candidates, goals, s.checks, (view) => evidenceResolver(db, book, view));
                if (rewind !== undefined)
                    return JSON.stringify({
                        base: s.base,
                        draft,
                        source: request,
                        book,
                        ...report,
                        rewind,
                        hypothetical: true,
                        paths: report.paths.map(({ recipe, ...row }) => row)
                    });
                const json = JSON.stringify({ base: s.base, draft, source: request, book, ...report });
                return json;
            }
            if (shared !== undefined)
                throw Error('shared 需要 paths');
            if (!assumptions && !related && rewind === undefined) {
                const result = forecast(scenario(v.project, db.registry), v.through, until);
                const events = [...v.events, ...result.events];
                const arrivals = result.deliveries.slice(0, 8).map(({ source, to, at, via }) => {
                    const values = beliefs(events, to, at);
                    const origin = events.find((e) => e.id === source);
                    const keys = origin?.messages
                        .filter((m) => m.to === to && m.via === via && origin.at + (m.delay ?? 0) === at)
                        .flatMap((m) => Object.keys(m.believes ?? {})) ?? [];
                    return {
                        actor: to,
                        at,
                        beliefs: Object.fromEntries(keys.slice(0, 8).map((k) => [k, values.get(k)?.value ?? null]))
                    };
                });
                return JSON.stringify({
                    base: s.base,
                    ...result,
                    ...(result.at !== null && leads(events, result.at, v.through, v.project)),
                    ...(arrivals.length && {
                        arrivals,
                        guidance: '以上信念已在该时刻行动前生效，null 表示无确定认知。expects 是可选的行动门槛，非人物说出口的话。人物可以知情但嘴硬或掩饰，写入 fragment 和正文即可。要表达后续改观可新建事件传递消息。无需改写过去。可直接用 world_edit 合并推进、回应和正文，拿到 draft 后核对。'
                    })
                });
            }
            const ops = z
                .array(db.registry.parser('op'))
                .max(50)
                .parse(normalizeRecords(assumptions ?? [], v.project, db.registry, s.checks, 'assumptions'));
            if (ops.some((o) => o.op === 'advance'))
                throw Error('请用 until 设置试演范围');
            const test = (list) => applyBatch({ ...v.project, horizon: until }, list, 'simulation', db.registry);
            const original = test([]), alternate = ops.length ? test(ops) : original, diff = ops.length
                ? compare(original, alternate)
                : { events: [], trust: [], waiting: [], stale: alternate.review.stale };
            if (rewind !== undefined &&
                JSON.stringify(prefix.events) !== JSON.stringify(alternate.events.filter((e) => e.at <= from)))
                throw Error('试演改写了保留至 T' + from + ' 的历史，请选择更早的 rewind');
            const future = alternate.events.filter((e) => e.at > from);
            const resolution = evidenceResolver(db, book, alternate);
            return JSON.stringify({
                base: s.base,
                rewind,
                ...('impact' in diff && diff.impact && { impact: impactSummary(diff.impact) }),
                until,
                ...(related && {
                    projection: {
                        ...readRelated(alternate, { related, ...options }, { base: s.base, draft }),
                        hypothetical: true
                    }
                }),
                timeline: future.slice(0, 20).map((e) => ({
                    id: e.id,
                    at: e.at,
                    actor: e.actor,
                    status: e.status,
                    title: e.fragment?.title,
                    detail: e.fragment?.detail.slice(0, 160),
                    ...(e.issues.length && { issues: e.issues.slice(0, 4) }),
                    changes: e.sets
                })),
                remainingEvents: Math.max(0, future.length - 20),
                ...deliverySummary(alternate.events, from, until),
                ...leads(alternate.events, until, -1, alternate.project),
                ...(!ops.length &&
                    rewind === undefined && {
                    guidance: '按当前设定试演，尚未写入。用 advance 推进，beat.put 的 sources 可直接引用已发生事件，避免重复创建。'
                }),
                ...(alternate.project.storyAnchors?.length && { anchors: assessAnchors(alternate) }),
                reviewDelta: reviewDelta(v, alternate, evidenceResolver(db, book, v), resolution),
                ...trialChecks(alternate, s.checks, db.registry),
                ...(alternate.project.gates?.length && {
                    gates: projectResults(alternate, db.registry).map(({ gate, ok, reason }) => ({ gate, ok, reason }))
                }),
                ...(alternate.project.claims?.length && {
                    claims: claimDiagnostics(alternate, resolution) ?? { total: 0, items: [] }
                }),
                changed: diff.events.length,
                events: diff.events.slice(0, 16),
                trust: diff.trust.slice(0, 12),
                waiting: diff.waiting.slice(0, 12),
                blockers: blockers(alternate, ops),
                attempts: ops
                    .filter((o) => o.op === 'event.put')
                    .map((o) => {
                    const id = o.item.id;
                    const e = alternate.events.find((e) => e.id === id);
                    return {
                        id,
                        status: e?.status ?? 'unresolved',
                        issues: e?.issues ?? alternate.waiting.find((w) => w.id === id)?.issues,
                        causes: e?.causes,
                        informedBy: e?.informedBy
                    };
                }),
                stale: diff.stale
            });
        }
    }));
    register(defineTool({
        name: 'world_edit',
        description: '原子保存。首次省略 draft，修订用最新 draft 和 changes。自动推进另给 milestones 或 reached。只更新进度、暂停或补写起步可用 changes:[]。' +
            scriptGuide +
            '新行动给 attempt，已有事件用 sources:["event:pass"]，步骤 links:[{ref,role}] 标明对象和道具。普通卷可用 work.write，独立卷仅用 writeView:true。passage.write 只改原段。' +
            '新档 {op:"entity.put",kind:"character",id:"lin",name:"林岚",profile:{性别:"女",身份:"水手"}}，首次可省 profile 和 id（默认名称）。静态纠错用 entity.patch。动态属性用 state.bind 绑定，变化只写事件 sets。关系 {op:"relation.put",from,to,label}。' +
            relationGuide +
            (hasStock ? stockGuide : '') +
            '引文、推测、反证用 claim.put，详见 world_read({capabilities:["evidence"]})。单次验收用 checks，仅按作者指定用 gate.put 保留长期规则。其他格式见 world_read({capabilities:[]})。',
        parameters: {
            base: num,
            line: str,
            draft: { ...str, description: '仅修订时原样传回上次返回的 draft。新建请省略。' },
            fromDraft: {
                ...str,
                description: '可从本会话当前基线的任一步另起一稿。传原步骤引用，省略 draft。保留原稿与原验收，可另给 objective、追加 checks 并直接修改。'
            },
            ...(sessions && {
                title: {
                    ...str,
                    description: '仅在未绑定的会话首创故事时传书名或暂名。设定可停在 T0，第一章从 T1 开始。'
                }
            }),
            objective: { ...str, description: '仅首步填写本轮目标，后续沿用。' },
            revert: {
                ...num,
                description: '撤销本线某一版改动。用 revert:目标版本号、base:当前版本、changes:[] 生成反向草稿，保留无关的后续修改。'
            },
            rebase: {
                type: 'boolean',
                description: '旧稿过期时用 draft、当前 base、rebase:true 和 changes:[] 三方合并至新稿。保留原验收条件。'
            },
            choices: {
                type: 'object',
                additionalProperties: true,
                description: '冲突的 key 对应 local（当前正史）或 incoming（原草稿或撤销前的版本）。'
            },
            key: {
                ...str,
                description: '可选。首次新建长任务指定本会话内唯一的重试键。完全相同的请求重复提交不会另建草稿。'
            },
            checkpoint: {
                type: 'object',
                properties: {
                    stage: str,
                    next: str,
                    done: strings,
                    open: strings,
                    refs: strings,
                    reviewed: {
                        type: 'array',
                        items: { type: 'object', properties: { id: str, reason: str }, additionalProperties: false }
                    }
                },
                additionalProperties: false,
                description: '长期任务按需记录阶段、下一步、完成项、待决项、引用。reviewed:[{id,reason}] 按编号追加或更新，每次最多 100 条，[] 清空。按 consequences.reviewedRead 分页查理由。其余只替换给定字段。笔记不计入验收。'
            },
            milestones: {
                ...strings,
                description: '自动推进首次按顺序列出本轮要发生的变化，末项为作者预期停笔处。每项可跨多场。'
            },
            reached: {
                ...objects,
                items: {
                    ...objects.items,
                    properties: { index: num, beat: str, step: str, change: str, parallel: str, wait: str }
                },
                description: '按序标记达成项。index 从 1 计，给目标现场的动作或对白 beat、step 和实际 change。有另一个已发生的场外现场才给 parallel（其节点 ID）。没有时只给 wait（具体原因），绝不把解释填进 parallel。'
            },
            resume: {
                type: 'boolean',
                description: '作者要求继续已暂停的草稿时，传 draft、resume:true、changes:[]，先恢复再操作。'
            },
            hold: { ...str, description: '仅在需要作者决定、被要求暂停或遇阻时记录具体原因。' },
            unheard: {
                type: 'string',
                description: '仅 writeView:true 且当前卷 dialogueReview.needsReview 为真，核实后确实未听见任何对方对白时说明具体依据。4–240 字，仅供审阅。'
            },
            writeView: {
                type: 'boolean',
                description: '先核对 checkPerceptions、dialogueReview 和 timeReview。仅在 validation.follow.dispatch 为 writeView 时传 draft、writeView:true 和 changes:[]。checkDialogue 时先补感知，确实听不见才附 unheard。complete 时停止调度。'
            },
            chapter: {
                ...str,
                description: '仅 writeView:true 且当前视角 work 为 main 时，用于另起新章。省略则接续原章。'
            },
            catchUp: { type: 'boolean', description: '仅补写手稿时传 true，不新增剧情。' },
            checks: {
                ...objects,
                items: { ...objects.items, properties: { kind: str } },
                description: '仅首步可选，每项带 kind，后续不可更换。'
            },
            changes: {
                ...objects,
                required: true,
                items: {
                    ...objects.items,
                    properties: {
                        op: {
                            ...str,
                            description: '操作名，例如 entity.put、entity.patch、beat.put、advance、work.write。其余字段与 op 同级。'
                        }
                    }
                },
                description: '每项先写 op。完整一场用一个 beat.put，下一项单独 {op:"advance",to:时刻}。check 不是操作，checks 仅在首次调用顶层填写。大量设定建议每次 4–8 项，不并发写同一草稿，沿用回执 draft，最后合并送审。'
            }
        },
        output: { ...output, presentationMeta: toolCard('修改草稿') },
        async execute({ title, line, base, draft, fromDraft, objective, rebase, revert, choices, key, checkpoint, checks, changes, milestones, reached, hold, resume, catchUp, chapter, unheard, writeView }, exec) {
            if (fromDraft !== undefined &&
                (!fromDraft || draft !== undefined || rebase || revert !== undefined || writeView || resume || !exec.agent?.session.id))
                throw Error('fromDraft 仅用于从指定步骤另起一稿。请省略 draft、rebase、revert、resume 与 writeView。');
            if (exec.agent && unbound(exec.agent.session.id))
                db.access.requireWrite('', exec.agent.session.id);
            const seed = draft || fromDraft;
            const target = seed ? decode(seed).task : undefined;
            const bound = exec.agent && (seed || db.bound(exec.agent.session.id)) ? resolve(exec) : undefined;
            if (exec.agent && bound)
                db.access.requireWrite(bound, exec.agent.session.id, target);
            const goal = rounds?.requireWrite(exec.agent, bound, target);
            if (choices !== undefined && !rebase && revert === undefined)
                throw Error('choices 仅用于迁移或撤销冲突');
            if (rebase || revert !== undefined) {
                const session = exec.agent?.session.id;
                if ((rebase ? !draft || revert !== undefined : draft !== undefined) ||
                    base === undefined ||
                    !session ||
                    changes.length ||
                    title ||
                    objective ||
                    checkpoint ||
                    checks ||
                    key ||
                    milestones ||
                    reached ||
                    hold ||
                    resume ||
                    catchUp ||
                    chapter ||
                    unheard ||
                    writeView)
                    throw Error('迁移用 draft 和 rebase:true，撤销用 revert。都需要当前 base、changes:[] 和可选的 choices。');
                const book = resolve(exec);
                if (line !== undefined && line !== book)
                    throw Error('请重新核对世界线');
                const options = z.record(z.string().regex(/^[0-9a-f]{64}$/), z.enum(['local', 'incoming'])).parse(choices ?? {});
                if (revert !== undefined) {
                    if (!line && db.hasBranches(book))
                        throw Error('撤销前请核对并传入 line 和 base');
                    const result = revertRevision(db, book, session, revert, base, options);
                    if (!('task' in result))
                        return JSON.stringify(result);
                    return receipt(result, 'edit');
                }
                const { task, step } = decode(draft);
                const result = rebaseDraft(db, book, session, task, step, base, options);
                if ('conflicts' in result)
                    return JSON.stringify({ ...result, draft });
                return receipt(result, 'edit');
            }
            if (key !== undefined && (draft || !exec.agent?.session.id || !key.trim() || key.length > 200))
                throw Error('key 仅用于当前会话首步新建任务，修订请使用 draft。');
            if (unheard !== undefined && !writeView)
                throw Error('unheard 仅用于独立视角写稿。');
            if (chapter !== undefined && !writeView)
                throw Error('普通写稿请把 chapter 放在 work.write 操作内。');
            if (writeView) {
                if (!write ||
                    checkpoint ||
                    !draft ||
                    changes.length ||
                    milestones ||
                    reached ||
                    hold ||
                    resume ||
                    catchUp ||
                    title ||
                    checks ||
                    objective)
                    throw Error('独立视角写稿只需最新 draft、writeView:true 和 changes:[]。');
                const book = resolve(exec);
                current(book, base);
                if (line !== undefined && line !== book)
                    throw Error('请重新核对世界线');
                const { task, step } = decode(draft);
                const reason = stopReason(exec.agent, book, draft);
                if (reason)
                    throw Error(reason);
                const report = await write(exec, book, task, step, chapter, unheard, () => {
                    rounds?.requireWrite(exec.agent, book, task);
                }).catch((error) => {
                    if (exec.agent && error instanceof ViewpointStop) {
                        stopped.set(exec.agent, { book, draft, reason: error.message });
                        track?.(exec.agent, book);
                    }
                    throw error;
                });
                if (exec.agent)
                    db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, report.base);
                track?.(exec.agent, book, report);
                const turn = !report.latestStep && rounds?.progress(exec.agent, book, report);
                return receipt(turn ? { ...report, turn } : report, 'edit');
            }
            const save = (book) => {
                const head = current(book, base);
                if ((line !== undefined && line !== book) ||
                    (!draft && db.hasBranches(book) && (!line || base === undefined)))
                    throw Error('请用 world_read 重新读取当前世界线并带上 line 和 base');
                if (draft && checks !== undefined)
                    throw Error('草稿的验收条件不可更换。修订请仅传 draft 和 changes，省略 objective 和 checks。核对进度可用 world_read({draft})。');
                const { task, step } = draft
                    ? decode(draft)
                    : {
                        task: key ? digest([book, exec.agent.session.id, key]) : randomUUID(),
                        step: 0
                    };
                const existing = key && db.taskState(book, task);
                if (existing && (existing.base !== head.base + 1 || existing.step > 1))
                    throw Error('任务已继续或基线已更新。用 world_read({task:"' + task + '"}) 找回最新进度。');
                const prior = seed ? source(book, seed, base) : undefined;
                const project = prior?.view.project ?? head.project;
                const operations = normalizeRecords(changes, project, db.registry, [...(prior?.checks ?? []), ...(checks ?? [])]).map((change, index) => {
                    if (!change.op || (change.op === 'entity.patch' && 'item' in change)) {
                        const path = 'changes[' + index + '] ' + (!change.op ? '缺少 op。' : 'entity.patch 不接收 item。');
                        const item = change.item;
                        if (item && typeof item === 'object' && 'from' in item && 'to' in item)
                            throw Error(path + '记录关系用 {op:"relation.put",item:{id,from,to,label}}。');
                        throw Error(path +
                            '新建用 {op:"entity.put",kind,name}，局部修改用 {op:"entity.patch",ref:"character:lin",profile:{籍贯:"海州"}}。动态属性用 state.bind 和事件。缺 ref 时先用 world_query({query:"名称"}) 查找，改草稿加 draft。');
                    }
                    return change.op === 'passage.write'
                        ? {
                            id: 'p-' + digest([task, step, index]).slice(0, 32),
                            chapter: project.passages.find((p) => p.id === change.id)?.chapter ??
                                continuationTitle(project.passages),
                            ...change
                        }
                        : change;
                });
                if (scriptEnabled())
                    checkScriptInput(operations, project, db.writingMode(exec.agent?.session.id) === 'analysis');
                const writes = operations.flatMap((op) => {
                    if (op.op === 'passage.write')
                        return [op.id];
                    if (op.op === 'chapter.append' && Array.isArray(op.paragraphs))
                        return op.paragraphs.map((_, i) => op.id + '-' + (i + 1));
                    if (op.op !== 'work.write' || (op.work && op.work !== 'main') || typeof op.unit !== 'string')
                        return [];
                    const unit = op.unit.trim();
                    const rows = op.paragraphs ?? op.output;
                    if (!Array.isArray(rows))
                        return [];
                    const pages = project.works?.find((w) => w.id === 'main')?.units.find((u) => u.id === unit)?.result?.pages ??
                        [];
                    const start = op.append ? pages.length : 0;
                    return rows.map((_, i) => pages[start + i] ?? mainPageId(unit, start + i + 1, digest));
                });
                const criteria = checks?.map((check, index) => {
                    if (typeof check.kind !== 'string')
                        throw Error('checks[' +
                            index +
                            '] 需要 kind。正文示例 {"kind":"passage","contains":"铁索"}，其他条件见 world_read({capabilities:[]})');
                    if (check.kind !== 'passage' ||
                        check.id !== undefined ||
                        check.unit !== undefined ||
                        check.work !== undefined)
                        return check;
                    if (writes.length !== 1)
                        throw Error('checks[' + index + '] 请用 id 指定段落，如 work.write 的 c2-1 或 passage.write.id，或用 unit 指定主手稿单元');
                    return { ...check, id: writes[0] };
                });
                const input = {
                    base: head.base + 1,
                    task,
                    step,
                    fromDraft: fromDraft ? decode(fromDraft) : undefined,
                    // Session models often repeat the latest subgoal. The saved objective and checks stay immutable.
                    objective: draft && sessions
                        ? undefined
                        : seed
                            ? objective
                            : (objective ??
                                (catchUp
                                    ? '补齐所选视角手稿'
                                    : (milestones?.at(-1) ?? draftObjective(operations, writes.length > 0)))),
                    checks: criteria,
                    checkpoint,
                    milestones,
                    reached,
                    hold,
                    resume: resume || undefined,
                    catchUp,
                    operations
                };
                const session = exec.agent?.session.id;
                const context = goal?.current.phase === 'active' && goal.current.activation === 'armed' ? goal.stamp : undefined;
                const fail = (error) => {
                    // A failing follow-up read can happen after a successful save.
                    // Do not encourage a duplicate write when the step already exists.
                    const latest = db.taskState(book, task);
                    if (latest && latest.step > step)
                        throw Error(String(error) +
                            '\n' +
                            JSON.stringify({
                                code: 'check_latest',
                                retry: 'after-read',
                                read: { task }
                            }));
                    throw editError(error, draft, operations, changes, criteria, db.registry);
                };
                const complete = (report) => {
                    if (exec.agent)
                        db.record(book, exec.agent.session.id, exec.name, exec.callId, undefined, report.base);
                    track?.(exec.agent, book, report);
                    const turn = !report.latestStep &&
                        !catchUp &&
                        rounds?.progress(exec.agent, book, report, existing ? undefined : (prior?.view.through ?? head.through));
                    return receipt({
                        ...report,
                        ...(turn && { turn }),
                        relationReview: relationReview(operations, hasStock && !head.through ? project : undefined)
                    }, 'edit');
                };
                if (choose && session && bound === book && !fromDraft && !resume && !hold && !catchUp &&
                    operations.some((op) => op.op === 'advance') && db.authorSettings(session, book).offstage) {
                    return editWithRoles(db, book, input, { id: session, context }, () => {
                        exec.signal.throwIfAborted();
                        rounds?.requireWrite(exec.agent, book, target);
                    }, (question, check) => choose(exec, question, check)).then(complete, fail);
                }
                try {
                    return complete(editTask(db, book, input, true, session && context ? { id: session, context } : session));
                }
                catch (error) {
                    return fail(error);
                }
            };
            const session = unbound(exec.agent?.session.id);
            if (session && !draft && !fromDraft && line === undefined && (base === undefined || base === 0))
                return db.startDraft(session, title ?? '未命名故事', save);
            const book = resolve(exec);
            if (title !== undefined && title.trim() !== current(book).project.world)
                throw Error('本会话已绑定作品。另写新故事请开启新会话，继续当前作品请省略 title。');
            return save(book);
        }
    }));
    register(defineTool({
        name: 'world_submit',
        description: '有 preflight 时核对场外、关系、事实和消息，详情可用 world_read({draft,preflight:true})。传本步 preflight.ticket 和 required 各项理由送审。pending 等待作者决定，正史尚未改变。',
        parameters: {
            draft: { ...str, required: true },
            preflight: { ...str, description: '最新稿 preflight.ticket 或详情中的 preflightReport.preflight。' },
            offstage: { ...str, description: '场外和未动故事线为何暂缓' },
            relations: { ...str, description: '关系或态度未改变的原因，区分初始设定' },
            effects: { ...str, description: '事实与消息未改变的依据' },
            pause: { ...str, description: '仅当回执 evolution.check 为真且决定暂缓场外进展时，简述理由。' }
        },
        output: { ...output, presentationMeta: toolCard('提交审阅') },
        async execute({ draft, pause, ...input }, exec) {
            const book = resolve(exec), { task, step } = decode(draft);
            if (exec.agent)
                db.access.requireWrite(book, exec.agent.session.id, task, true);
            rounds?.requireWrite(exec.agent, book, task);
            const report = review(db, book, task, step);
            if (report.status === 'validated' && !report.preflight && report.evolution?.check && !pause?.trim())
                return receipt(report);
            const r = submit(db, book, task, step, !report.preflight && report.evolution?.check ? pause?.trim().slice(0, 500) : undefined, input, exec.agent?.session.id);
            if (exec.agent)
                db.record(book, exec.agent.session.id, r.status === 'blocked' ? '送审拦截' : exec.name, exec.callId, r.request ?? undefined, r.base);
            const reason = stopReason(exec.agent, book, draft);
            track?.(exec.agent, book, reason ? undefined : r);
            return linkedReceipt(db, exec.agent?.session.id, receipt(r, 'submit', reason));
        }
    }));
}
