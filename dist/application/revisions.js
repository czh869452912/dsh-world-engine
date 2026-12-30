import { digest } from '../project/digest.js';
import { mergeProjects } from '../project/merge.js';
import { entityBlockers } from '../project/removal.js';
import { evaluate } from '../project/schema.js';
import { checkRestoredViews } from './viewWriter.js';
import { loadDraft, restoreWorkingDraft, review } from './tasks.js';
export function rebaseDraft(db, book, session, task, step, base, choices = {}) {
    const { row, data } = loadDraft(db, book, task);
    const head = db.workingHead(book);
    if (!head ||
        db.bound(session) !== book ||
        row.step !== step ||
        head.base + 1 !== base ||
        data.session !== session)
        throw Error('请在原会话中核对最新草稿、世界线和基线后再迁移。');
    if (row.proposal && db.read(row.proposal).status !== 'rejected')
        throw Error('已采纳或待审的稿件不能迁移。待审稿请先由作者退回。');
    if (row.base >= base)
        throw Error('草稿已在当前版本上，请直接传 draft 修改。');
    const settings = db.authorSettings(session, book);
    if ((data.settings?.follow || settings.follow) && digest(settings) !== digest(data.settings ?? null))
        throw Error('当前跟随授权已变化。请由作者核对本会话设置，迁移不会恢复旧授权。');
    const old = db.baseline({ book, base: row.base });
    const merged = mergeProjects(old.project, head.project, data.project, choices);
    if (merged.unresolved)
        return {
            status: 'conflict',
            base,
            conflicts: merged.conflicts.filter((r) => !r.choice).slice(0, 12),
            total: merged.unresolved,
            next: 'local 保留当前正史，incoming 采用原稿。按 key 指定 choices 后再用同一 draft 与 base 迁移。原稿未变。'
        };
    const newId = digest([book, task, step, base, head.request, merged.project]);
    if (!db.taskState(book, newId)) {
        const existing = new Set(merged.project.entities?.map((e) => e.kind + ':' + e.id));
        const removed = new Set(old.project.entities?.map((e) => e.kind + ':' + e.id).filter((ref) => !existing.has(ref)));
        if (removed.size) {
            const issue = entityBlockers(merged.project, removed, db.registry, old.project)[0];
            if (issue)
                throw Error('合并后对象仍被引用 ' + issue.ref + ' · ' + issue.source);
        }
        if (settings.follow || data.viewWrites?.length)
            checkRestoredViews(head, evaluate(merged.project, db.registry), settings, data.viewWrites);
        restoreWorkingDraft(db, book, session, {
            ...data,
            project: merged.project,
            rebasedFrom: { task, step, base: row.base },
            requireScene: data.requireScene || db.sceneRequired(session, book, base) || settings.complete
        }, newId, head.request);
    }
    return review(db, book, newId);
}
// Apply the inverse of a single accepted revision to the present head. A
// whole-snapshot restore would discard unrelated work done in later editions.
export function revertRevision(db, book, session, revision, base, choices = {}) {
    const head = db.head(book);
    if (!head || db.bound(session) !== book || head.base + 1 !== base)
        throw Error('请先核对当前版本和世界线。');
    if (!Number.isSafeInteger(revision) || revision < 2 || revision > base)
        throw Error('revert 需要本线第 2 版到当前版本中的一个已采纳版本号。');
    const target = db.baseline({ book, base: revision });
    const parent = db.baseline({ book, base: revision - 1 });
    const merged = mergeProjects(target.project, head.project, parent.project, choices);
    if (merged.unresolved)
        return {
            status: 'conflict',
            base,
            revert: revision,
            conflicts: merged.conflicts.filter((r) => !r.choice).slice(0, 12),
            total: merged.unresolved,
            next: '同一内容后来又改过。local 保留现在的内容，incoming 取回撤销目标前的内容。用相同 base、revert 和 choices 再试。'
        };
    if (digest(merged.project) === digest(head.project))
        return { status: 'unchanged', base, revert: revision, next: '没有需要撤销的差异，未新建草稿。' };
    const task = digest(['revert', book, session, target.request, head.request, merged.project]);
    if (!db.taskState(book, task)) {
        const settings = db.authorSettings(session, book);
        const view = evaluate(merged.project, db.registry);
        if (settings.follow)
            checkRestoredViews(head, view, settings);
        for (const [key, pin] of Object.entries(head.project.extensions ?? {}))
            if (view.project.extensions?.[key]?.version !== pin.version)
                throw Error('撤销会移除或更换已锁定的推演插件 ' + key);
        restoreWorkingDraft(db, book, session, {
            reverted: revision,
            objective: ('撤销 v' + revision + ' · ' + target.label).slice(0, 200),
            project: view.project,
            checks: [],
            passed: false,
            operations: [],
            input: '',
            requireScene: db.sceneRequired(session, book, base),
            settings,
            followVersion: 2
        }, task, head.request);
    }
    return review(db, book, task);
}
