import { z } from 'zod';
import { id } from '../project/model.js';
import { matchesPages, scriptIndex, unitById } from '../project/script.js';
import { usageEvidence } from '../project/historyReview.js';
import { senses } from '../project/history.js';
import { checkPrerequisites, material } from '../project/works.js';
import { digest } from '../project/digest.js';
export const sampleSource = z
    .object({
    request: id,
    work: id,
    unit: id,
    row: z.number().int().min(1).max(100),
    reference: id.optional()
})
    .strict();
const adapter = 'offline-text/1';
// A production note has two parts. Only input is a possible prompt. The
// author-only provenance, prior text, filenames, labels and simulated result
// can never supply missing prompt text. No asset bytes or paths are read.
function prepare(head, target, index = scriptIndex(head)) {
    const { project: p } = head;
    const { work, unit } = unitById(p, target.work, target.unit);
    const result = unit.result;
    if (!result || result.draft || !matchesPages(unit, index.pageVersions))
        throw Error('请先核对已采纳的成稿和原句');
    const length = result.pages?.length ?? result.blocks?.length ?? 0;
    if (target.row > length)
        throw Error('请重新选择成稿位置');
    checkPrerequisites(p, work, unit, index);
    const source = material(work, unit, index, head.through);
    if (digest(source.basis) !== result.basis)
        throw Error('编排依据已变化，请先复核原稿');
    const row = target.row;
    const claims = usageEvidence(p, work, unit, index.pages).filter((e) => e.active && e.link.row === row);
    const selected = [...new Set(claims.map((e) => e.link.pick))];
    const lines = selected.map((i) => {
        const { facet } = source.facets[i];
        return (facet.via ? senses[facet.via] + '　' : '') + facet.text;
    });
    const gaps = [];
    if (!lines.length)
        gaps.push('此处没有已核对的片段原句，请先登记 uses');
    const asset = target.reference
        ? p.assets
            .filter((a) => a.mediaId === target.reference)
            .sort((a, b) => (b.revision ?? 1) - (a.revision ?? 1))[0]
        : undefined;
    if (target.reference && !asset)
        gaps.push('参考素材不存在，请重新选择');
    const reference = asset
        ? { mediaId: asset.mediaId, revision: asset.revision ?? 1, fingerprint: digest(asset) }
        : undefined;
    const provenance = {
        target,
        base: head.base + 1,
        module: work.module,
        moduleVersion: work.moduleVersion,
        style: result.styleVersion,
        plan: unit.version,
        result: result.version,
        basis: result.basis,
        page: result.pages?.[row - 1],
        pageVersion: result.pageVersions?.[row - 1],
        shot: result.blocks?.[row - 1]?.shot?.id,
        reference,
        claims: claims.map(({ reference, link }) => ({
            ...reference,
            version: index.beats.get(reference.beat).version,
            quote: link.quote
        }))
    };
    const format = work.module === 'comic' ? '画格说明' : work.module === 'storyboard' ? '镜头提示' : '场面提示';
    const input = lines.length ? { format, lines } : undefined;
    if (JSON.stringify(input ?? null).length > 12288)
        throw Error('试样材料过长，请拆分成稿位置');
    return { adapter, input, provenance, gaps };
}
export function previewSample(db, book, target) {
    const head = db.head(book);
    if (!head || target.request !== head.request)
        throw Error('请重新选择最新采纳版本');
    const sample = prepare(head, target);
    return { ...sample, token: digest([book, sample]) };
}
export function keepSample(db, session, book, target, token, simulation) {
    const { token: current, ...sample } = previewSample(db, book, target);
    if (token !== current)
        throw Error('试样已变化，请重新核对输入');
    if (simulation && sample.gaps.length)
        throw Error('请先补齐本次试样依据');
    const payload = { ...sample, simulation, status: 'pending' };
    const id = db.saveSample(session, book, target, JSON.stringify(payload));
    return { id, status: payload.status };
}
// Replay loads the stored input unchanged. The diagnostic compares against
// the current selection and latest reference revision; it never regenerates.
export function sampleHistory(db, book, work, unit, offset) {
    const head = db.head(book);
    if (!head)
        throw Error('没有已采纳的版本');
    const index = scriptIndex(head);
    const saved = db.samples(book, work, unit, offset);
    const rows = saved.slice(0, 10).map(({ id, payload }) => {
        const old = JSON.parse(payload);
        const changes = [];
        try {
            const next = prepare(head, { ...old.provenance.target, request: head.request }, index);
            if (next.adapter !== old.adapter)
                changes.push('试样格式');
            if (digest([old.input, old.gaps]) !== digest([next.input, next.gaps]))
                changes.push('提示内容或缺项');
            if (next.provenance.reference?.fingerprint !== old.provenance.reference?.fingerprint)
                changes.push('参考素材');
            if (next.provenance.basis !== old.provenance.basis)
                changes.push('取材依据');
            if (next.provenance.result !== old.provenance.result ||
                next.provenance.pageVersion !== old.provenance.pageVersion)
                changes.push('成稿版本');
        }
        catch {
            changes.push('原场次、引文或依据已失效');
        }
        return { id, ...old, changes };
    });
    return { rows, ...(saved.length > 10 && { nextOffset: offset + 10 }) };
}
