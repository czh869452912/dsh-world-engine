import { z } from 'zod';
import { network } from '../knowledge/network.js';
import { id, relation } from './model.js';
// A batch is a writing convenience. The stored records retain independent
// identities, so correcting one item later never edits the rest of a set.
export const relationBatch = relation
    .extend({
    op: z.literal('relation.batch'),
    id: id.max(180),
    to: z.array(relation.shape.to).min(1).max(40),
    replaces: id.optional()
})
    .superRefine((b, ctx) => {
    if (new Set(b.to).size !== b.to.length)
        ctx.addIssue({ code: 'custom', path: ['to'], message: '批量关系的目标不可重复' });
    if (b.ended && b.replaces)
        ctx.addIssue({ code: 'custom', message: '请分别操作解除和改写' });
    if ((b.ended || b.replaces) && !b.event)
        ctx.addIssue({ code: 'custom', path: ['event'], message: '改写或解除一组联系须指定生效事件' });
});
export const batchRelationId = (id, index) => id + '#' + (index + 1);
function rows(batch) {
    const { op: _, id, to, replaces: __, ...fields } = batch;
    return to.map((target, i) => ({ ...fields, id: batchRelationId(id, i), to: target }));
}
export function applyRelations(p, batch) {
    const list = (p.relations ??= []);
    const known = new Set(list.map((r) => r.id));
    const items = rows(batch);
    for (const row of items)
        if (known.has(row.id))
            throw Error('关系编号已用 ' + row.id + '，请更换批次 id');
    list.push(...items);
}
// Check the exact point in replay, not the end of the chapter. A failed
// event, stale label or a clashing record invalidates the entire operation.
export function verifyRelationBatches(view, ops) {
    const batches = ops.filter((o) => o.op === 'relation.batch');
    if (!batches.length)
        return;
    const expected = new Map();
    for (const op of batches) {
        const batch = relationBatch.parse(op);
        for (const row of rows(batch)) {
            if (expected.has(row.id))
                throw Error('同一步骤不可复用批量关系编号 ' + row.id);
            expected.set(row.id, { row, prior: batch.ended ? batch.label : batch.replaces });
        }
    }
    const latest = new Map();
    for (const r of network(view, false).records) {
        if (r.layer !== '关系')
            continue;
        const key = JSON.stringify([r.from, r.to]);
        const group = r.id && expected.get(r.id);
        if (group) {
            const { row, prior } = group;
            if (row.from !== r.from ||
                row.to !== r.to ||
                row.label !== r.label ||
                row.event !== r.event ||
                !!row.ended !== !!r.ended ||
                (row.membership !== undefined && row.membership !== r.membership))
                throw Error('本步有其他操作覆盖批量关系 ' + row.id);
            if (latest.get(key) !== prior)
                throw Error('批量关系 ' +
                    row.id +
                    ' 与当时的关系不符，请核对 ' +
                    row.from +
                    ' → ' +
                    row.to +
                    '。改写已有联系请指定 replaces 和 event。');
            expected.delete(row.id);
        }
        if (r.ended)
            latest.delete(key);
        else
            latest.set(key, r.label);
    }
    if (expected.size)
        throw Error('批量关系未生效，请检查 ' + expected.keys().next().value + ' 是否已移除、依据事件未发生或行动受阻。');
}
