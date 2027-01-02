import { type FollowView } from '../../project/preferences.js';
import { type Desk, type Page, type Flow, type Screen, type Effect } from './ui.js';
type Role = FollowView['perspective'];
type Step = 'overview' | 'preview' | 'pick' | 'volume' | 'perspective' | 'actor' | 'voice' | 'access' | 'subjects' | 'fields' | 'grant' | 'recommended' | 'revoke';
export type SettingsPage = {
    kind: 'settings';
    step: Step;
    work?: string;
    ref?: string;
    field?: string;
    query?: string;
    index?: number;
    related?: boolean;
};
type Route = Extract<Page, {
    kind: 'settings';
}>;
export type SettingsCommand = {
    op: 'settings';
} & SettingsChange;
type SettingsChange = {
    step: 'complete';
} | {
    step: 'offstage';
} | {
    step: 'reset';
} | {
    step: 'scene';
    enabled: boolean;
} | {
    step: 'add';
    work?: string;
} | {
    step: 'toggle';
    work: string;
    key: 'isolated' | 'paused' | 'includeSide' | 'range';
} | {
    step: 'remove' | 'primary' | 'voice';
    work: string;
} | {
    step: 'role';
    work: string;
    perspective: Role;
    actor?: string;
} | {
    step: 'search';
    work: string;
    page: 'actor' | 'subjects';
} | {
    step: 'grant';
    work: string;
    ref: string;
    field?: string;
    related?: boolean;
} | {
    step: 'revoke';
    work: string;
    index: number;
} | {
    step: 'save';
    catchUp: boolean;
};
export declare class SettingsEditor {
    private readonly original;
    private views;
    private primary?;
    private complete;
    private offstage;
    constructor(s: Desk);
    private settings;
    private forecast;
    view(s: Screen, p: Route): import("./ui.js").Node;
    invoke(f: Flow, c: SettingsCommand): Effect;
}
export {};
