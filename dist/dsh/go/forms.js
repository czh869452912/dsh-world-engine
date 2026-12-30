import { setTimeout as delay } from 'node:timers/promises';
// In Go v2, writable controls always resolve their value from the bound
// data path. A literal value in a view only works for a read-only input.
// Collect only visible fields on this page, never the server-side editor.
export function takeDefaults(view) {
    const form = {};
    function visit(node) {
        if (node.type === 'textField' && typeof node.value === 'string') {
            const path = node.bind;
            if (typeof path !== 'string' || !/^data\.form\.f[\da-f]{8}_[\w-]+$/.test(path))
                throw Error('Unexpected input binding');
            form[path.slice('data.form.'.length)] = node.value;
            delete node.value;
        }
        if (Array.isArray(node.children))
            node.children.forEach(visit);
    }
    visit(view);
    return Object.keys(form).length ? { form } : {};
}
// GET /views calls view() before reading the current data revision. For a
// new subscription the bridge waits for its first emit. On a retained
// subscription an immediate GET would otherwise combine a new form with
// the previous revision, potentially overwriting an intervening WS update.
// Allow the bridge's 4 Hz coalescing timer to flush only changed defaults.
export class FormChannel {
    emit;
    current = '';
    latestFlush = -Infinity;
    pending;
    constructor(emit) {
        this.emit = emit;
    }
    publish(data) {
        const serialized = JSON.stringify(data);
        if (this.current === serialized)
            return this.pending;
        this.current = serialized;
        this.emit(data);
        const now = performance.now();
        // A second change during a pending flush may land in either frame.
        const wait = this.pending ? 250 : Math.max(0, Math.ceil(this.latestFlush + 250 - now));
        const pending = delay(wait + 2).then(() => {
            if (this.pending !== pending)
                return;
            this.latestFlush = performance.now();
            this.pending = undefined;
        });
        this.pending = pending;
        return this.pending;
    }
}
