import { unitSources } from './script.js';
// Keep this independent of the current style and later events. The saved result
// records its own style version. A new style never rewrites or invalidates old pages.
export function material(work, unit, index, through) {
    const { beats, events, anchor, at, reports, facets } = unitSources(unit, index);
    if ((unit.tellingAt ?? at) > through)
        throw Error('这场戏的时刻尚未到达');
    const { result: _, version: planVersion, id, ...plan } = unit;
    const basis = {
        work: work.id,
        module: work.module,
        moduleVersion: work.moduleVersion,
        unit: id,
        planVersion,
        plan,
        beats,
        events: events.map((e) => ({
            id: e.id,
            at: e.at,
            actor: e.actor,
            status: e.status,
            issues: e.issues,
            causes: e.causes,
            informedBy: e.informedBy,
            sets: e.sets,
            changes: index.evidence.get(e.id)?.changes.filter((d) => d.at <= at)
        })),
        reports
    };
    return { anchor, at, reports, basis, facets };
}
export function visibleScene(p, work, u, source) {
    const { at, reports } = source;
    const pov = p.entities?.find((e) => e.kind === 'character' && e.id === u.pov)?.name;
    if (u.pov && !pov)
        throw Error('请登记视角人物档案');
    const style = work.style;
    const voice = style?.voices?.find((v) => v.actor === u.pov)?.voice;
    // Whitelist before cloning, formatting or limiting. Do not fall back to the
    // beat text, scene title, world facts, private goals, prior draft or raw message.
    const scene = {
        at,
        pov,
        ...(!pov && u.view && { view: u.view }),
        entry: u.entry,
        visible: [...source.facets.map((f) => f.facet.text), ...(u.show ?? [])],
        ...(u.show?.length && { prompts: u.show.map((_, i) => source.facets.length + i) }),
        ...(source.facets.length && {
            perceptions: source.facets.map(({ at, facet }, index) => ({
                index,
                at,
                ...(facet.via && { via: facet.via }),
                ...(facet.verbatim && { verbatim: true }),
                ...(u.pov && facet.viewer === u.pov && facet.spokenBy && { spokenBy: facet.spokenBy }),
                ...(facet.pace && { pace: facet.pace }),
                ...(facet.transition && { transition: facet.transition })
            }))
        }),
        ...(u.tellingAt !== undefined && { tellingAt: u.tellingAt }),
        reports,
        goal: u.goal,
        stop: u.stop,
        direction: u.direction,
        ...(u.spec && { spec: u.spec }),
        ...(style && {
            style: { guide: style.guide, examples: style.examples?.slice(0, 2), avoid: style.avoid, voice }
        })
    };
    return structuredClone(scene);
}
