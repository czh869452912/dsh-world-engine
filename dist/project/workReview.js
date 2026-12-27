import { matchesPages } from './script.js';
import { assessDelivery } from './delivery.js';
// Delivery structure and disclosure validity are independent. A handwritten
// change can require review while the work still meets its structural check.
export function workReview(w, versions) {
    const delivery = assessDelivery(w);
    const review = w.units.flatMap((u) => {
        const changed = !!u.result && !matchesPages(u, versions);
        const gap = delivery.byUnit.get(u.id)?.[0];
        if (!changed && !gap)
            return [];
        return [
            {
                work: w.id,
                unit: u.id,
                changed,
                reason: changed ? '原段已改，核对成稿与披露' : gap,
                draft: !!u.result?.draft
            }
        ];
    });
    return { delivery, review };
}
