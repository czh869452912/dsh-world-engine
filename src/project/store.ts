import { assessAnchors, changedGates, changedLocks } from './anchors.js'
import { checkResults, projectResults, requireProjectChecks, requireTaskChecks } from './gates.js'
import { TaskAccess } from './taskAccess.js'
import { WorldVersions } from './versions.js'
import { Subscriptions, type Subscription } from './subscriptions.js'
import { describeSelection, type NodeFocus } from '../knowledge/selection.js'
import { responseProblems } from './responses.js'
import { productionIssues, verifyProductionVersions } from './productionReview.js'
import { publicationCounts } from './publication.js'
import { completeHistory, requestedHistory, repeatedOutcome, idsOf } from './historyReview.js'
import { retainedReview, type RetainedQuote } from './retainedQuotes.js'
import { sceneCueIssues } from './sceneChecks.js'
import { viewCards } from './preferences.js'
import { pinSettings } from './settingGrants.js'
import { digest } from './digest.js'
import { insertStep, type TaskContext, type TaskSummary } from './taskRows.js'
import { expandDraft } from './draftStorage.js'
import { prepareExport } from './archiveExport.js'
import { restoreArchive } from './archiveRestore.js'
import { Registry, type Check } from '../services/registry.js'
import { builtin } from '../plugins/index.js'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { blank, evaluate, id } from './schema.js'
import { defaultSettings, type AuthorSettings, modeIds, type WritingMode } from './preferences.js'

// Older sketches contain a plain report. Replay frames belong only to the
// author UI. Keep them separate from the agent's path recipes.
function sketchResult(value: unknown) {
  if (!value) return { report: null }
  const { replay, ...report } = JSON.parse(String(value))
  return { report, ...(replay && { replay }) }
}
export interface LineOrigin {
  kind: 'fork' | 'trial' | 'meeting' | 'parallel'
  parents: string[]
  draft?: string
  path?: string
  anchors?: string[]
  note?: string
  transfer?: unknown
  event?: string
}
export class Library {
  private db: DatabaseSync
  readonly versions: WorldVersions
  readonly subscriptions: Subscriptions
  readonly access: TaskAccess
  constructor(
    file: string,
    readonly registry = new Registry(builtin),
    gitHome?: string
  ) {
    mkdirSync(dirname(file), { recursive: true })
    this.db = new DatabaseSync(file)
    this.db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS entries (
      request TEXT PRIMARY KEY, book TEXT NOT NULL, base INTEGER NOT NULL,
      label TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS entry_catalog (
      request TEXT PRIMARY KEY, world TEXT NOT NULL, branch TEXT NOT NULL,
      time INTEGER NOT NULL, cut INTEGER NOT NULL, authorCut INTEGER,
      events INTEGER NOT NULL, entities INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS review_notes(request TEXT PRIMARY KEY,note TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS creative_tasks(
      book TEXT NOT NULL, task TEXT NOT NULL, step INTEGER NOT NULL, base INTEGER NOT NULL,
      payload TEXT NOT NULL, proposal TEXT UNIQUE, PRIMARY KEY(book,task,step)
    );
    CREATE TABLE IF NOT EXISTS draft_chunks(
      book TEXT NOT NULL, hash TEXT NOT NULL, content BLOB NOT NULL, PRIMARY KEY(book,hash)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS task_catalog(
      book TEXT NOT NULL, task TEXT NOT NULL, step INTEGER NOT NULL, meta TEXT NOT NULL,
      PRIMARY KEY(book,task,step)
    );
    CREATE TABLE IF NOT EXISTS world_sessions(session TEXT PRIMARY KEY,book TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS session_writing_mode(session TEXT PRIMARY KEY,mode TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS world_starts(book TEXT PRIMARY KEY,title TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS world_titles(root TEXT PRIMARY KEY,title TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS world_media(
      root TEXT NOT NULL, hash TEXT NOT NULL, mime TEXT NOT NULL, content BLOB NOT NULL,
      PRIMARY KEY(root,hash)
    );
    CREATE TABLE IF NOT EXISTS world_lines(
      book TEXT PRIMARY KEY,root TEXT NOT NULL,name TEXT NOT NULL,origin TEXT NOT NULL, UNIQUE(root,name)
    );
    CREATE TABLE IF NOT EXISTS world_sketches(
      task TEXT PRIMARY KEY,session TEXT NOT NULL,book TEXT NOT NULL,source TEXT NOT NULL,
      plan TEXT NOT NULL,report TEXT
    );
    CREATE TABLE IF NOT EXISTS world_streams(
      task TEXT PRIMARY KEY, attempt TEXT NOT NULL, seq INTEGER NOT NULL, updated INTEGER NOT NULL, payload TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sketch_version ON world_sketches(session,book,source);
    CREATE TABLE IF NOT EXISTS session_node(session TEXT PRIMARY KEY,book TEXT NOT NULL,ref TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS session_focus (
      session TEXT PRIMARY KEY, book TEXT NOT NULL, base INTEGER NOT NULL,
      passage TEXT NOT NULL, actor TEXT, start INTEGER NOT NULL, end INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS world_trace(
      id INTEGER PRIMARY KEY, book TEXT NOT NULL, session TEXT NOT NULL, source TEXT NOT NULL,
      call TEXT, request TEXT, base INTEGER, recorded TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS trace_book ON world_trace(book,id);
    CREATE INDEX IF NOT EXISTS trace_thread_revision ON world_trace(book,session,request) WHERE source='修订暗线';
    CREATE TABLE IF NOT EXISTS writing_focus (
      book TEXT PRIMARY KEY, base INTEGER NOT NULL, passage TEXT NOT NULL, actor TEXT, start INTEGER NOT NULL, end INTEGER NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_commit ON entries(book,base) WHERE status='accepted';
    CREATE TABLE IF NOT EXISTS script_versions(
      book TEXT NOT NULL, beat TEXT NOT NULL, version TEXT NOT NULL, fingerprint TEXT NOT NULL,
      PRIMARY KEY(book,beat,version)
    );
    CREATE TABLE IF NOT EXISTS script_retired(
      book TEXT NOT NULL, beat TEXT NOT NULL, part TEXT NOT NULL, PRIMARY KEY(book,beat,part)
    );
    CREATE TABLE IF NOT EXISTS retained_quotes(
      request TEXT PRIMARY KEY, count INTEGER NOT NULL, payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS writing_approvals(
      scope TEXT PRIMARY KEY, preview TEXT NOT NULL, session TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS author_settings(
      session TEXT NOT NULL, book TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(session, book)
    );
    CREATE TABLE IF NOT EXISTS scene_requests(
      session TEXT PRIMARY KEY, book TEXT NOT NULL, base INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS local_samples(
      book TEXT NOT NULL, work TEXT NOT NULL, unit TEXT NOT NULL, id TEXT NOT NULL,
      payload TEXT NOT NULL, PRIMARY KEY(book,id)
    );
    CREATE INDEX IF NOT EXISTS samples_by_scene ON local_samples(book,work,unit);
   `)
    this.access = new TaskAccess(this.db)
    this.subscriptions = new Subscriptions(this, this.db)
    this.versions = new WorldVersions(this, this.db, file, (fn) => this.tx(fn), gitHome)
  }
  resourceStamp() {
    const resources = this.registry.domains.filter((d) => d.resourceRevision)
    return resources.length ? digest(resources.map((d) => [d.id, d.resourceRevision!()])) : undefined
  }
  // data_version tracks commits on other connections. total_changes covers
  // this connection, including conservative invalidations after rollback.
  changeToken(stamp = this.resourceStamp()) {
    const row = this.db
      .prepare('SELECT data_version, total_changes() AS local FROM pragma_data_version')
      .get()!
    return [row.data_version, row.local, this.registry.generation, stamp].join('/')
  }
  close() {
    this.versions.close()
    this.db.close()
  }
  approvedBrief(scope: string) {
    return this.db.prepare('SELECT preview FROM writing_approvals WHERE scope=?').get(scope)?.preview as
      | string
      | undefined
  }
  decideBrief(session: string, book: string, scope: string, preview: string, allow: boolean) {
    if (this.bound(session) !== book) throw Error('请切回原书后核对取材')
    if (allow)
      this.db.prepare('INSERT OR REPLACE INTO writing_approvals VALUES(?,?,?)').run(scope, preview, session)
    else this.db.prepare('DELETE FROM writing_approvals WHERE scope=?').run(scope)
  }
  authorSettings(session: string | undefined, book: string): AuthorSettings {
    const row =
      session &&
      this.db.prepare('SELECT payload FROM author_settings WHERE session=? AND book=?').get(session, book)
    return row ? JSON.parse(String(row.payload)) : { ...defaultSettings }
  }
  previewSettings(session: string, book: string, base: number, settings: AuthorSettings): AuthorSettings {
    const head = this.workingHead(book)
    if (this.bound(session) !== book || !head || head.base + 1 !== base)
      throw Error('版本已变，请重新核对创作设置')
    const entities = head.project.entities ?? []
    const people = new Set(entities.filter((e) => e.kind === 'character').map((e) => e.id))
    const validate = (p: Pick<AuthorSettings, 'perspective' | 'actor'>) => {
      if (p.perspective === 'character' && (!p.actor || !people.has(p.actor)))
        throw Error('请先指定本线已登记的视角人物')
    }
    const preferences = {
      ...(settings.complete && { complete: true }),
      ...(settings.offstage === true && { offstage: true })
    }
    if (!settings.views) {
      validate(settings)
      const { follow, perspective } = settings
      return {
        follow,
        perspective,
        ...preferences,
        ...(perspective === 'character' && { actor: settings.actor })
      }
    }
    const old = viewCards(this.authorSettings(session, book))
    const taken = new Set<string>()
    const views = settings.views.map((v) => {
      validate(v)
      if (taken.has(v.work)) throw Error('一份手稿只能对应一个跟随视角')
      taken.add(v.work)
      const prior = old.find((o) => o.work === v.work)
      const work = head.project.works?.find((w) => w.id === v.work)
      if (work && (work.module !== 'novel' || !work.prose)) throw Error('跟随只适用于小说手稿')
      if (
        work?.units.length &&
        !work.units.some((u) =>
          v.perspective === 'character' ? u.pov === v.actor : u.view === v.perspective
        ) &&
        !(prior && prior.perspective === v.perspective && prior.actor === v.actor)
      )
        throw Error('这份手稿已有其他视角，请添加新视角写成另一份手稿。')
      const since = prior?.range === 'new' && prior.since !== undefined ? prior.since : head.through
      const references = pinSettings(entities, v.references ?? [], prior?.references ?? [])
      return {
        work: v.work,
        perspective: v.perspective,
        ...(v.perspective === 'character' && { actor: v.actor }),
        ...(v.title && { title: v.title }),
        ...(v.paused && { paused: true }),
        ...(v.includeSide && { includeSide: true }),
        ...(v.range && { range: v.range, since }),
        ...(v.isolated && { isolated: true }),
        ...(v.voice && { voice: v.voice }),
        ...(references.length && { references })
      }
    })
    const primary = settings.primary ?? views[0]?.work
    const selected = views.find((v) => v.work === primary)
    if (primary && !selected) throw Error('请选择已有视角作为主稿')
    return {
      ...preferences,
      views,
      follow: views.some((v) => !v.paused),
      primary,
      perspective: selected?.perspective ?? 'external',
      ...(selected?.actor && { actor: selected.actor })
    }
  }
  setAuthorSettings(session: string, book: string, base: number, settings: AuthorSettings) {
    const next = this.previewSettings(session, book, base, settings)
    this.db
      .prepare('INSERT OR REPLACE INTO author_settings VALUES (?,?,?)')
      .run(session, book, JSON.stringify(next))
    this.record(book, session, '更新创作设置', undefined, undefined, base)
  }
  requireScene(session: string, book: string, base: number, enabled: boolean) {
    if (this.bound(session) !== book || this.workingHead(book)?.base !== base - 1)
      throw Error('版本已变，请重新核对')
    if (enabled)
      this.db.prepare('INSERT OR REPLACE INTO scene_requests VALUES(?,?,?)').run(session, book, base)
    else this.db.prepare('DELETE FROM scene_requests WHERE session=? AND book=?').run(session, book)
    this.record(book, session, enabled ? '指定完整现场' : '取消完整现场要求', undefined, undefined, base)
  }
  sceneRequired(session: string, book: string, base?: number) {
    if (base === undefined)
      return !!this.db
        .prepare(
          "SELECT 1 FROM scene_requests r WHERE session=? AND book=? AND base=(SELECT COALESCE(MAX(e.base)+1,0) FROM entries e WHERE e.book=r.book AND e.status='accepted')"
        )
        .get(session, book)
    return !!this.db
      .prepare('SELECT 1 FROM scene_requests WHERE session=? AND book=? AND base=?')
      .get(session, book, base)
  }
  // Offline production notes cannot publish a passage, change a grant, or
  // enqueue a provider request. Preserve the exact input across upgrades.
  saveSample(
    session: string,
    book: string,
    source: { request: string; work: string; unit: string },
    payload: string
  ) {
    return this.tx(() => {
      if (this.bound(session) !== book || this.head(book)?.request !== source.request)
        throw Error('请核对已采纳版本和本场材料')
      const id = digest([book, payload])
      const saved = this.db
        .prepare('INSERT OR IGNORE INTO local_samples VALUES(?,?,?,?,?)')
        .run(book, source.work, source.unit, id, payload)
      if (saved.changes) this.record(book, session, '保留本地试样', undefined, source.request)
      return id
    })
  }
  sampleCounts(book: string) {
    return this.db
      .prepare(
        'SELECT work,unit,COUNT(*) AS count FROM local_samples WHERE book=? GROUP BY work,unit ORDER BY work,unit'
      )
      .all(book) as { work: string; unit: string; count: number }[]
  }
  samples(book: string, work: string, unit: string, offset: number) {
    return this.db
      .prepare(
        'SELECT id,payload FROM local_samples WHERE book=? AND work=? AND unit=? ORDER BY rowid DESC LIMIT 11 OFFSET ?'
      )
      .all(book, work, unit, offset) as { id: string; payload: string }[]
  }
  private tx<T>(fn: () => T, readOnly = false) {
    if (this.db.isTransaction) return fn()
    this.db.exec(readOnly ? 'BEGIN' : 'BEGIN IMMEDIATE')
    try {
      const r = fn()
      this.db.exec('COMMIT')
      return r
    } catch (e) {
      this.db.exec('ROLLBACK')
      throw e
    }
  }
  shelfName(book: string) {
    return this.db.prepare('SELECT title FROM world_titles WHERE root=?').get(this.family(book))?.title as
      | string
      | undefined
  }
  availableTitle(title: string) {
    const taken = this.db
      .prepare(
        `
      SELECT title FROM world_titles UNION SELECT title FROM world_starts
      UNION SELECT COALESCE(c.world,json_extract(e.payload,'$.project.world'))
      FROM entries e LEFT JOIN entry_catalog c USING(request) WHERE e.status='accepted'
    `
      )
      .all()
    const names = new Set(taken.map((r) => r.title))
    let name = title
    for (let i = 1; names.has(name); i++) {
      const suffix = '（副本' + (i > 1 ? ' ' + i : '') + '）'
      name = title.slice(0, 200 - suffix.length).replace(/[\ud800-\udbff]$/, '') + suffix
    }
    return name
  }
  prepareProject(session: string, book: string, request: string) {
    return this.tx(() => prepareExport(this, this.db, session, book, request), true)
  }
  exportProject(session: string, book: string, request: string) {
    const { title, signature, pack } = this.prepareProject(session, book, request)
    return { title, signature, file: pack() }
  }
  importProject(session: string, file: Buffer, title: string, link?: Subscription) {
    return this.tx(() => {
      const name = this.availableTitle(id.parse(title))
      const book = this.registry.withResources('restore', () =>
        restoreArchive(this, this.db, session, file, name, (parent, first, kind) => {
          this.checkBranch(parent, first.project, kind)
          if (kind === 'fork') this.checkQuotes(parent, first, first.request)
        })
      )
      if (link) {
        // The local copy has new book, proposal and trace IDs. Pin its exact
        // post-restore content before any other author can change the family.
        const { signature } = this.prepareProject(session, book, this.workingHead(book)!.request)
        this.subscriptions.remember(book, link, signature)
      }
      return book
    })
  }
  // Blobs are immutable across the book's branches. Only the references enter
  // proposals and revision history. Rejected proposals remain inspectable.
  proposeMedia(
    session: string,
    source: ReturnType<Library['read']>,
    file: { hash: string; mime: string; data: Buffer },
    label: string
  ) {
    const { book, base, project } = source
    return this.tx(() => {
      if (this.bound(session) !== book || this.head(book)?.request !== source.request)
        throw Error('世界线或版本已变化，请重新选择素材')
      const entry = this.propose(book, base + 1, label, project, undefined, { requireScene: false })
      this.db
        .prepare('INSERT OR IGNORE INTO world_media(root,hash,mime,content) VALUES(?,?,?,?)')
        .run(this.family(book), file.hash, file.mime, file.data)
      this.record(book, session, '素材送审', undefined, entry.request, entry.base)
      return { request: entry.request }
    })
  }
  media(book: string, hash: string) {
    return this.db
      .prepare('SELECT mime,content FROM world_media WHERE root=? AND hash=?')
      .get(this.family(book), hash) as { mime: string; content: Uint8Array } | undefined
  }
  saveSketch(session: string, book: string, source: string, task: string, plan: string, create: () => void) {
    this.tx(() => {
      if (this.bound(session) !== book || this.head(book)?.request !== source)
        throw Error('世界线或正史已更新，请重新选择起点')
      this.db
        .prepare('INSERT INTO world_sketches(task,session,book,source,plan) VALUES(?,?,?,?,?)')
        .run(task, session, book, source, plan)
      create()
      this.record(book, session, '保存推演草图')
    })
  }
  sketch(session: string, book: string, source: string, task?: string) {
    const row = this.db
      .prepare(
        'SELECT task,plan,report FROM world_sketches WHERE session=? AND book=? AND source=? AND (? IS NULL OR task=?) ORDER BY rowid DESC LIMIT 1'
      )
      .get(session, book, source, task ?? null, task ?? null)
    if (!row) return null
    return {
      task: String(row.task),
      plan: JSON.parse(String(row.plan)),
      ...sketchResult(row.report)
    }
  }
  // The host and agent can use different SQLite connections. Publish a bounded
  // snapshot per sketch, keyed by attempt so a superseded writer cannot finish.
  sketchProgress(session: string, book: string, source: string, task: string, cursor?: string) {
    const row = this.db
      .prepare(
        `SELECT w.attempt,w.seq,w.updated,w.payload,s.report FROM world_sketches s
     LEFT JOIN world_streams w ON w.task=s.task WHERE s.session=? AND s.book=? AND s.source=? AND s.task=?`
      )
      .get(session, book, source, task)
    if (!row || this.bound(session) !== book) throw Error('草图不可用或会话已切换')
    if (row.report) {
      const value = sketchResult(row.report)
      return cursor && value.report.attempt === cursor ? { unchanged: true } : value
    }
    if (!row.attempt) return { waiting: true }
    const version = row.attempt + '@' + row.seq
    if (Date.now() - Number(row.updated) > 90000)
      return { failure: '推演连接已中断，请重试', cursor: version }
    if (cursor === version) return { unchanged: true }
    return { cursor: version, ...JSON.parse(String(row.payload)) }
  }
  startStream(session: string, book: string, source: string, task: string) {
    const attempt = randomUUID()
    let seq = 0
    const check = () => {
      if (
        this.bound(session) !== book ||
        this.db
          .prepare(
            "SELECT request FROM entries WHERE book=? AND status='accepted' ORDER BY base DESC LIMIT 1"
          )
          .get(book)?.request !== source
      )
        throw Error('会话或正史已更新，请重新推演')
    }
    this.tx(() => {
      check()
      if (!this.sketch(session, book, source, task)) throw Error('草图不可用')
      this.db
        .prepare('INSERT OR REPLACE INTO world_streams VALUES(?,?,0,?,?)')
        .run(task, attempt, Date.now(), '{"waiting":true}')
      this.db.prepare('UPDATE world_sketches SET report=NULL WHERE task=?').run(task)
    })
    const update = (payload: unknown) => {
      if (
        !this.db
          .prepare('UPDATE world_streams SET seq=?,updated=?,payload=? WHERE task=? AND attempt=?')
          .run(++seq, Date.now(), JSON.stringify(payload), task, attempt).changes
      )
        throw Error('本轮推演已被新的请求替代')
    }
    return {
      attempt,
      publish: (progress: unknown) =>
        this.tx(() => {
          check()
          update({ progress })
        }),
      fail: (error: string) =>
        this.db
          .prepare('UPDATE world_streams SET seq=?,updated=?,payload=? WHERE task=? AND attempt=?')
          .run(++seq, Date.now(), JSON.stringify({ failure: error }), task, attempt),
      finish: (report: string, replay?: unknown) =>
        this.tx(() => {
          check()
          if (
            !this.db.prepare('DELETE FROM world_streams WHERE task=? AND attempt=?').run(task, attempt)
              .changes
          )
            throw Error('本轮推演已被新的请求替代')
          this.db
            .prepare('UPDATE world_sketches SET report=? WHERE task=?')
            .run(replay ? JSON.stringify({ ...JSON.parse(report), replay }) : report, task)
        })
    }
  }
  task(book: string, task: string, step?: number) {
    const row = this.db
      .prepare(
        'SELECT * FROM creative_tasks WHERE book=? AND task=? AND (? IS NULL OR step=?) ORDER BY step DESC LIMIT 1'
      )
      .get(book, task, step ?? null, step ?? null) as
      | { book: string; task: string; step: number; base: number; payload: string; proposal: string | null }
      | undefined
    if (row) row.payload = expandDraft(this.db, book, row.payload)
    return row
  }
  taskState(book: string, task: string) {
    return this.db
      .prepare(
        'SELECT task,step,base,proposal FROM creative_tasks WHERE book=? AND task=? ORDER BY step DESC LIMIT 1'
      )
      .get(book, task) as { task: string; step: number; base: number; proposal: string | null } | undefined
  }
  // A conversation can still display an actionable card long after the task
  // has dropped out of the recent task list. Never revive an older step.
  revisionTarget(book: string, request: string) {
    return this.db
      .prepare(
        `SELECT task,step FROM creative_tasks t WHERE book=? AND proposal=?
         AND NOT EXISTS (SELECT 1 FROM creative_tasks n
           WHERE n.book=t.book AND n.task=t.task AND n.step>t.step)`
      )
      .get(book, request) as { task: string; step: number } | undefined
  }
  // Compare prose with the previous submission of the same task. An
  // intermediate tool call can fix an unrelated field before resubmission.
  previousSubmission(book: string, ref: { task: string; step: number } | { request: string }) {
    const step =
      'task' in ref
        ? ref
        : this.db
            .prepare('SELECT task,step FROM creative_tasks WHERE book=? AND proposal=?')
            .get(book, ref.request)
    if (!step || step.step === 1) return
    const prior = this.db
      .prepare(
        `SELECT payload FROM creative_tasks
       WHERE book=? AND task=? AND step<? AND proposal IS NOT NULL ORDER BY step DESC LIMIT 1`
      )
      .get(book, step.task, step.step)
    if (prior) return JSON.parse(expandDraft(this.db, book, String(prior.payload))).project as ReturnType<typeof blank>
  }
  // A panel-authored thread revision belongs in the author's history and
  // review queue. It must not displace the agent currently followed by Web.
  liveDraft(
    book: string,
    session: string,
    base: number,
    scope: 'session' | 'agent' = 'session',
    context?: TaskContext
  ) {
    const preferred = this.access.preferred(book, session, base, context)
    return this.db
      .prepare(
        `SELECT t.task,t.step,e.status,t.proposal,json_extract(COALESCE(c.meta,t.payload),'$.passed') passed FROM creative_tasks t
      LEFT JOIN task_catalog c USING(book,task,step)
      LEFT JOIN entries e ON e.request=t.proposal
      WHERE t.book=? AND t.base=? AND json_extract(COALESCE(c.meta,t.payload),'$.session')=?
      AND (?=0 OR t.proposal IS NULL OR NOT EXISTS (
        SELECT 1 FROM world_trace r WHERE r.book=t.book AND r.session=? AND r.request=t.proposal AND r.source='修订暗线'
      ))
      AND t.step=(SELECT MAX(step) FROM creative_tasks WHERE book=t.book AND task=t.task)
      AND (? IS NULL OR (json_extract(c.meta,'$.context.key')=? AND json_extract(c.meta,'$.context.objective')=?))
      ORDER BY (t.task IS ?) DESC,t.rowid DESC LIMIT 1`
      )
      .get(book, base, session, Number(scope === 'agent'), session, context?.key ?? null,
        context?.key ?? null, context?.objective ?? null, preferred ?? null) as
      | {
          task: string
          step: number
          status: string | null
          proposal: string | null
          passed: number
        }
      | undefined
  }
  draftCount(book: string, base: number) {
    return Number(
      this.db
        .prepare(
          `
      SELECT count(*) n FROM creative_tasks t LEFT JOIN entries e ON t.proposal=e.request
      WHERE t.book=? AND t.base=? AND (t.proposal IS NULL OR e.status='rejected')
      AND t.step=(SELECT max(step) FROM creative_tasks WHERE book=t.book AND task=t.task)
    `
        )
        .get(book, base)?.n
    )
  }
  tasks(
    book: string,
    page?: {
      base: number
      filter: 'all' | 'past' | 'current' | 'tracked'
      query: string
      offset: number
    },
    session?: string,
    context?: TaskContext
  ) {
    const latest = `SELECT t.rowid pos,t.task,t.step,t.base,t.proposal,e.status,
      json_extract(c.meta,'$.tracked') tracked,
      json_extract(COALESCE(c.meta,t.payload),'$.objective') objective,
      json_extract(COALESCE(c.meta,t.payload),'$.passed') passed,
      json_extract(COALESCE(c.meta,t.payload),'$.project.horizon') through,
      CASE WHEN json_extract(COALESCE(c.meta,t.payload),'$.objective')='创作草稿'
        THEN (SELECT json_extract(o.value,'$.chapter') FROM creative_tasks initial
          LEFT JOIN task_catalog origin USING(book,task,step),
          json_each(COALESCE(origin.meta,initial.payload),'$.operations') o
          WHERE initial.book=t.book AND initial.task=t.task AND initial.step=1
          AND json_extract(o.value,'$.op') IN ('chapter.append','passage.write','work.write') LIMIT 1)
      END caption
      FROM creative_tasks t LEFT JOIN task_catalog c USING(book,task,step)
      LEFT JOIN entries e ON t.proposal=e.request
      WHERE t.book=? AND t.step=(SELECT MAX(step) FROM creative_tasks WHERE book=t.book AND task=t.task)`
    const columns = 'task,step,base,proposal,status,objective,passed,through,caption'
    // Select before LIMIT so the author's current draft stays reachable
    // even after a full page of newer alternatives has been saved.
    const chosen = session && this.access.preferred(book, session, page?.base ?? this.currentRevision(book) ?? 0, context)
    const priority = chosen ? '(task=?) DESC,' : ''
    const bindings = chosen ? [chosen] : []
    if (!page)
      return this.db
        .prepare(`SELECT ${columns} FROM (${latest}) ORDER BY ${priority} pos DESC LIMIT 20`)
        .all(book, ...bindings)
    return this.db
      .prepare(
        `
      WITH latest AS (${latest}), listed AS (
        SELECT *, (base<>? OR COALESCE(status,'')='accepted') past FROM latest
      )
      SELECT ${columns},tracked,count(*) OVER () total FROM listed
      WHERE CASE ? WHEN 'past' THEN past WHEN 'current' THEN NOT past WHEN 'tracked' THEN tracked ELSE 1 END
      AND instr(lower(objective || char(10) || coalesce(caption,'') || char(10) || task), lower(?))>0
      ORDER BY past ASC, ${priority} pos DESC LIMIT 20 OFFSET ?
    `
      )
      .all(book, page.base, page.filter, page.query.trim(), ...bindings, page.offset)
  }
  // Native history has a narrower audience than the author Web workspace.
  // Use catalogued metadata, never step payloads, for a conversation list.
  sessionTasks(book: string, session: string, task?: string, step?: number) {
    return this.db
      .prepare(
        `
      SELECT t.task,t.step,t.base,t.proposal,e.status,
        json_extract(c.meta,'$.tracked') tracked,
        json_extract(c.meta,'$.context.key') contextKey,
        json_extract(c.meta,'$.context.objective') contextObjective,
        json_extract(c.meta,'$.context.revision') contextRevision,
        json_extract(c.meta,'$.origin') origin,
        json_extract(c.meta,'$.stage') stage,
        json_extract(c.meta,'$.next') planned,
        json_extract(COALESCE(c.meta,t.payload),'$.rebasedFrom.task') supersedes,
        json_extract(COALESCE(c.meta,t.payload),'$.objective') objective,
        json_extract(COALESCE(c.meta,t.payload),'$.passed') passed,
        (SELECT MAX(n.step) FROM creative_tasks n WHERE n.book=t.book AND n.task=t.task) latest
      FROM creative_tasks t LEFT JOIN task_catalog c USING(book,task,step)
      LEFT JOIN entries e ON t.proposal=e.request AND e.book=t.book
      WHERE t.book=? AND json_extract(COALESCE(c.meta,t.payload),'$.session')=?
        AND ((? IS NULL AND t.step=latest) OR t.task=?)
        AND (? IS NULL OR t.step=?)
      ORDER BY t.rowid DESC`
      )
      .all(book, session, task ?? null, task ?? null, step ?? null, step ?? null) as {
      task: string
      step: number
      base: number
      latest: number
      tracked: number | null
      contextKey: string | null
      contextObjective: string | null
      contextRevision: number | null
      origin: string | null
      stage: string | null
      planned: string | null
      supersedes: string | null
      objective: string
      passed: number
      status: 'accepted' | 'pending' | 'rejected' | null
      proposal: string | null
    }[]
  }
  taskHistory(book: string, task: string, step: number) {
    return this.db
      .prepare(
        `SELECT t.step,COALESCE(e.status,CASE WHEN json_extract(COALESCE(c.meta,t.payload),'$.passed') THEN 'validated' ELSE 'blocked' END) state
       FROM creative_tasks t LEFT JOIN task_catalog c USING(book,task,step)
       LEFT JOIN entries e ON t.proposal=e.request
       WHERE t.book=? AND t.task=? AND t.step<=? ORDER BY t.step DESC LIMIT 20`
      )
      .all(book, task, step)
      .reverse()
  }
  saveStep<T extends TaskSummary | string>(
    book: string,
    task: string,
    base: number,
    step: number,
    data: T,
    context?: TaskContext
  ) {
    return this.tx(() => {
      const prior = this.taskState(book, task)
      if (this.currentRevision(book) !== base || (prior?.step ?? 0) !== step - 1)
        throw Error('版本已更新，请重新查询任务')
      if (prior?.proposal && this.read(String(prior.proposal)).status !== 'rejected')
        throw Error('任务已送审')
      insertStep(this.db, book, task, base, step, data, null, { context })
      if (step === 1 && typeof data !== 'string' && data.session) {
        const source = data.rebasedFrom ?? data.derivedFrom
        const scope = this.access.terms(book, data.session)
        const inherited = source && this.access.terms(book, data.session, source.task)
        const terms =
          inherited && scope?.mode === 'draft'
            ? { ...inherited, mode: 'draft' as const }
            : (inherited ?? scope)
        if (terms) this.access.setTerms(book, data.session, task, terms)
      }
    })
  }
  reviewNotes(request: string) {
    const row = this.db
      .prepare("SELECT json_extract(payload,'$.review') notes FROM creative_tasks WHERE proposal=?")
      .get(request)
    return row?.notes ? (JSON.parse(String(row.notes)) as Record<string, string>) : undefined
  }
  pauseReason(request: string) {
    return this.db
      .prepare("SELECT json_extract(payload,'$.pause') reason FROM creative_tasks WHERE proposal=?")
      .get(request)?.reason
  }
  submitStep(
    book: string,
    task: string,
    step: number,
    label: string,
    project: unknown,
    pause?: string,
    review?: Record<string, string>
  ) {
    return this.tx(() => {
      const row = this.task(book, task)
      if (!row || row.step !== step) throw Error('任务步骤已更新')
      if (row.proposal) return this.read(row.proposal)
      const draft = JSON.parse(row.payload)
      if (digest(draft.project) !== digest(project)) throw Error('送审版本与原草稿不符')
      const saved = this.propose(book, row.base, label, project, undefined, {
        requireScene: !!draft.requireScene
      })
      requireTaskChecks(saved, draft.checks ?? [], this.registry)
      this.db
        .prepare(
          'UPDATE creative_tasks SET proposal=?,payload=json_patch(payload,?) WHERE book=? AND task=? AND step=?'
        )
        .run(saved.request, JSON.stringify({ pause, review }), book, task, step)
      return saved
    })
  }
  list() {
    return this.db
      .prepare(
        `SELECT e.request,e.book,e.base,e.label,e.status,e.created,
          COALESCE(t.title,c.world,json_extract(e.payload,'$.project.world')) world,
          COALESCE(c.branch,json_extract(e.payload,'$.project.branch')) branch
         FROM entries e LEFT JOIN entry_catalog c ON c.request=e.request
         LEFT JOIN world_lines l ON l.book=e.book
         LEFT JOIN world_titles t ON t.root=COALESCE(l.root,e.book) ORDER BY e.rowid DESC`
      )
      .all()
  }
  // octet_length reads SQLite's record header even for multi-megabyte text.
  // New catalogue rows are transactional. Old snapshots need no backfill.
  snapshotBytes(request: string) {
    return Number(
      this.db.prepare('SELECT octet_length(payload) size FROM entries WHERE request=?').get(request)?.size ??
        0
    )
  }
  read(request: string) {
    const row = this.db.prepare('SELECT * FROM entries WHERE request=?').get(request)
    if (!row) throw Error('版本不存在')
    const { payload, ...meta } = row
    return { ...meta, ...JSON.parse(String(payload)) } as ReturnType<typeof evaluate> & {
      book: string
      base: number
      request: string
      status: string
      label: string
    }
  }
  baseline({ book, base }: { book: string; base: number }) {
    if (base === 0) {
      const start = this.startingPoint(book)
      if (start) return start
    }
    const row = this.db
      .prepare("SELECT request FROM entries WHERE book=? AND status='accepted' AND base=?")
      .get(book, base - 1)
    if (!row) throw Error('找不到提案的正史基线')
    return this.read(String(row.request))
  }
  currentRevision(book: string) {
    const last = this.db
      .prepare("SELECT base FROM entries WHERE book=? AND status='accepted' ORDER BY base DESC LIMIT 1")
      .get(book)
    if (last) return Number(last.base) + 1
    return this.db.prepare('SELECT 1 FROM world_starts WHERE book=?').get(book) ? 0 : undefined
  }
  head(book: string) {
    const last = this.db
      .prepare("SELECT request FROM entries WHERE book=? AND status='accepted' ORDER BY base DESC LIMIT 1")
      .get(book)
    return last ? this.read(String(last.request)) : null
  }
  // A first draft needs a reproducible empty comparison, never a synthetic
  // accepted entry. Keep its title even after approval for historical reviews.
  startingPoint(book: string) {
    const row = this.db.prepare('SELECT title FROM world_starts WHERE book=?').get(book)
    if (!row) return null
    return {
      ...evaluate(blank(String(row.title)), this.registry),
      book,
      base: -1,
      request: 'start/' + book,
      label: '新故事',
      status: 'unpublished'
    }
  }
  workingHead(book: string) {
    return this.head(book) ?? this.startingPoint(book)
  }
  startDraft<T>(session: string, title: string, write: (book: string) => T) {
    return this.tx(() => {
      if (this.bound(session)) throw Error('会话已有作品，请先读取当前世界')
      const book = randomUUID()
      this.db.prepare('INSERT INTO world_starts(book,title) VALUES(?,?)').run(book, id.parse(title))
      this.db.prepare('INSERT INTO world_sessions(session,book) VALUES(?,?)').run(id.parse(session), book)
      return write(book)
    })
  }
  // Existing books are implicit roots. Every child uses the normal, isolated
  // book/version/task namespace. Parent requests are immutable committed rows.
  family(book: string) {
    return String(this.db.prepare('SELECT root FROM world_lines WHERE book=?').get(book)?.root ?? book)
  }
  origin(book: string): LineOrigin | undefined {
    const row = this.db.prepare('SELECT origin FROM world_lines WHERE book=?').get(book)
    return row ? JSON.parse(String(row.origin)) : undefined
  }
  hasBranches(book: string) {
    return !!this.db.prepare('SELECT 1 FROM world_lines WHERE root=? OR book=? LIMIT 1').get(book, book)
  }
  lines(book: string) {
    const root = this.family(book)
    const rows = this.db
      .prepare(
        `SELECT e.book,e.base+1 revision,e.request,e.label,
       COALESCE(c.branch,json_extract(e.payload,'$.project.branch')) branch,
       COALESCE(c.time,json_extract(e.payload,'$.through')) time,
       COALESCE(c.cut,json_array_length(e.payload,'$.project.passages')) cut,c.authorCut,
       COALESCE(c.events,json_array_length(e.payload,'$.events')) events,
       CASE WHEN c.request IS NULL AND instr(e.payload,'"draft":true') THEN json_extract(e.payload,'$.project.works') END staged,
       COALESCE(c.entities,json_array_length(e.payload,'$.project.entities')) entities,l.name,l.origin
       FROM entries e LEFT JOIN world_lines l ON l.book=e.book
       LEFT JOIN entry_catalog c ON c.request=e.request WHERE e.status='accepted'
       AND (e.book=? OR l.root=?) ORDER BY e.rowid`
      )
      .all(root, root)
    const lines = new Map<
      string,
      {
        book: string
        name: string
        origin?: LineOrigin
        versions: {
          revision: number
          request: string
          label: string
          time: number
          cut: number
          authorCut?: number
          events: number
          entities: number
        }[]
      }
    >()
    for (const r of rows) {
      const key = String(r.book)
      if (!lines.has(key))
        lines.set(key, {
          book: key,
          name: String(r.name ?? r.branch),
          origin: r.origin ? JSON.parse(String(r.origin)) : undefined,
          versions: []
        })
      lines.get(key)!.versions.push({
        revision: Number(r.revision),
        request: String(r.request),
        label: String(r.label),
        time: Number(r.time),
        events: Number(r.events),
        entities: Number(r.entities),
        ...(r.authorCut != null
          ? { cut: Number(r.cut), authorCut: Number(r.authorCut) }
          : publicationCounts(Number(r.cut), r.staged ? JSON.parse(String(r.staged)) : undefined))
      })
    }
    return [...lines.values()]
  }
  ancestor(book: string, request: string) {
    const row = this.read(request)
    if (row.status !== 'accepted' || this.family(row.book) !== this.family(book))
      throw Error('请选择同一作品下的已采纳版本')
    return row
  }
  switchLine(session: string, book: string, target: string) {
    this.tx(() => {
      if (
        this.bound(session) !== book ||
        this.family(book) !== this.family(target) ||
        !this.currentRevision(target)
      )
        throw Error('世界线不可切换')
      this.db.prepare('UPDATE world_sessions SET book=? WHERE session=?').run(target, session)
      this.db.prepare('DELETE FROM session_node WHERE session=?').run(session)
      this.db.prepare('DELETE FROM session_focus WHERE session=?').run(session)
      this.record(target, session, '切换世界线')
    })
  }
  private checkBranch(
    parent: ReturnType<Library['read']>,
    project: ReturnType<typeof evaluate>['project'],
    kind: LineOrigin['kind']
  ) {
    if (changedLocks(parent.project, project).length || changedGates(parent.project, project).length)
      throw Error('不能在分岔时更改锁定条件')
    if (kind === 'fork') verifyProductionVersions(parent.project, project)
  }
  publishLines(
    session: string,
    book: string,
    lines: { name: string; origin: LineOrigin; project: ReturnType<typeof evaluate>['project'] }[]
  ) {
    return this.tx(() => {
      if (this.bound(session) !== book) throw Error('会话已切换')
      const root = this.family(book)
      return lines.map(({ name, origin, project }) => {
        name = id.parse(name)
        if (this.lines(root).some((r) => r.name === name)) throw Error('世界线名称已存在')
        const parents = origin.parents.map((request) => this.ancestor(book, request))
        if (!parents.length || (parents[0].book !== book && origin.kind !== 'parallel'))
          throw Error('来源版本不匹配')
        this.checkBranch(parents[0], project, origin.kind)
        const child = randomUUID()
        const first = this.propose(child, 0, name, { ...project, branch: name }, undefined, {
          requireScene: false
        })
        if (origin.kind === 'fork') this.checkQuotes(parents[0], first, first.request)
        this.decide(first.request, true)
        this.db
          .prepare('INSERT INTO world_lines(book,root,name,origin) VALUES(?,?,?,?)')
          .run(child, root, name, JSON.stringify(origin))
        this.record(child, session, '创建世界线', undefined, first.request, 0)
        this.record(book, session, '派生世界线', undefined, undefined, parents[0].base + 1)
        return child
      })
    })
  }
  bound(session: string) {
    return this.db.prepare('SELECT book FROM world_sessions WHERE session=?').get(session)?.book as
      | string
      | undefined
  }
  createBound(session: string, project: unknown) {
    return this.tx(() => {
      const book = randomUUID()
      const created = this.propose(book, 0, '创建世界', project)
      this.decide(created.request, true)
      this.bind(session, book)
      this.record(book, session, '创建世界', undefined, created.request, 0)
    })
  }
  bind(session: string, book: string) {
    if (!this.currentRevision(book)) throw Error('请选择已采纳首版的世界')
    this.db
      .prepare('INSERT OR IGNORE INTO world_sessions(session,book) VALUES(?,?)')
      .run(id.parse(session), book)
    if (this.bound(session) !== book) throw Error('此会话已绑定其他世界，请新建会话')
  }
  record(book: string, session: string, source: string, call?: string, request?: string, base?: number) {
    this.db
      .prepare('INSERT INTO world_trace(book,session,source,call,request,base) VALUES(?,?,?,?,?,?)')
      .run(book, session, source, call ?? null, request ?? null, base ?? null)
  }
  trace(book: string) {
    return this.db.prepare('SELECT * FROM world_trace WHERE book=? ORDER BY id DESC LIMIT 60').all(book)
  }
  sessionTrace(book: string, session: string, offset: number, withRequest = false) {
    return this.db
      .prepare(
        `SELECT id,source,base,request FROM world_trace
       WHERE book=? AND session=? AND (?=0 OR request IS NOT NULL)
       ORDER BY id DESC LIMIT 11 OFFSET ?`
      )
      .all(book, session, Number(withRequest), offset) as {
      id: number
      source: string
      base: number | null
      request: string | null
    }[]
  }
  // Filter at the storage boundary. A shared world can have several authors'
  // conversations, and their submissions can outlive the recent trace window.
  submissions(book: string, session: string) {
    return this.sessionEntries(book, session, true)
  }
  sessionEntries(book: string, session: string, pending = false, request?: string) {
    return this.db
      .prepare(
        `SELECT e.request,e.label,e.base,e.status,t.call,MAX(t.id) AS trace
         FROM world_trace t JOIN entries e ON e.request=t.request AND e.book=t.book
         WHERE t.book=? AND t.session=? AND (?=0 OR e.status='pending')
          AND (? IS NULL OR e.request=?)
            AND t.source IN ('world_submit','面板送审','草稿送审','剧本与作品送审','素材送审','修订暗线','工作分支送审','接收待审稿')
         GROUP BY e.request ORDER BY trace DESC`
      )
      .all(book, session, Number(pending), request ?? null, request ?? null) as {
      request: string
      label: string
      base: number
      status: 'accepted' | 'pending' | 'rejected'
      call: string | null
    }[]
  }
  submitted(book: string, session: string, call: string) {
    return this.db
      .prepare(
        "SELECT request FROM world_trace WHERE book=? AND session=? AND call=? AND source='world_submit' AND request IS NOT NULL ORDER BY id DESC LIMIT 1"
      )
      .get(book, session, call)?.request as string | undefined
  }
  writingMode(session?: string): WritingMode {
    if (!session) return 'general'
    const mode = this.db.prepare('SELECT mode FROM session_writing_mode WHERE session=?').get(session)?.mode
    return modeIds.find((m) => m === mode) ?? 'general'
  }
  setWritingMode(session: string, mode: WritingMode) {
    if (!modeIds.includes(mode)) throw Error('未知创作倾向')
    this.db
      .prepare(
        'INSERT INTO session_writing_mode(session,mode) VALUES(?,?) ON CONFLICT(session) DO UPDATE SET mode=excluded.mode'
      )
      .run(id.parse(session), mode)
  }
  summary(session: string) {
    const book = this.bound(session)
    const writingMode = this.writingMode(session)
    if (!book) return { token: this.changeToken(), writingMode }
    const row = this.db
      .prepare(
        `SELECT e.base+1 AS version,COALESCE(c.world,json_extract(e.payload,'$.project.world')) world,
         COALESCE(c.branch,json_extract(e.payload,'$.project.branch')) branch
         FROM entries e LEFT JOIN entry_catalog c ON c.request=e.request
         WHERE e.book=? AND e.status='accepted' ORDER BY e.base DESC LIMIT 1`
      )
      .get(book) as { version: number; world: string; branch: string } | undefined
    const count = this.db
      .prepare("SELECT COUNT(*) AS n FROM entries WHERE book=? AND status='pending'")
      .get(book)
    const title = this.shelfName(book)
    return {
      token: this.changeToken(),
      writingMode,
      book,
      pending: Number(count?.n),
      drafts: this.draftCount(book, row?.version ?? 0),
      ...(row ?? { version: 0, world: this.startingPoint(book)?.project.world, branch: '主线' }),
      ...(title && { world: title })
    }
  }
  nodeFocus(book: string, session?: string): (NodeFocus & { title: string }) | undefined {
    if (!session) return
    const row = this.db.prepare('SELECT ref FROM session_node WHERE book=? AND session=?').get(book, session)
    if (row) return JSON.parse(String(row.ref))
  }
  setNodeFocus(book: string, session: string, focus: NodeFocus | null) {
    this.tx(() => {
      if (this.bound(session) !== book) throw Error('会话未绑定本书')
      if (!focus) {
        this.db.prepare('DELETE FROM session_node WHERE session=?').run(session)
        return
      }
      const head = this.head(book)!
      const title = describeSelection(head, focus).selection.title
      this.db.prepare('DELETE FROM session_focus WHERE session=?').run(session)
      this.db
        .prepare('INSERT OR REPLACE INTO session_node(session,book,ref) VALUES(?,?,?)')
        .run(session, book, JSON.stringify({ ...focus, title }))
    })
  }
  focus(book: string, session?: string) {
    const fields = 'SELECT base,passage,actor,start,end FROM '
    const row =
      session === undefined
        ? this.db.prepare(fields + 'writing_focus WHERE book=?').get(book)
        : this.db.prepare(fields + 'session_focus WHERE book=? AND session=?').get(book, session)
    return row as
      | { base: number; passage: string; actor: string | null; start: number; end: number }
      | undefined
  }
  setFocus(
    book: string,
    target: { base: number; passage: string; actor?: string; start: number; end: number } | null,
    session?: string
  ) {
    return this.tx(() => {
      if (session !== undefined && this.bound(session) !== book) throw Error('会话未绑定本书')
      if (!target) {
        if (session !== undefined) this.db.prepare('DELETE FROM session_focus WHERE session=?').run(session)
        else this.db.prepare('DELETE FROM writing_focus WHERE book=?').run(book)
        return null
      }
      if (session) this.db.prepare('DELETE FROM session_node WHERE session=?').run(session)
      const { base, passage, actor, start, end } = target
      const head = this.head(book)
      const v = head?.project.passages.find((p) => p.id === passage)
      if (!head || base !== head.base + 1 || !v) throw Error('正史段落已失效，请重新选择')
      if (
        !Number.isSafeInteger(start) ||
        !Number.isSafeInteger(end) ||
        start < 0 ||
        end < start ||
        end > v.text.length
      )
        throw Error('选区超出段落范围')
      if (session !== undefined)
        this.db
          .prepare(
            'INSERT OR REPLACE INTO session_focus(session,book,base,passage,actor,start,end) VALUES(?,?,?,?,?,?,?)'
          )
          .run(session, book, base, passage, actor ?? null, start, end)
      else
        this.db
          .prepare(
            'INSERT OR REPLACE INTO writing_focus(book,base,passage,actor,start,end) VALUES(?,?,?,?,?,?)'
          )
          .run(book, base, passage, actor ?? null, start, end)
      return this.focus(book, session)
    })
  }
  private scriptIdentities(
    book: string,
    previous: ReturnType<Library['head']>,
    v: ReturnType<typeof evaluate>,
    commit: boolean
  ) {
    if (!previous?.project.beats?.length && !v.project.beats?.length) return
    const earlier = new Map(previous?.project.beats?.map((b) => [b.id, b]))
    const proposed = new Map(v.project.beats?.map((b) => [b.id, b]))
    if (
      earlier.size === proposed.size &&
      [...earlier].every(([id, b]) => proposed.get(id)?.version === b.version)
    )
      return
    const version = this.db.prepare(
      'SELECT fingerprint FROM script_versions WHERE book=? AND beat=? AND version=?'
    )
    const retired = this.db.prepare('SELECT 1 FROM script_retired WHERE book=? AND beat=? AND part=?')
    const record = this.db.prepare('INSERT OR IGNORE INTO script_versions VALUES(?,?,?,?)')
    const retire = this.db.prepare('INSERT OR IGNORE INTO script_retired VALUES(?,?,?)')
    // A library created before history support has no identity index. Only
    // on its first script change, recover this line's accepted versions in
    // the write transaction. Never touch a stored snapshot or a read path.
    if (previous && !this.db.prepare('SELECT 1 FROM script_versions WHERE book=?').get(book)) {
      const originals = this.db.prepare(`
        SELECT DISTINCT beat.value AS payload FROM entries e, json_each(e.payload,'$.project.beats') beat
        WHERE e.book=? AND e.status='accepted' ORDER BY e.base
      `)
      for (const row of originals.iterate(book)) {
        const b = JSON.parse(String(row.payload))
        record.run(book, id.parse(b.id), id.parse(b.version), digest(b))
      }
    }
    for (const id of new Set([...earlier.keys(), ...proposed.keys()])) {
      const a = earlier.get(id),
        b = proposed.get(id)
      if (a && a.version === b?.version) continue
      const parts = new Set(b ? idsOf(b) : [])
      if (b) {
        const prior = version.get(book, id, b.version)
        if (prior && prior.fingerprint !== digest(b)) throw Error('剧本旧版本号已用于其他内容 ' + id)
        for (const part of parts)
          if (retired.get(book, id, part)) throw Error('已删除的步骤或片段编号不能复用 ' + id + ' / ' + part)
      }
      if (!commit) continue
      for (const item of [a, b]) if (item) record.run(book, id, item.version, digest(item))
      if (a) for (const part of idsOf(a)) if (!parts.has(part)) retire.run(book, id, part)
    }
  }
  retainedQuotes(request: string): RetainedQuote[] {
    const row = this.db.prepare('SELECT payload FROM retained_quotes WHERE request=?').get(request)
    return row ? JSON.parse(String(row.payload)) : []
  }
  retainedCount(request: string) {
    return Number(
      this.db.prepare('SELECT count FROM retained_quotes WHERE request=?').get(request)?.count ?? 0
    )
  }
  quoteIssues(before: ReturnType<typeof evaluate> & { request: string }, after: ReturnType<typeof evaluate>) {
    const prior = this.retainedQuotes(before.request)
    return [...repeatedOutcome(before, after), ...retainedReview(before, after, prior, false).issues]
  }
  // Write only inside the author's acceptance (or fork) transaction. A
  // rejected or failed proposal must never create, retire or alter a trace.
  private checkQuotes(
    before: ReturnType<typeof evaluate> & { request: string },
    after: ReturnType<typeof evaluate>,
    request: string
  ) {
    const { issues, kept } = retainedReview(before, after, this.retainedQuotes(before.request), true)
    const conflict = repeatedOutcome(before, after)[0] ?? issues[0]
    if (conflict) throw Error(conflict.reason)
    if (kept.length)
      this.db
        .prepare('INSERT INTO retained_quotes(request,count,payload) VALUES(?,?,?)')
        .run(request, kept.length, JSON.stringify(kept))
  }
  propose(
    book: string,
    base: number,
    label: string,
    input: unknown,
    request: string = randomUUID(),
    // Legacy callers can supply a task objective as the label. UI titles
    // never set a requirement, and saved tasks use their immutable flag.
    { requireScene }: { requireScene: boolean } = { requireScene: requestedHistory(label) }
  ) {
    book = id.parse(book)
    request = id.parse(request)
    label = id.parse(label)
    const result = evaluate(input, this.registry)
    return this.tx(() => {
      const prior = this.db.prepare('SELECT request FROM entries WHERE request=?').get(request)
      if (prior) {
        const old = this.read(request)
        if (
          old.book !== book ||
          old.base !== base ||
          old.label !== label ||
          JSON.stringify(old.project) !== JSON.stringify(result.project)
        )
          throw Error('请求号冲突')
        return old
      }
      const last = this.head(book)
      if (base !== (last ? last.base + 1 : 0)) throw Error('版本已过期，请重新载入')
      verifyProductionVersions(last?.project, result.project)
      requireProjectChecks(result, this.registry)
      const cue = last && sceneCueIssues(last.project, result.project)[0]
      if (cue) throw Error(cue.beat + ' · ' + cue.reason)
      this.scriptIdentities(book, last, result, false)
      if (requireScene) {
        const issue = completeHistory(last?.project, result)
        if (issue) throw Error(issue)
      }
      if (result.project.beats?.some((b) => b.history)) {
        const issue = productionIssues(result)[0]
        if (issue) throw Error([issue.beat, issue.work, issue.unit, issue.reason].filter(Boolean).join(' · '))
      }
      if (last) {
        const conflict = this.quoteIssues(last, result)[0]
        if (conflict) throw Error(conflict.reason)
      }
      if (last) {
        for (const [key, pin] of Object.entries(last.project.extensions ?? {})) {
          if (result.project.extensions?.[key]?.version !== pin.version)
            throw Error('不能移除或更换已锁定的推演插件 ' + key)
        }
        const prev = new Map(last.project.passages.map((p) => [p.id, p]))
        for (const p of result.project.passages) {
          const before = prev.get(p.id)
          // The version authenticates the quoted text. Scene changes are
          // replayed and reviewed separately, even if no words changed.
          if (before && p.version === before.version && p.text !== before.text)
            throw Error('改稿必须更新段落版本 ' + p.id)
        }
      }
      this.db
        .prepare("INSERT INTO entries(request,book,base,label,payload,status) VALUES(?,?,?,?,?,'pending')")
        .run(request, book, base, label, JSON.stringify(result))
      const { world, branch, passages, works, entities } = result.project
      const { cut, authorCut } = publicationCounts(passages.length, works)
      this.db
        .prepare(
          'INSERT INTO entry_catalog(request,world,branch,time,cut,authorCut,events,entities) VALUES(?,?,?,?,?,?,?,?)'
        )
        .run(
          request,
          world,
          branch,
          result.through,
          cut,
          authorCut ?? null,
          result.events.length,
          entities?.length ?? 0
        )
      return this.read(request)
    })
  }
  feedback(request: string) {
    return this.db.prepare('SELECT note FROM review_notes WHERE request=?').get(request)?.note as
      | string
      | undefined
  }
  proposalRequirements(book: string, request: string) {
    const row = this.db
      .prepare(
        "SELECT json_extract(payload,'$.requireScene') needsScene, json_extract(payload,'$.checks') checks FROM creative_tasks WHERE book=? AND proposal=?"
      )
      .get(book, request)
    const checks: Check[] = row?.checks ? JSON.parse(String(row.checks)) : []
    return { checks, needsScene: !!row?.needsScene }
  }
  deliveryChecks(item: ReturnType<Library['read']>) {
    if (item.status !== 'pending') return []
    const { checks } = this.proposalRequirements(item.book, item.request)
    return [...checkResults(item, checks, this.registry), ...projectResults(item, this.registry)]
  }
  decide(request: string, approve: boolean, note?: string, confirmLocks = false) {
    return this.tx(() => {
      const row = this.read(request)
      const status = approve ? 'accepted' : 'rejected'
      if (row.status === status) return row
      if (row.status !== 'pending') throw Error('决定已生效')
      if (approve) {
        const head = this.head(row.book)
        if (row.base !== (head ? head.base + 1 : 0)) throw Error('版本已过期，请重新载入')
        const replay = evaluate(row.project, this.registry)
        requireProjectChecks(replay, this.registry)
        verifyProductionVersions(head?.project, replay.project)
        const cue = head && sceneCueIssues(head.project, replay.project)[0]
        if (cue) throw Error(cue.beat + ' · ' + cue.reason)
        const task = this.proposalRequirements(row.book, row.request)
        requireTaskChecks(replay, task.checks, this.registry)
        if (task.needsScene) {
          const gap = completeHistory(head?.project, replay)
          if (gap) throw Error(gap)
        }
        if (
          (['events', 'waiting', 'through', 'review'] as const).some(
            (k) => JSON.stringify(replay[k]) !== JSON.stringify(row[k])
          )
        )
          throw Error('推演结果变化，请重新提案')
        if (!confirmLocks && changedLocks(head?.project, replay.project).length)
          throw Error('请作者单独确认已锁定锚点的更改')
        if (!confirmLocks && changedGates(head?.project, replay.project).length)
          throw Error('请作者单独确认长期规则的变更')
        if (assessAnchors(replay).some((r) => r.blocked)) throw Error('违反已锁定的故事锚点，请先修订')
        if (responseProblems(replay).length) throw Error('人物回应的依据或行动未成立，请先复核')
        const issue = productionIssues(replay)[0]
        if (issue) throw Error([issue.beat, issue.work, issue.unit, issue.reason].filter(Boolean).join(' · '))
        if (head) this.checkQuotes(head, replay, request)
        if (replay.review.stale.length)
          throw Error('正文引用缺失或未成功的事件 ' + replay.review.stale.join('、'))
        this.scriptIdentities(row.book, head, replay, true)
        this.versions.approve(row, head, replay)
      }
      if (note?.trim())
        this.db.prepare('INSERT INTO review_notes(request,note) VALUES(?,?)').run(request, note.trim())
      this.db.prepare('UPDATE entries SET status=? WHERE request=?').run(status, request)
      return this.read(request)
    })
  }
}
