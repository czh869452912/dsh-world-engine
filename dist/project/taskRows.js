import { storeDraft } from './draftStorage.js';
export function insertStep(db, book, task, base, step, data, proposal = null, { context, imported = false } = {}) {
    const payload = typeof data === 'string' ? data : storeDraft(db, book, data);
    db.prepare('INSERT INTO creative_tasks(book,task,base,step,payload,proposal) VALUES(?,?,?,?,?,?)').run(book, task, base, step, payload, proposal);
    // List queries only need these fields. Keep one shape for old payloads
    // and new summaries so a mixed database needs no backfill.
    if (typeof data !== 'string') {
        const { objective, passed, session, project, operations } = data;
        let binding = session ? context : undefined;
        const prior = step > 1 ? { task, step: step - 1 } : data.rebasedFrom;
        if (session && prior?.step) {
            const row = db
                .prepare("SELECT json_extract(meta,'$.context') stamp FROM task_catalog WHERE book=? AND task=? AND step=? AND json_extract(meta,'$.session')=?")
                .get(book, prior.task, prior.step, session);
            // A checkpoint reports progress. Only a new task (including an explicit
            // derivation) can take on a different goal, never an edit or a rebase.
            if (row?.stamp)
                binding = JSON.parse(String(row.stamp));
        }
        const first = step === 1 && operations.find((o) => ['chapter.append', 'passage.write', 'work.write'].includes(o.op));
        const meta = JSON.stringify({
            dynamicChecks: !!(data.checks?.length || data.project.gates?.length),
            ...(!session && { importedReadOnly: imported }),
            ...(binding && { context: binding }),
            ...((data.checkpoint || data.derivedFrom || binding) && { tracked: true }),
            ...(data.derivedFrom && { origin: data.derivedFrom.task + '@' + data.derivedFrom.step }),
            ...(data.checkpoint?.stage && { stage: data.checkpoint.stage }),
            ...(data.checkpoint?.next && { next: Array.from(data.checkpoint.next).slice(0, 100).join('') }),
            ...(data.rebasedFrom && { rebasedFrom: { task: data.rebasedFrom.task } }),
            objective,
            passed,
            session,
            project: { horizon: project.horizon },
            operations: first ? [{ op: first.op, chapter: first.chapter }] : []
        });
        db.prepare('INSERT INTO task_catalog(book,task,step,meta) VALUES(?,?,?,?)').run(book, task, step, meta);
    }
}
