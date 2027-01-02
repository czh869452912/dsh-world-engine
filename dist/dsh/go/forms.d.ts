import type { Node } from './ui.js';
export type FormData = {
    form?: Record<string, string>;
};
export declare function takeDefaults(view: Node): FormData;
export declare class FormChannel {
    private emit;
    private current;
    private latestFlush;
    private pending?;
    constructor(emit: (data: FormData) => void);
    publish(data: FormData): Promise<void> | undefined;
}
