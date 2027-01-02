export function simulate(world, until) {
    if (!Number.isSafeInteger(until) || until < 1 || until > world.days)
        throw Error('Invalid day');
    const ids = new Set(world.actions.map(a => a.id));
    if (ids.size !== world.actions.length || ids.has(''))
        throw Error('Invalid action identity');
    for (const a of world.actions) {
        if (!Number.isSafeInteger(a.day) || a.day < 1 || a.day > world.days)
            throw Error('Invalid action day');
        for (const id of a.requires) {
            if (!ids.has(id))
                throw Error('Unknown reference ' + id);
        }
    }
    for (const clue of world.clues) {
        if (![clue.seed, clue.evidence, clue.payoff].every(id => ids.has(id)))
            throw Error('Unknown clue reference');
    }
    const done = new Set();
    const beats = [];
    // Resolve simultaneous morning actions before evening consequences.
    for (let day = 1; day <= until; day++) {
        for (const phase of [0, 1]) {
            const ready = world.actions.filter(a => (a.phase ?? 0) === phase && a.day <= day && !done.has(a.id) &&
                (!a.when || world.conditions.includes(a.when)) && a.requires.every(id => done.has(id)));
            for (const a of ready) {
                beats.push({ ...a, at: day });
                done.add(a.id);
            }
        }
    }
    return beats;
}
export function project(world, day, viewer) {
    const visible = simulate(world, day).filter(b => viewer === null || b.witnesses.includes(viewer));
    const ids = new Set(visible.map(b => b.id));
    const events = visible.map(({ id, title, detail, track, at, relation, requires }) => ({ id, title, detail, track, at, relation, causes: requires.filter(c => ids.has(c)) }));
    const clues = world.clues.filter(c => ids.has(c.seed)).map(c => ({
        title: c.title,
        state: ids.has(c.payoff) ? '已回收' : ids.has(c.evidence) ? '可回收' : day >= c.due ? '待跟进' : '已埋设',
        anchors: [c.seed, c.evidence, c.payoff].filter(id => ids.has(id))
    }));
    return { day, events, clues };
}
