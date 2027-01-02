import { firstAtOrAfter } from '../engine/evidenceIndex.js';
import { digest } from '../project/digest.js';
import { beatsBySource, eventChanges } from '../project/evidence.js';
import { stepSource, stepsOf } from '../project/history.js';
import { assignmentEndpoint, assignmentSubject, stateAt, stateSeries } from '../project/state.js';
const person = (id) => 'character:' + id;
const clip = (s, n = 110) => (s.length > n ? s.slice(0, n) + '…' : s);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Author-only evidence. A previous holder can be off stage, an actor can
// have multiple roles, and a delivered belief never proves a physical change.
function index(v, definitions = v) {
    const endpoints = new Map();
    const evidence = eventChanges(v, v.through, endpoints);
    // Evaluate both histories with the same dossier definitions. Registering
    // a display field on an existing fact does not rewrite any scene.
    const bindings = new Map(definitions.project.stateBindings?.map((b) => [b.key, b.ref]));
    const series = stateSeries({ ...v, project: definitions.project });
    const entities = new Map(v.project.entities?.map((e) => [e.kind + ':' + e.id, e]));
    const beats = beatsBySource(v.project);
    const events = new Map(v.events.filter((e) => e.at <= v.through).map((e) => [e.id, e]));
    const editable = new Set(v.project.actions.map((a) => a.id));
    function references(d) {
        if (d.kind === 'relation')
            return endpoints.get(d) ?? [];
        if (d.kind === 'occupation')
            return [person(d.key)];
        if (d.kind !== 'fact')
            return [d.actor, d.person].flatMap((s) => (s ? [person(s)] : []));
        const subject = assignmentSubject(d.key);
        if (subject) {
            const parties = [d.before, d.after].flatMap((value) => {
                const ref = assignmentEndpoint(d.key, value);
                return ref && entities.has(ref) ? [ref] : [];
            });
            return [subject, ...parties];
        }
        const bound = bindings.get(d.key);
        return bound ? [bound] : [];
    }
    function result(e) {
        const changes = (evidence.get(e.id)?.changes ?? []).map((d) => ({
            ...d,
            refs: [...new Set(references(d))]
        }));
        const deliveries = e.messages.flatMap((m) => {
            const at = e.at + (m.delay ?? 0);
            return at <= v.through ? [{ at, ref: person(m.to), via: m.via }] : [];
        });
        return { event: e.id, at: e.at, status: e.status, actor: e.actor, changes, deliveries };
    }
    // A link can cite a fact before a book has any dossier bindings, or
    // cite an item owned by another participant. Keep this evidence local
    // to that step. Never attach it to the participant's dossier.
    let changesByKey;
    function linked(key, at) {
        if (!changesByKey) {
            changesByKey = new Map();
            for (const [source, event] of evidence)
                for (const d of event.changes) {
                    if (d.kind !== 'fact' || d.after === undefined)
                        continue;
                    const list = changesByKey.get(d.key) ?? [];
                    list.push({ at: d.at, value: d.after, source });
                    changesByKey.set(d.key, list);
                }
        }
        const rows = changesByKey.get(key);
        const point = rows?.[firstAtOrAfter(rows, at) - 1];
        return point
            ? { key, linked: true, value: point.value, from: point.at, source: point.source }
            : { key, linked: true, unknown: true };
    }
    function prior(ref, at) {
        const rows = series.get(ref);
        return rows ? stateAt(rows, at - 1) : [];
    }
    return { events, beats, entities, editable, prior, result, linked };
}
// Preserve the actual scene-to-event mapping independently of participant
// rows. Shared events have one result, even when several scenes use it.
function sources(beats) {
    if (beats.length === 1)
        return { beat: beats[0].id };
    if (beats.length)
        return { beats: beats.map((b) => b.id) };
    return {};
}
// An unbound fact has one event result. Its explicit links are valid only
// in the citing scenes, never in other scenes sharing the same event.
// Keep these separate from actual ownership, movement and dossier bindings.
function ledger(event, beats, changes, previous = false) {
    const base = { event, ...sources(beats) };
    const rows = [];
    const unbound = new Map();
    for (const d of changes) {
        for (const ref of d.refs.length ? d.refs : [undefined]) {
            const row = {
                ...base,
                at: d.at,
                ref,
                ...(previous ? { role: '原结果已撤销或改变', previous: d } : { role: '实际变化', result: d })
            };
            rows.push(row);
            if (!ref && d.kind === 'fact')
                unbound.set(d.key, row);
        }
    }
    if (!unbound.size)
        return rows;
    for (const b of beats) {
        for (const step of stepsOf(b)) {
            if (stepSource(b, step) !== 'event:' + event)
                continue;
            for (const { ref, keys } of step.links ?? []) {
                for (const key of keys ?? []) {
                    const row = unbound.get(key);
                    if (!row)
                        continue;
                    const links = (row.linkedIn ??= new Map());
                    const scenes = links.get(ref) ?? new Set();
                    scenes.add(b.id);
                    links.set(ref, scenes);
                }
            }
        }
    }
    // Show the person on the unfiltered ledger too when every scene agrees.
    for (const row of unbound.values()) {
        if (row.linkedIn?.size !== 1)
            continue;
        const [[ref, scenes]] = row.linkedIn;
        if (scenes.size !== beats.length)
            continue;
        row.ref = ref;
        row.linked = true;
        delete row.linkedIn;
    }
    return rows;
}
const assignmentRoles = new Map([
    ['交接物', (f, ref) => f.key.startsWith('持有/') && assignmentSubject(f.key) === ref],
    ['持有人', (f) => f.key.startsWith('持有/')],
    ['原持有人', (f, ref) => f.key.startsWith('持有/') && assignmentEndpoint(f.key, f.before) === ref],
    ['新持有人', (f, ref) => f.key.startsWith('持有/') && assignmentEndpoint(f.key, f.after) === ref],
    ['移动者', (f, ref) => f.key.startsWith('位置/') && assignmentSubject(f.key) === ref],
    ['出发地', (f, ref) => f.key.startsWith('位置/') && assignmentEndpoint(f.key, f.before) === ref],
    ['目的地', (f, ref) => f.key.startsWith('位置/') && assignmentEndpoint(f.key, f.after) === ref]
]);
// Links may use a field or an alias as their role. The documented injury
// role only asks about 伤势. No role infers a value or changes a fact.
function missingFor(ref, hint, state, byKey, effects) {
    const matches = assignmentRoles.get(hint.role);
    if (hint.keys)
        return hint.keys.filter((key) => {
            const fact = byKey.get(key);
            if (!fact)
                return true;
            if (!assignmentSubject(key))
                return false;
            return !fact.refs.includes(ref) || (!!matches && !matches(fact, ref));
        });
    if (!hint.direct)
        return effects ? [] : [undefined];
    const lookup = (label) => state.find((s) => s.field === label || s.aliases?.includes(label));
    const named = lookup(hint.role) ?? (hint.role === '伤者' ? lookup('伤势') : undefined);
    if (named)
        return byKey.has(named.key) ? [] : [named.key];
    if (hint.role === '伤者')
        return [undefined];
    if (matches)
        return effects?.some((f) => matches(f, ref)) ? [] : [undefined];
    if (!effects)
        return [undefined];
    // Without a key, a partial match across several independent attributes
    // warrants one soft question, not a demand to change every field.
    const fields = state.filter((s) => !assignmentSubject(s.key));
    if (fields.length)
        return fields.every((s) => byKey.has(s.key)) ? [] : [undefined];
    // Ownership is a direct effect on the item. A transfer or move alone
    // cannot settle an unspecified consequence for a linked person or place.
    if (ref.startsWith('object:') && byKey.has('持有/' + ref.slice(7)))
        return [];
    return [undefined];
}
function gapReason(hint, key, byKey, affected) {
    if (key) {
        if (byKey.has(key))
            return '交接或位移与指定对象或方向不符';
        return hint.keys ? '本事件未改变指定事实' : '本事件未改变关联字段，请核对实际后果';
    }
    if (affected)
        return '已有其他变化，请核对本步骤的作用。有明确依据可用 links.keys 指定事实';
    return hint.direct ? '关联对象未找到对应事实变化' : '动作未关联到事实变化';
}
function participants(b, e) {
    const people = new Map();
    function add(ref, h) {
        const hints = people.get(ref) ?? [];
        hints.push(h);
        people.set(ref, hints);
    }
    if (b.place)
        add(b.place, { role: '场地' });
    if (b.sources.length === 1) {
        for (const link of b.cast ?? [])
            add(link.ref, { role: link.role });
        if (b.history?.kind === 'scene')
            for (const id of b.history.present ?? [])
                add(person(id), { role: '在场' });
    }
    for (const s of stepsOf(b)) {
        if (stepSource(b, s) !== 'event:' + e.id)
            continue;
        const cue = { step: s.id, text: s.text };
        if (s.actor)
            add(person(s.actor), { ...cue, role: s.kind === 'dialogue' ? '发言' : '动作' });
        for (const r of s.links ?? [])
            add(r.ref, { ...cue, role: r.role, keys: r.keys, direct: true });
    }
    return people;
}
// Always compare to the accepted baseline, including edited/removed events,
// changed evidence on an unchanged ID and delayed deliveries from old events.
export function consequences(before, after, scope, notes) {
    if (!after.project.beats?.length &&
        !before.project.beats?.length &&
        !after.project.stateBindings?.length &&
        !before.project.stateBindings?.length &&
        !after.events.length &&
        !before.events.length)
        return [];
    const old = index(before, after), now = index(after);
    const noted = new Map(notes?.map((n) => [n.id, n.reason]));
    const rows = [];
    const ids = new Set([...now.events.keys(), ...old.events.keys()]);
    const stamps = new Map();
    for (const id of ids) {
        const prior = old.events.get(id), e = now.events.get(id);
        const previous = prior && old.result(prior), result = e && now.result(e);
        const changed = !same(prior, e) || !same(previous, result);
        const priorBeats = new Map(old.beats.get(id)?.map((b) => [b.id, b]));
        const beats = now.beats.get(id) ?? [];
        const active = new Set(beats.map((b) => b.id));
        const at = e?.at ?? prior.at;
        const base = { event: id, at };
        let affected = changed;
        for (const b of priorBeats.values())
            if (!active.has(b.id)) {
                rows.push({ ...base, beat: b.id, role: '场次已移除或改挂' });
                affected = true;
            }
        if (previous && changed) {
            const original = { ...base, ...sources([...priorBeats.values()]) };
            const retained = new Set(result?.changes.map((row) => JSON.stringify(row)));
            const delivered = new Set(result?.deliveries.map((row) => JSON.stringify(row)));
            const revoked = previous.changes.filter((d) => !retained.has(JSON.stringify(d)));
            for (const row of ledger(id, [...priorBeats.values()], revoked, true))
                rows.push(row);
            for (const m of previous.deliveries)
                if (!delivered.has(JSON.stringify(m)))
                    rows.push({ ...original, ...m, role: '原送达已撤销或改变' });
        }
        if (!e || !result)
            continue;
        const facts = result.changes.filter((d) => d.kind === 'fact');
        const effectKeys = facts.map((f) => f.key);
        const byKey = new Map(facts.map((f) => [f.key, f]));
        const affectedRefs = new Map();
        for (const fact of facts)
            for (const ref of fact.refs) {
                const effects = affectedRefs.get(ref) ?? [];
                effects.push(fact);
                affectedRefs.set(ref, effects);
            }
        let eventStamp, keyedStamp;
        const actor = e.actor && person(e.actor);
        const represented = new Set();
        for (const b of beats) {
            const origin = priorBeats.get(b.id);
            const edited = changed || !same(origin, b);
            // A new sound or environment step can cite a previously accepted
            // event without adding any participant rows.
            if (edited)
                affected = true;
            const people = participants(b, e);
            for (const [ref, hints] of people) {
                const bound = now.prior(ref, e.at);
                let state = bound;
                const oldState = prior ? old.prior(ref, prior.at) : [];
                for (const hint of hints) {
                    for (const key of hint.keys ?? []) {
                        if (state.some((s) => s.key === key))
                            continue;
                        if (state === bound)
                            state = [...bound];
                        state.push(now.linked(key, e.at));
                        if (prior)
                            oldState.push(old.linked(key, prior.at));
                    }
                }
                const activeStep = hints.find((h) => h.step);
                const dependency = !!(origin && prior && (activeStep || (b.place === ref && origin.place === ref))) &&
                    !same(oldState, state);
                if (!edited && !dependency)
                    continue;
                affected = true;
                const entity = now.entities.get(ref);
                const common = { ...base, beat: b.id, ref, name: entity?.name };
                const direct = hints.filter((h) => h.direct);
                const action = hints.find((h) => !h.direct && h.role === '动作' && h.step);
                // An actor can merely watch or react. Preserve the evidence and an
                // optional review ID without making each gesture a pending outcome.
                const review = !edited
                    ? []
                    : direct.length
                        ? direct
                        : action && e.actor && ref !== person(e.actor) && (state.length || entity?.profile)
                            ? [action]
                            : [];
                const cues = new Set();
                for (const h of review) {
                    const missing = missingFor(ref, h, bound, byKey, affectedRefs.get(ref));
                    for (const key of missing) {
                        const context = state === bound ? bound : state.filter((s) => !('linked' in s) || s.key === key);
                        const reason = gapReason(h, key, byKey, affectedRefs.has(ref));
                        let sceneStamp = stamps.get(b);
                        if (!sceneStamp) {
                            sceneStamp = digest([b.id, b.sources, b.place, b.history]);
                            stamps.set(b, sceneStamp);
                        }
                        // An explicit key has its own prior state and effect. Preserve
                        // the full context for reading and for ambiguous, keyless cues.
                        const identity = (stamp, fields) => digest([
                            'consequence-v1',
                            scope,
                            sceneStamp,
                            stamp,
                            ref,
                            h.step,
                            // Preserve IDs for pre-existing keyless links on unchanged
                            // evidence, even if we can now display their bound field.
                            h.keys ? key : undefined,
                            fields,
                            entity?.profile
                        ]).slice(0, 24);
                        const original = () => identity((eventStamp ??= digest([e, result])), context);
                        let token, reviewed;
                        if (h.keys && key) {
                            keyedStamp ??= digest({ ...e, sets: undefined });
                            token = identity(digest([keyedStamp, e.sets[key], byKey.get(key)]), context.filter((s) => s.key === key));
                            // A stored pre-upgrade judgment is reusable only when the
                            // original (broader) evidence also matches exactly.
                            reviewed = noted.get(token) ?? (noted.size ? noted.get(original()) : undefined);
                        }
                        else {
                            token = original();
                            reviewed = noted.get(token);
                        }
                        cues.add(h.step);
                        rows.push({
                            ...common,
                            id: token,
                            role: h.role,
                            ...(!h.direct && { optional: true }),
                            step: h.step,
                            key,
                            reason,
                            text: clip(h.text ?? ''),
                            before: context,
                            reviewed,
                            outcome: e.status,
                            ...(!bound.length &&
                                entity?.profile && {
                                staticNotes: Object.fromEntries(Object.entries(entity.profile)
                                    .filter(([, value]) => value !== '待定')
                                    .slice(0, 6)
                                    .map(([label, value]) => [label, typeof value === 'string' ? clip(value, 64) : value]))
                            }),
                            effectKeys,
                            ...(now.editable.has(id) && { source: 'action:' + id })
                        });
                    }
                }
                if (dependency) {
                    const changedKeys = state.filter((s, i) => !same(s, oldState[i]));
                    const keys = new Set(changedKeys.map((s) => s.key));
                    const step = hints.find((h) => h.keys?.some((key) => keys.has(key))) ?? activeStep;
                    rows.push({
                        ...common,
                        role: '前置状态已改变',
                        step: step?.step,
                        text: clip(step?.text ?? ''),
                        before: changedKeys,
                        previousState: oldState.filter((s) => keys.has(s.key))
                    });
                }
                for (const h of hints) {
                    if (h.step && cues.has(h.step) && h.direct)
                        continue;
                    rows.push({ ...common, role: h.role, step: h.step, text: h.text && clip(h.text) });
                }
                if (ref === actor)
                    represented.add(b);
            }
        }
        if (!affected)
            continue;
        const event = { ...base, ...sources(beats) };
        if (actor && (!beats.length || represented.size < beats.length)) {
            const missing = beats.filter((b) => !represented.has(b));
            rows.push({ ...base, ...sources(missing), ref: actor, role: '行动者' });
        }
        for (const row of ledger(id, beats, result.changes))
            rows.push(row);
        for (const m of result.deliveries)
            rows.push({ ...event, ...m, role: '消息送达' });
    }
    return rows;
}
// Persist only evidence that still exists in the new candidate. A legacy
// keyed ID included other fields, so validate it against the saved draft
// before checking its new, narrower ID against the edited draft.
export function reviewCheckpoint(head, view, scope, inherited, updates, previous) {
    const ids = new Set(consequences(head, view, scope).flatMap((r) => r.id ?? []));
    const kept = new Map(inherited?.filter((n) => ids.has(n.id)).map((n) => [n.id, n]));
    if (previous && inherited && kept.size < Math.min(ids.size, inherited.length)) {
        const unmatched = inherited.filter((n) => !kept.has(n.id));
        for (const { id, reviewed: reason } of consequences(head, previous(), scope, unmatched)) {
            if (id && reason && ids.has(id) && !kept.has(id))
                kept.set(id, { id, reason });
        }
    }
    for (const n of updates ?? []) {
        if (!ids.has(n.id))
            throw Error('剧情核对项已变化。若同时改稿，请先去掉 checkpoint.reviewed 保存改动，再用最新 draft 调用 world_read({draft,consequences:true})，按新编号用 changes:[] 记录理由。');
        kept.set(n.id, n);
    }
    return [...kept.values()];
}
const open = (r) => !!r.id && !r.reviewed && !r.optional;
const unlinkedAction = (r) => r.optional && !r.reviewed;
const downstream = (r) => !!r.previousState;
// Retain every scene for drill-down, but report a changed interval once.
function intervals(rows) {
    const groups = new Map();
    for (const r of rows) {
        if (!downstream(r))
            continue;
        const key = JSON.stringify([r.ref, r.previousState, r.before]);
        const g = groups.get(key);
        if (g) {
            g.last = Math.max(g.last, r.at);
            g.scenes++;
        }
        else
            groups.set(key, { ...r, scenes: 1, last: r.at });
    }
    return [...groups.values()].map(({ scenes, last, ...r }) => ({
        ...r,
        ...(scenes > 1 && { reason: r.role + ' · T' + r.at + '–T' + last + ' 共 ' + scenes + ' 处' })
    }));
}
function sampleValue(field) {
    if (!('value' in field))
        return null;
    return typeof field.value === 'string' ? clip(field.value, 64) : field.value;
}
function sample(r, readOnly, protectedThrough) {
    const { id, beat, event, at, step, ref, name, key, text, before, previousState } = r;
    const field = key ? before?.find((b) => b.key === key) : before?.length === 1 ? before[0] : undefined;
    const editable = !readOnly && r.source && at > protectedThrough && r.outcome !== 'expired';
    return {
        id,
        beat,
        event,
        at,
        step,
        ref,
        name,
        role: r.role,
        key,
        text,
        reason: r.reason ?? r.role,
        ...(r.effectKeys?.length && { recorded: r.effectKeys.slice(0, 3) }),
        ...(previousState?.length === 1 && { previousValue: sampleValue(previousState[0]) }),
        ...(field && {
            prior: { key: field.key, value: sampleValue(field), from: 'from' in field ? field.from : undefined }
        }),
        ...(editable && {
            target: { op: 'event.patch', event },
            field: r.outcome === 'failed' ? 'failureSets' : 'sets'
        })
    };
}
// Author panels receive only the checks and their supporting excerpts.
// Keep the full fact and delivery ledger behind the paged author tool.
export function reviewItems(rows, reviewed) {
    return rows
        .filter((r) => (reviewed ? !!r.reviewed : open(r) || downstream(r)))
        .map((r) => ({ ...sample(r, true, -1), reviewed: r.reviewed }));
}
export function consequenceSummary(rows, draft, readOnly = false, protectedThrough = -1) {
    if (!rows.length)
        return;
    const pending = rows.filter(open);
    const actions = rows.filter(unlinkedAction).length;
    const reviewed = rows.filter((r) => r.reviewed).length;
    const changed = intervals(rows);
    const count = new Set(rows.flatMap((r) => (r.ref ? [r.ref] : []))).size;
    return {
        entities: count,
        pending: pending.length,
        ...(actions && {
            unlinkedActions: actions,
            actionHint: '未关联动作可在详情核对。仅旁观或短暂反应无需记录理由。'
        }),
        ...(reviewed && { reviewed, reviewedRead: { draft, consequences: true, reviewed: true } }),
        dependencies: changed.length,
        ...(pending.length || changed.length
            ? {
                samples: [...pending, ...changed].slice(0, 3).map((r) => sample(r, readOnly, protectedThrough)),
                next: readOnly
                    ? '只读。核对原句与实际结果，待作者决定。'
                    : pending.length
                        ? '仅提示。确认漏记才补原行动。表演、传闻或延续原状不写成新变化。确认无变化可用最新 draft、changes:[] 和 checkpoint:{reviewed:[{id,reason}]} 批量记理由。'
                        : '请对照前置状态变化复查后续场次。'
            }
            : {}),
        read: { draft, consequences: true }
    };
}
function bounded(row) {
    if (JSON.stringify(row).length <= 3000)
        return row;
    const short = (value) => (typeof value === 'string' ? clip(value, 120) : value);
    const facts = (state) => {
        const excerpt = state?.slice(0, 3);
        if (excerpt && row.key && !excerpt.some((s) => s.key === row.key)) {
            const target = state?.find((s) => s.key === row.key);
            if (target)
                excerpt[2] = target;
        }
        return excerpt?.map((b) => ({
            key: b.key,
            ...('linked' in b ? { linked: true } : { field: b.field }),
            ...('value' in b ? { value: short(b.value), source: b.source, from: b.from } : { unknown: true })
        }));
    };
    const delta = (d) => d && { ...d, before: short(d.before), after: short(d.after) };
    return {
        ...row,
        beats: row.beats?.slice(0, 3),
        before: facts(row.before),
        previousState: facts(row.previousState),
        result: delta(row.result),
        previous: delta(row.previous),
        effectKeys: row.effectKeys?.slice(0, 4),
        staticNotes: row.staticNotes && Object.fromEntries(Object.entries(row.staticNotes).slice(0, 3)),
        shortened: true,
        more: '用 refs 和 at 查实体或原事件。'
    };
}
export function consequencePage(rows, filter, offset, limit, readOnly = false) {
    const selected = [];
    for (const r of rows) {
        if (filter.reviewed && !r.reviewed)
            continue;
        if (filter.event && r.event !== filter.event)
            continue;
        if (filter.beat && r.beat !== filter.beat && !r.beats?.includes(filter.beat))
            continue;
        if (!r.linkedIn) {
            if (!filter.refs || (r.ref && filter.refs.includes(r.ref)))
                selected.push(r);
            continue;
        }
        const { linkedIn, ...row } = r;
        if (!filter.refs)
            selected.push(row);
        else
            for (const [ref, scenes] of linkedIn) {
                if (!filter.refs.includes(ref) || (filter.beat && !scenes.has(filter.beat)))
                    continue;
                const ids = [...scenes];
                selected.push({
                    ...row,
                    ref,
                    linked: true,
                    beat: ids.length === 1 ? ids[0] : undefined,
                    beats: ids.length > 1 ? ids : undefined
                });
            }
    }
    const pending = selected.filter(open);
    const actions = selected.filter(unlinkedAction);
    const ordered = [
        ...pending,
        ...selected.filter(downstream),
        ...actions,
        ...selected.filter((r) => !open(r) && !downstream(r) && !unlinkedAction(r))
    ];
    const items = [];
    // Retain a cursor into the complete set. Long original values remain
    // accessible via refs, rather than being repeated on every scene step.
    let budget = 12000;
    for (const row of ordered.slice(offset, offset + limit)) {
        const item = bounded(filter.beat && row.beats ? { ...row, beat: filter.beat, beats: undefined } : row);
        const size = JSON.stringify(item).length;
        if (items.length && size > budget)
            break;
        items.push(item);
        budget -= size;
    }
    const nextOffset = offset + items.length < ordered.length ? offset + items.length : null;
    return {
        total: selected.length,
        pending: pending.length,
        ...(actions.length && { unlinkedActions: actions.length }),
        items,
        nextOffset,
        next: readOnly
            ? '只读。按 event 对照实际变化。before 是事件前状态。'
            : '按 event 对照实际变化。before 是事件前状态，staticNotes 仅为静态摘录。确认漏记且可修订时才用 event.patch 的 sets 按键补效果，失败用 failureSets。延续原状可用 checkpoint.reviewed 记判断，不能替代验收。optional 动作无需逐条填写。'
    };
}
