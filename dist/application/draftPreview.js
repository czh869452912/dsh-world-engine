import { z } from 'zod';
import { changes } from '../project/changes.js';
import { settingChanges } from '../project/settingChanges.js';
import { unitTitle } from '../project/chronology.js';
import { digest } from '../project/digest.js';
import { beatsBySource, describeChange } from '../project/evidence.js';
import { scriptEdits, scriptPreview } from './scriptPreview.js';
import { promiseChanges } from './manuscript.js';
import { id } from '../project/model.js';
import { matchesPages, readableBlocks, scriptIndex } from '../project/script.js';
import { currentBasis } from '../project/works.js';
import { moves } from '../project/productionChanges.js';
const sections = ['script', 'manuscript', 'settings', 'timeline'];
export const previewRequest = z
    .object({
    op: z.literal('draftPreview'),
    book: id,
    base: z.number().int().nonnegative(),
    task: id,
    step: z.number().int().positive(),
    section: z.enum(sections),
    work: id.optional(),
    key: z
        .string()
        .regex(/^[0-9a-f]{64}$/)
        .optional(),
    offset: z.number().int().nonnegative().optional(),
    prior: z.boolean().optional()
})
    .strict();
const summary = (items) => items.filter(Boolean).join(' · ');
const change = (a, b) => (!a ? '新增' : !b ? '移除' : '改写');
const pageSize = 6000;
// Split long text by Unicode code point and prefer paragraph boundaries.
function paginate(text, offset = 0) {
    const chars = Array.from(text);
    const start = offset < chars.length ? offset : 0;
    let end = Math.min(start + pageSize, chars.length);
    if (end < chars.length) {
        const newline = chars.lastIndexOf('\n', end - 1);
        if (newline > start + pageSize / 2)
            end = newline + 1;
    }
    return { text: chars.slice(start, end).join(''), offset: start, ...(end < chars.length && { next: end }) };
}
// This is an author projection of saved steps. It is never passed to a
// viewpoint writer, a scoped read, an export or a canonical editor.
export function draftPreview(before, after, ops, query, writes) {
    const from = before.project, to = after.project;
    if (query.section === 'script')
        return scriptPreview(before, after, query.offset);
    const rows = {
        manuscript: [],
        settings: [],
        timeline: []
    };
    const recent = (matches) => {
        for (let i = ops.length - 1; i >= 0; i--)
            if (matches(ops[i]))
                return i;
        return -1;
    };
    const volumes = new Map();
    const labels = (v) => {
        const names = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e.name]));
        return (ref) => names.get(ref) ?? ref;
    };
    const previousName = labels(before), currentName = labels(after);
    let priorIndex, nextIndex;
    const index = (prior) => prior ? (priorIndex ??= scriptIndex(before)) : (nextIndex ??= scriptIndex(after));
    // Include main-text edits that changed only a paragraph, and avoid
    // listing those pages twice as independent manuscript submissions.
    const pages = changes(from.passages, to.passages);
    const changed = new Set(pages.map((p) => p.id));
    const moved = moves(from.passages, to.passages);
    const included = new Set();
    const works = (v) => new Map(v.project.works?.map((w) => [w.id, w]));
    const old = works(before), next = works(after);
    function unitBody(w, u, prior) {
        const i = index(prior);
        const state = !u.result
            ? '编排中，尚无正文'
            : !matchesPages(u, i.pageVersions) || !currentBasis(w, u, i)
                ? '依据有变，待核对'
                : u.result.draft
                    ? '阶段稿'
                    : prior
                        ? '原稿'
                        : '已写入草稿';
        const blocks = readableBlocks(prior ? from : to, w, u);
        const who = u.pov && (prior ? previousName : currentName)('character:' + u.pov);
        const note = summary([
            w.title,
            who && !w.title.includes(who) && who,
            state,
            !!blocks.length && blocks.length + (w.prose ? ' 段' : ' 项')
        ]);
        const text = u.result
            ? blocks.map((b) => [b.text, b.caption].filter(Boolean).join('\n')).join('\n\n')
            : [u.goal, u.stop].join('\n');
        const research = !prior ? writes?.find((r) => r.work === w.id && r.unit === u.id)?.research : undefined;
        return { note, text, research };
    }
    for (const work of new Set([...next.keys(), ...old.keys()])) {
        const a = old.get(work), b = next.get(work);
        const earlier = a?.units ?? [], later = b?.units ?? [];
        const shifting = moves(earlier, later);
        const units = changes(earlier, later);
        const affected = new Set(units.map((u) => u.id));
        const originals = new Map(earlier.map((u) => [u.id, u]));
        for (const u of later) {
            if (affected.has(u.id))
                continue;
            if (shifting.has(u.id) || u.result?.pages?.some((p) => changed.has(p) || moved.has(p)))
                units.push({ id: u.id, before: originals.get(u.id), after: u });
        }
        if (units.length)
            volumes.set(work, (b ?? a).title);
        const meta = (w) => w && [w.title, w.style, w.module, w.moduleVersion];
        if ((!units.length || (a && b)) && JSON.stringify(meta(a)) !== JSON.stringify(meta(b))) {
            volumes.set(work, (b ?? a).title);
            rows.manuscript.push({
                key: digest(['work', work]),
                work,
                title: '作品信息',
                change: change(a, b),
                recent: recent((o) => o.op === 'work.profile' && (o.work ?? 'main') === work),
                read(prior) {
                    const w = (prior ? a : (b ?? a));
                    const label = prior || !b ? previousName : currentName;
                    const style = w.style;
                    return {
                        note: w.prose ? '小说手稿' : w.module,
                        text: [
                            w.title,
                            style?.guide,
                            ...(style?.examples ?? []),
                            ...(style?.voices?.map((v) => label('character:' + v.actor) + ' · ' + v.voice) ?? []),
                            style?.avoid?.length && '避免 ' + style.avoid.join('、')
                        ]
                            .filter(Boolean)
                            .join('\n')
                    };
                }
            });
        }
        for (const { id, before: left, after: right } of units) {
            const u = (right ?? left);
            if (work === 'main')
                for (const p of [...(left?.result?.pages ?? []), ...(right?.result?.pages ?? [])])
                    included.add(p);
            rows.manuscript.push({
                key: digest(['unit', work, id]),
                work,
                at: u.at,
                title: unitTitle(u, index(!right).beats) || id,
                change: change(left, right),
                recent: recent((o) => o.op.startsWith('work.') && (o.work ?? 'main') === work && o.unit === id),
                read: (prior) => (prior || !right ? unitBody(a, left, true) : unitBody(b, right, false))
            });
        }
    }
    const previousPages = new Map(from.passages.map((p) => [p.id, p]));
    for (const p of to.passages)
        if (moved.has(p.id) && !changed.has(p.id))
            pages.push({ id: p.id, before: previousPages.get(p.id), after: p });
    for (const { id, before: a, after: b } of pages) {
        if (included.has(id))
            continue;
        const p = (b ?? a), e = index(!b).events.get(p.event);
        volumes.set('main', next.get('main')?.title ?? old.get('main')?.title ?? '主手稿');
        rows.manuscript.push({
            key: digest(['page', id]),
            work: 'main',
            title: p.chapter || e?.fragment?.title || id,
            change: change(a, b),
            at: e?.at,
            read: (prior) => ({
                note: summary(['主手稿', e?.fragment?.title, moved.has(id) && '段序有变']),
                text: (prior ? a : (b ?? a)).text
            })
        });
    }
    for (const s of settingChanges(from, to)) {
        rows.settings.push({
            key: digest(['setting', s.type, s.id]),
            title: s.title || s.id,
            change: s.change,
            recent: recent((o) => {
                const item = o.item;
                return (o.ref === s.id ||
                    o.id === s.id ||
                    (item && (item.kind ?? 'relation') + ':' + item.id === s.id) ||
                    o.id === s.id.slice(s.id.indexOf(':') + 1));
            }),
            read(prior) {
                const detail = prior && s.previous ? s.previous : s.detail;
                const fields = s.fields?.map((f) => {
                    const value = prior || s.change === '移除' ? f.before : f.after;
                    return f.key + '　' + (value ?? '未设定');
                }) ?? [];
                return { note: s.type, text: [detail, ...fields].filter(Boolean).join('\n') };
            }
        });
    }
    for (const clue of promiseChanges(before, after)) {
        rows.settings.push({
            key: digest(['promise', clue.id]),
            title: clue.title,
            change: clue.state === '已移除' ? '移除' : clue.before ? '改写' : '新增',
            read: (prior) => ({
                note: '伏笔',
                text: prior || !('seed' in clue)
                    ? (clue.before ?? '已移除')
                    : [
                        clue.state,
                        clue.seed && '伏笔 · ' + clue.seed.quote,
                        ...(clue.evidence ?? []).map((e) => '依据 · ' + e.quote),
                        clue.payoff && '回收 · ' + clue.payoff.quote
                    ]
                        .filter(Boolean)
                        .join('\n')
            })
        });
    }
    const newEvents = beatsBySource(to), oldEvents = beatsBySource(from);
    for (const { id, before: a, after: b } of changes(before.events, after.events)) {
        const event = (b ?? a);
        rows.timeline.push({
            key: digest(['event', id]),
            title: event.fragment?.title || (b ? newEvents : oldEvents).get(id)?.[0].title || id,
            change: change(a, b),
            at: event.at,
            recent: recent((o) => o.id === id),
            read(prior) {
                const e = (prior ? a : (b ?? a));
                const proof = index(prior || !b).evidence.get(id);
                const label = prior || !b ? previousName : currentName;
                const note = summary([
                    e.actor && label('character:' + e.actor),
                    e.status === 'success' ? '已发生' : e.status === 'expired' ? '已过期' : '未成功'
                ]);
                const scenes = (prior || !b ? oldEvents : newEvents).get(id) ?? [];
                const text = [
                    ...scenes.map((s) => [s.intent, s.choice, s.stakes].filter(Boolean).join(' · ')),
                    ...(proof?.changes.map(describeChange) ?? []),
                    ...e.issues
                ].join('\n') || '没有产生状态变化';
                return { note, text };
            }
        });
    }
    const bucket = rows[query.section];
    const list = query.section === 'manuscript' && query.work ? bucket.filter((r) => r.work === query.work) : bucket;
    // Prefer the most recent editor operation. Backfills and corrections
    // can affect an earlier scene. A pinned selection wins over follow.
    list.sort((a, b) => (b.recent ?? -1) - (a.recent ?? -1) || (b.at ?? -1) - (a.at ?? -1));
    const found = query.key ? list.findIndex((r) => r.key === query.key) : 0;
    const pos = Math.max(0, found);
    const selected = list[pos];
    const prior = !!query.prior && !!query.key && found >= 0 && selected?.change === '改写';
    const read = selected?.read(prior);
    const start = Math.max(0, Math.min(pos - 5, list.length - 12));
    return {
        through: after.through,
        counts: {
            script: scriptEdits(before, after).size,
            manuscript: rows.manuscript.length,
            settings: rows.settings.length,
            timeline: rows.timeline.length
        },
        volumes: [...volumes].map(([id, title]) => ({
            id,
            title,
            count: rows.manuscript.filter((r) => r.work === id).length
        })),
        total: list.length,
        pos,
        missing: found < 0,
        menu: list.slice(start, start + 12).map(({ key, title, at, work }) => ({
            key,
            title: title.slice(0, 200),
            at,
            work: work && volumes.get(work)
        })),
        ...(selected &&
            read && {
            item: {
                key: selected.key,
                change: selected.change,
                note: read.note,
                prior,
                research: read.research,
                ...paginate(read.text, found >= 0 && query.key ? query.offset : 0)
            },
            previous: list[pos - 1]?.key,
            following: list[pos + 1]?.key
        })
    };
}
