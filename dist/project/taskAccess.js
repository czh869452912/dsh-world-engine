import { z } from 'zod';
import { digest } from './digest.js';
// Host session ids and author choices are local. They are never copied
// into story facts, portable draft data, or a model-writable checkpoint.
export const mandate = z
    .object({
    mode: z.enum(['read', 'draft', 'review']),
    objective: z.string().trim().max(1200).optional(),
    stop: z.string().trim().max(400).optional(),
    source: z.string().trim().max(200).optional(),
    rounds: z.number().int().min(1).max(1000).optional()
})
    .strict();
export class TaskAccess {
    db;
    constructor(db) {
        this.db = db;
        db.exec(`
      CREATE TABLE IF NOT EXISTS evidence_notes (
        book TEXT, claim TEXT, version TEXT, session TEXT, revision TEXT, note TEXT, recorded TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY(book,claim,version)
      );
      CREATE TABLE IF NOT EXISTS task_choice (
        book TEXT, session TEXT, scope TEXT, task TEXT NOT NULL, PRIMARY KEY(book,session,scope)
      );
      CREATE TABLE IF NOT EXISTS author_mandate (
        book TEXT, session TEXT, task TEXT, value TEXT NOT NULL, PRIMARY KEY(book,session,task)
      );
      -- A scope set on the empty shelf follows the first book only. This
      -- includes starting a draft, binding a book and restoring an archive.
      CREATE TRIGGER IF NOT EXISTS attach_initial_mandate AFTER INSERT ON world_sessions
      BEGIN
        UPDATE author_mandate SET book=NEW.book WHERE book='' AND task='' AND session=NEW.session;
      END;
      CREATE TABLE IF NOT EXISTS task_pauses (
        book TEXT, task TEXT, PRIMARY KEY(book,task)
      );
    `);
    }
    decisions(book) {
        return this.db
            .prepare('SELECT claim,version,note,revision,recorded FROM evidence_notes WHERE book=?')
            .all(book);
    }
    note(book, session, claim, version, revision, note) {
        if (note)
            this.db
                .prepare('INSERT OR REPLACE INTO evidence_notes(book,claim,version,session,revision,note) VALUES(?,?,?,?,?,?)')
                .run(book, claim, version, session, revision, note);
        else
            this.db
                .prepare('DELETE FROM evidence_notes WHERE book=? AND claim=? AND version=?')
                .run(book, claim, version);
    }
    shouldRecheck(book, task, step) {
        // Older catalogs predate this hint. Fall back to a real read.
        return (this.db
            .prepare("SELECT json_extract(meta,'$.dynamicChecks') flag FROM task_catalog WHERE book=? AND task=? AND step=?")
            .get(book, task, step)?.flag !== 0);
    }
    own(book, task, session) {
        // Manual drafts and delegated writing may intentionally belong to the
        // whole book. Only an archive strips another session's identity. Older
        // restores can be recognized by their cleared retry input.
        const row = this.db
            .prepare(`
      SELECT json_extract(coalesce(c.meta,t.payload),'$.session') owner,
        coalesce(json_extract(c.meta,'$.importedReadOnly'),
          CASE WHEN json_extract(coalesce(c.meta,t.payload),'$.session') IS NULL
            THEN json_extract(t.payload,'$.input')='' END,0) foreignDraft
      FROM creative_tasks t LEFT JOIN task_catalog c USING(book,task,step)
      WHERE t.book=? AND t.task=? ORDER BY t.step DESC LIMIT 1
    `)
            .get(book, task);
        return !row || (!row.foreignDraft && (!row.owner || row.owner === session));
    }
    requireOwner(book, task, session) {
        if (!this.own(book, task, session))
            throw Error('此稿属于其他会话，只可查阅。请作者在创作任务中复制为本会话稿件，或回原会话处理。');
    }
    scope(book, session, task) {
        const row = this.db
            .prepare(`
      SELECT t.base,json_extract(c.meta,'$.context.key') k,json_extract(c.meta,'$.context.objective') o
      FROM creative_tasks t LEFT JOIN task_catalog c USING(book,task,step)
      WHERE t.book=? AND t.task=? AND json_extract(coalesce(c.meta,t.payload),'$.session')=?
      ORDER BY t.step DESC LIMIT 1
    `)
            .get(book, task, session);
        if (!row)
            throw Error('当前会话没有此稿');
        return digest([row.base, row.k, row.o]);
    }
    choose(book, session, task) {
        this.db
            .prepare('INSERT OR REPLACE INTO task_choice VALUES(?,?,?,?)')
            .run(book, session, this.scope(book, session, task), task);
    }
    isSelected(book, session, task) {
        const choice = this.db
            .prepare('SELECT scope FROM task_choice WHERE book=? AND session=? AND task=?')
            .all(book, session, task);
        if (!choice.length)
            return false;
        const current = this.scope(book, session, task);
        return choice.some((row) => row.scope === current);
    }
    selected(book, session, base, key, objective) {
        return this.db
            .prepare('SELECT task FROM task_choice WHERE book=? AND session=? AND scope=?')
            .get(book, session, digest([base, key ?? null, objective ?? null]))?.task;
    }
    // A goal owns its own choice. Without a live goal (for example after a
    // restart), show the last explicit choice on this baseline for inspection.
    preferred(book, session, base, context) {
        const rows = this.db.prepare(`
      SELECT t.task,q.scope,json_extract(c.meta,'$.context.key') k,json_extract(c.meta,'$.context.objective') o
      FROM task_choice q JOIN creative_tasks t USING(book,task)
      LEFT JOIN task_catalog c USING(book,task,step)
      WHERE q.book=? AND q.session=? AND t.base=?
        AND json_extract(coalesce(c.meta,t.payload),'$.session')=q.session
        AND t.step=(SELECT max(step) FROM creative_tasks WHERE book=t.book AND task=t.task)
      ORDER BY q.rowid DESC
    `).all(book, session, base);
        return rows.find((r) => (!context || (r.k === context.key && r.o === context.objective)) &&
            r.scope === digest([base, r.k, r.o]))?.task;
    }
    terms(book, session, task = '') {
        const row = this.db
            .prepare('SELECT value FROM author_mandate WHERE book=? AND session=? AND task=?')
            .get(book, session, task);
        return row ? mandate.parse(JSON.parse(String(row.value))) : undefined;
    }
    setTerms(book, session, task, value) {
        if (value)
            this.db
                .prepare('INSERT OR REPLACE INTO author_mandate VALUES(?,?,?,?)')
                .run(book, session, task, JSON.stringify(mandate.parse(value)));
        else
            this.db
                .prepare('DELETE FROM author_mandate WHERE book=? AND session=? AND task=?')
                .run(book, session, task);
    }
    pause(book, task, pause) {
        if (pause)
            this.db.prepare('INSERT OR IGNORE INTO task_pauses VALUES(?,?)').run(book, task);
        else
            this.db.prepare('DELETE FROM task_pauses WHERE book=? AND task=?').run(book, task);
    }
    paused(book, task) {
        return !!this.db.prepare('SELECT 1 FROM task_pauses WHERE book=? AND task=?').get(book, task);
    }
    limits(book, session, task) {
        const scope = session ? this.terms(book, session) : undefined;
        const pinned = session && task ? this.terms(book, session, task) : undefined;
        const modes = [scope?.mode, pinned?.mode];
        const mode = ['read', 'draft', 'review'].find((value) => modes.includes(value));
        return { mode, pinned, scope };
    }
    canRevise(book, session, task) {
        return (this.own(book, task, session) &&
            !this.paused(book, task) &&
            this.limits(book, session, task).mode !== 'read');
    }
    requireWrite(book, session, task, submit = false) {
        if (task) {
            this.requireOwner(book, task, session);
            if (this.paused(book, task))
                throw Error('作者已暂停此稿。等待作者在创作任务中恢复。');
        }
        const { mode } = this.limits(book, session, task);
        if (mode === 'read')
            throw Error('当前委托仅限查阅与试演，不能保存或送审。');
        if (submit && mode === 'draft')
            throw Error('作者仅授权保留草稿。请停在当前步骤，由作者决定是否送审。');
    }
}
