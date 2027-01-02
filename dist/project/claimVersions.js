import { firstAtOrAfter } from '../engine/evidenceIndex.js';
import { alternativeLimit, claimGroups, claimLinks, visitProjectRefs } from './claims.js';
import { digest } from './digest.js';
// A pair of witnesses may cite one another. Collapse strongly connected
// components, then hash dependencies before their readers. Both passes are
// iterative so a long chain of citations does not exhaust the JS call stack.
function linkedVersions(graph) {
    const parents = new Map();
    const order = [];
    const seen = new Set();
    for (const root of graph.keys()) {
        if (seen.has(root))
            continue;
        seen.add(root);
        const stack = [{ id: root, next: 0 }];
        while (stack.length) {
            const frame = stack[stack.length - 1];
            const child = graph.get(frame.id).links[frame.next++];
            if (child === undefined) {
                order.push(frame.id);
                stack.pop();
                continue;
            }
            const incoming = parents.get(child) ?? [];
            incoming.push(frame.id);
            parents.set(child, incoming);
            if (seen.has(child))
                continue;
            seen.add(child);
            stack.push({ id: child, next: 0 });
        }
    }
    const components = [];
    for (const root of order.reverse()) {
        if (!seen.delete(root))
            continue;
        const group = [root];
        for (const id of group)
            for (const parent of parents.get(id) ?? [])
                if (seen.delete(parent))
                    group.push(parent);
        components.push(group);
    }
    const hashes = new Map();
    for (const group of components.reverse()) {
        const node = graph.get(group[0]);
        const hash = !node.links.length
            ? node.hash
            : digest(group.sort().map((id) => {
                const { hash, links } = graph.get(id);
                // Intra-component references are already present in each claim.
                return [hash, links.map((dep) => hashes.get(dep))];
            }));
        for (const id of group)
            hashes.set(id, hash);
    }
    return hashes;
}
// Hash every opposing answer, including those beyond the preview. Prefix
// and suffix hashes exclude the witness's own answer without all-pairs work.
function hiddenAlternatives(claims, versions) {
    const extra = new Map();
    for (const { total, answers } of claimGroups(claims).groups.values()) {
        if (total <= alternativeLimit + 1 || answers.size < 2)
            continue;
        const buckets = [...answers.values()];
        const hashes = buckets.map((ids) => digest(ids.map((id) => versions.get(id))));
        const suffix = [];
        for (let i = hashes.length - 1; i >= 0; i--)
            suffix[i] = digest([hashes[i], suffix[i + 1]]);
        let prefix;
        for (let i = 0; i < buckets.length; i++) {
            const ids = buckets[i];
            if (total - ids.length > alternativeLimit) {
                const hash = digest([prefix, suffix[i + 1]]);
                for (const id of ids)
                    extra.set(id, hash);
            }
            prefix = digest([prefix, hashes[i]]);
        }
    }
    return extra;
}
export function claimVersions(view, reports, pins) {
    const objects = new Map();
    visitProjectRefs(view.project, (ref, item) => objects.set(ref, item));
    const facts = new Map();
    for (const event of view.events) {
        objects.set('event:' + event.id, event);
        for (const [key, value] of Object.entries(event.sets)) {
            const ref = 'fact:' + key;
            const rows = facts.get(ref) ?? [];
            rows.push({ at: event.at, hash: digest([rows.at(-1)?.hash, event.id, event.at, value]) });
            facts.set(ref, rows);
        }
    }
    const fingerprints = new Map();
    function leaf(ref, at) {
        if (!fingerprints.has(ref))
            fingerprints.set(ref, digest([ref, objects.get(ref), null]));
        const hash = fingerprints.get(ref);
        const rows = facts.get(ref);
        if (!rows)
            return hash;
        const end = at === undefined ? rows.length : firstAtOrAfter(rows, at + 1);
        return end ? digest([hash, rows[end - 1].hash]) : hash;
    }
    const claims = view.project.claims ?? [];
    const byId = new Map(reports.map((r) => [r.id, r]));
    const graph = new Map();
    for (const c of claims) {
        const links = [];
        const evidence = [];
        for (const { ref } of claimLinks(c)) {
            if (ref.startsWith('claim:'))
                links.push(ref.slice(6));
            else
                evidence.push(leaf(ref, c.at));
        }
        const content = ['claim:' + c.id, c, pins(c)];
        if (evidence.length || c.test)
            content.push(evidence, byId.get(c.id)?.result);
        graph.set(c.id, { hash: digest(content), links });
    }
    const versions = linkedVersions(graph);
    const extra = reports.some((r) => r.alternativeCount)
        ? hiddenAlternatives(claims.filter((c) => byId.has(c.id)), versions)
        : undefined;
    return (c, report) => {
        const linked = claimLinks(c).map(({ ref }) => ref.startsWith('claim:') ? versions.get(ref.slice(6)) : leaf(ref, c.at));
        for (const id of report.alternatives)
            linked.push(versions.get(id));
        if (report.alternativeCount)
            linked.push(extra?.get(c.id));
        return digest([c, report, linked, pins(c)]);
    };
}
