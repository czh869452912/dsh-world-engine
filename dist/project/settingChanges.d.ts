import { type Project } from './model.js';
export declare function settingChanges(before: Project, after: Project): {
    change: string;
    previous: string | undefined;
    id: string;
    type: string;
    title: string;
    detail: string;
}[];
