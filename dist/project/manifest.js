// Shared by the browser, the offline atlas and the host.
export const manifestPageSize = 20;
export function manifestId(entry) {
    return typeof entry === 'string' ? entry : entry.id;
}
// A receipt for a long list can be sampled. A page must fit one issue per ID.
export function manifestIssueLimit(count) {
    return count > manifestPageSize ? 12 : manifestPageSize;
}
// Only these checks are independent per target. Never reinterpret an
// aggregate such as work.delivery by running it on a truncated unit list.
export function manifestKey(kind) {
    if (kind === 'coverage')
        return 'refs';
    if (kind === 'claim.evidence' || kind === 'source.quotes')
        return 'ids';
}
