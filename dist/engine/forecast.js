import { advance } from './advance.js';
import { plan } from './planner.js';
import { tick } from './model.js';
/** Author-only counterfactual. Stop at the first event round, delayed delivery
 * or unmet goal deadline. Never return cursor input or write world history. */
export function forecast(world, from, until, budget = 5000) {
    if (tick(until) <= tick(from))
        throw Error('Forecast must look ahead');
    const current = advance(world, from, { budget });
    if (current.paused)
        throw Error('Forecast baseline exceeds budget');
    const receipts = current.events.flatMap((event) => event.messages.flatMap((m) => {
        const at = event.at + (m.delay ?? 0);
        return at > from && at <= until ? [{ at, source: event.id, to: m.to, via: m.via }] : [];
    }));
    const deadlines = (world.goals ?? []).filter((g) => !g.paused &&
        g.until >= from &&
        g.until < until &&
        plan(world, current.events, g, g.until + 1).state === 'expired');
    let cap = until;
    for (const receipt of receipts)
        cap = Math.min(cap, receipt.at);
    for (const goal of deadlines)
        cap = Math.min(cap, goal.until + 1);
    const future = advance(world, cap, { from: current, budget, stopAtEvent: true });
    const events = future.events.slice(current.events.length);
    if (future.paused && !events.length)
        throw Error('Forecast exceeds budget');
    const deliveries = receipts.filter((r) => r.at === future.through);
    const expired = deadlines.filter((g) => g.until + 1 === future.through).map((g) => g.id);
    const found = !!(events.length || deliveries.length || expired.length);
    return {
        from,
        until,
        at: found ? future.through : null,
        advance: found ? future.through - from : 0,
        events,
        deliveries,
        expired
    };
}
