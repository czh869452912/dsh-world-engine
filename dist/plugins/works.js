import { z } from 'zod';
import { arrangement, blocks, id, slate, style, unit } from '../project/model.js';
import { continuationTitle } from '../project/chapters.js';
import { bindingIndex } from '../project/bindings.js';
import { keepDraft } from '../project/publication.js';
import { removalModes, unitRemoval } from '../project/unitRemoval.js';
import { material, visibleScene } from '../project/material.js';
import { placeholder } from '../project/delivery.js';
import { usageEvidence } from '../project/historyReview.js';
import { mainPageId, matchesPages, pinSelection, readableBlocks, unitById, unitSources } from '../project/script.js';
import { defaultDirection, pickInputs, resolvePicks, resolveUses, useInputs } from '../project/workReferences.js';
import { operation } from '../services/registry.js';
import { put, byId } from './shared.js';
const text = z.string().trim().min(1).max(20000);
const paragraphs = z.array(text).min(1).max(100);
export const novel = {
    id: 'novel',
    version: '1',
    prose: true,
    help: 'paragraphs 为字符串数组，每个元素一段。',
    prepare: (scene) => (scene.style ? '按文风、视角声线和本场调节写正文。' : '贴近当下感官，保持叙述距离。') +
        '让人物先注意对自己有分量的事。听清对方答了什么、避开了什么，给反应留出长短不同的时间。' +
        '写到停笔处，留给读者体会。先成段，再从原句标引文。' +
        (scene.perceptions?.some((f) => f.spokenBy)
            ? '对白 spokenBy 为 pov 时是视角人物自己说，other 只说明别人说，不指明是谁。换人说话时让读者听得出来。'
            : '') +
        (scene.perceptions?.some((f) => f.pace || f.transition)
            ? '按对应片段的 pace 展开 linger 或略写 brief，transition 可接续 continue、跳切 cut 或回到此线 return。'
            : ''),
    output: paragraphs.transform((rows) => rows.map((text) => ({ text }))),
    review(scene, rows) {
        const avoid = scene.style?.avoid ?? [];
        return avoid.flatMap((term) => {
            const i = rows.findIndex((b) => b.text.includes(term));
            return i < 0 ? [] : ['第 ' + (i + 1) + ' 段出现慎用词「' + term + '」'];
        });
    },
    export: (rows) => rows.map((b) => b.text).join('\n\n')
};
export const comic = {
    id: 'comic',
    version: '1',
    help: 'output 为 [{image,dialogue?}]，一格一项。',
    prepare: () => '按阅读顺序分格。每格只选一个可见瞬间，交代人物位置与道具去向。对白可省。',
    output: z
        .array(z.object({ image: text, dialogue: text.optional() }).strict())
        .min(1)
        .max(100)
        .transform((rows) => rows.map((b) => ({ text: b.image, caption: b.dialogue }))),
    export: (rows) => rows
        .map((b, i) => '第 ' + (i + 1) + ' 格　' + b.text + (b.caption ? '\n\n> ' + b.caption : ''))
        .join('\n\n')
};
export const storyboard = {
    id: 'storyboard',
    version: '1',
    help: 'output 为 [{shot,seconds,sound?}]，一镜一项。',
    prepare: () => '写出景别、镜头内动作、时长和现场声音，保持视线与运动方向连贯。',
    output: z
        .array(z
        .object({ shot: text, seconds: z.number().finite().positive().max(3600), sound: text.optional() })
        .strict())
        .min(1)
        .max(100)
        .transform((rows) => rows.map((b) => ({ text: b.shot, seconds: b.seconds, caption: b.sound }))),
    export: (rows) => rows
        .map((b, i) => '镜头 ' +
        (i + 1) +
        ' · ' +
        b.seconds +
        ' 秒　' +
        b.text +
        (b.caption ? '\n\n声音　' + b.caption : ''))
        .join('\n\n')
};
function ensureWork(p, registry, id, module) {
    const found = p.works?.find((w) => w.id === id);
    if (found && module && found.module !== module)
        throw Error('换媒介请新建作品，保留原稿');
    if (!found && id !== 'main' && !module)
        throw Error('请先用 work.profile 指定作品 ID 和 module');
    const adapter = registry.workModule(found?.module ?? module ?? 'novel', found?.moduleVersion);
    if (found)
        return found;
    const work = {
        id,
        title: id === 'main' ? '主手稿' : id,
        module: adapter.id,
        moduleVersion: adapter.version,
        prose: !!adapter.prose,
        units: []
    };
    (p.works ??= []).push(work);
    return work;
}
const plan = arrangement.extend({
    picks: pickInputs.optional(),
    goal: arrangement.shape.goal.default(defaultDirection.goal),
    stop: arrangement.shape.stop.default(defaultDirection.stop),
    work: id.optional(),
    unit: id,
    before: id.optional()
});
export const scene = plan.omit({ beats: true, unit: true }).extend({ unit: id.optional() });
export function arrange(p, input, version, ctx) {
    const { work: workId = 'main', unit: key, before, ...rest } = input;
    const work = ensureWork(p, ctx.registry, workId);
    if (rest.spec && !['screenplay', 'storyboard'].includes(work.module))
        throw Error('spec 仅用于影视剧本与分镜');
    if (work.module !== 'storyboard' && (rest.spec?.seconds || rest.spec?.fps || rest.spec?.keyPoses))
        throw Error('逐镜计时与关键姿势请编排到分镜作品');
    if (rest.spec?.keyPoses && !rest.spec.fps)
        throw Error('关键姿势请指定本场帧率 spec.fps');
    const old = work.units.find((u) => u.id === key);
    const picks = rest.picks && resolvePicks(p, rest.beats, rest.picks, { work: workId, unit: key });
    const next = unit.parse({ ...rest, ...(picks && { picks }), id: key, version, result: old?.result });
    if (old && (!before || work.units[work.units.indexOf(old) + 1]?.id === before)) {
        const { selection, version: _, ...previous } = old;
        const { version: __, ...proposed } = next;
        if (JSON.stringify(previous) === JSON.stringify(proposed)) {
            if (!old.reports?.length && !old.picks?.length)
                return;
            // An explicit re-plan of the same indices adopts the latest selection
            // only if its content changed. Ordinary retries keep the old basis.
            if (selection)
                try {
                    unitSources(old, ctx.script());
                    return;
                }
                catch {
                    /* Defer pinning and validation to the completed batch. */
                }
        }
    }
    put(work.units, next, byId);
    if (before) {
        if (key === before || (work.id === 'main' && old?.result))
            throw Error('已有成稿改顺序请用 work.order');
        work.units.splice(work.units.indexOf(next), 1);
        const i = work.units.findIndex((u) => u.id === before);
        if (i < 0)
            throw Error('编排位置不存在 ' + before);
        work.units.splice(i, 0, next);
    }
}
export const workCommands = {
    'work.remove': operation(z
        .object({ op: z.literal('work.remove'), work: id.optional(), unit: id, mode: z.enum(removalModes) })
        .strict(), 'work.remove(work?,unit,mode) 先用 world_read({scene:{work,unit},removal:mode}) 查影响。plan 取消未写编排，unbind 解绑主手稿并保留正文，result 移除本场全部成稿（包括所绑定正文）。后两者保留编排，均撤回本场引文与消息披露。待作者采纳生效。', (p, c, _, ctx) => {
        const { work, unit } = unitById(p, c.work ?? 'main', c.unit);
        const impact = unitRemoval(p, work, unit, c.mode, ctx.script().events);
        if (impact.blocked)
            throw Error(impact.blocked);
        if (c.mode === 'plan') {
            work.units.splice(work.units.indexOf(unit), 1);
            return;
        }
        if (c.mode === 'result' && unit.result?.pages) {
            const ids = new Set(unit.result.pages);
            p.passages = p.passages.filter((t) => !ids.has(t.id));
        }
        delete unit.result;
    }),
    'work.order': operation(z.object({ op: z.literal('work.order'), work: id.optional(), unit: id, before: id.optional() }).strict(), 'work.order(work?,unit,before?) 只改本作顺序，移到指定场之前，省略 before 移至末尾。保留原文、引文版本与世界时间，核对伏笔。', (p, c) => {
        const { work, unit } = unitById(p, c.work ?? 'main', c.unit);
        const i = work.units.indexOf(unit);
        work.units.splice(i, 1);
        const target = c.before ? work.units.findIndex((u) => u.id === c.before) : work.units.length;
        if (target < 0)
            throw Error('请指定另一场的编号');
        work.units.splice(target, 0, unit);
        if (work.id !== 'main' || !unit.result?.pages)
            return;
        const ids = new Set(unit.result.pages);
        const original = p.passages.filter((t) => ids.has(t.id));
        const start = p.passages.indexOf(original[0]);
        if (original.some((t, i) => p.passages[start + i] !== t))
            throw Error('本场正文已拆开，请先核对相关段落');
        p.passages.splice(start, original.length);
        const next = work.units.slice(target + 1).find((u) => u.result?.pages);
        const position = next ? p.passages.findIndex((t) => t.id === next.result.pages[0]) : p.passages.length;
        p.passages.splice(position, 0, ...original);
    }),
    'work.profile': operation(z
        .object({
        op: z.literal('work.profile'),
        work: id.optional(),
        title: id.optional(),
        module: id.optional(),
        style: style.nullable().optional(),
        styleFrom: id.optional()
    })
        .strict()
        .refine((c) => !c.styleFrom || c.style === undefined, 'style 与 styleFrom 只用一个'), 'work.profile(work?,title?,module?,style?,styleFrom?) 主手稿默认 main / novel。新作给独立 work 和 module。style={guide,examples?:string[],avoid?:string[],voices?:[{actor,voice}]} 为允许给写稿者的纯文风资料，整份更新，null 恢复默认。styleFrom 可复制本书另一作品的文风。', (p, c, version, ctx) => {
        const work = ensureWork(p, ctx.registry, c.work ?? 'main', c.module);
        if (c.title)
            work.title = c.title;
        if (c.styleFrom) {
            const source = p.works?.find((w) => w.id === c.styleFrom)?.style;
            if (!source)
                throw Error('原作品没有可复用的文风');
            work.style = { ...structuredClone(source), version };
        }
        if (c.style === null)
            delete work.style;
        else if (c.style)
            work.style = { ...c.style, version };
    }),
    'work.plan': operation(plan.extend({ op: z.literal('work.plan') }), 'work.plan(work?,unit,beats:[剧情节点ID],pov?,view?,at?,tellingAt?,entry?,picks?:[{beat,step,facet}],show?:string[],reports?:[{source:"event:事件ID",index:0}],requires?:[{unit,beat,step,facet}],goal?,stop?,direction?,before?,spec?) 可简写 picks:["片段ID"]，本场内重名须补 step 和 beat。省略 goal 和 stop 时用通用可见范围提示。现场选人物 pov 或 view:narrator/external/global。全局视角允许全场片段，须由作者指定。按视角选 picks，或选已送达本人的 reports，show 只补正面要求。缺省时刻取最后来源。事后转述另给 tellingAt，不能把证词写成亲历。requires 指本作前场实际披露。影视可选 spec={speech?:"silent"|"dialogue",cues?:[指定动作]，分镜另可填 seconds、fps、keyPoses:true}。', (p, { op, ...item }, version, ctx) => arrange(p, item, version, ctx)),
    'work.bind': operation(z.object({ op: z.literal('work.bind'), unit: id, event: id }).strict(), 'work.bind(unit,event) 仅用于旧手稿。先按原事件用 beat.put 的 sources 和 scene 或 work.plan 建好主手稿编排，再用原事件 ID 关联该场连续的全部原段落。保留原文、顺序、段号和版本，不重演事件。', (p, c, version, ctx) => {
        const { work, unit } = unitById(p, 'main', c.unit);
        if (unit.version === version)
            pinSelection(unit, ctx.script());
        const source = material(work, unit, ctx.script(), p.horizon);
        const pages = bindingIndex(p, work)(unit, c.event, source.anchor);
        if (unit.result) {
            if (unit.result.version !== version &&
                unit.result.basis === ctx.digest(source.basis) &&
                unit.result.pages?.length === pages.length &&
                pages.every((page, i) => unit.result.pages[i] === page.id && unit.result.pageVersions?.[i] === page.version))
                return;
            throw Error('只能把旧正文关联到尚未写稿的主手稿小说场次，已有绑定请核对版本与原段');
        }
        unit.result = {
            version,
            basis: ctx.digest(source.basis),
            ...(source.basis.beats.some((b) => b.history) && {
                sources: source.basis.beats.map(({ id, version }) => ({ beat: id, version }))
            }),
            styleVersion: work.style?.version,
            pages: pages.map((page) => page.id),
            pageVersions: pages.map((page) => page.version)
        };
    }),
    'work.write': operation(z
        .object({
        op: z.literal('work.write'),
        work: id.optional(),
        unit: id,
        chapter: id.optional(),
        paragraphs: paragraphs.optional(),
        append: z.literal(true).optional(),
        replaceShot: slate.optional(),
        draft: z.literal(true).optional(),
        uses: useInputs.optional(),
        output: z.unknown().optional(),
        disclosed: z.array(z.number().int().nonnegative()).max(8).optional()
    })
        .strict()
        .refine((c) => !c.draft || !!c.paragraphs || c.output !== undefined, 'draft 仅用于写稿，单独确认披露会保留原稿阶段')
        .refine((c) => !(c.append && c.replaceShot), '不能同时追加正文和替换单镜')
        .refine((c) => (c.paragraphs !== undefined) !== (c.output !== undefined) ||
        (c.paragraphs === undefined &&
            c.output === undefined &&
            (c.disclosed !== undefined || c.uses !== undefined) &&
            !c.chapter) ||
        (!!c.chapter &&
            c.paragraphs === undefined &&
            c.output === undefined &&
            c.disclosed === undefined &&
            c.uses === undefined &&
            !c.append &&
            !c.replaceShot), '仅填写 paragraphs 或 output。已有成稿可单独更新 disclosed 或 uses，主手稿可单独改 chapter'), 'work.write(unit,work?,paragraphs?,chapter?,append?,output?,disclosed?,uses?,replaceShot?,draft?) 小说给完整段落数组。主手稿开新章给不同的 chapter，省略接上章。已有场次只改整场章名可单传 unit 和 chapter，保留正文和引文。阶段稿可设 draft:true，追加、换镜和单独确认披露均保留原阶段。仅给主手稿本场追加用 append:true。其他媒介按 world_read({scene:{work,unit},draft}) 给 output。单镜传 replaceShot:镜号 和 output:[完整同号镜头]。disclosed 按简报 reports 下标从 0 计。uses:[{pick:0,row:1,quote:"成稿原句",shot?:镜号}] 按 picks 从 0 计，段、行或格从 1 计，分镜另给镜号。唯一取材可省 pick，原句仅在一行出现可省 row。二者均唯一时用 uses:["成稿原句"]。只记实际使用，缺省不披露。可单独更新 disclosed 或 uses。', (p, c, version, ctx) => {
        const { work, unit } = unitById(p, c.work ?? 'main', c.unit);
        const adapter = ctx.registry.workModule(work.module, work.moduleVersion);
        if (!adapter.prose && (c.chapter || c.paragraphs))
            throw Error('此媒介请按作品格式提供 output');
        if (work.id !== 'main' && c.chapter)
            throw Error('chapter 仅用于主手稿');
        // Relabel a whole written unit without reauthoring any of its text,
        // sources or permissions. In particular this cannot renew stale links.
        if (c.chapter && !c.paragraphs && c.output === undefined) {
            if (!unit.result?.pages?.length)
                throw Error('本场尚无正文，写稿时请同时给 paragraphs 和 chapter');
            const pages = new Set(unit.result.pages);
            for (const page of p.passages)
                if (pages.has(page.id))
                    page.chapter = c.chapter;
            return;
        }
        if (unit.version === version)
            pinSelection(unit, ctx.script());
        const source = material(work, unit, ctx.script(), p.horizon);
        if (c.disclosed?.some((i) => !unit.reports?.[i]))
            throw Error('披露序号须对应简报 reports 中的消息');
        const basis = ctx.digest(source.basis);
        if (c.append) {
            if (work.id !== 'main' || !c.paragraphs || c.disclosed)
                throw Error('追加仅适用于主手稿，传 unit、paragraphs 和可选 chapter');
            if (unit.result &&
                (unit.result.basis !== basis ||
                    !matchesPages(unit, new Map(p.passages.map((page) => [page.id, page.version])))))
                throw Error('原场次或段落已变，请先核对整场再追加正文');
        }
        if (c.replaceShot &&
            (work.module !== 'storyboard' ||
                work.moduleVersion !== '2' ||
                !c.output ||
                !unit.result?.blocks ||
                unit.result.basis !== basis))
            throw Error('仅可替换依据未变的新版分镜，请先核对本场和原镜号');
        if (!c.paragraphs && c.output === undefined) {
            if (!unit.result || unit.result.basis !== basis)
                throw Error('请先按当前剧本和编排核对成稿，再确认披露');
            const versions = new Map(p.passages.map((page) => [page.id, page.version]));
            const current = matchesPages(unit, versions);
            if (!current)
                delete unit.result.notes;
            // Updating report disclosure cannot discard the still-valid links on
            // untouched pages, nor can it renew a quote from a changed page.
            const stillUsed = current || !unit.result.uses
                ? unit.result.uses
                : usageEvidence(p, work, unit)
                    .filter((e) => e.located && !e.expired)
                    .map((e) => e.link);
            const links = c.uses ? resolveUses(c.uses, work.id, unit, readableBlocks(p, work, unit)) : stillUsed;
            unit.result = {
                ...unit.result,
                version,
                disclosed: c.disclosed ?? (current ? unit.result.disclosed : undefined),
                uses: links,
                evidence: links?.length && unit.picks ? { plan: unit.version, picks: unit.picks } : undefined,
                pageVersions: unit.result.pages?.map((id) => versions.get(id))
            };
            return;
        }
        const scene = visibleScene(p, work, unit, source);
        let content = blocks.parse(adapter.output.parse(c.paragraphs ?? c.output));
        if (c.replaceShot) {
            const rows = unit.result.blocks;
            if (content.length !== 1 ||
                content[0].shot?.id !== c.replaceShot ||
                rows.filter((b) => b.shot?.id === c.replaceShot).length !== 1)
                throw Error('替换单镜需要唯一的原镜号，output 只给一条同号的完整镜头');
            const replacement = content[0];
            content = rows.map((b) => b.shot?.id === c.replaceShot ? { ...replacement, covers: replacement.covers ?? b.covers } : b);
        }
        if (content.some((b) => placeholder(b.text)) && ['novel', 'comic'].includes(work.module))
            throw Error('请写出实际内容，不要提交占位文字');
        if (adapter.prose && content.some((b) => b.caption || b.seconds || b.part || b.shot || b.covers))
            throw Error('小说模块须返回纯文字段落');
        const bound = new Set(unit.result?.pages);
        const original = p.passages.filter((t) => bound.has(t.id));
        if (c.append) {
            if (original.length + content.length > 100)
                throw Error('每场至多 100 段，请另行编排新场次');
            content = [...original.map(({ text }) => ({ text })), ...content];
        }
        const notes = adapter.review?.(scene, structuredClone(content));
        const links = c.uses
            ? resolveUses(c.uses, work.id, unit, content)
            : c.replaceShot || c.append
                ? unit.result?.uses
                : undefined;
        const result = {
            version,
            basis,
            ...(source.basis.beats.some((b) => b.history) && {
                sources: source.basis.beats.map(({ id, version }) => ({ beat: id, version }))
            }),
            uses: links,
            evidence: links?.length && unit.picks ? { plan: unit.version, picks: unit.picks } : undefined,
            styleVersion: work.style?.version,
            disclosed: c.disclosed ?? (c.replaceShot || c.append ? unit.result?.disclosed : undefined),
            ...(keepDraft(unit, c) && { draft: true }),
            ...(notes?.length && { notes })
        };
        if (work.id !== 'main') {
            unit.result = { ...result, blocks: content };
            return;
        }
        // Only main has a passage ledger. Its text, order and revisions stay authoritative.
        let position = original.length ? p.passages.indexOf(original[0]) : p.passages.length;
        if (original.some((t, i) => p.passages[position + i] !== t))
            throw Error('这场的正文已拆开，请按段改写');
        if (!original.length) {
            const next = work.units.slice(work.units.indexOf(unit) + 1).find((u) => u.result?.pages);
            if (next)
                position = p.passages.findIndex((t) => t.id === next.result.pages[0]);
        }
        const used = new Set(p.passages.filter((t) => !bound.has(t.id)).map((t) => t.id));
        const { anchor } = source;
        const pages = content.map((b, i) => {
            const old = original[i];
            if (old && c.append) {
                used.add(old.id);
                return old;
            }
            const pageId = old?.id ?? mainPageId(unit.id, i + 1, ctx.digest);
            if (used.has(pageId))
                throw Error('段落 ID 冲突，请更换编排编号 ' + pageId);
            used.add(pageId);
            return {
                id: pageId,
                chapter: c.chapter ??
                    old?.chapter ??
                    (position === 0 && p.passages.length
                        ? p.passages[0].chapter
                        : continuationTitle(p.passages.slice(0, position))),
                version: old?.text === b.text ? old.version : version,
                text: b.text,
                event: anchor.id,
                ...(anchor.status !== 'success' && { outcome: anchor.status }),
                reveals: old?.reveals ?? []
            };
        });
        p.passages.splice(position, original.length, ...pages);
        unit.result = { ...result, pages: pages.map((t) => t.id), pageVersions: pages.map((t) => t.version) };
    })
};
