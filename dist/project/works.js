import { assessDelivery } from './delivery.js';
import { filmMarkdown } from './film.js';
import { readableBlocks, scriptIndex, unitById } from './script.js';
import { manuscriptMarkdown } from './markdown.js';
import { usageEvidence } from './historyReview.js';
import { pickKey } from './history.js';
import { digest } from './digest.js';
import { material, visibleScene } from './material.js';
export { material, visibleScene } from './material.js';
// A result in a blocked draft may belong to an earlier plan. A selected
// facet and a current page alone cannot authorize a dependent writing brief.
export function currentBasis(w, u, index) {
    try {
        return !!u.result && u.result.basis === digest(material(w, u, index, index.through).basis);
    }
    catch {
        return false;
    }
}
export function checkPrerequisites(p, w, u, index) {
    if (!u.requires?.length)
        return;
    const pos = w.units.indexOf(u);
    const verified = new Set();
    for (const required of u.requires) {
        const earlier = w.units.findIndex((item) => item.id === required.unit);
        const prior = w.units[earlier];
        if (earlier < 0 ||
            earlier >= pos ||
            !usageEvidence(p, w, prior, index?.pages).some((e) => e.active && e.reference && pickKey(e.reference) === pickKey(required)))
            throw Error('前置披露尚未成立或顺序已变 · ' + required.unit + ' / ' + required.facet);
        // The author-only reaffirmation preview can inspect unchanged content
        // before renewing its basis. All downstream users pass a current index.
        if (index) {
            const pinned = prior.result?.sources?.find((s) => s.beat === required.beat);
            if (!pinned ||
                pinned.version !== index.beats.get(required.beat)?.version ||
                (!verified.has(prior.id) && !currentBasis(w, prior, index)))
                throw Error('前置披露所用的现场或编排已变化，请先核对 ' + required.unit + ' / ' + required.facet);
            verified.add(prior.id);
        }
    }
}
export function writingBrief(v, registry, workId, id, index = scriptIndex(v)) {
    const { work, unit } = unitById(v.project, workId, id);
    const module = registry.workModule(work.module, work.moduleVersion);
    checkPrerequisites(v.project, work, unit, index);
    const source = material(work, unit, index, v.through);
    const scene = visibleScene(v.project, work, unit, source);
    const result = { scene, instructions: module.prepare(structuredClone(scene)), format: module.help };
    if (JSON.stringify(result).length > 12288)
        throw Error('本场材料过长，请缩短可见提示、拆分消息或分场。');
    return result;
}
// Author revision is a separate, explicit read. A writer brief must never
// acquire an older manuscript, even when the same scene has been written.
export function authorManuscript(p, workId, id, shot, offset = 0) {
    const { work, unit } = unitById(p, workId, id);
    if (!Number.isSafeInteger(offset) || offset < 0 || (shot !== undefined && offset !== 0))
        throw Error('按镜号读取或用非负整数 offset 分页');
    const rows = readableBlocks(p, work, unit);
    const selected = shot === undefined ? rows : rows.filter((b) => b.shot?.id === shot);
    if (shot !== undefined && selected.length !== 1)
        throw Error('找不到唯一的指定镜头');
    const blocks = [];
    let size = 0;
    for (const row of selected.slice(offset, offset + 40)) {
        const result = row.shot
            ? { ...row.shot, shot: row.text, sound: row.caption, seconds: row.seconds, covers: row.covers }
            : row;
        size += JSON.stringify(result).length;
        if (size > 12288 && blocks.length)
            break;
        blocks.push(result);
    }
    const next = offset + blocks.length;
    return {
        module: work.module,
        version: work.moduleVersion,
        beats: unit.beats,
        total: selected.length,
        blocks,
        ...(next < selected.length && { nextOffset: next })
    };
}
// Portable export contains only the output, in this work's own publication order.
export function exportWork(p, registry, id) {
    const w = p.works?.find((w) => w.id === id);
    if (!w && id === 'main')
        return manuscriptMarkdown(p.passages);
    if (!w)
        throw Error('找不到作品');
    const report = assessDelivery(w);
    const notice = report.complete
        ? ''
        : '> 阶段稿 · ' +
            report.written +
            '/' +
            report.total +
            ' 场已写，' +
            report.ready +
            ' 场结构齐备。缺项或旧版内容尚待核对。\n' +
            report.issues
                .map(({ unit, reason }) => '> ' + (unit ? '第 ' + (w.units.findIndex((u) => u.id === unit) + 1) + ' 场 · ' : '') + reason)
                .join('\n') +
            '\n\n';
    if (id === 'main') {
        const missing = w.units.flatMap((u, i) => (u.result ? [] : [i + 1]));
        return (notice +
            (missing.length ? '> 待写场次　' + missing.join('、') + '\n\n' : '') +
            manuscriptMarkdown(p.passages));
    }
    const adapter = registry.workModules.find((m) => m.id === w.module && m.version === w.moduleVersion);
    const film = w.module === 'screenplay' || w.module === 'storyboard';
    const timing = w.module === 'storyboard' ? '文字分镜 · ' + report.seconds + ' 秒\n\n' : '';
    return (notice +
        (film && w.title ? '# ' + w.title.replace(/[\r\n]+/g, ' ') + '\n\n' : '') +
        timing +
        w.units
            .map((u, i) => {
            const label = '第 ' + (i + 1) + ' 场';
            if (!u.result)
                return '## ' + label + ' · 待写';
            const content = structuredClone(readableBlocks(p, w, u));
            const fps = u.spec?.fps;
            const frames = fps && content.reduce((sum, row) => sum + (row.seconds ?? 0) * fps, 0);
            const frameCount = frames && Math.abs(frames - Math.round(frames)) < 1e-6 ? ' · ' + Math.round(frames) + ' 帧' : '';
            const prefix = w.module === 'storyboard'
                ? '## ' +
                    label +
                    ' · ' +
                    content.length +
                    ' 镜' +
                    (fps ? ' · ' + fps + ' fps' + frameCount + ' · 帧号从本场起算' : '') +
                    '\n\n'
                : w.units.length > 1 && w.module !== 'screenplay'
                    ? '## ' + label + '\n\n'
                    : '';
            if (w.module === 'screenplay' || (w.module === 'storyboard' && w.moduleVersion === '2'))
                return prefix + filmMarkdown(content, fps);
            return (prefix +
                (adapter
                    ? adapter.export(content)
                    : content
                        .map((b) => [b.text, b.caption, b.seconds && b.seconds + ' 秒'].filter(Boolean).join(' · '))
                        .join('\n\n')));
        })
            .join('\n\n'));
}
