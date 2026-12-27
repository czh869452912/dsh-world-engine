import { type Project } from './model.js';
export declare function settingChanges(before: Project, after: Project): {
    change: string;
    previous: string | undefined;
    fields?: {
        key: string;
        before: string | number | boolean | undefined;
        after: string | number | boolean | undefined;
    }[] | undefined;
    id: string;
    type: string;
    title: string;
    detail: string;
}[];
